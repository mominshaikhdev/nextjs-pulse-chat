'use client';

import React, { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import {
  Search,
  Plus,
  Users,
  MessageSquare,
  Moon,
  Sun,
  UserPlus,
  LogOut,
  Settings,
  X,
} from 'lucide-react';
import { getInitials, generateAvatarGradient, formatMessageTime } from '@/lib/utils';
import { User, Conversation } from '@/lib/types';

export default function Sidebar() {
  const {
    currentUser,
    conversations,
    activeConversationId,
    setActiveConversationId,
    theme,
    toggleTheme,
    searchResults,
    isSearching,
    searchUsers,
    setIsGroupModalOpen,
    setIsSettingsOpen,
    activeFilter,
    setActiveFilter,
    startDirectChat,
    logout,
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (searchQuery.trim()) {
      const timer = setTimeout(() => {
        searchUsers(searchQuery.trim());
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [searchQuery, searchUsers]);

  const getConversationTitle = (conv: Conversation) => {
    if (conv.isGroup) return conv.name || 'Group Chat';
    const otherParticipant = conv.participants?.find((p) => p.id !== currentUser?.id);
    return otherParticipant?.name || 'Direct Conversation';
  };

  // Filter conversations by active filter tab (all / direct / groups)
  const tabFilteredConvs = conversations.filter((c) => {
    if (activeFilter === 'direct') return !c.isGroup;
    if (activeFilter === 'groups') return c.isGroup;
    return true;
  });

  // Filter conversations by search query (title, participants, phone, or last message)
  const matchingConversations = tabFilteredConvs.filter((conv) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const title = getConversationTitle(conv).toLowerCase();
    const lastMsg = (conv.lastMessage?.text || '').toLowerCase();
    const participantNames = (conv.participants || []).map((p) => (p.name || '').toLowerCase()).join(' ');
    const participantPhones = (conv.participants || []).map((p) => (p.phone || '').toLowerCase()).join(' ');

    return (
      title.includes(q) ||
      lastMsg.includes(q) ||
      participantNames.includes(q) ||
      participantPhones.includes(q)
    );
  });

  // Exclude directory search results that already have active direct conversations shown above
  const existingParticipantIds = new Set(
    conversations
      .filter((c) => !c.isGroup)
      .flatMap((c) => (c.participants || []).map((p) => p.id))
  );

  const directoryResults = searchResults.filter(
    (u) => u.id !== currentUser?.id && !existingParticipantIds.has(u.id)
  );

  const isLight = theme === 'light';

  return (
    <aside
      className={`w-80 md:w-96 flex-shrink-0 border-r flex flex-col h-full select-none transition-colors duration-300 ${
        isLight
          ? 'bg-white border-slate-200 text-slate-900'
          : 'bg-slate-900/90 border-slate-800 text-slate-100'
      }`}
    >
      {/* Top Header */}
      <div className={`p-4 border-b flex items-center justify-between ${isLight ? 'border-slate-200' : 'border-slate-800/80'}`}>
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-full bg-gradient-to-tr ${generateAvatarGradient(
              currentUser?.name || 'U'
            )} flex items-center justify-center text-white font-bold shadow-md`}
          >
            {getInitials(currentUser?.name)}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className={`text-sm font-semibold truncate max-w-[120px] ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>
                {currentUser?.name}
              </h2>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className={`text-xs font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{currentUser?.phone}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition ${
              isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
            }`}
            title="Toggle light / dark theme"
          >
            {isLight ? <Moon className="w-4 h-4 text-indigo-600" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className={`p-2 rounded-lg transition ${
              isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
            }`}
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={logout}
            className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-3">
        <div className="relative">
          <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isLight ? 'text-slate-400' : 'text-slate-500'}`} />
          <input
            type="text"
            placeholder="Search chats, contacts, or phone numbers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full border rounded-xl py-2 pl-10 pr-8 text-xs transition focus:outline-none ${
              isLight
                ? 'bg-slate-100 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-indigo-500'
                : 'bg-slate-950/70 border-slate-800 text-slate-100 placeholder-slate-500 focus:border-indigo-500'
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs & New Group Button */}
      <div className={`px-3 pb-3 flex items-center justify-between border-b ${isLight ? 'border-slate-200' : 'border-slate-800/60'}`}>
        <div className={`flex items-center gap-1 p-1 rounded-lg border ${isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-950/60 border-slate-800'}`}>
          {(['all', 'direct', 'groups'] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize transition ${
                activeFilter === filter
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIsGroupModalOpen(true)}
          className="flex items-center gap-1 px-2.5 py-1 bg-indigo-600 text-white hover:bg-indigo-500 rounded-lg text-xs font-medium transition shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Group</span>
        </button>
      </div>

      {/* Sidebar List */}
      <div className={`flex-1 overflow-y-auto divide-y ${isLight ? 'divide-slate-200/70' : 'divide-slate-800/40'}`}>
        {/* Section 1: Matching Conversations */}
        {matchingConversations.length > 0 && (
          <div>
            {searchQuery.trim() && (
              <div className={`px-4 py-1.5 text-[10px] uppercase font-semibold tracking-wider ${isLight ? 'bg-slate-50 text-slate-500' : 'bg-slate-950/40 text-slate-500'}`}>
                Conversations ({matchingConversations.length})
              </div>
            )}
            {matchingConversations.map((conv) => {
              const isActive = activeConversationId === conv.id;
              const title = getConversationTitle(conv);

              return (
                <div
                  key={conv.id}
                  onClick={() => {
                    setActiveConversationId(conv.id);
                    setSearchQuery('');
                  }}
                  className={`p-3.5 cursor-pointer flex items-center gap-3 transition border-l-4 ${
                    isActive
                      ? 'bg-indigo-600/15 border-indigo-600'
                      : isLight
                      ? 'hover:bg-slate-50 border-transparent'
                      : 'hover:bg-slate-800/50 border-transparent'
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    {conv.isGroup ? (
                      <div className="w-10 h-10 rounded-full bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-600">
                        <Users className="w-5 h-5" />
                      </div>
                    ) : (
                      <div
                        className={`w-10 h-10 rounded-full bg-gradient-to-tr ${generateAvatarGradient(
                          title
                        )} flex items-center justify-center text-white font-bold text-xs`}
                      >
                        {getInitials(title)}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <h3
                        className={`text-xs font-semibold truncate ${
                          isActive
                            ? 'text-indigo-600 font-bold'
                            : isLight
                            ? 'text-slate-800'
                            : 'text-slate-200'
                        }`}
                      >
                        {title}
                      </h3>
                      <span className="text-[10px] text-slate-400">
                        {formatMessageTime(conv.lastMessage?.createdAt || conv.createdAt)}
                      </span>
                    </div>
                    <p className={`text-[11px] truncate ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      {conv.lastMessage?.text || (conv.isGroup ? 'Group created' : 'Start chatting')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Section 2: Directory Search Results */}
        {searchQuery.trim() && (
          <div>
            <div className={`px-4 py-1.5 text-[10px] uppercase font-semibold tracking-wider ${isLight ? 'bg-slate-50 text-slate-500' : 'bg-slate-950/40 text-slate-500'}`}>
              Directory Users
            </div>
            {isSearching ? (
              <div className="p-4 text-center text-xs text-slate-400">Searching directory...</div>
            ) : directoryResults.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">No new users found matching &quot;{searchQuery}&quot;</div>
            ) : (
              directoryResults.map((user) => (
                <div
                  key={user.id}
                  onClick={() => {
                    startDirectChat(user);
                    setSearchQuery('');
                  }}
                  className={`p-3 cursor-pointer flex items-center justify-between transition group ${
                    isLight ? 'hover:bg-indigo-50' : 'hover:bg-indigo-600/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-full bg-gradient-to-tr ${generateAvatarGradient(
                        user.name
                      )} flex items-center justify-center text-white font-bold text-xs`}
                    >
                      {getInitials(user.name)}
                    </div>
                    <div>
                      <h4 className={`text-xs font-semibold group-hover:text-indigo-600 ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                        {user.name}
                      </h4>
                      <p className="text-[11px] text-slate-400 font-mono">{user.phone}</p>
                    </div>
                  </div>
                  <button type="button" className="p-1.5 text-indigo-600 hover:bg-indigo-100 rounded-lg">
                    <UserPlus className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Section 3: Empty State */}
        {matchingConversations.length === 0 && !searchQuery.trim() && (
          <div className="p-8 text-center flex flex-col items-center justify-center">
            <MessageSquare className={`w-10 h-10 mb-3 ${isLight ? 'text-slate-300' : 'text-slate-700'}`} />
            <p className={`text-xs font-medium ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>No conversations yet</p>
            <p className="text-[11px] text-slate-400 mt-1 max-w-[200px]">
              Use the search bar above to find users by name or phone, or create a group chat.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
