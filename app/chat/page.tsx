'use client';

import React, { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { normalizeUser } from '@/lib/api';
import LoginScreen from '@/components/chat/login-screen';
import Sidebar from '@/components/chat/sidebar';
import ChatPanel from '@/components/chat/chat-panel';
import GroupModal from '@/components/chat/group-modal';
import SettingsModal from '@/components/chat/settings-modal';
import { Loader2 } from 'lucide-react';

export default function ChatPage() {
  const { currentUser, setCurrentUser, fetchConversations, theme } = useAppStore();
  const [initializing, setInitializing] = useState(true);

  // Sync html element class for theme
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (theme === 'light') {
        root.classList.remove('dark');
        root.classList.add('light');
      } else {
        root.classList.remove('light');
        root.classList.add('dark');
      }
    }
  }, [theme]);

  useEffect(() => {
    // Restore session from localStorage if available
    const savedUserStr = localStorage.getItem('pulse_user_data');
    const savedToken = localStorage.getItem('pulse_auth_token');
    if (savedUserStr) {
      try {
        const rawUser = JSON.parse(savedUserStr);
        const user = normalizeUser(rawUser);
        if (user && user.id) {
          setCurrentUser(user, savedToken || undefined);
        } else {
          localStorage.removeItem('pulse_user_data');
          localStorage.removeItem('pulse_auth_token');
        }
      } catch (err) {
        console.error('Failed to parse saved user:', err);
        localStorage.removeItem('pulse_user_data');
      }
    }
    setInitializing(false);
  }, [setCurrentUser]);

  useEffect(() => {
    if (currentUser) {
      fetchConversations();
    }
  }, [currentUser, fetchConversations]);

  if (initializing) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen />;
  }

  return (
    <div
      className={`h-screen w-screen overflow-hidden flex font-sans transition-colors duration-300 ${
        theme === 'light'
          ? 'bg-slate-100 text-slate-900'
          : 'bg-slate-950 text-slate-100'
      }`}
    >
      <Sidebar />
      <ChatPanel />
      <GroupModal />
      <SettingsModal />
    </div>
  );
}
