'use client';

import React from 'react';
import {
  Search,
  X,
  Truck,
  Sun,
  Moon,
  ShoppingBag,
  Inbox,
  Menu,
} from 'lucide-react';
import { BrandIconLogo } from './Logos';

interface NavbarProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeView: 'shop' | 'chat' | 'voice-support' | 'grievance';
  setActiveView: (view: 'shop' | 'chat' | 'voice-support' | 'grievance') => void;
  setIsChatOpen: (open: boolean) => void;
  productSearchQuery: string;
  setProductSearchQuery: (q: string) => void;
  sarvamCurrentAudioRef: React.MutableRefObject<HTMLAudioElement | null>;
  setSarvamSpeakingId: (id: string | null) => void;
  setSupportGatePassed: (passed: boolean) => void;
  setSupportOrderId: (id: string) => void;
  setSupportFirstMsg: (msg: string) => void;
  setSupportGateError: (err: string) => void;
  currentUser: { id: string | number; username: string; email?: string } | null;
  fetchUserOrders: (userId: string, username: string) => void;
  fetchUserAddresses: (userId: string, username: string) => void;
  fetchUserInbox: (email: string, username: string) => void;
  activeAccountTab: 'orders' | 'addresses';
  setActiveAccountTab: (tab: 'orders' | 'addresses') => void;
  isAccountModalOpen: boolean;
  setIsAccountModalOpen: (open: boolean) => void;
  setIsInboxModalOpen: (open: boolean) => void;
  setIsAuthModalOpen: (open: boolean) => void;
  setAuthError: (err: string | null) => void;
  setToastMessage: (msg: string) => void;
  cartCount: number;
  walletBalance: number | null;
  handleLogout: () => void;
  selectedNavTab: string;
  setSelectedNavTab: (tab: string) => void;
  isCategoryDropdownOpen: boolean;
  setIsCategoryDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  salesInputRef: React.RefObject<HTMLInputElement | null>;
}

const DROPDOWN_ITEMS = [
  { label: 'Electronics', value: 'Electronics' },
  { label: 'Fashion', value: 'Fashion' },
  { label: 'Laptops', value: 'Laptops' },
  { label: 'Monitors', value: 'Monitors' },
  { label: 'Keyboards & Mice', value: 'Keyboards & Mice' },
  { label: 'PC Components', value: 'PC Components' },
  { label: 'Mobiles', value: 'Mobiles' },
  { label: 'Networking', value: 'Networking' },
  { label: 'Accessories', value: 'Accessories' },
  { label: 'More category', value: 'All' },
];

const NAV_ITEMS = [
  { label: 'All category', value: 'All', isDropdown: true, icon: <Menu className="w-4 h-4 mr-1.5" /> },
  { label: 'Hot offers', value: 'Hot offers' },
  { label: 'Gift boxes', value: 'Gift boxes' },
  { label: 'Sales Agent', value: 'Sales Agent' },
];

