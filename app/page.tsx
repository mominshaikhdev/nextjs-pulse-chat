'use client';

import React from 'react';
import LandingNavbar from '@/components/landing/navbar';
import HeroSandbox from '@/components/landing/hero-sandbox';
import FeatureGrid from '@/components/landing/feature-grid';
import ApiExplorer from '@/components/landing/api-explorer';
import { ArrowRight, Sparkles, MessageSquare, Heart } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      <LandingNavbar />
      <HeroSandbox />
      <FeatureGrid />
      <ApiExplorer />

      {/* Footer CTA */}
      <footer className="border-t border-slate-900 bg-slate-950 py-16 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto mb-4 text-indigo-400">
            <MessageSquare className="w-6 h-6" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100">
            Ready to Experience PulseChat?
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2 max-w-md mx-auto">
            Test the live 1-on-1 and group chat application directly in your browser.
          </p>

          <div className="mt-8 flex items-center justify-center gap-4">
            <Link
              href="/chat"
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold px-8 py-3.5 rounded-2xl shadow-xl shadow-indigo-600/30 text-xs sm:text-sm flex items-center gap-2 transition hover:scale-105"
            >
              <span>Launch Full Chat App</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
