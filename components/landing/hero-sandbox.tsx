'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Sparkles, CheckCheck, Smile, Users, Zap, Shield, PhoneCall } from 'lucide-react';
import { getInitials, generateAvatarGradient } from '@/lib/utils';
import Link from 'next/link';

interface MockMsg {
  id: string;
  sender: string;
  isMe: boolean;
  text: string;
  time: string;
}

export default function HeroSandbox() {
  const [messages, setMessages] = useState<MockMsg[]>([
    {
      id: '1',
      sender: 'Ada Lovelace',
      isMe: false,
      text: 'Hey! Welcome to PulseChat. Check out how fast real-time messaging is! 🚀',
      time: '08:30',
    },
    {
      id: '2',
      sender: 'You',
      isMe: true,
      text: 'Wow, this interactive sandbox is running directly on the landing page!',
      time: '08:31',
    },
  ]);
  const [inputText, setInputText] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: MockMsg = {
      id: String(Date.now()),
      sender: 'You',
      isMe: true,
      text: inputText.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    // Simulate instant AI / peer response
    setTimeout(() => {
      const replyMsg: MockMsg = {
        id: String(Date.now() + 1),
        sender: 'Ada Lovelace',
        isMe: false,
        text: 'Instant live sync delivered! Try creating a group conversation in the full app.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, replyMsg]);
    }, 900);
  };

  return (
    <section id="demo" className="relative py-20 overflow-hidden bg-slate-950">
      {/* Background Orbs */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-indigo-600/15 to-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-4">
            <Sparkles className="w-4 h-4" />
            <span>Interactive Real-time Sandbox</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-slate-100 tracking-tight leading-tight">
            Next-Generation Messaging <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Built for Modern Teams
            </span>
          </h1>

          <p className="text-slate-400 text-sm sm:text-base mt-4 max-w-2xl mx-auto">
            Zero friction, zero password stress. Log in with just a phone number and name, create group chats, and experience instant live updates.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/chat"
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold px-8 py-3.5 rounded-2xl shadow-xl shadow-indigo-600/30 text-sm flex items-center gap-2 transition hover:scale-105"
            >
              <span>Try Live Chat App Now</span>
              <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
            </Link>

            <a
              href="#features"
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold px-6 py-3.5 rounded-2xl text-sm transition"
            >
              Explore Capabilities
            </a>
          </div>
        </div>

        {/* Live Interactive Chat Sandbox Device Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mx-auto bg-slate-900/90 border border-slate-800 rounded-3xl shadow-2xl shadow-indigo-950/50 overflow-hidden backdrop-blur-xl"
        >
          {/* Header */}
          <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-full bg-gradient-to-tr ${generateAvatarGradient(
                  'Ada Lovelace'
                )} flex items-center justify-center text-white font-bold text-xs shadow-md`}
              >
                AL
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                  Ada Lovelace
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </h3>
                <p className="text-[10px] text-slate-500 font-mono">Live Demo • Try sending a message</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold">
                ● Live API Connected
              </span>
            </div>
          </div>

          {/* Sandbox Message Display */}
          <div className="p-4 space-y-3 h-64 overflow-y-auto bg-slate-950/40">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`p-3 rounded-2xl text-xs max-w-[80%] shadow-sm ${
                    m.isMe
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-none'
                      : 'bg-slate-800 border border-slate-700/60 text-slate-200 rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 px-1 flex items-center gap-1">
                  {m.time}
                  {m.isMe && <CheckCheck className="w-3 h-3 text-indigo-400" />}
                </span>
              </div>
            ))}
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
            <input
              type="text"
              placeholder="Test sending a live message here..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl py-2 px-4 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
