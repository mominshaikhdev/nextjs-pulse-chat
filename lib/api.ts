import axios, { AxiosInstance } from 'axios';
import {
  User,
  Conversation,
  Message,
  LoginRequest,
  StartConversationRequest,
  SendMessageRequest,
  CreateGroupRequest,
  AddParticipantsRequest,
  PromoteRequest,
  RenameGroupRequest,
} from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://frontend-task-chatapp.onrender.com/api';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000, // 20s for Render cold start
});

// Helper normalizers for MongoDB _id vs id
export function normalizeUser(raw: any): User {
  if (!raw) return raw;
  const realId = raw.id || raw._id || raw.userId || '';
  return {
    ...raw,
    id: realId,
    name: raw.name || 'User',
    phone: raw.phone || '',
  };
}

export function normalizeMessage(raw: any): Message {
  if (!raw) return raw;
  const realId = raw.id || raw._id || '';
  return {
    ...raw,
    id: realId,
    conversationId: raw.conversationId || raw.conversation || '',
    senderId: raw.senderId || raw.sender?._id || raw.sender?.id || (typeof raw.sender === 'string' ? raw.sender : ''),
    senderName: raw.senderName || raw.sender?.name || '',
    senderPhone: raw.senderPhone || raw.sender?.phone || '',
    text: raw.text || raw.content || '',
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

export function normalizeConversation(raw: any): Conversation {
  if (!raw) return raw;
  const realId = raw.id || raw._id || raw.conversationId || '';
  const isGroup = raw.isGroup ?? (raw.type === 'group');
  const participantList = Array.isArray(raw.participants) ? raw.participants : [];
  const pIds =
    raw.participantIds ||
    participantList.map((p: any) => (typeof p === 'string' ? p : p._id || p.id)) ||
    [];

  return {
    ...raw,
    id: realId,
    isGroup,
    name: raw.name || (isGroup ? 'Group Chat' : 'Direct Conversation'),
    participantIds: pIds,
    participants: participantList.map((p: any) => (typeof p === 'string' ? { id: p, name: p, phone: '' } : normalizeUser(p))),
    lastMessage: raw.lastMessage && Object.keys(raw.lastMessage).length > 0 ? normalizeMessage(raw.lastMessage) : undefined,
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

// Interceptor to attach saved auth token/user ID if stored
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('pulse_auth_token');
    const userId = localStorage.getItem('pulse_user_id');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (userId) {
      config.headers['X-User-Id'] = userId;
    }
  }
  return config;
});

export const api = {
  // Health Check
  async healthCheck(): Promise<boolean> {
    try {
      const res = await apiClient.get('/health');
      return res.status === 200;
    } catch {
      return false;
    }
  },

  // Auth: Login / Auto-register
  async login(payload: LoginRequest): Promise<{ user: User; token?: string }> {
    const res = await apiClient.post('/auth/login', payload);
    const data = res.data;
    const rawUser = data.user || data.data || data;
    const user = normalizeUser(rawUser);
    const token: string = data.token || data.accessToken || user.id;

    if (typeof window !== 'undefined') {
      localStorage.setItem('pulse_auth_token', token);
      localStorage.setItem('pulse_user_id', user.id);
      localStorage.setItem('pulse_user_data', JSON.stringify(user));
    }

    return { user, token };
  },

  // Get current user profile
  async getMe(): Promise<User> {
    const res = await apiClient.get('/auth/me');
    const raw = res.data.user || res.data.data || res.data;
    return normalizeUser(raw);
  },

  // Search users by name or phone number
  async searchUsers(query: string): Promise<User[]> {
    if (!query.trim()) return [];
    const res = await apiClient.get('/users/search', {
      params: { q: query },
    });
    const list = Array.isArray(res.data) ? res.data : (res.data.data || res.data.users || []);
    return list.map(normalizeUser);
  },

  // List all conversations for current user
  async listConversations(): Promise<Conversation[]> {
    const res = await apiClient.get('/conversations');
    const list = Array.isArray(res.data)
      ? res.data
      : (res.data.data || res.data.conversations || []);
    return list.map(normalizeConversation);
  },

  // Start 1-on-1 direct conversation
  async startDirectConversation(payload: StartConversationRequest): Promise<Conversation> {
    const res = await apiClient.post('/conversations', payload);
    const raw = res.data.conversation || res.data.data || res.data;
    return normalizeConversation(raw);
  },

  // Create a new group conversation
  async createGroupConversation(payload: CreateGroupRequest): Promise<Conversation> {
    const res = await apiClient.post('/conversations/group', payload);
    const raw = res.data.conversation || res.data.data || res.data;
    return normalizeConversation(raw);
  },

  // Get message history for a conversation
  async getMessages(conversationId: string, limit = 50, before?: string): Promise<Message[]> {
    if (!conversationId || conversationId === 'undefined' || conversationId === 'null' || conversationId.startsWith('temp_')) {
      return [];
    }
    const res = await apiClient.get(`/conversations/${conversationId}/messages`, {
      params: { limit, before },
    });
    const list = Array.isArray(res.data)
      ? res.data
      : (res.data.messages || res.data.data || []);
    return list.map(normalizeMessage);
  },

  // Send a message
  async sendMessage(payload: SendMessageRequest): Promise<Message> {
    const res = await apiClient.post('/messages', payload);
    const raw = res.data.message || res.data.data || res.data;
    return normalizeMessage(raw);
  },

  // Add members to a group
  async addParticipants(conversationId: string, payload: AddParticipantsRequest): Promise<Conversation> {
    const res = await apiClient.post(`/conversations/${conversationId}/participants`, payload);
    const raw = res.data.conversation || res.data.data || res.data;
    return normalizeConversation(raw);
  },

  // Remove a member or leave group
  async removeParticipant(conversationId: string, userId: string): Promise<void> {
    await apiClient.delete(`/conversations/${conversationId}/participants/${userId}`);
  },

  // Promote member to admin
  async promoteAdmin(conversationId: string, payload: PromoteRequest): Promise<void> {
    await apiClient.post(`/conversations/${conversationId}/admins`, payload);
  },

  // Rename a group
  async renameGroup(conversationId: string, payload: RenameGroupRequest): Promise<Conversation> {
    const res = await apiClient.patch(`/conversations/${conversationId}`, payload);
    const raw = res.data.conversation || res.data.data || res.data;
    return normalizeConversation(raw);
  },
};
