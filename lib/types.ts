export interface User {
  id: string;
  phone: string;
  name: string;
  avatarUrl?: string;
  createdAt?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName?: string;
  senderPhone?: string;
  text: string;
  createdAt: string;
  read?: boolean;
  reactions?: Record<string, string[]>; // emoji -> array of userIds
}

export interface Conversation {
  id: string;
  isGroup: boolean;
  name?: string;
  participantIds: string[];
  participants?: User[];
  lastMessage?: Message;
  unreadCount?: number;
  createdAt: string;
  adminIds?: string[];
}

export interface LoginRequest {
  phone: string;
  name: string;
}

export interface LoginResponse {
  user: User;
  token?: string;
}

export interface StartConversationRequest {
  userId: string;
}

export interface SendMessageRequest {
  conversationId: string;
  text: string;
}

export interface CreateGroupRequest {
  name: string;
  participantIds: string[];
}

export interface AddParticipantsRequest {
  userIds: string[];
}

export interface PromoteRequest {
  userId: string;
}

export interface RenameGroupRequest {
  name: string;
}
