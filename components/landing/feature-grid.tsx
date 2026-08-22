'use client';

import React from 'react';
import {
  PhoneCall,
  Users,
  MousePointer,
  RefreshCw,
  Smile,
  ShieldCheck,
  Zap,
  Code2,
} from 'lucide-react';

const FEATURES = [
  {
    icon: PhoneCall,
    title: 'Zero-Friction Authentication',
    description:
      'No complex password registration flows. Simply enter a phone number and name — new numbers are automatically registered on the fly.',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    icon: Users,
    title: 'Group Chat & Admin Control',
    description:
      'Support multi-participant team conversations alongside 1-on-1 chats. Promote admins, add/remove members, and rename groups seamlessly.',
    color: 'from-purple-500 to-pink-600',
  },
  {
    icon: MousePointer,
    title: 'Smart Non-Overriding Auto-Scroll',
    description:
      'Automatically scrolls to bottom for new messages by default, but intelligently pauses auto-scroll when you scroll up to inspect conversation history.',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    icon: RefreshCw,
    title: 'Real-Time Sync Engine',
    description:
      'Incoming messages from team members appear automatically without requiring page reloads or manual refreshes.',
    color: 'from-cyan-500 to-blue-600',
  },
  {
    icon: Smile,
    title: 'Emoji Reactions & Message Search',
    description:
      'Express yourself with quick emoji reaction bars on messages, and search inside any active conversation instantly.',
    color: 'from-amber-500 to-orange-600',
  },
  {
    icon: Code2,
    title: 'Strict OpenAPI Specification',
    description:
      'Engineered against standardized OpenAPI/Swagger schemas hosted on Render backend with clean TypeScript interfaces.',
    color: 'from-violet-500 to-purple-600',
  },
];

export default function FeatureGrid() {
  return (
    <section id="features" className="py-20 bg-slate-950 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold text-slate-100 sm:text-4xl tracking-tight">
            Engineered for Exceptional Polish
          </h2>
          <p className="text-slate-400 text-sm mt-3">
            Every feature is crafted to meet and exceed senior engineering standards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="bg-slate-900/60 border border-slate-800 p-6 rounded-3xl hover:border-slate-700 transition hover:scale-[1.02] shadow-lg flex flex-col group"
              >
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${f.color} flex items-center justify-center text-white mb-5 shadow-md group-hover:scale-110 transition`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-100 mb-2">{f.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{f.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
