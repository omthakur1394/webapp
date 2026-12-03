'use client';

import React from 'react';
import {
  PanelLeft,
  Plus,
  Search,
  X,
  MessageSquare,
  Edit2,
  Trash2,
} from 'lucide-react';
import { SupportChatLogo } from './Logos';
import { ChatSession } from '../types/shopease';

interface ChatSidebarProps {
  theme: 'light' | 'dark';
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  createNewSession: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filteredSessions: ChatSession[];
  activeSupportSessionId: string;
  setActiveSupportSessionId: (id: string) => void;
  editingSessionId: string | null;
  editTitle: string;
  setEditTitle: (title: string) => void;
  handleRenameSession: (id: string) => void;
  cancelEditingSession: () => void;
  handleRenameBlur: (id: string) => void;
  startEditingSession: (id: string, title: string, e: React.MouseEvent) => void;
  handleDeleteSession: (id: string, e: React.MouseEvent) => void;
  setClearConfirmOpen: (open: boolean) => void;
}

export function ChatSidebar({
  theme,
  isSidebarOpen,
  setIsSidebarOpen,
  createNewSession,
  searchQuery,
  setSearchQuery,
  filteredSessions,
  activeSupportSessionId,
  setActiveSupportSessionId,
  editingSessionId,
  editTitle,
  setEditTitle,
  handleRenameSession,
  cancelEditingSession,
  handleRenameBlur,
  startEditingSession,
  handleDeleteSession,
  setClearConfirmOpen,
}: ChatSidebarProps) {
  return (
    <>
      {/* Sidebar backdrop */}
      {isSidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-xs transition-opacity duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          flex flex-col transition-all duration-300 h-full border-r z-40
          fixed inset-y-0 left-0 transform md:relative md:translate-x-0
          ${theme === 'dark' ? 'bg-zinc-950 text-zinc-205 border-zinc-900' : 'bg-zinc-100 text-zinc-800 border-zinc-200'}
          ${isSidebarOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full md:w-16 md:translate-x-0'}
        `}
      >
        <div className={`flex flex-col h-full overflow-hidden ${!isSidebarOpen ? 'w-16 hidden md:flex items-center' : 'w-72'}`}>
          {/* Sidebar Header */}
          <div className={`flex items-center justify-between px-4 py-4 border-b w-full ${theme === 'dark' ? 'border-zinc-900' : 'border-zinc-200'} ${!isSidebarOpen ? 'justify-center px-0' : ''}`}>
            {isSidebarOpen ? (
              <div className="flex items-center gap-2.5">
                <SupportChatLogo className="w-8 h-8" />
                <span className={`font-semibold text-sm tracking-wide ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>
                  Support History
                </span>
              </div>
            ) : (
              <div className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer" onClick={() => setIsSidebarOpen(true)}>
                <SupportChatLogo className="w-7 h-7" />
              </div>
            )}
            {isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${theme === 'dark' ? 'hover:bg-zinc-900 text-zinc-400 hover:text-white' : 'hover:bg-zinc-200 text-zinc-500 hover:text-zinc-900'}`}
              >
                <PanelLeft className="w-4.5 h-4.5" />
              </button>
            )}
          </div>

          {/* New Chat Button */}
          <div className="p-3 w-full flex justify-center flex-shrink-0">
            {isSidebarOpen ? (
              <button
                onClick={() => createNewSession()}
                className={`flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl border transition-all font-medium text-xs active:scale-[0.98] shadow-sm cursor-pointer ${theme === 'dark' ? 'bg-zinc-900 hover:bg-zinc-800 text-white border-zinc-805 hover:border-zinc-700' : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-900 border-zinc-300 hover:border-zinc-400'}`}
              >
                <Plus className="w-4.5 h-4.5 text-indigo-500" />
                <span>New Chat</span>
              </button>
            ) : (
              <button
                onClick={() => createNewSession()}
                className={`p-3 rounded-xl border transition-all flex items-center justify-center active:scale-[0.98] shadow-sm cursor-pointer ${theme === 'dark' ? 'bg-zinc-900 hover:bg-zinc-800 text-white border-zinc-805' : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-900 border-zinc-300'}`}
                title="New Chat"
              >
                <Plus className="w-4.5 h-4.5 text-indigo-500" />
              </button>
            )}
          </div>

          {/* Search chats */}
          {isSidebarOpen ? (
            <div className="px-3 pb-3 w-full flex-shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Search chats..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-9 pr-8 py-2 border text-xs transition-all focus:outline-none rounded-lg ${theme === 'dark' ? 'bg-zinc-900/60 border-zinc-800 focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 text-white placeholder-zinc-500' : 'bg-zinc-200/50 border-zinc-300 focus:border-zinc-400 focus:ring-1 focus:ring-zinc-400 text-zinc-900 placeholder-zinc-500'}`}
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className={`absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-905`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="w-full flex justify-center pb-3 flex-shrink-0">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className={`p-2.5 rounded-xl transition-all cursor-pointer ${theme === 'dark' ? 'hover:bg-zinc-900 text-zinc-400 hover:text-white' : 'hover:bg-zinc-200 text-zinc-505 hover:text-zinc-900'}`}
                title="Search chats"
              >
                <Search className="w-4.5 h-4.5" />
              </button>
            </div>
          )}

          {/* Recent Chat Lists */}
          <div className="flex-1 overflow-y-auto px-2 w-full space-y-1">
            {isSidebarOpen && (
              <div className="px-2 py-1 text-[10px] font-semibold text-zinc-550 uppercase tracking-wider">
                Recent Chats
              </div>
            )}
            {isSidebarOpen ? (
              filteredSessions.length > 0 ? (
                filteredSessions.map((session) => {
                  const isActive = session.id === activeSupportSessionId;
                  const isEditing = session.id === editingSessionId;
                  return (
                    <div
                      key={session.id}
                      onClick={() => !isEditing && setActiveSupportSessionId(session.id)}
                      className={`
                        group flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer
                        ${isActive 
                          ? (theme === 'dark' ? 'bg-indigo-600/20 text-white border-l-2 border-indigo-500' : 'bg-indigo-50 text-indigo-950 border-l-2 border-indigo-600') 
                          : (theme === 'dark' ? 'text-zinc-400 hover:bg-zinc-900 hover:text-white' : 'text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900')
                        }
                      `}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <MessageSquare className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-indigo-400' : 'text-zinc-500'}`} />
                        {isEditing ? (
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleRenameSession(session.id);
                              if (e.key === 'Escape') cancelEditingSession();
                            }}
                            onBlur={() => handleRenameBlur(session.id)}
                            autoFocus
                            className={`border rounded px-1.5 py-0.5 w-full focus:outline-none text-xs ${theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-white border-zinc-300 text-zinc-900'}`}
                            onClick={(e) => e.stopPropagation()}
                          />
                        ) : (
                          <span className="truncate pr-1">{session.title}</span>
                        )}
                      </div>

                      {!isEditing && (
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-1.5">
                          <button
                            onClick={(e) => startEditingSession(session.id, session.title, e)}
                            className={`p-1 rounded transition-colors cursor-pointer ${theme === 'dark' ? 'hover:bg-zinc-850 text-zinc-500 hover:text-white' : 'hover:bg-zinc-200 text-zinc-500 hover:text-zinc-900'}`}
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteSession(session.id, e)}
                            className={`p-1 rounded transition-colors cursor-pointer ${theme === 'dark' ? 'hover:bg-zinc-850 text-zinc-505 hover:text-red-400' : 'hover:bg-zinc-200 text-zinc-505 hover:text-red-650'}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className={`px-3 py-4 text-center text-xs italic ${theme === 'dark' ? 'text-zinc-700' : 'text-zinc-400'}`}>
                  No chats found
                </div>
              )
            ) : (
              filteredSessions.map((session) => {
                const isActive = session.id === activeSupportSessionId;
                return (
                  <button
                    key={session.id}
                    onClick={() => setActiveSupportSessionId(session.id)}
                    className={`
                      w-10 h-10 mx-auto rounded-xl flex items-center justify-center transition-all cursor-pointer mb-2
                      ${isActive ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' : (theme === 'dark' ? 'text-zinc-400 hover:bg-zinc-800 hover:text-white' : 'text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900')}
                    `}
                    title={session.title}
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
                );
              })
            )}
          </div>

          {/* Sidebar Footer */}
          <div className={`p-3 border-t w-full flex flex-col gap-2 flex-shrink-0 ${theme === 'dark' ? 'border-zinc-900' : 'border-zinc-200'} ${!isSidebarOpen ? 'items-center px-0' : ''}`}>
            {isSidebarOpen ? (
              <div className="flex items-center justify-between w-full text-[10px] px-1.5 font-semibold">
                <span className={theme === 'dark' ? 'text-zinc-600' : 'text-zinc-400'}>ShopEase v1.0</span>
                <button 
                  onClick={() => setClearConfirmOpen(true)}
                  className={`hover:underline transition-colors cursor-pointer ${theme === 'dark' ? 'text-zinc-500 hover:text-red-400' : 'text-zinc-500 hover:text-red-650'}`}
                >
                  Clear All
                </button>
              </div>
            ) : (
              <button
                onClick={() => setClearConfirmOpen(true)}
                className={`p-2 rounded-xl transition-all cursor-pointer ${theme === 'dark' ? 'hover:bg-zinc-900 text-zinc-500 hover:text-red-400' : 'hover:bg-zinc-200 text-zinc-550 hover:text-red-650'}`}
                title="Clear All Chats"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
