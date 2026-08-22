'use client';

import React, { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import { X, Activity, Moon, Sun, FileText, LogOut, ShieldCheck } from 'lucide-react';
import { getInitials, generateAvatarGradient } from '@/lib/utils';
import Link from 'next/link';

export default function SettingsModal() {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    currentUser,
    theme,
    toggleTheme,
    logout,
  } = useAppStore();

  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const isLight = theme === 'light';

  useEffect(() => {
    if (isSettingsOpen) {
      api.healthCheck().then((ok) => setApiStatus(ok ? 'online' : 'offline'));
    }
  }, [isSettingsOpen]);

  if (!isSettingsOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className={`border rounded-3xl w-full max-w-md p-6 shadow-2xl relative transition-colors duration-300 ${
        isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-800 text-slate-100'
      }`}>
        <button
          onClick={() => setIsSettingsOpen(false)}
          className={`absolute right-5 top-5 p-2 rounded-full transition ${
            isLight ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-lg font-bold mb-6">User Settings & Status</h2>

        {/* Profile Card */}
        <div className={`p-4 border rounded-2xl flex items-center gap-4 mb-6 ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800/80'
        }`}>
          <div
            className={`w-12 h-12 rounded-full bg-gradient-to-tr ${generateAvatarGradient(
              currentUser?.name || 'User'
            )} flex items-center justify-center text-white font-bold text-sm shadow-md`}
          >
            {getInitials(currentUser?.name)}
          </div>
          <div>
            <h3 className="text-sm font-bold">{currentUser?.name}</h3>
            <p className={`text-xs font-mono mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{currentUser?.phone}</p>
            <span className="inline-flex items-center gap-1 mt-1 text-[10px] text-emerald-500 font-medium">
              <ShieldCheck className="w-3 h-3" />
              Authenticated Session
            </span>
          </div>
        </div>

        {/* Preferences */}
        <div className="space-y-3">
          <div className={`p-3.5 border rounded-xl flex items-center justify-between ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/40 border-slate-800/60'
          }`}>
            <div className="flex items-center gap-2.5">
              {theme === 'dark' ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
              <span className="text-xs font-medium">Theme Mode</span>
            </div>
            <button
              onClick={toggleTheme}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition capitalize ${
                isLight
                  ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              {theme} Mode
            </button>
          </div>

          <div className={`p-3.5 border rounded-xl flex items-center justify-between ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/40 border-slate-800/60'
          }`}>
            <div className="flex items-center gap-2.5">
              <Activity className="w-4 h-4 text-cyan-500" />
              <span className="text-xs font-medium">Render Backend API</span>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                apiStatus === 'online'
                  ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                  : apiStatus === 'offline'
                  ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30'
                  : 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
              }`}
            >
              {apiStatus}
            </span>
          </div>

          <Link
            href="/api-docs"
            onClick={() => setIsSettingsOpen(false)}
            className={`p-3.5 border rounded-xl flex items-center justify-between text-xs font-medium transition ${
              isLight
                ? 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800'
                : 'bg-slate-950/40 border-slate-800/60 hover:bg-slate-800/40 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <FileText className="w-4 h-4 text-purple-500" />
              <span>Interactive OpenAPI Docs</span>
            </div>
            <span className="text-[10px] text-indigo-500 font-bold">View →</span>
          </Link>
        </div>

        <button
          onClick={() => {
            logout();
            setIsSettingsOpen(false);
          }}
          className="w-full mt-6 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 font-medium py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
