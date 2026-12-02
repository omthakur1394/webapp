'use client';

import React from 'react';
import { X, Eye, EyeOff } from 'lucide-react';

interface AuthModalProps {
  theme: 'light' | 'dark';
  authTab: 'signin' | 'signup';
  setAuthTab: (tab: 'signin' | 'signup') => void;
  authUsername: string;
  setAuthUsername: (val: string) => void;
  authEmail: string;
  setAuthEmail: (val: string) => void;
  authPassword: string;
  setAuthPassword: (val: string) => void;
  authError: string | null;
  setAuthError: (val: string | null) => void;
  authLoading: boolean;
  showPassword: boolean;
  setShowPassword: React.Dispatch<React.SetStateAction<boolean>>;
  handleLogin: (e: React.FormEvent) => void;
  handleRegister: (e: React.FormEvent) => void;
  onClose: () => void;
}

export function AuthModal({
  theme,
  authTab,
  setAuthTab,
  authUsername,
  setAuthUsername,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authError,
  setAuthError,
  authLoading,
  showPassword,
  setShowPassword,
  handleLogin,
  handleRegister,
  onClose,
}: AuthModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn animate-duration-200">
      <div
        id="auth-modal"
        className={`border rounded-2xl max-w-md w-full p-6 shadow-2xl transition-all duration-200 relative ${
          theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        <button
          id="close-auth-modal-btn"
          onClick={onClose}
          className={`absolute top-4 right-4 p-1.5 rounded-lg transition-colors cursor-pointer ${
            theme === 'dark' ? 'hover:bg-zinc-800 text-zinc-400 hover:text-white' : 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex border-b mb-6 dark:border-zinc-800 border-zinc-150">
          <button
            id="auth-tab-signin-btn"
            type="button"
            onClick={() => {
              setAuthTab('signin');
              setAuthError(null);
              setShowPassword(false);
            }}
            className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
              authTab === 'signin'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-zinc-450 hover:text-zinc-500'
            }`}
          >
            Sign In
          </button>
          <button
            id="auth-tab-signup-btn"
            type="button"
            onClick={() => {
              setAuthTab('signup');
              setAuthError(null);
              setShowPassword(false);
            }}
            className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
              authTab === 'signup'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-zinc-450 hover:text-zinc-500'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={authTab === 'signin' ? handleLogin : handleRegister} className="space-y-4">
          {authError && (
            <div className="p-3 bg-red-950/20 border border-red-900/40 text-red-400 rounded-lg text-xs font-semibold leading-relaxed">
              {authError}
            </div>
          )}

          {authTab === 'signup' && (
            <div>
              <label className={`block text-xs font-bold mb-1.5 ${theme === 'dark' ? 'text-zinc-300' : 'text-zinc-700'}`}>Username</label>
              <input
                id="auth-username-input"
                type="text"
                required
                value={authUsername}
                onChange={(e) => setAuthUsername(e.target.value)}
                placeholder="Enter your username"
                className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600 ${
                  theme === 'dark' ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-600' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder-zinc-400'
                }`}
              />
            </div>
          )}

          <div>
            <label className={`block text-xs font-bold mb-1.5 ${theme === 'dark' ? 'text-zinc-300' : 'text-zinc-700'}`}>Email Address</label>
            <input
              id="auth-email-input"
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              placeholder="Enter your email address"
              className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600 ${
                theme === 'dark' ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-600' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder-zinc-400'
              }`}
            />
          </div>

          <div>
            <label className={`block text-xs font-bold mb-1.5 ${theme === 'dark' ? 'text-zinc-300' : 'text-zinc-700'}`}>Password</label>
            <div className="relative">
              <input
                id="auth-password-input"
                type={showPassword ? 'text' : 'password'}
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Enter your password"
                className={`w-full pl-3 pr-10 py-2 text-xs border rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600 ${
                  theme === 'dark' ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-600' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder-zinc-400'
                }`}
              />
              <button
                id="toggle-auth-password-visibility-btn"
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            id="auth-submit-btn"
            type="submit"
            disabled={authLoading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer mt-2"
          >
            {authLoading ? 'Please wait...' : authTab === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
