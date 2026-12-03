'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Menu,
  Sun,
  Moon,
  RefreshCw,
  X,
  Bot,
  User,
  Check,
  Copy,
  ArrowDown,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { SupportChatLogo, SalesAgentLogo } from './Logos';
import { ChatOrderTracker } from './ChatOrderTracker';
import {
  ChatSession,
  SHOW_CHAT_IMAGES,
  getMatchedProductsFromText,
} from '../types/shopease';

interface ChatWindowProps {
  isDrawerMode?: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  salesSessions: ChatSession[];
  setSalesSessions: React.Dispatch<React.SetStateAction<ChatSession[]>>;
  supportSessions: ChatSession[];
  setSupportSessions: React.Dispatch<React.SetStateAction<ChatSession[]>>;
  activeSalesSessionId: string;
  activeSupportSessionId: string;
  salesInputValue: string;
  setSalesInputValue: (val: string) => void;
  supportInputValue: string;
  setSupportInputValue: (val: string) => void;
  isSalesLoading: boolean;
  isSupportLoading: boolean;
  salesInputRef: React.RefObject<HTMLInputElement | null>;
  supportInputRef: React.RefObject<HTMLInputElement | null>;
  handleSendMessage: (text: string, isDrawerMode?: boolean) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleResetSession: () => void;
  setIsChatOpen: (open: boolean) => void;
  chatContainerRef: React.RefObject<HTMLDivElement | null>;
  handleScroll: () => void;
  handledPromptIds: Record<string, 'approved' | 'rejected'>;
  setHandledPromptIds: React.Dispatch<React.SetStateAction<Record<string, 'approved' | 'rejected'>>>;
  triggerChatRazorpayPayment: (pName: string, pPrice: number, isDrawer?: boolean, sessionId?: string) => void;
  copyToClipboard: (text: string, id: string) => void;
  copiedId: string | null;
  formatTime: (date: Date) => string;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  showScrollButton: boolean;
  scrollToBottom: () => void;
  currentUser: { id: string | number; username: string } | null;
  userOrders: any[];
  handleMicClick: (isDrawerMode?: boolean) => void;
  isListening: boolean;
}

