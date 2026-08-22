import { create } from 'zustand';
import { User, Conversation, Message } from './types';
import { api } from './api';

interface AppState {
  currentUser: User | null;
  token: string | null;
  conversations: Conversation[];
  activeConversationId: string | null;
  messagesMap: Record<string, Message[]>;
  searchResults: User[];
  isSearching: boolean;
  isGroupModalOpen: boolean;
  isSettingsOpen: boolean;
  inChatSearchQuery: string;
  theme: 'dark' | 'light';
  isOnline: boolean;
  activeFilter: 'all' | 'direct' | 'groups';

  // Actions
  setCurrentUser: (user: User | null, token?: string) => void;
  logout: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  setActiveConversationId: (id: string | null) => void;
  setConversations: (conversations: Conversation[]) => void;
  updateConversation: (conversation: Conversation) => void;
  fetchConversations: () => Promise<void>;
  fetchMessages: (conversationId: string) => Promise<void>;
  sendMessage: (conversationId: string, text: string) => Promise<void>;
  addReaction: (messageId: string, emoji: string) => void;
  searchUsers: (query: string) => Promise<void>;
  setIsGroupModalOpen: (open: boolean) => void;
  setIsSettingsOpen: (open: boolean) => void;
  setInChatSearchQuery: (query: string) => void;
  setActiveFilter: (filter: 'all' | 'direct' | 'groups') => void;
  createGroup: (name: string, participantIds: string[]) => Promise<Conversation>;
  startDirectChat: (user: User) => Promise<Conversation>;
  pollUpdates: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  token: null,
  conversations: [],
  activeConversationId: null,
  messagesMap: {},
  searchResults: [],
  isSearching: false,
  isGroupModalOpen: false,
  isSettingsOpen: false,
  inChatSearchQuery: '',
  theme: 'dark',
  isOnline: true,
  activeFilter: 'all',

  setCurrentUser: (user, token) => {
    set({ currentUser: user, token: token || user?.id || null });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('pulse_auth_token');
      localStorage.removeItem('pulse_user_id');
      localStorage.removeItem('pulse_user_data');
    }
    set({
      currentUser: null,
      token: null,
      conversations: [],
      activeConversationId: null,
      messagesMap: {},
    });
  },

  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

  setActiveConversationId: (id) => {
    if (!id || typeof id !== 'string' || id === 'undefined') {
      set({ activeConversationId: null, inChatSearchQuery: '' });
      return;
    }
    set({ activeConversationId: id, inChatSearchQuery: '' });
    get().fetchMessages(id);
  },

  setConversations: (conversations) => set({ conversations }),

  updateConversation: (conv) => {
    if (!conv || !conv.id) return;
    set((state) => {
      const exists = state.conversations.some((c) => c.id === conv.id);
      if (exists) {
        return {
          conversations: state.conversations.map((c) => (c.id === conv.id ? { ...c, ...conv } : c)),
        };
      }
      return { conversations: [conv, ...state.conversations] };
    });
  },

  fetchConversations: async () => {
    try {
      const convs = await api.listConversations();
      set({ conversations: convs });
      const activeId = get().activeConversationId;
      if (convs.length > 0 && (!activeId || !convs.some((c) => c.id === activeId))) {
        if (convs[0]?.id) {
          get().setActiveConversationId(convs[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    }
  },

  fetchMessages: async (conversationId) => {
    if (!conversationId || typeof conversationId !== 'string' || conversationId === 'undefined' || conversationId.startsWith('temp_')) {
      return;
    }
    try {
      const msgs = await api.getMessages(conversationId);
      set((state) => ({
        messagesMap: {
          ...state.messagesMap,
          [conversationId]: msgs,
        },
      }));
    } catch (err) {
      console.error(`Failed to fetch messages for ${conversationId}:`, err);
    }
  },

  sendMessage: async (conversationId, text) => {
    const user = get().currentUser;
    if (!user || !text.trim() || !conversationId) return;

    const tempId = 'temp_' + Date.now();
    const tempMsg: Message = {
      id: tempId,
      conversationId,
      senderId: user.id,
      senderName: user.name,
      senderPhone: user.phone,
      text: text.trim(),
      createdAt: new Date().toISOString(),
      read: true,
    };

    // Optimistic UI update
    set((state) => {
      const currentMsgs = state.messagesMap[conversationId] || [];
      return {
        messagesMap: {
          ...state.messagesMap,
          [conversationId]: [...currentMsgs, tempMsg],
        },
      };
    });

    try {
      const realMsg = await api.sendMessage({ conversationId, text: text.trim() });
      set((state) => {
        const currentMsgs = state.messagesMap[conversationId] || [];
        return {
          messagesMap: {
            ...state.messagesMap,
            [conversationId]: currentMsgs.map((m) => (m.id === tempId ? realMsg : m)),
          },
        };
      });
      // Refresh conversation list to show latest message
      get().fetchConversations();
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  },

  addReaction: (messageId, emoji) => {
    const user = get().currentUser;
    const activeId = get().activeConversationId;
    if (!user || !activeId) return;

    set((state) => {
      const msgs = state.messagesMap[activeId] || [];
      const updated = msgs.map((m) => {
        if (m.id !== messageId) return m;
        const reactions = { ...(m.reactions || {}) };
        const existingUsers = reactions[emoji] || [];
        if (existingUsers.includes(user.id)) {
          reactions[emoji] = existingUsers.filter((id) => id !== user.id);
          if (reactions[emoji].length === 0) delete reactions[emoji];
        } else {
          reactions[emoji] = [...existingUsers, user.id];
        }
        return { ...m, reactions };
      });
      return {
        messagesMap: {
          ...state.messagesMap,
          [activeId]: updated,
        },
      };
    });
  },

  searchUsers: async (query) => {
    if (!query.trim()) {
      set({ searchResults: [], isSearching: false });
      return;
    }
    set({ isSearching: true });
    try {
      const results = await api.searchUsers(query);
      set({ searchResults: results, isSearching: false });
    } catch (err) {
      console.error('Search error:', err);
      set({ searchResults: [], isSearching: false });
    }
  },

  setIsGroupModalOpen: (open) => set({ isGroupModalOpen: open }),
  setIsSettingsOpen: (open) => set({ isSettingsOpen: open }),
  setInChatSearchQuery: (query) => set({ inChatSearchQuery: query }),
  setActiveFilter: (filter) => set({ activeFilter: filter }),

  createGroup: async (name, participantIds) => {
    const conv = await api.createGroupConversation({ name, participantIds });
    get().updateConversation(conv);
    if (conv && conv.id) {
      get().setActiveConversationId(conv.id);
    }
    return conv;
  },

  startDirectChat: async (targetUser) => {
    if (!targetUser || !targetUser.id) throw new Error('Invalid target user');
    // Check if conversation already exists in state
    const existing = get().conversations.find(
      (c) => !c.isGroup && c.participantIds.includes(targetUser.id)
    );
    if (existing) {
      get().setActiveConversationId(existing.id);
      return existing;
    }
    const conv = await api.startDirectConversation({ userId: targetUser.id });
    get().updateConversation(conv);
    if (conv && conv.id) {
      get().setActiveConversationId(conv.id);
    }
    return conv;
  },

  pollUpdates: async () => {
    const { currentUser, activeConversationId } = get();
    if (!currentUser) return;
    await get().fetchConversations();
    if (activeConversationId) {
      await get().fetchMessages(activeConversationId);
    }
  },
}));
