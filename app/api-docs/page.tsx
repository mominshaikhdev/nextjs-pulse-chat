'use client';

import React from 'react';
import LandingNavbar from '@/components/landing/navbar';
import ApiExplorer from '@/components/landing/api-explorer';
import { ArrowLeft, BookOpen, ExternalLink, ShieldCheck, Zap } from 'lucide-react';
import Link from 'next/link';

export default function ApiDocsPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <LandingNavbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-indigo-400 mb-4 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Landing Page</span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">
                Standalone API Documentation
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Part 1 Deliverable: Render Backend Swagger Spec & Client Mapping Reference
              </p>
            </div>
          </div>
        </div>

        {/* Overview Box */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 mb-12 shadow-xl">
          <h2 className="text-sm font-bold text-slate-200 mb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Render Server Endpoint Overview</span>
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Base Endpoint URL: <code className="bg-slate-950 px-2 py-0.5 rounded text-indigo-300">https://frontend-task-chatapp.onrender.com</code>.
            Authentication is managed via session Bearer tokens or phone lookup. Automatic registration occurs if a phone number does not exist in the database.
          </p>
        </div>

        <ApiExplorer />
      </main>
    </div>
  );
}
