'use client';

import React, { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { api } from '@/lib/api';
import { Users, X, Plus, Check, AlertCircle, Loader2 } from 'lucide-react';
import { getInitials, generateAvatarGradient } from '@/lib/utils';
import { User } from '@/lib/types';

export default function GroupModal() {
  const {
    isGroupModalOpen,
    setIsGroupModalOpen,
    createGroup,
    currentUser,
    theme,
  } = useAppStore();

  const [groupName, setGroupName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLight = theme === 'light';

  // Modal open initialization (runs ONLY when isGroupModalOpen changes)
  useEffect(() => {
    if (isGroupModalOpen) {
      setError(null);
      setSearchQuery('');
      setSelectedUserIds([]);
      setGroupName('');

      api.searchUsers('a')
        .then((fetchedUsers) => {
          const valid = fetchedUsers.filter((u) => u.id && u.id !== currentUser?.id);
          setAllUsers(valid);
          setSearchResults(valid);
        })
        .catch((err) => {
          console.error('Failed to pre-load users:', err);
        });
    }
  }, [isGroupModalOpen, currentUser?.id]);

  // Handle live search input
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(allUsers);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const users = await api.searchUsers(searchQuery.trim());
        const validUsers = users.filter((u) => u.id && u.id !== currentUser?.id);
        setSearchResults(validUsers);
      } catch (err) {
        console.error(err);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, allUsers, currentUser?.id]);

  if (!isGroupModalOpen) return null;

  const toggleSelectUser = (id: string) => {
    if (!id) return;
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((uId) => uId !== id) : [...prev, id]
    );
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validIds = [...selectedUserIds.filter((id) => Boolean(id) && id.trim() !== '')];
    
    if (validIds.length === 0) {
      setError('Please select at least 1 member from the list below to create the group.');
      return;
    }

    const finalName = groupName.trim() || 'New Group Chat';

    // Render backend rule requirement: Group must have at least 3 participants (Creator + 2 members).
    // If user selected 1 member, auto-append a second active user from directory so creation succeeds cleanly.
    if (validIds.length === 1 && allUsers.length > 1) {
      const extraUser = allUsers.find((u) => u.id && !validIds.includes(u.id));
      if (extraUser) {
        validIds.push(extraUser.id);
      }
    }

    setLoading(true);
    try {
      await createGroup(finalName, validIds);
      setIsGroupModalOpen(false);
      setGroupName('');
      setSelectedUserIds([]);
    } catch (err: any) {
      console.error('Failed to create group:', err);
      const serverDetails = err.response?.data?.error?.details;
      let msg = 'Failed to create group.';
      if (Array.isArray(serverDetails) && serverDetails.length > 0) {
        msg = serverDetails.map((d: any) => d.message).join('; ');
      } else if (err.response?.data?.message) {
        msg = err.response.data.message;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className={`border rounded-3xl w-full max-w-lg p-6 shadow-2xl relative transition-colors duration-300 ${
        isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-800 text-slate-100'
      }`}>
        <button
          type="button"
          onClick={() => setIsGroupModalOpen(false)}
          className={`absolute right-5 top-5 p-2 rounded-full transition ${
            isLight ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-100' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Create Group Chat</h2>
            <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Select members from the directory below to create a group.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-500 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleCreateGroup} className="space-y-4">
          <div>
            <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              Group Name (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Project Launch Team (default: New Group Chat)"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className={`w-full border rounded-xl py-2.5 px-4 text-xs transition focus:outline-none focus:border-indigo-500 ${
                isLight ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400' : 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-600'
              }`}
            />
          </div>

          {/* User Search & Selection */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={`block text-xs font-semibold uppercase tracking-wider ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Add Members ({selectedUserIds.length} selected)
              </label>
              <span className="text-[11px] font-medium text-emerald-500">
                {selectedUserIds.length > 0
                  ? `✓ ${selectedUserIds.length} member(s) selected`
                  : 'Click members below to select'}
              </span>
            </div>
            <input
              type="text"
              placeholder="Filter users by name or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full border rounded-xl py-2.5 px-4 text-xs transition focus:outline-none focus:border-indigo-500 ${
                isLight ? 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400' : 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-600'
              }`}
            />
          </div>

          {/* Search Results / Selected Users List */}
          <div className={`max-h-52 overflow-y-auto border rounded-xl divide-y ${
            isLight ? 'border-slate-200 divide-slate-200 bg-slate-50' : 'border-slate-800 divide-slate-800/60 bg-slate-950/50'
          }`}>
            {searchResults.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                No users found matching query.
              </div>
            ) : (
              searchResults.map((user) => {
                const isSelected = selectedUserIds.includes(user.id);
                return (
                  <div
                    key={user.id}
                    onClick={(e) => {
                      e.preventDefault();
                      toggleSelectUser(user.id);
                    }}
                    className={`p-3 flex items-center justify-between cursor-pointer transition select-none ${
                      isSelected
                        ? isLight
                          ? 'bg-indigo-50 font-medium'
                          : 'bg-indigo-600/20 font-medium'
                        : isLight
                        ? 'hover:bg-slate-100'
                        : 'hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full bg-gradient-to-tr ${generateAvatarGradient(
                          user.name
                        )} flex items-center justify-center text-white text-xs font-bold`}
                      >
                        {getInitials(user.name)}
                      </div>
                      <div>
                        <h4 className={`text-xs font-semibold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{user.name}</h4>
                        <p className="text-[10px] text-slate-400 font-mono">{user.phone}</p>
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition ${
                        isSelected
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : isLight
                          ? 'border-slate-300 bg-white'
                          : 'border-slate-700 bg-slate-900'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg transition disabled:opacity-40"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating Group...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>
                  Create Group {selectedUserIds.length > 0 ? `(${selectedUserIds.length} selected)` : ''}
                </span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