export function ChatWindow({
  isDrawerMode = false,
  theme,
  toggleTheme,
  salesSessions,
  setSalesSessions,
  supportSessions,
  setSupportSessions,
  activeSalesSessionId,
  activeSupportSessionId,
  salesInputValue,
  setSalesInputValue,
  supportInputValue,
  setSupportInputValue,
  isSalesLoading,
  isSupportLoading,
  salesInputRef,
  supportInputRef,
  handleSendMessage,
  isSidebarOpen,
  setIsSidebarOpen,
  handleResetSession,
  setIsChatOpen,
  chatContainerRef,
  handleScroll,
  handledPromptIds,
  setHandledPromptIds,
  triggerChatRazorpayPayment,
  copyToClipboard,
  copiedId,
  formatTime,
  messagesEndRef,
  showScrollButton,
  scrollToBottom,
  currentUser,
  userOrders,
  handleMicClick,
  isListening,
}: ChatWindowProps) {
  const currentSessions = isDrawerMode ? salesSessions : supportSessions;
  const currentActiveId = isDrawerMode ? activeSalesSessionId : activeSupportSessionId;
  const currentActiveSession = currentSessions.find(s => s.id === currentActiveId);
  const messages = currentActiveSession ? currentActiveSession.messages : [];
  const hasOrderInSession = messages.some(m => /ORD-[A-Z0-9]{8}/i.test(m.content));
  const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');

  const currentInputValue = isDrawerMode ? salesInputValue : supportInputValue;
  const setCurrentInputValue = isDrawerMode ? setSalesInputValue : setSupportInputValue;
  const currentIsLoading = isDrawerMode ? isSalesLoading : isSupportLoading;
  const currentInputRef = isDrawerMode ? salesInputRef : supportInputRef;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(currentInputValue, isDrawerMode);
  };

  return (
    <section className={`flex-1 flex flex-col h-full overflow-hidden relative min-h-0 transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-900' : 'bg-white'}`}>
      {/* Header */}
      <header className={`flex items-center justify-between px-6 py-4 border-b flex-shrink-0 transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-150'}`}>
        <div className="flex items-center gap-3">
          {/* Toggle Sidebar Button (Only if not in drawer mode) */}
          {!isDrawerMode && (
            <button
              onClick={() => setIsSidebarOpen(prev => !prev)}
              className={`p-2 rounded-lg transition-all cursor-pointer mr-1
                ${theme === 'dark' ? 'hover:bg-zinc-800 text-zinc-450 hover:text-white' : 'hover:bg-zinc-100 text-zinc-650 hover:text-zinc-900'}
                ${isSidebarOpen ? 'md:hidden' : 'flex'}
              `}
              title="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="relative">
            {isDrawerMode ? (
              <SalesAgentLogo className="w-10 h-10 drop-shadow-sm" />
            ) : (
              <SupportChatLogo className="w-10 h-10 drop-shadow-sm" />
            )}
            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white animate-pulse"></span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className={`font-semibold text-sm md:text-base leading-none ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>
                {isDrawerMode ? 'Personal Sales Agent' : 'ShopEase Support System'}
              </h2>
              <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border ${theme === 'dark' ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/40' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                Online
              </span>
            </div>
            <p className={`text-[11px] mt-1 ${theme === 'dark' ? 'text-zinc-455' : 'text-zinc-505'}`}>
              {isDrawerMode 
                ? 'Find products, get recommendations, & place orders' 
                : 'Ask order, shipping, & sizing questions'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-all cursor-pointer flex items-center justify-center ${theme === 'dark' ? 'hover:bg-zinc-800 text-zinc-400 hover:text-white' : 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'}`}
            title={theme === 'dark' ? "Switch to light theme" : "Switch to dark theme"}
          >
            {theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
          </button>

          {/* Reset Chat Control */}
          <button
            onClick={handleResetSession}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-lg transition-all active:scale-[0.98] cursor-pointer ${theme === 'dark' ? 'text-zinc-300 hover:text-white bg-zinc-850 hover:bg-zinc-800 border-zinc-700' : 'text-zinc-660 hover:text-zinc-900 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200'}`}
            title="Reset Current Chat Session"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          {isDrawerMode && (
            <button
              id="close-chat-drawer-btn"
              onClick={() => setIsChatOpen(false)}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${theme === 'dark' ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-100 text-zinc-600'}`}
              title="Close chat drawer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Scrollable Chat Area */}
      <div 
        ref={chatContainerRef}
        onScroll={handleScroll}
        className={`flex-1 overflow-y-auto px-4 py-6 md:p-6 space-y-5 relative min-h-0 transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-950/40' : 'bg-zinc-55/30'}`}
      >
        <div className="max-w-4xl mx-auto w-full space-y-5">
        {messages.map((message, messageIdx) => {
          const isBot = message.role === 'assistant';
          
          let orderIdMatch: string | null = null;
          if (isBot && isDrawerMode) {
            const regex = /\b(ORD-[A-Z0-9]+)\b/i;
            const match = message.content.match(regex);
            if (match && /successfully placed|order.*placed|has been.*placed/i.test(message.content)) {
              orderIdMatch = match[1];
            }
          }

          return (
            <div
              key={message.id}
              className={`flex gap-3 transition-all duration-300 animate-fadeIn ${
                isDrawerMode ? 'max-w-[95%]' : 'max-w-[85%] sm:max-w-[80%]'
              } ${
                isBot ? 'mr-auto' : 'ml-auto flex-row-reverse'
              }`}
            >
              {/* Avatar Icon */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 select-none text-xs font-semibold ${
                  isBot 
                    ? (theme === 'dark' ? 'bg-zinc-805 border border-zinc-705 text-zinc-400' : 'bg-zinc-100 border border-zinc-200 text-zinc-600')
                    : 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/10'
                }`}
              >
                {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>

              {/* Message Bubble Column */}
              <div className="flex flex-col gap-1 group max-w-full">
                <div
                  className={`relative px-4 py-3 rounded-2xl text-[13.5px] sm:text-sm leading-relaxed shadow-sm ${
                    isBot
                      ? message.content.includes('⚠️')
                        ? (theme === 'dark' ? 'bg-amber-950/25 border border-amber-500/40 text-amber-200 rounded-tl-none' : 'bg-amber-50 border border-amber-300 text-amber-900 rounded-tl-none')
                        : (theme === 'dark' ? 'bg-zinc-800 border border-zinc-700 text-zinc-200 rounded-tl-none' : 'bg-white border border-zinc-200 text-zinc-800 rounded-tl-none')
                      : 'bg-indigo-600 text-white rounded-tr-none font-medium shadow-md shadow-indigo-600/20'
                  }`}
                >
                  {isBot ? (
                    <div className="markdown-body">
                      <ReactMarkdown
                        components={{
                          ul: ({ node, ...props }) => <ul className="space-y-1.5 my-2.5 list-disc pl-5" {...props} />,
                          ol: ({ node, ...props }) => <ol className="space-y-1.5 my-2.5 list-decimal pl-5" {...props} />,
                          li: ({ node, ...props }) => <li className={`pl-0.5 leading-relaxed text-[13.5px] sm:text-sm ${theme === 'dark' ? 'text-zinc-300' : 'text-zinc-700'}`} {...props} />,
                          p: ({ node, ...props }) => <p className={`mb-2.5 last:mb-0 leading-relaxed text-[13.5px] sm:text-sm ${theme === 'dark' ? 'text-zinc-200' : 'text-zinc-800'}`} {...props} />,
                          strong: ({ node, ...props }) => <strong className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-zinc-950'}`} {...props} />,
                          code: ({ node, ...props }) => (
                            <code className={`px-1.5 py-0.5 rounded font-mono text-xs border ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-indigo-400' : 'bg-zinc-105 border-zinc-205 text-indigo-700'}`} {...props} />
                          ),
                          a: ({ node, ...props }) => (
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`font-medium underline underline-offset-2 transition-colors inline-flex items-center gap-0.5 ${theme === 'dark' ? 'text-indigo-400 hover:text-indigo-305' : 'text-indigo-600 hover:text-indigo-805'}`}
                              {...props}
                            />
                          ),
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>

                      {/* Product Image Cards Gallery (Toggled by SHOW_CHAT_IMAGES) */}
                      {isDrawerMode && SHOW_CHAT_IMAGES && getMatchedProductsFromText(message.content).length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3 pt-2.5 border-t border-zinc-200 dark:border-zinc-800">
                          {getMatchedProductsFromText(message.content).map((prod) => (
                            <div 
                              key={prod.id} 
                              className={`flex items-center gap-2.5 p-2 rounded-xl border text-left max-w-[230px] shadow-xs transition-all hover:scale-[1.02] ${
                                theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
                              }`}
                            >
                              <img 
                                src={prod.image_url} 
                                alt={prod.name} 
                                className="w-11 h-11 rounded-lg object-cover flex-shrink-0 border border-zinc-200 dark:border-zinc-800"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80';
                                }}
                              />
                              <div className="overflow-hidden min-w-0">
                                <h4 className={`text-[11px] font-bold truncate leading-tight ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>{prod.name}</h4>
                                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 block mt-0.5">₹{prod.price.toLocaleString('en-IN')}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {orderIdMatch && (
                        <ChatOrderTracker orderId={orderIdMatch} theme={theme} />
                      )}

                      {/* Human Confirmation Actions (Approve / Reject) — Only for Sales Agent Checkout */}
                      {(() => {
                        if (!isDrawerMode) return null;
                        if (handledPromptIds[message.id]) return null;
                        if (messageIdx < messages.length - 1) return null;
                        if (message.content.includes('has been Placed') || message.content.includes('has been placed') || message.content.includes('Order ID:')) {
                          return null;
                        }

                        const isConfirmPrompt =
                          message.content.includes('⚠️') ||
                          message.content.toLowerCase().includes('confirm if you would like to place') ||
                          message.content.toLowerCase().includes('confirm and place your order') ||
                          (message.content.toLowerCase().includes('confirm') && message.content.toLowerCase().includes('place the order'));
                        
                        if (!isConfirmPrompt) return null;

                        return (
                          <div className="mt-3 pt-2.5 border-t border-zinc-200 dark:border-zinc-700/60 flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                setHandledPromptIds(prev => ({ ...prev, [message.id]: 'approved' }));
                                const prodMatch = message.content.match(/order for (?:the )?\*\*?([^*?]+?)\*\*?(?: for ₹?([\d,]+))?/i);
                                const pName = prodMatch ? prodMatch[1].trim() : 'Requested Product';
                                const pPrice = prodMatch && prodMatch[2] ? parseInt(prodMatch[2].replace(/,/g, ''), 10) : 1799;
                                triggerChatRazorpayPayment(pName, pPrice, isDrawerMode, currentActiveId);
                              }}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer active:scale-95 transition-all"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setHandledPromptIds(prev => ({ ...prev, [message.id]: 'rejected' }));
                                handleSendMessage("cancel", isDrawerMode);
                              }}
                              className="px-4 py-2 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-xl text-xs font-semibold cursor-pointer active:scale-95 transition-all"
                            >
                              Reject
                            </button>
                          </div>
                        );
                      })()}
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap text-[13.5px] sm:text-sm leading-relaxed">{message.content}</p>
                  )}

                  {/* Copy Button */}
                  <button
                    onClick={() => copyToClipboard(message.content, message.id)}
                    className={`absolute top-1 right-1 p-1 border rounded opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 cursor-pointer ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-800 text-zinc-500 hover:text-zinc-200' : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-500 hover:text-zinc-800'}`}
                    title="Copy to clipboard"
                  >
                    {copiedId === message.id ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>

                  {message.isError && lastUserMessage && (
                    <button
                      onClick={() => {
                        const setter = isDrawerMode ? setSalesSessions : setSupportSessions;
                        setter(prev => prev.map(s => {
                          if (s.id === currentActiveId) {
                            return {
                              ...s,
                              messages: s.messages.filter(m => m.id !== message.id)
                            };
                          }
                          return s;
                        }));
                        handleSendMessage(lastUserMessage.content, isDrawerMode);
                      }}
                      className={`mt-2.5 flex items-center gap-1.5 px-3 py-1 border rounded-lg text-[10px] font-semibold transition-all active:scale-[0.98] w-fit cursor-pointer ${theme === 'dark' ? 'bg-red-950/20 hover:bg-red-950/40 text-red-400 border-red-900/40' : 'bg-red-50 hover:bg-red-105 text-red-750 border border-red-200'}`}
                    >
                      <RefreshCw className="w-3 h-3" />
                      Retry Query
                    </button>
                  )}
                </div>

                {/* Timestamp */}
                <span className={`text-[9px] font-medium px-1 flex items-center gap-1 ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-400'} ${isBot ? 'justify-start' : 'justify-end'}`}>
                  {formatTime(message.timestamp)}
                </span>
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {currentIsLoading && (
          <div className="flex gap-3 max-w-[75%] mr-auto animate-fadeIn">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border ${theme === 'dark' ? 'bg-zinc-800 border-zinc-705 text-zinc-400' : 'bg-zinc-100 border-zinc-200 text-zinc-600'}`}>
              <Bot className="w-4 h-4" />
            </div>
            <div className="flex flex-col gap-1">
              <div className={`border px-4 py-2.5 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5 h-8 ${theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-zinc-200' : 'bg-white border-zinc-200 text-zinc-800'}`}>
                <span className={`w-1.5 h-1.5 rounded-full animate-bounce ${theme === 'dark' ? 'bg-zinc-500' : 'bg-zinc-400'}`} style={{ animationDelay: '0ms' }}></span>
                <span className={`w-1.5 h-1.5 rounded-full animate-bounce ${theme === 'dark' ? 'bg-zinc-500' : 'bg-zinc-400'}`} style={{ animationDelay: '150ms' }}></span>
                <span className={`w-1.5 h-1.5 rounded-full animate-bounce ${theme === 'dark' ? 'bg-zinc-500' : 'bg-zinc-400'}`} style={{ animationDelay: '300ms' }}></span>
              </div>
              <span className={`text-[9px] px-1 ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-400'}`}>
                {isDrawerMode ? 'Sales Assistant is typing...' : 'Support Assistant is typing...'}
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Scroll Button */}
      {showScrollButton && (
        <button
          onClick={() => scrollToBottom()}
          className={`absolute bottom-24 right-6 p-2.5 rounded-full border shadow-lg transition-all hover:scale-105 active:scale-95 animate-bounce z-20 flex items-center justify-center cursor-pointer ${theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-indigo-400 hover:text-indigo-305' : 'bg-white border-zinc-200 text-indigo-600 hover:text-indigo-800'}`}
        >
          <ArrowDown className="w-4.5 h-4.5" />
        </button>
      )}

      {/* Input Zone */}
      <footer className={`border-t px-4 py-4 md:px-6 flex-shrink-0 transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'}`}>
        <div className="max-w-4xl mx-auto w-full">
          {/* Top 5 Recent Orders Quick Selector in Support Chat (disappears once an order is selected or passed) */}
          {!isDrawerMode && currentUser && userOrders.length > 0 && !hasOrderInSession && !/ORD-[A-Z0-9]{8}/i.test(currentInputValue) && (
            <div className="mb-2.5 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none transition-all">
              <span className={`text-[10px] font-bold uppercase tracking-wider flex-shrink-0 flex items-center gap-1 ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-400'}`}>
                📦 Orders:
              </span>
              {userOrders.slice(0, 5).map((ord: any) => (
                <button
                  key={ord.order_id || ord._id}
                  type="button"
                  onClick={() => {
                    setCurrentInputValue(`${ord.order_id} `);
                    currentInputRef.current?.focus();
                  }}
                  className={`flex-shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 ${
                    theme === 'dark'
                      ? 'bg-zinc-800/80 border-zinc-700/80 hover:bg-zinc-700 hover:border-zinc-600 text-zinc-300'
                      : 'bg-zinc-100 border-zinc-200 hover:bg-zinc-200 hover:border-zinc-300 text-zinc-700'
                  }`}
                  title={`Click to insert ${ord.order_id}`}
                >
                  <span className="font-mono font-bold text-indigo-500">{ord.order_id}</span>
                  <span className="max-w-[120px] truncate">{ord.product_name}</span>
                  <span className="text-[10px] font-bold text-emerald-500">₹{ord.price?.toLocaleString()}</span>
                </button>
              ))}
            </div>
          )}
          <form onSubmit={handleFormSubmit} className="flex gap-2">
            <input
              ref={currentInputRef}
              id={isDrawerMode ? "sales-chat-input" : "support-chat-input"}
              type="text"
              value={currentInputValue}
              onChange={(e) => setCurrentInputValue(e.target.value)}
              maxLength={1000}
              placeholder={currentIsLoading ? "Please wait..." : isDrawerMode ? "Ask your Sales Assistant anything..." : "Ask ShopEase support anything..."}
              disabled={currentIsLoading}
              className={`flex-1 focus:ring-1 text-sm transition-all focus:outline-none disabled:opacity-60 rounded-xl px-4 py-3 ${theme === 'dark' ? 'bg-zinc-950 border-zinc-800 focus:border-indigo-600 focus:ring-indigo-600 text-white placeholder-zinc-550' : 'bg-zinc-50 border-zinc-200 focus:border-indigo-600 focus:ring-indigo-600 text-zinc-900 placeholder-zinc-400'}`}
            />

            <button
              type="button"
              onClick={() => handleMicClick(isDrawerMode)}
              disabled={currentIsLoading}
              className={`px-3.5 rounded-xl border transition-all flex items-center justify-center cursor-pointer active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed
                ${isListening 
                  ? 'bg-red-600 hover:bg-red-500 text-white border-red-500 animate-pulse' 
                  : (theme === 'dark' ? 'bg-zinc-800 hover:bg-zinc-750 text-zinc-300 border-zinc-700' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-650 border-zinc-200')
                }
              `}
              title={isListening ? "Listening... click to stop" : "Speak to type"}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <button
              type="submit"
              disabled={!currentInputValue.trim() || currentIsLoading}
              className={`px-4.5 rounded-xl transition-all duration-205 flex items-center justify-center shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:shadow-none cursor-pointer ${theme === 'dark' ? 'bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 text-white disabled:text-zinc-500' : 'bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-100 text-white disabled:text-zinc-400'}`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <p className={`text-[9px] mt-2 text-center flex items-center justify-between px-1 ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-400'}`}>
            <span className="flex items-center gap-0.5 text-indigo-600 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> SSL Shield Active
            </span>
            <span>{currentInputValue.length} / 1000 characters</span>
          </p>
        </div>
      </footer>
    </section>
  );
}
