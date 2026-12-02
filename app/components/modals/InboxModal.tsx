'use client';

import React from 'react';
import { Inbox, X, AlertTriangle, RefreshCw, Check, Clock } from 'lucide-react';

interface InboxModalProps {
  theme: 'light' | 'dark';
  currentUser: { id: number; username: string; email: string; token: string } | null;
  isInboxLoading: boolean;
  userTickets: any[];
  onClose: () => void;
  onOpenAuth: () => void;
}

export function InboxModal({
  theme,
  currentUser,
  isInboxLoading,
  userTickets,
  onClose,
  onOpenAuth,
}: InboxModalProps) {
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn">
      <div className={`border rounded-2xl max-w-3xl w-full p-7 shadow-2xl relative max-h-[85vh] flex flex-col ${
        theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900'
      }`}>
        <div className={`flex items-center justify-between pb-4 border-b ${
          theme === 'dark' ? 'border-zinc-800' : 'border-zinc-200'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${
              theme === 'dark'
                ? 'bg-indigo-600/15 border-indigo-500/25 text-indigo-400'
                : 'bg-indigo-50 border-indigo-200 text-indigo-600'
            }`}>
              <Inbox className="w-6 h-6" />
            </div>
            <div>
              <h3 className={`font-bold text-lg leading-snug ${
                theme === 'dark' ? 'text-white' : 'text-zinc-900'
              }`}>📫 My Grievance & Support Inbox</h3>
              <p className={`text-xs mt-0.5 ${
                theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'
              }`}>Track your complaint status and read official officer response notes</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              theme === 'dark'
                ? 'hover:bg-zinc-800 text-zinc-400 hover:text-white'
                : 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
          {!currentUser ? (
            <div className="text-center py-10 space-y-3">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
              <p className={`text-sm ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>Please sign in to your ShopEase account to view your grievance inbox.</p>
              <button
                onClick={onOpenAuth}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl cursor-pointer shadow-md"
              >
                Sign In Now
              </button>
            </div>
          ) : isInboxLoading ? (
            <div className={`flex items-center justify-center py-12 gap-2 text-sm ${
              theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'
            }`}>
              <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
              <span>Loading your grievance responses...</span>
            </div>
          ) : userTickets.length === 0 ? (
            <div className={`text-center py-12 border border-dashed rounded-2xl p-6 ${
              theme === 'dark' ? 'border-zinc-800 bg-zinc-900/40' : 'border-zinc-300 bg-zinc-50'
            }`}>
              <Check className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className={`text-sm font-bold mb-1 ${
                theme === 'dark' ? 'text-white' : 'text-zinc-900'
              }`}>No Active Grievances or Support Complaints</p>
              <p className={`text-xs max-w-sm mx-auto ${
                theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'
              }`}>
                You have zero open support complaints. If you experience an order delivery or missing item issue, contact Support Chat!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {userTickets.map((item, idx) => {
                const isResolved = item.status === 'Resolved' || item.status === 'Refunded';
                return (
                  <div key={item._id || idx} className={`p-4.5 rounded-xl border space-y-3 transition-all ${
                    theme === 'dark'
                      ? 'border-zinc-800 bg-zinc-950/70'
                      : 'border-zinc-200 bg-zinc-50/80 shadow-xs hover:border-zinc-300'
                  }`}>
                    <div className={`flex items-start justify-between gap-3 border-b pb-3 ${
                      theme === 'dark' ? 'border-zinc-800' : 'border-zinc-200'
                    }`}>
                      <div className="space-y-0.5">
                        <span className={`font-mono text-xs font-bold tracking-wide ${
                          theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
                        }`}>
                          Ticket / Order ID: #{item.order_id || item._id?.toString().slice(0, 10)}
                        </span>
                        {item.product_name && (
                          <p className={`text-xs font-semibold leading-snug mt-0.5 ${
                            theme === 'dark' ? 'text-white' : 'text-zinc-900'
                          }`}>{item.product_name} (₹{Number(item.price || 0).toLocaleString('en-IN')})</p>
                        )}
                        <p className={`text-[11px] font-medium ${
                          theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'
                        }`}>{new Date(item.created_at || Date.now()).toLocaleString()}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 flex-shrink-0 ${
                        isResolved
                          ? theme === 'dark'
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-250 shadow-xs'
                          : theme === 'dark'
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                            : 'bg-amber-50 text-amber-800 border-amber-250 shadow-xs'
                      }`}>
                        {isResolved ? <Check className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                        {item.status || 'Under Investigation'}
                      </span>
                    </div>

                    <p className={`text-xs leading-relaxed font-medium ${
                      theme === 'dark' ? 'text-zinc-200' : 'text-zinc-700'
                    }`}>
                      <strong className={theme === 'dark' ? 'text-white' : 'text-zinc-900'}>Issue Filed:</strong> {item.message || 'Order support ticket.'}
                    </p>

                    {item.officer_response ? (
                      <div className={`p-3.5 rounded-xl text-xs space-y-1.5 border ${
                        theme === 'dark'
                          ? 'bg-indigo-950/50 border-indigo-800/50 text-indigo-200'
                          : 'bg-indigo-50/80 border-indigo-200 text-indigo-950'
                      }`}>
                        <div className={`flex items-center justify-between text-xs font-bold ${
                          theme === 'dark' ? 'text-indigo-400' : 'text-indigo-700'
                        }`}>
                          <span>💬 Official Officer Response ({item.last_handled_by || 'Grievance Desk'}):</span>
                        </div>
                        <p className={`text-xs leading-relaxed font-medium ${
                          theme === 'dark' ? 'text-indigo-200' : 'text-indigo-900'
                        }`}>
                          {item.officer_response}
                        </p>
                      </div>
                    ) : (
                      <div className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                        theme === 'dark'
                          ? 'bg-zinc-900 border-zinc-800 text-zinc-300'
                          : 'bg-amber-50/60 border-amber-200 text-amber-900'
                      }`}>
                        <Clock className="w-4 h-4 text-amber-500 flex-shrink-0 animate-spin" />
                        <span>Assigned to Level {item.escalation_level || 1} Grievance Officer. Response pending within 24 hours.</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={`pt-4 border-t flex justify-end ${
          theme === 'dark' ? 'border-zinc-800' : 'border-zinc-200'
        }`}>
          <button
            onClick={onClose}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              theme === 'dark'
                ? 'bg-zinc-800 hover:bg-zinc-700 text-white'
                : 'bg-zinc-900 hover:bg-zinc-800 text-white shadow-md'
            }`}
          >
            Close Inbox
          </button>
        </div>
      </div>
    </div>
  );
}
