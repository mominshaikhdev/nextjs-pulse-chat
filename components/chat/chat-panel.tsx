'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '@/lib/store';
import {
  Send,
  Users,
  Search,
  ArrowDown,
  Smile,
  CheckCheck,
  Sparkles,
  X,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { getInitials, generateAvatarGradient, formatMessageTime } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const EMOJIS = ['👍', '❤️', '🔥', '😂', '🎉', '🚀'];

// Safe regex character escaper
function escapeRegExp(string: string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Highlight matching words inside message bubble
function HighlightedMessageText({
  text,
  query,
  isMe,
  isActiveMatch,
}: {
  text: string;
  query: string;
  isMe: boolean;
  isActiveMatch?: boolean;
}) {
  if (!query.trim()) {
    return <span className="whitespace-pre-wrap break-words">{text}</span>;
  }

  const q = query.trim().toLowerCase();
  const escaped = escapeRegExp(query.trim());
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);

  return (
    <span className="whitespace-pre-wrap break-words">
      {parts.map((part, i) =>
        part.toLowerCase() === q ? (
          <mark
            key={i}
            className={`px-1.5 py-0.5 rounded font-black text-xs transition-all border ${
              isActiveMatch
                ? 'bg-amber-400 text-slate-950 border-amber-500 ring-2 ring-amber-300 shadow-md animate-pulse'
                : isMe
                ? 'bg-amber-300 text-slate-950 border-amber-400 shadow-sm'
                : 'bg-amber-400 text-slate-950 border-amber-500 shadow-sm'
            }`}
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}

export default function ChatPanel() {
  const {
    currentUser,
    conversations,
    activeConversationId,
    messagesMap,
    sendMessage,
    addReaction,
    inChatSearchQuery,
    setInChatSearchQuery,
    pollUpdates,
    setIsGroupModalOpen,
    theme,
  } = useAppStore();

  const [text, setText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showInChatSearch, setShowInChatSearch] = useState(false);
  const [userHasScrolledUp, setUserHasScrolledUp] = useState(false);
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const matchRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  const isLight = theme === 'light';

  const activeConv = conversations.find((c) => c.id === activeConversationId);
  const rawMessages = activeConversationId ? messagesMap[activeConversationId] || [] : [];

  // Filter messages that contain the search query
  const matchingMessages = inChatSearchQuery.trim()
    ? rawMessages.filter((m) =>
        m.text.toLowerCase().includes(inChatSearchQuery.toLowerCase().trim())
      )
    : [];

  const totalMatches = matchingMessages.length;

  // Reset active match index when query changes
  useEffect(() => {
    setActiveMatchIndex(0);
  }, [inChatSearchQuery]);

  // Scroll to active matched message
  useEffect(() => {
    if (totalMatches > 0 && matchRefs.current[activeMatchIndex]) {
      matchRefs.current[activeMatchIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeMatchIndex, totalMatches]);

  const handleNextMatch = () => {
    if (totalMatches === 0) return;
    setActiveMatchIndex((prev) => (prev + 1) % totalMatches);
  };

  const handlePrevMatch = () => {
    if (totalMatches === 0) return;
    setActiveMatchIndex((prev) => (prev - 1 + totalMatches) % totalMatches);
  };

  // Poll for real-time updates every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      pollUpdates();
    }, 3000);
    return () => clearInterval(interval);
  }, [pollUpdates]);

  // Handle scroll detection for smart auto-scroll
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 80;
    setUserHasScrolledUp(!isAtBottom);
  };

  // Auto-scroll logic
  const scrollToBottom = (smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: smooth ? 'smooth' : 'auto',
      });
    }
  };

  useEffect(() => {
    if (!userHasScrolledUp && !inChatSearchQuery.trim()) {
      scrollToBottom(true);
    }
  }, [rawMessages, userHasScrolledUp, inChatSearchQuery]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !activeConversationId) return;

    sendMessage(activeConversationId, text.trim());
    setText('');
    setShowEmojiPicker(false);
    setUserHasScrolledUp(false);
    setTimeout(() => scrollToBottom(true), 100);
  };

  if (!activeConv) {
    return (
      <div className={`flex-1 flex flex-col items-center justify-center p-8 text-center transition-colors duration-300 ${isLight ? 'bg-slate-50 text-slate-800' : 'bg-slate-950 text-slate-200'}`}>
        <div className="w-16 h-16 rounded-3xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mb-4 text-indigo-500">
          <Sparkles className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold">Select or Start a Conversation</h3>
        <p className={`text-xs mt-1 max-w-sm ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
          Pick a contact from the sidebar or search by phone/name to start messaging instantly.
        </p>
      </div>
    );
  }

  const getChatTitle = () => {
    if (activeConv.isGroup) return activeConv.name || 'Group Chat';
    const other = activeConv.participants?.find((p) => p.id !== currentUser?.id);
    return other?.name || 'Direct Conversation';
  };

  return (
    <div className={`flex-1 flex flex-col h-full overflow-hidden relative transition-colors duration-300 ${isLight ? 'bg-slate-50' : 'bg-slate-950'}`}>
      {/* Top Header */}
      <div className={`p-4 border-b flex items-center justify-between z-10 backdrop-blur-md ${isLight ? 'bg-white/90 border-slate-200' : 'bg-slate-900/80 border-slate-800'}`}>
        <div className="flex items-center gap-3">
          {activeConv.isGroup ? (
            <div className="w-10 h-10 rounded-full bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-600 font-bold">
              <Users className="w-5 h-5" />
            </div>
          ) : (
            <div
              className={`w-10 h-10 rounded-full bg-gradient-to-tr ${generateAvatarGradient(
                getChatTitle()
              )} flex items-center justify-center text-white font-bold text-xs shadow-md`}
            >
              {getInitials(getChatTitle())}
            </div>
          )}

          <div>
            <h2 className={`text-sm font-bold ${isLight ? 'text-slate-900' : 'text-slate-100'}`}>{getChatTitle()}</h2>
            <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              {activeConv.isGroup
                ? `${activeConv.participantIds.length} members`
                : 'Direct Chat • Live Sync'}
            </p>
          </div>
        </div>

        {/* Action Controls & In-Chat Search Bar */}
        <div className="flex items-center gap-2">
          {showInChatSearch ? (
            <div className="relative flex items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Find in chat..."
                  value={inChatSearchQuery}
                  onChange={(e) => setInChatSearchQuery(e.target.value)}
                  autoFocus
                  className={`border rounded-xl py-1.5 pl-3 pr-7 text-xs focus:outline-none focus:border-indigo-500 ${
                    isLight ? 'bg-slate-100 border-slate-300 text-slate-900 placeholder-slate-400' : 'bg-slate-950 border-slate-700 text-slate-100 placeholder-slate-500'
                  }`}
                />
                {inChatSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setInChatSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Match Counter Badge & Up/Down Match Stepper */}
              {inChatSearchQuery.trim() && (
                <div className="flex items-center gap-1">
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide border shadow-sm ${
                    totalMatches > 0
                      ? 'bg-amber-400/20 text-amber-500 border-amber-400/40'
                      : 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                  }`}>
                    {totalMatches > 0
                      ? `${activeMatchIndex + 1} of ${totalMatches}`
                      : 'No matches'}
                  </span>

                  {totalMatches > 0 && (
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={handlePrevMatch}
                        className={`p-1 rounded-lg border transition ${
                          isLight ? 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700' : 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-300'
                        }`}
                        title="Previous match"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextMatch}
                        className={`p-1 rounded-lg border transition ${
                          isLight ? 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700' : 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-300'
                        }`}
                        title="Next match"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowInChatSearch(false);
                  setInChatSearchQuery('');
                }}
                className={`text-xs px-2 py-1 rounded-lg transition ${isLight ? 'text-slate-500 hover:text-slate-800 hover:bg-slate-100' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
              >
                Close
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowInChatSearch(true)}
              className={`p-2 rounded-lg transition ${isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'}`}
              title="Search messages in this chat"
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          {activeConv.isGroup && (
            <button
              type="button"
              onClick={() => setIsGroupModalOpen(true)}
              className={`p-2 rounded-lg transition ${isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'}`}
              title="Group Settings"
            >
              <Users className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Message List */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-3 relative scroll-smooth"
      >
        {rawMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className={`w-12 h-12 rounded-full border flex items-center justify-center mb-2 ${isLight ? 'bg-slate-200/60 border-slate-300 text-slate-500' : 'bg-slate-900 border-slate-800 text-slate-600'}`}>
              <Send className="w-5 h-5" />
            </div>
            <p className={`text-xs font-medium ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>No messages in this chat yet</p>
            <p className="text-[11px] text-slate-400 mt-1">Send a message below to start the conversation!</p>
          </div>
        ) : (
          rawMessages.map((msg) => {
            const isMe = msg.senderId === currentUser?.id;
            const matchIndex = matchingMessages.findIndex((m) => m.id === msg.id);
            const isMatched = matchIndex !== -1;
            const isActiveMatch = isMatched && matchIndex === activeMatchIndex;

            return (
              <motion.div
                key={msg.id}
                ref={(el) => {
                  if (isMatched) {
                    matchRefs.current[matchIndex] = el;
                  }
                }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}
              >
                <div className="flex items-end gap-2 max-w-[80%]">
                  {!isMe && (
                    <div
                      className={`w-7 h-7 rounded-full bg-gradient-to-tr ${generateAvatarGradient(
                        msg.senderName || 'U'
                      )} flex items-center justify-center text-[10px] text-white font-bold flex-shrink-0`}
                    >
                      {getInitials(msg.senderName)}
                    </div>
                  )}

                  <div className="relative">
                    {/* Bubble */}
                    <div
                      className={`p-3 rounded-2xl text-xs leading-relaxed shadow-sm transition-all duration-300 ${
                        isActiveMatch
                          ? 'ring-4 ring-amber-400/80 shadow-lg scale-[1.02]'
                          : ''
                      } ${
                        isMe
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-none'
                          : isLight
                          ? 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
                          : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none'
                      }`}
                    >
                      {!isMe && activeConv.isGroup && (
                        <p className="text-[10px] font-bold text-indigo-500 mb-1">
                          {msg.senderName || msg.senderPhone}
                        </p>
                      )}

                      {/* Highlighted text component */}
                      <HighlightedMessageText
                        text={msg.text}
                        query={inChatSearchQuery}
                        isMe={isMe}
                        isActiveMatch={isActiveMatch}
                      />
                    </div>

                    {/* Reactions Pill Display */}
                    {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                      <div
                        className={`flex items-center gap-1 mt-1 border px-2 py-0.5 rounded-full text-[10px] ${
                          isMe ? 'float-right' : 'float-left'
                        } ${isLight ? 'bg-white border-slate-200 text-slate-700 shadow-sm' : 'bg-slate-900/90 border-slate-800 text-slate-300'}`}
                      >
                        {Object.entries(msg.reactions).map(([emoji, userIds]) => (
                          <span key={emoji} className="flex items-center gap-0.5">
                            <span>{emoji}</span>
                            <span className="font-mono text-slate-400">{userIds.length}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Hover Reaction Toolbar */}
                    <div
                      className={`absolute bottom-full mb-1 ${
                        isMe ? 'right-0' : 'left-0'
                      } hidden group-hover:flex items-center gap-1 border rounded-full px-2 py-1 shadow-lg z-10 ${
                        isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      {EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => addReaction(msg.id, emoji)}
                          className="hover:scale-125 transition text-xs"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Timestamp */}
                <div
                  className={`flex items-center gap-1 mt-1 text-[10px] text-slate-400 px-1 ${
                    isMe ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <span>{formatMessageTime(msg.createdAt)}</span>
                  {isMe && <CheckCheck className="w-3 h-3 text-indigo-500" />}
                </div>
              </motion.div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Floating Jump to Bottom Button */}
      <AnimatePresence>
        {userHasScrolledUp && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => scrollToBottom(true)}
            className="absolute bottom-20 right-6 p-2.5 rounded-full bg-indigo-600 text-white shadow-xl hover:bg-indigo-500 transition z-20 flex items-center justify-center"
            title="Scroll to bottom"
          >
            <ArrowDown className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Input Bar */}
      <div className={`p-4 border-t transition-colors duration-300 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800'}`}>
        <form onSubmit={handleSend} className="relative flex items-center gap-2">
          {/* Emoji Picker Toggle Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowEmojiPicker((prev) => !prev)}
              className={`p-2.5 rounded-xl transition ${
                showEmojiPicker
                  ? 'bg-indigo-600/20 text-indigo-500'
                  : isLight
                  ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
              title="Add Emoji"
            >
              <Smile className="w-5 h-5" />
            </button>

            {/* Emoji Quick Picker Dropdown */}
            <AnimatePresence>
              {showEmojiPicker && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className={`absolute bottom-full mb-2 left-0 p-2 border rounded-2xl shadow-xl flex items-center gap-1.5 z-30 ${
                    isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  {EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => {
                        setText((prev) => prev + emoji);
                      }}
                      className="p-1.5 hover:bg-indigo-500/20 rounded-xl text-lg transition hover:scale-125"
                    >
                      {emoji}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <input
            type="text"
            placeholder="Type a message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className={`flex-1 border rounded-2xl py-3 px-4 text-xs transition focus:outline-none focus:border-indigo-500 ${
              isLight
                ? 'bg-slate-100 border-slate-200 text-slate-900 placeholder-slate-400'
                : 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-500'
            }`}
          />

          <button
            type="submit"
            disabled={!text.trim()}
            className="p-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-2xl transition shadow-md disabled:opacity-40 flex-shrink-0"
            title="Send Message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
