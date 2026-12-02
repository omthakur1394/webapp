'use client';

import React from 'react';
import { Trash2, RefreshCw } from 'lucide-react';

interface ConfirmModalsProps {
  theme: 'light' | 'dark';
  deleteConfirmSessionId: string | null;
  setDeleteConfirmSessionId: (id: string | null) => void;
  executeDeleteSession: (id: string) => void;
  clearConfirmOpen: boolean;
  setClearConfirmOpen: (open: boolean) => void;
  onClearAllHistory: () => void;
  resetConfirmOpen: boolean;
  setResetConfirmOpen: (open: boolean) => void;
  executeResetSession: () => void;
}

export function ConfirmModals({
  theme,
  deleteConfirmSessionId,
  setDeleteConfirmSessionId,
  executeDeleteSession,
  clearConfirmOpen,
  setClearConfirmOpen,
  onClearAllHistory,
  resetConfirmOpen,
  setResetConfirmOpen,
  executeResetSession,
}: ConfirmModalsProps) {
  return (
    <>
      {deleteConfirmSessionId && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn animate-duration-200">
          <div className={`border rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center transform scale-100 transition-all duration-200 ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900'}`}>
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mx-auto mb-4 border border-red-500/25">
              <Trash2 className="w-5.5 h-5.5" />
            </div>
            <h3 className={`font-semibold text-base mb-2 ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>Delete Chat Session?</h3>
            <p className={`text-xs leading-relaxed mb-6 font-normal ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Are you sure you want to delete this chat session? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setDeleteConfirmSessionId(null)}
                className={`px-4 py-2 rounded-lg text-xs font-medium transition-all active:scale-[0.98] cursor-pointer ${theme === 'dark' ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-105 hover:bg-zinc-200 text-zinc-650'}`}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (deleteConfirmSessionId) {
                    executeDeleteSession(deleteConfirmSessionId);
                    setDeleteConfirmSessionId(null);
                  }
                }}
                className="px-4 py-2 bg-red-650 hover:bg-red-500 text-white rounded-lg text-xs font-medium transition-all active:scale-[0.98] cursor-pointer shadow-md shadow-red-600/15"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {clearConfirmOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn animate-duration-200">
          <div className={`border rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center transform scale-100 transition-all duration-200 ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900'}`}>
            <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mx-auto mb-4 border border-red-500/25">
              <Trash2 className="w-5.5 h-5.5" />
            </div>
            <h3 className={`font-semibold text-base mb-2 ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>Clear All Chat History?</h3>
            <p className={`text-xs leading-relaxed mb-6 font-normal ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Are you sure you want to clear all your chat sessions? This will permanently delete all conversation history.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setClearConfirmOpen(false)}
                className={`px-4 py-2 rounded-lg text-xs font-medium transition-all active:scale-[0.98] cursor-pointer ${theme === 'dark' ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-650'}`}
              >
                Cancel
              </button>
              <button
                onClick={onClearAllHistory}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-medium transition-all active:scale-[0.98] cursor-pointer shadow-md shadow-red-600/15"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {resetConfirmOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn animate-duration-200">
          <div className={`border rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center transform scale-100 transition-all duration-200 ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900'}`}>
            <div className="w-12 h-12 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-4 border border-indigo-500/25">
              <RefreshCw className="w-5.5 h-5.5" />
            </div>
            <h3 className={`font-semibold text-base mb-2 ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>Reset Chat Session?</h3>
            <p className={`text-xs leading-relaxed mb-6 font-normal ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Are you sure you want to reset the current chat session? This will clear the messages in this conversation.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setResetConfirmOpen(false)}
                className={`px-4 py-2 rounded-lg text-xs font-medium transition-all active:scale-[0.98] cursor-pointer ${theme === 'dark' ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-305' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-650'}`}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  executeResetSession();
                  setResetConfirmOpen(false);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition-all active:scale-[0.98] cursor-pointer shadow-md shadow-indigo-600/15"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
