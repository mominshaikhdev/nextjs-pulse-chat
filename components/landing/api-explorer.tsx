'use client';

import React, { useState } from 'react';
import { Code2, Check, Copy, ExternalLink, Terminal } from 'lucide-react';
import Link from 'next/link';

const ENDPOINTS = [
  {
    id: 'login',
    method: 'POST',
    path: '/auth/login',
    title: 'Authentication & Auto-Registration',
    desc: 'Logs in user by phone and name. Registers new phone numbers automatically.',
    request: `{
  "phone": "+15551234567",
  "name": "Ada Lovelace"
}`,
    response: `{
  "user": {
    "id": "usr_9a8f7b",
    "phone": "+15551234567",
    "name": "Ada Lovelace",
    "createdAt": "2026-08-22T08:00:00Z"
  },
  "token": "bearer_token_xyz"
}`,
  },
  {
    id: 'search',
    method: 'GET',
    path: '/users/search?q=Ada',
    title: 'Search Directory',
    desc: 'Find registered users by name or phone number query string.',
    request: `GET /users/search?q=Ada HTTP/1.1`,
    response: `[
  {
    "id": "usr_9a8f7b",
    "phone": "+15551234567",
    "name": "Ada Lovelace"
  }
]`,
  },
  {
    id: 'group',
    method: 'POST',
    path: '/conversations/group',
    title: 'Create Group Conversation',
    desc: 'Create a group with custom title and participant IDs.',
    request: `{
  "name": "Project Launch Team",
  "participantIds": ["usr_123", "usr_456"]
}`,
    response: `{
  "id": "conv_group_001",
  "isGroup": true,
  "name": "Project Launch Team",
  "participantIds": ["usr_current", "usr_123", "usr_456"],
  "adminIds": ["usr_current"],
  "createdAt": "2026-08-22T08:15:00Z"
}`,
  },
  {
    id: 'send',
    method: 'POST',
    path: '/messages',
    title: 'Send Message',
    desc: 'Sends a non-empty text message to a 1-to-1 or group conversation.',
    request: `{
  "conversationId": "conv_group_001",
  "text": "Hello team, real-time sync is operational!"
}`,
    response: `{
  "id": "msg_8829",
  "conversationId": "conv_group_001",
  "senderId": "usr_current",
  "text": "Hello team, real-time sync is operational!",
  "createdAt": "2026-08-22T08:20:00Z"
}`,
  },
];

export default function ApiExplorer() {
  const [selectedEp, setSelectedEp] = useState(ENDPOINTS[0]);
  const [copied, setCopied] = useState(false);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="api-docs" className="py-20 bg-slate-950 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold mb-3">
              <Terminal className="w-4 h-4" />
              <span>Part 1 Deliverable: API Architecture</span>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-100 sm:text-4xl tracking-tight">
              Interactive API Endpoint Reference
            </h2>
            <p className="text-slate-400 text-sm mt-2">
              Clean OpenAPI schema mapping implemented for the Render backend service.
            </p>
          </div>

          <Link
            href="/api-docs"
            className="inline-flex items-center gap-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition"
          >
            <span>Open Full Interactive API Docs Page</span>
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>

        {/* Explorer Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-2xl backdrop-blur-xl">
          {/* Endpoint List */}
          <div className="lg:col-span-4 space-y-2">
            {ENDPOINTS.map((ep) => (
              <button
                key={ep.id}
                onClick={() => setSelectedEp(ep)}
                className={`w-full text-left p-3.5 rounded-2xl border transition flex items-center justify-between ${
                  selectedEp.id === ep.id
                    ? 'bg-indigo-600/20 border-indigo-500 text-slate-100 shadow-md'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800/40'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        ep.method === 'GET'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                      }`}
                    >
                      {ep.method}
                    </span>
                    <span className="text-xs font-bold font-mono">{ep.path}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{ep.title}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Code Viewer Panel */}
          <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col font-mono text-xs overflow-hidden">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="text-slate-400 text-xs ml-2 font-sans font-medium">
                  {selectedEp.title}
                </span>
              </div>

              <button
                onClick={() => handleCopy(selectedEp.request + '\n\n' + selectedEp.response)}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Payload'}</span>
              </button>
            </div>

            <p className="font-sans text-slate-400 text-xs mb-4">{selectedEp.desc}</p>

            <div className="space-y-4">
              <div>
                <span className="text-slate-500 text-[10px] uppercase tracking-wider font-sans font-bold">
                  Request Payload
                </span>
                <pre className="mt-1.5 p-3 bg-slate-900 border border-slate-800/80 rounded-xl text-indigo-300 overflow-x-auto">
                  {selectedEp.request}
                </pre>
              </div>

              <div>
                <span className="text-slate-500 text-[10px] uppercase tracking-wider font-sans font-bold">
                  Response Payload (200 OK)
                </span>
                <pre className="mt-1.5 p-3 bg-slate-900 border border-slate-800/80 rounded-xl text-emerald-400 overflow-x-auto">
                  {selectedEp.response}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