export function Navbar({
  theme,
  toggleTheme,
  activeView,
  setActiveView,
  setIsChatOpen,
  productSearchQuery,
  setProductSearchQuery,
  sarvamCurrentAudioRef,
  setSarvamSpeakingId,
  setSupportGatePassed,
  setSupportOrderId,
  setSupportFirstMsg,
  setSupportGateError,
  currentUser,
  fetchUserOrders,
  fetchUserAddresses,
  fetchUserInbox,
  activeAccountTab,
  setActiveAccountTab,
  isAccountModalOpen,
  setIsAccountModalOpen,
  setIsInboxModalOpen,
  setIsAuthModalOpen,
  setAuthError,
  setToastMessage,
  cartCount,
  walletBalance,
  handleLogout,
  selectedNavTab,
  setSelectedNavTab,
  isCategoryDropdownOpen,
  setIsCategoryDropdownOpen,
  selectedCategory,
  setSelectedCategory,
  salesInputRef,
}: NavbarProps) {
  return (
    <>
      {/* Premium E-Commerce Header */}
      <header className={`sticky top-0 z-30 border-b px-6 py-4 flex items-center justify-between flex-shrink-0 transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-900/90 border-zinc-800 backdrop-blur-md' : 'bg-white/90 border-zinc-200 backdrop-blur-md'}`}>
        <div className="flex items-center gap-3">
          <div onClick={() => { setActiveView('shop'); setIsChatOpen(false); }} className="cursor-pointer">
            <BrandIconLogo className="w-9 h-9 hover:scale-105 transition-transform" />
          </div>
          <div onClick={() => { setActiveView('shop'); setIsChatOpen(false); }} className="cursor-pointer">
            <h1 className={`font-bold text-sm sm:text-base leading-none tracking-tight ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>
              ShopEase
            </h1>
            <span className="text-[10px] text-zinc-500 font-medium">Digital Storefront</span>
          </div>
        </div>

        {/* Catalog Search Input */}
        {activeView === 'shop' && (
          <div className="relative max-w-xs sm:max-w-md w-full mx-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              id="product-search-input"
              type="text"
              placeholder="Search products by name, specs or tags..."
              value={productSearchQuery}
              onChange={(e) => setProductSearchQuery(e.target.value)}
              className={`w-full pl-9 pr-8 py-2 border text-xs transition-all focus:outline-none rounded-xl ${
                theme === 'dark' 
                  ? 'bg-zinc-950 border-zinc-800 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 text-white placeholder-zinc-600' 
                  : 'bg-zinc-100 border-zinc-200 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 text-zinc-900 placeholder-zinc-400'
              }`}
            />
            {productSearchQuery && (
              <button 
                onClick={() => setProductSearchQuery('')}
                className={`absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* View Switcher and Shopping Cart */}
        <div className="flex items-center gap-4">
          <div className="flex bg-zinc-200/60 dark:bg-zinc-800 p-1 rounded-xl">
            <button
              onClick={() => {
                setIsChatOpen(false);
                setActiveView('shop');
              }}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeView === 'shop'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              Shop
            </button>
            <button
              onClick={() => {
                if (sarvamCurrentAudioRef.current) {
                  sarvamCurrentAudioRef.current.pause();
                  sarvamCurrentAudioRef.current = null;
                  setSarvamSpeakingId(null);
                }
                setIsChatOpen(false);
                setActiveView('chat');
              }}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeView === 'chat'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              Support Chat
            </button>
            <button
              id="nav-voice-support"
              onClick={() => {
                setIsChatOpen(false);
                setSupportGatePassed(false);
                setSupportOrderId('');
                setSupportFirstMsg('');
                setSupportGateError('');
                setActiveView('voice-support');
              }}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                activeView === 'voice-support'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              🎤 Voice Support
            </button>
            <button
              id="nav-track-orders"
              onClick={() => {
                if (currentUser) {
                  fetchUserOrders(currentUser.id.toString(), currentUser.username);
                  setActiveAccountTab('orders');
                  setIsAccountModalOpen(true);
                } else {
                  setToastMessage('Please sign in to track your orders');
                  setIsAuthModalOpen(true);
                }
              }}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                isAccountModalOpen && activeAccountTab === 'orders'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              Track Orders
            </button>
          </div>

          {/* Proper Dark / Light Mode Switcher */}
          <button
            id="header-theme-toggle"
            onClick={toggleTheme}
            className={`p-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border text-xs font-semibold ${
              theme === 'dark'
                ? 'bg-zinc-900 border-zinc-800 hover:bg-zinc-850 text-amber-300 shadow-xs'
                : 'bg-zinc-100 border-zinc-200 hover:bg-zinc-200/80 text-zinc-700 shadow-xs'
            }`}
            title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden md:inline text-[11px] font-bold">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span className="hidden md:inline text-[11px] font-bold">Dark</span>
              </>
            )}
          </button>

          <div className="relative p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
            <ShoppingBag className="w-4.5 h-4.5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-indigo-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-zinc-900">
                {cartCount}
              </span>
            )}
          </div>

          {/* Auth Controls */}
          {currentUser ? (
            <div className="flex items-center gap-2.5 border-l pl-3 dark:border-zinc-800 border-zinc-200">
              {walletBalance !== null && (
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-lg border ${
                  theme === 'dark'
                    ? 'bg-zinc-800/80 border-zinc-700 text-zinc-300'
                    : 'bg-zinc-100 border-zinc-200 text-zinc-650'
                }`}>
                  💳 Wallet: ₹{walletBalance.toLocaleString('en-IN')}
                </span>
              )}
              <span className={`text-xs font-semibold max-w-[120px] truncate ${theme === 'dark' ? 'text-zinc-200' : 'text-zinc-700'}`}>
                Hi, {currentUser.username}
              </span>
              <button
                onClick={() => {
                  if (currentUser) {
                    fetchUserAddresses(currentUser.id.toString(), currentUser.username);
                    fetchUserOrders(currentUser.id.toString(), currentUser.username);
                  }
                  setIsAccountModalOpen(true);
                }}
                className={`text-[11px] font-semibold px-2 py-1 rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                  theme === 'dark'
                    ? 'border-zinc-700 hover:border-zinc-600 hover:bg-zinc-800 text-zinc-300'
                    : 'border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 text-zinc-600'
                }`}
              >
                My Account
              </button>
              <button
                onClick={() => {
                  if (currentUser) {
                    fetchUserInbox(currentUser.email || '', currentUser.username);
                  }
                  setIsInboxModalOpen(true);
                }}
                className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  theme === 'dark'
                    ? 'border-indigo-700/60 bg-indigo-950/40 text-indigo-300 hover:bg-indigo-900/60'
                    : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                }`}
              >
                <Inbox className="w-3.5 h-3.5" />
                <span>Grievance Inbox</span>
              </button>
              <button
                id="auth-logout-btn"
                onClick={handleLogout}
                className="text-[11px] font-semibold text-red-500 hover:text-red-400 cursor-pointer transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              id="auth-login-trigger-btn"
              onClick={() => {
                setAuthError(null);
                setIsAuthModalOpen(true);
              }}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all shadow-md shadow-indigo-600/15 active:scale-[0.98] whitespace-nowrap ml-1.5"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Category Sub-header Navigation Bar - Full Width Fluid Container */}
      {activeView === 'shop' && (
        <nav className={`relative px-4 sm:px-6 lg:px-10 xl:px-12 py-2 border-b flex items-center gap-4.5 select-none transition-colors duration-300 z-30 ${
          theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-800'
        }`}>
          {NAV_ITEMS.map((item) => {
            const isActive = selectedNavTab === item.label;
            if (item.isDropdown) {
              return (
                <div key={item.label} className="relative">
                  <button
                    id="all-categories-dropdown-btn"
                    onClick={() => setIsCategoryDropdownOpen(prev => !prev)}
                    className={`flex items-center gap-1.5 text-[13px] font-semibold transition-all duration-150 border px-2.5 py-1.5 rounded cursor-pointer whitespace-nowrap outline-none select-none ${
                      isCategoryDropdownOpen
                        ? (theme === 'dark' ? 'border-zinc-700 bg-zinc-850 text-white' : 'border-zinc-300 bg-zinc-100 text-zinc-950')
                        : (theme === 'dark' ? 'border-transparent text-zinc-350 hover:text-white hover:bg-zinc-800' : 'border-transparent text-zinc-650 hover:text-zinc-950 hover:bg-zinc-100')
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    <span className="text-[10px] text-zinc-400 ml-0.5 select-none">▼</span>
                  </button>

                  {/* Vertical Category Dropdown Menu */}
                  {isCategoryDropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-40 cursor-default" onClick={() => setIsCategoryDropdownOpen(false)} />
                      <div 
                        id="vertical-category-dropdown"
                        className={`absolute left-0 mt-2 w-56 rounded-xl border shadow-xl z-50 py-1.5 transition-all duration-150 ${
                          theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
                        }`}
                      >
                        {DROPDOWN_ITEMS.map((opt) => (
                          <button
                            id={`dropdown-item-${opt.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                            key={opt.label}
                            onClick={() => {
                              setSelectedCategory(opt.value);
                              setSelectedNavTab('All category');
                              setIsCategoryDropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors duration-150 hover:bg-indigo-600 hover:text-white cursor-pointer ${
                              selectedCategory === opt.value
                                ? (theme === 'dark' ? 'bg-zinc-800 text-white border-l-2 border-indigo-500' : 'bg-indigo-50 text-indigo-700 border-l-2 border-indigo-600')
                                : 'text-zinc-600 dark:text-zinc-305'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            }

            return (
              <button
                id={`cat-tab-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                key={item.label}
                onClick={() => {
                  setSelectedNavTab(item.label);
                  if (item.label === 'Sales Agent' || item.label === 'Customer Service') {
                    setIsChatOpen(true);
                    setToastMessage("Sales Agent chat widget opened!");
                    setTimeout(() => {
                      salesInputRef.current?.focus();
                    }, 150);
                  } else {
                    setSelectedCategory(item.value);
                  }
                }}
                className={`flex items-center gap-1.5 text-[13px] transition-all duration-150 border rounded px-2.5 py-1.5 cursor-pointer whitespace-nowrap outline-none select-none ${
                  isActive
                    ? 'border-indigo-600 text-indigo-600 bg-indigo-50/20 dark:border-indigo-500 dark:text-indigo-400 font-bold'
                    : 'border-transparent text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 font-semibold'
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
}
