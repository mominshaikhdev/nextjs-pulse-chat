'use client';

import React from 'react';
import Link from 'next/link';
import { MessageSquare, Sparkles, ArrowRight, Code2 } from 'lucide-react';

export default function LandingNavbar() {
  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-md shadow-indigo-500/20 group-hover:scale-105 transition">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <span className="text-base font-bold text-slate-100 tracking-tight flex items-center gap-1.5">
            PulseChat
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-medium">
              v1.0
            </span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-slate-400">
          <a href="#demo" className="hover:text-indigo-400 transition">
            Live Sandbox
          </a>
          <a href="#features" className="hover:text-indigo-400 transition">
            Features
          </a>
          <a href="#api-docs" className="hover:text-indigo-400 transition">
            API Specs
          </a>
          <Link href="/api-docs" className="hover:text-indigo-400 transition flex items-center gap-1">
            <Code2 className="w-3.5 h-3.5 text-purple-400" />
            <span>Developer Docs</span>
          </Link>
        </nav>

        {/* CTA Button */}
        <div className="flex items-center gap-3">
          <Link
            href="/chat"
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 transition hover:scale-[1.02]"
          >
            <span>Launch App</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
