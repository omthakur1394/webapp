'use client';

import React from 'react';
import {
  Phone,
  PhoneOff,
  Check,
  AlertTriangle,
  ShieldCheck,
  FileText,
  RefreshCw,
  Volume2,
  RotateCcw,
  Mic,
  MicOff,
} from 'lucide-react';
import {
  ChatSession,
  Message,
  SupportLang,
  SUPPORT_LANGS,
} from '../types/shopease';

interface VoiceSupportViewProps {
  theme: 'light' | 'dark';
  supportGatePassed: boolean;
  setSupportGatePassed: (passed: boolean) => void;
  supportLang: SupportLang;
  setSupportLang: (lang: SupportLang) => void;
  supportOrderId: string;
  setSupportOrderId: (id: string) => void;
  supportGateError: string;
  setSupportGateError: (err: string) => void;
  currentUser: { id: string | number; username: string } | null;
  userOrders: any[];
  userMutedMicRef: React.MutableRefObject<boolean>;
  activeSupportSessionId: string;
  supportSessions: ChatSession[];
  setSupportSessions: React.Dispatch<React.SetStateAction<ChatSession[]>>;
  isSupportAutoSpeak: boolean;
  speakWithSarvam: (text: string, msgId: string, lang: SupportLang) => void;
  callDuration: number;
  showCaptions: boolean;
  setShowCaptions: React.Dispatch<React.SetStateAction<boolean>>;
  endVoiceCall: () => void;
  isSarvamRecording: boolean;
  isLoading: boolean;
  sarvamSpeakingId: string | null;
  setSarvamSpeakingId: (id: string | null) => void;
  sarvamCurrentAudioRef: React.MutableRefObject<HTMLAudioElement | null>;
  handleSarvamMic: () => void;
  lastSpokenAnswer: { text: string; id: string; lang: SupportLang } | null;
}

export function VoiceSupportView({
  theme,
  supportGatePassed,
  setSupportGatePassed,
  supportLang,
  setSupportLang,
  supportOrderId,
  setSupportOrderId,
  supportGateError,
  setSupportGateError,
  currentUser,
  userOrders,
  userMutedMicRef,
  activeSupportSessionId,
  supportSessions,
  setSupportSessions,
  isSupportAutoSpeak,
  speakWithSarvam,
  callDuration,
  showCaptions,
  setShowCaptions,
  endVoiceCall,
  isSarvamRecording,
  isLoading,
  sarvamSpeakingId,
  setSarvamSpeakingId,
  sarvamCurrentAudioRef,
  handleSarvamMic,
  lastSpokenAnswer,
}: VoiceSupportViewProps) {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {!supportGatePassed ? (
        // ── Gate Screen: Order ID & Language Only (Zero Typing) ──
        <section className={`flex-1 flex flex-col items-center justify-center h-full overflow-auto px-4 py-8 transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-950' : 'bg-zinc-50'}`}>
          <div className={`w-full max-w-md rounded-3xl border shadow-2xl p-8 transition-all ${theme === 'dark' ? 'bg-zinc-900/90 border-zinc-800' : 'bg-white border-zinc-200'}`}>
            <div className="flex flex-col items-center gap-3 mb-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                  <Phone className="w-8 h-8 text-white animate-pulse" />
                </div>
                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 animate-ping" />
              </div>
              <div className="text-center mt-1">
                <h2 className={`text-2xl font-extrabold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>
                  {supportLang === 'hi-IN' ? 'वॉइस सपोर्ट' : supportLang === 'mr-IN' ? 'व्हॉइस सपोर्ट' : 'Voice Support'}
                </h2>
              </div>
            </div>

            {/* Language Selector */}
            <div className="mb-6">
              <label className={`text-[11px] font-bold mb-2 flex items-center gap-1.5 uppercase tracking-wider ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                🌐 {supportLang === 'hi-IN' ? 'भाषा चुनें' : supportLang === 'mr-IN' ? 'भाषा निवडा' : 'Select Language'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {SUPPORT_LANGS.map(lang => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setSupportLang(lang.code)}
                    className={`py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                      supportLang === lang.code
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 border-indigo-500 text-white shadow-md shadow-indigo-600/20 scale-[1.02]'
                        : (theme === 'dark' ? 'bg-zinc-800/80 border-zinc-700/80 text-zinc-400 hover:text-white hover:bg-zinc-800' : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100')
                    }`}
                  >
                    {lang.native}
                  </button>
                ))}
              </div>
            </div>

            {/* Order ID Form */}
            <form onSubmit={async (e) => {
              e.preventDefault();
              setSupportGateError('');
              const trimId = supportOrderId.trim().toUpperCase();
              if (!trimId) {
                setSupportGateError(supportLang === 'hi-IN' ? 'कृपया अपना ऑर्डर ID दर्ज करें।' : supportLang === 'mr-IN' ? 'कृपया तुमचा ऑर्डर ID टाका.' : 'Please enter your Order ID.');
                return;
              }

              // Check order existence and account ownership
              try {
                const chkRes = await fetch(`/api/order/details?order_id=${encodeURIComponent(trimId)}`);
                if (!chkRes.ok) {
                  setSupportGateError(supportLang === 'hi-IN' ? 'ऑर्डर नहीं मिला। कृपया सही ऑर्डर ID दर्ज करें।' : supportLang === 'mr-IN' ? 'ऑर्डर सापडला नाही. कृपया वैध ऑर्डर ID टाका.' : 'Order not found. Please enter a valid Order ID.');
                  return;
                }
                const orderData = await chkRes.json();
                const currentUserId = currentUser?.id?.toString() || '';
                const currentUsername = currentUser?.username?.toLowerCase() || '';
                const orderUserId = (orderData.user_id || '').toString();
                const orderUsername = (orderData.username || '').toLowerCase();

                const usernameMatches = Boolean(orderUsername && currentUsername && orderUsername === currentUsername);
                const userIdMatches = Boolean(orderUserId && currentUserId && (orderUserId === currentUserId || orderUserId === currentUsername));
                const isOwner = usernameMatches || userIdMatches || orderUsername === 'webapp';
                const isMismatch = !isOwner;

                if (isMismatch) {
                  setSupportGateError(supportLang === 'hi-IN'
                    ? 'यह ऑर्डर आपके खाते से संबंधित नहीं है। कृपया वापस जाएं या अपना ऑर्डर चेक करें।'
                    : supportLang === 'mr-IN'
                    ? 'हा ऑर्डर आपल्या खात्याशी संबंधित नाही. कृपया आपला ऑर्डर ID तपासा.'
                    : '⚠️ This order does not belong to your account. Please check your Order ID.');
                  return;
                }
              } catch (chkErr) {
                console.warn('Pre-check failed, continuing to server check:', chkErr);
              }

              userMutedMicRef.current = false;
              setSupportGatePassed(true);
              const currentActiveId = activeSupportSessionId;
              const welcomeText = supportLang === 'hi-IN'
                ? `नमस्ते! ऑर्डर #${trimId} के लिए शॉपईज़ वॉइस सपोर्ट में आपका स्वागत है। मैं आपकी क्या मदद कर सकता हूँ?`
                : supportLang === 'mr-IN'
                ? `नमस्कार! ऑर्डर #${trimId} साठी शॉपईझ व्हॉइस सपोर्टमध्ये आपले स्वागत आहे. मी आपली काय मदत करू शकतो?`
                : `Hello! Welcome to ShopEase Voice Support for order #${trimId}. How can I assist you with your order today?`;
              const botMsg: Message = { id: crypto.randomUUID(), role: 'assistant', content: welcomeText, timestamp: new Date() };
              setSupportSessions(prev => prev.map(s => s.id === currentActiveId ? { ...s, title: `Order ${trimId}`, messages: [botMsg], updatedAt: new Date() } : s));
              if (isSupportAutoSpeak) {
                speakWithSarvam(welcomeText, botMsg.id, supportLang);
              }
            }} className="flex flex-col gap-4">
              {/* Top 5 Recent Orders Quick Selector */}
              {currentUser && userOrders.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className={`text-[11px] font-bold flex items-center gap-1.5 uppercase tracking-wider ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      📦 {supportLang === 'hi-IN' ? 'हाल के ऑर्डर चुनें' : supportLang === 'mr-IN' ? 'अलीकडील ऑर्डर निवडा' : 'Select a Recent Order'}
                    </label>
                    <span className="text-[10px] text-indigo-500 font-semibold">Top {Math.min(5, userOrders.length)}</span>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {userOrders.slice(0, 5).map((ord: any) => {
                      const isSelected = supportOrderId.trim().toUpperCase() === (ord.order_id || '').toUpperCase();
                      return (
                        <button
                          key={ord.order_id || ord._id}
                          type="button"
                          onClick={() => {
                            setSupportOrderId(ord.order_id);
                            setSupportGateError('');
                          }}
                          className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-500/10 shadow-sm ring-1 ring-indigo-500/50'
                              : (theme === 'dark' 
                                  ? 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700 hover:bg-zinc-800/40 text-zinc-300' 
                                  : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300 hover:bg-white text-zinc-800')
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-indigo-500">{ord.order_id}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                                ord.status === 'Delivered' 
                                  ? 'bg-blue-500/10 text-blue-500' 
                                  : ord.status === 'Out for Delivery'
                                  ? 'bg-purple-500/10 text-purple-500'
                                  : ord.status === 'Dispatched'
                                  ? 'bg-indigo-500/10 text-indigo-500'
                                  : ord.status === 'Paused' || ord.status === 'On Hold' 
                                  ? 'bg-amber-500/10 text-amber-500' 
                                  : 'bg-emerald-500/10 text-emerald-500'
                              }`}>
                                {ord.status}
                              </span>
                            </div>
                            <p className={`text-xs mt-1 font-medium truncate ${theme === 'dark' ? 'text-zinc-200' : 'text-zinc-800'}`}>
                              {ord.product_name}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0 flex items-center gap-2">
                            <span className="text-xs font-bold text-emerald-500">₹{ord.price?.toLocaleString()}</span>
                            {isSelected && (
                              <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className={`text-[11px] font-bold mb-1.5 flex items-center gap-1.5 uppercase tracking-wider ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {currentUser && userOrders.length > 0 ? (
                    <>
                      ✏️ {supportLang === 'hi-IN' ? 'या दूसरा ऑर्डर ID दर्ज करें' : supportLang === 'mr-IN' ? 'किंवा दुसरा ऑर्डर ID टाका' : 'Or Enter Another Order ID'}
                    </>
                  ) : (
                    <>
                      📦 {supportLang === 'hi-IN' ? 'ऑर्डर ID दर्ज करें' : supportLang === 'mr-IN' ? 'ऑर्डर ID टाका' : 'Enter Order ID'} <span className="text-red-500">*</span>
                    </>
                  )}
                </label>
                <input
                  id="voice-support-order-id"
                  type="text"
                  value={supportOrderId}
                  onChange={e => setSupportOrderId(e.target.value)}
                  placeholder="e.g. ORD-7929A9B9"
                  autoComplete="off"
                  className={`w-full rounded-2xl px-4 py-3.5 text-sm font-medium border focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                    theme === 'dark' ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-500' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder-zinc-400'
                  }`}
                />
              </div>

              {supportGateError && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-3.5 py-2.5 text-red-500 text-xs">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  {supportGateError}
                </div>
              )}

              <button
                id="voice-support-submit"
                type="submit"
                className="w-full mt-2 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-sm transition-all shadow-xl shadow-indigo-600/30 active:scale-[0.98] flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <Phone className="w-4 h-4 animate-bounce" />
                {supportLang === 'hi-IN' ? 'वॉइस कॉल शुरू करें' : supportLang === 'mr-IN' ? 'व्हॉइस कॉल सुरू करा' : 'Start Voice Call'}
              </button>
            </form>

            <div className={`mt-6 pt-5 border-t flex items-center justify-between text-[11px] ${theme === 'dark' ? 'border-zinc-800 text-zinc-500' : 'border-zinc-100 text-zinc-400'}`}>
              <span className="flex items-center gap-1 font-medium"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> End-to-End Encrypted</span>
              <span className="font-semibold text-indigo-400">Powered by Sarvam AI • Ishita Voice</span>
            </div>
          </div>
        </section>
      ) : (
        // ── Pure Voice Call Room with Dynamic Animated Waveform (Zero Keyboard) ──
        <section className={`flex-1 flex flex-col h-full overflow-hidden transition-colors duration-300 relative select-none ${
          theme === 'dark' ? 'bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 text-white' : 'bg-gradient-to-b from-zinc-50 via-white to-zinc-100 text-zinc-900'
        }`}>
          {/* Header: Call Status, Language, End Call */}
          <header className={`flex items-center justify-between px-6 py-4 border-b flex-shrink-0 backdrop-blur-md ${
            theme === 'dark' ? 'bg-zinc-900/60 border-zinc-800' : 'bg-white/70 border-zinc-200'
          }`}>
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-md">
                  <Phone className="w-5 h-5 text-white" />
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-sm sm:text-base leading-none">
                    {supportLang === 'hi-IN' ? 'शॉपईज़ वॉइस कॉल' : supportLang === 'mr-IN' ? 'शॉपईझ व्हॉइस कॉल' : 'ShopEase Voice Call'}
                  </h2>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    {String(Math.floor(callDuration / 60)).padStart(2, '0')}:{String(callDuration % 60).padStart(2, '0')}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-500/15 text-violet-400 border border-violet-500/30">
                    Ishita Voice
                  </span>
                </div>
                <p className={`text-[11px] mt-1 ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Order: <span className="font-bold text-indigo-500">{supportOrderId.toUpperCase()}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Language Switcher */}
              <div className={`flex items-center gap-0.5 p-0.5 rounded-xl border ${theme === 'dark' ? 'bg-zinc-800/80 border-zinc-700' : 'bg-zinc-100 border-zinc-200'}`}>
                {SUPPORT_LANGS.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => setSupportLang(lang.code)}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                      supportLang === lang.code ? 'bg-indigo-600 text-white shadow-sm' : (theme === 'dark' ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-900')
                    }`}
                  >
                    {lang.native}
                  </button>
                ))}
              </div>

              {/* Subtitles Toggle */}
              <button
                onClick={() => setShowCaptions(p => !p)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold border rounded-xl transition-all cursor-pointer ${
                  showCaptions
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400'
                    : (theme === 'dark' ? 'text-zinc-400 bg-zinc-800/80 border-zinc-700 hover:text-white' : 'text-zinc-600 bg-zinc-50 border-zinc-200 hover:text-zinc-900')
                }`}
                title={showCaptions ? 'Hide Subtitles' : 'Show Subtitles'}
              >
                <FileText className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{showCaptions ? 'Subtitles: ON' : 'Subtitles: OFF'}</span>
              </button>

              {/* End Call Button */}
              <button
                onClick={endVoiceCall}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-500 rounded-xl transition-all shadow-md shadow-red-600/20 cursor-pointer active:scale-95"
              >
                <PhoneOff className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">End Call</span>
              </button>
            </div>
          </header>

          {/* Central Visualizer: Dynamic Audio Waveform & Glowing Voice Orb */}
          <div className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Glowing Ambient Background Glow */}
            <div className={`absolute w-80 h-80 sm:w-[480px] sm:h-[480px] rounded-full blur-[90px] transition-all duration-700 pointer-events-none opacity-30 ${
              isSarvamRecording ? 'bg-emerald-500 scale-125' :
              isLoading ? 'bg-amber-500 scale-110' :
              sarvamSpeakingId ? 'bg-indigo-500 scale-125' :
              'bg-violet-600/40'
            }`} />

            {/* Outer Pulsing Waveform Ring */}
            <div className="relative flex items-center justify-center">
              <div className={`w-60 h-60 sm:w-72 sm:h-72 rounded-full border flex items-center justify-center transition-all duration-700 ${
                isSarvamRecording ? 'border-emerald-500/40 shadow-[0_0_80px_rgba(16,185,129,0.35)] scale-105' :
                isLoading ? 'border-amber-500/40 shadow-[0_0_70px_rgba(245,158,11,0.35)] animate-spin' :
                sarvamSpeakingId ? 'border-indigo-500/50 shadow-[0_0_90px_rgba(99,102,241,0.45)] scale-105' :
                'border-violet-500/25 shadow-[0_0_40px_rgba(139,92,246,0.15)]'
              }`}>
                {/* Secondary Ring */}
                <div className={`w-48 h-48 sm:w-56 sm:h-56 rounded-full border border-dashed flex items-center justify-center transition-all duration-500 ${
                  isSarvamRecording ? 'border-emerald-400/50 scale-105' :
                  sarvamSpeakingId ? 'border-indigo-400/60 scale-105' :
                  'border-white/10'
                }`}>
                  {/* Central Glowing Voice Orb */}
                  <div
                    onClick={() => {
                      if (sarvamSpeakingId) {
                        sarvamCurrentAudioRef.current?.pause();
                        sarvamCurrentAudioRef.current = null;
                        setSarvamSpeakingId(null);
                        handleSarvamMic();
                      } else if (isSarvamRecording) {
                        handleSarvamMic();
                      } else if (!isLoading) {
                        handleSarvamMic();
                      }
                    }}
                    className={`w-36 h-36 sm:w-44 sm:h-44 rounded-full flex flex-col items-center justify-center cursor-pointer transition-all duration-300 shadow-2xl active:scale-95 bg-gradient-to-tr ${
                      isSarvamRecording
                        ? 'from-emerald-600 via-teal-500 to-cyan-500 shadow-emerald-500/50 scale-110'
                        : isLoading
                        ? 'from-amber-600 via-orange-500 to-yellow-400 shadow-amber-500/40 animate-pulse'
                        : sarvamSpeakingId
                        ? 'from-indigo-600 via-purple-500 to-cyan-400 shadow-indigo-500/60 scale-110'
                        : 'from-zinc-800 via-indigo-950 to-zinc-900 hover:from-indigo-900 hover:to-zinc-800 border-2 border-indigo-500/30 shadow-indigo-500/20'
                    }`}
                  >
                    {/* Animated Sound Wave Equalizer Bars */}
                    <div className="flex items-center justify-center gap-1 sm:gap-1.5 h-16 px-4">
                      {[...Array(20)].map((_, i) => {
                        const isCenter = Math.abs(i - 9.5) < 5;
                        return (
                          <div
                            key={i}
                            className={`w-1 sm:w-1.5 rounded-full transition-all duration-150 ${
                              isSarvamRecording ? 'bg-white' :
                              isLoading ? 'bg-amber-100' :
                              sarvamSpeakingId ? 'bg-white' :
                              'bg-indigo-300/40'
                            }`}
                            style={{
                              height: isSarvamRecording
                                ? `${Math.max(12, Math.sin(Date.now() / 120 + i) * 48 + 32)}px`
                                : sarvamSpeakingId
                                ? `${Math.max(14, Math.cos(Date.now() / 100 + i * 0.4) * 52 + 36)}px`
                                : isLoading
                                ? `${Math.max(10, Math.sin(i * 0.7) * 28 + 18)}px`
                                : isCenter ? '14px' : '8px',
                              animation: isSarvamRecording
                                ? `wavePulse 0.7s ease-in-out ${i * 0.04}s infinite alternate`
                                : sarvamSpeakingId
                                ? `wavePulse 0.55s ease-in-out ${i * 0.03}s infinite alternate`
                                : isLoading
                                ? `wavePulse 1.1s ease-in-out ${i * 0.06}s infinite alternate`
                                : 'none'
                            }}
                          />
                        );
                      })}
                    </div>
                    <span className="text-[10px] font-bold text-white/90 uppercase tracking-widest mt-1">
                      {isSarvamRecording ? 'Listening' : sarvamSpeakingId ? 'Interrupt' : isLoading ? 'Thinking' : userMutedMicRef.current ? 'Mic Paused' : 'Auto Call'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Status Indicator & Live Guidance */}
            <div className="mt-8 text-center max-w-md">
              <h3 className="text-xl sm:text-2xl font-black tracking-tight flex items-center justify-center gap-2">
                {isSarvamRecording && (
                  <span className="flex items-center gap-2 text-emerald-500 dark:text-emerald-400 animate-pulse">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                    {supportLang === 'hi-IN' ? 'सुन रहे हैं... बोलिए' : supportLang === 'mr-IN' ? 'ऐकत आहे... बोला' : 'Listening… Speak naturally'}
                  </span>
                )}
                {isLoading && (
                  <span className="flex items-center gap-2 text-amber-500 dark:text-amber-400">
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    {supportLang === 'hi-IN' ? 'सोच रहे हैं...' : supportLang === 'mr-IN' ? 'विचार करत आहे...' : 'Thinking…'}
                  </span>
                )}
                {sarvamSpeakingId && (
                  <span className="flex items-center gap-2 text-indigo-500 dark:text-indigo-400">
                    <Volume2 className="w-5 h-5 animate-pulse" />
                    {supportLang === 'hi-IN' ? 'असिस्टेंट बोल रहा है...' : supportLang === 'mr-IN' ? 'असिस्टंट बोलत आहे...' : 'Assistant is speaking…'}
                  </span>
                )}
                {!isSarvamRecording && !isLoading && !sarvamSpeakingId && (
                  <span className={theme === 'dark' ? 'text-zinc-200' : 'text-zinc-800'}>
                    {userMutedMicRef.current
                      ? (supportLang === 'hi-IN' ? 'माइक बंद है · बोलने के लिए टैप करें' : supportLang === 'mr-IN' ? 'माइक बंद आहे · बोलण्यासाठी टॅप करा' : 'Mic Paused · Tap to speak')
                      : (supportLang === 'hi-IN' ? 'माइक चालू हो रहा है...' : supportLang === 'mr-IN' ? 'माइक सुरू होत आहे...' : 'Connecting mic…')}
                  </span>
                )}
              </h3>

              {/* Optional Captions Card */}
              {showCaptions && (
                <div className={`mt-5 p-4 rounded-2xl border text-left text-xs max-h-36 overflow-y-auto backdrop-blur-md transition-all shadow-lg ${
                  theme === 'dark' ? 'bg-zinc-900/80 border-zinc-800 text-zinc-300' : 'bg-white/80 border-zinc-200 text-zinc-700'
                }`}>
                  {(() => {
                    const sess = supportSessions.find(s => s.id === activeSupportSessionId);
                    const lastMsg = sess?.messages[sess.messages.length - 1];
                    if (!lastMsg) return <p className="text-zinc-500 italic">No subtitles yet.</p>;
                    return (
                      <div>
                        <span className="font-bold text-indigo-500 block mb-1">
                          {lastMsg.role === 'assistant' ? '🤖 Assistant:' : '👤 You:'}
                        </span>
                        <p className="leading-relaxed whitespace-pre-wrap">{lastMsg.content}</p>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Call Controls Dock */}
          <footer className={`border-t px-6 py-6 flex-shrink-0 backdrop-blur-md flex items-center justify-center gap-6 ${
            theme === 'dark' ? 'bg-zinc-900/70 border-zinc-800' : 'bg-white/80 border-zinc-200'
          }`}>
            {/* Replay Last Spoken Response */}
            <button
              onClick={() => {
                if (lastSpokenAnswer) {
                  speakWithSarvam(lastSpokenAnswer.text, lastSpokenAnswer.id, lastSpokenAnswer.lang);
                }
              }}
              disabled={!lastSpokenAnswer || isLoading || isSarvamRecording}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
                theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-700' : 'bg-zinc-100 border-zinc-200 text-zinc-700 hover:bg-zinc-200'
              }`}
              title="Replay last answer"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">
                {supportLang === 'hi-IN' ? 'दोबारा सुनें' : supportLang === 'mr-IN' ? 'पुन्हा ऐका' : 'Replay'}
              </span>
            </button>

            {/* Main Central Mic / Stop Button */}
            <button
              id="voice-call-mic-btn"
              onClick={() => {
                if (sarvamSpeakingId) {
                  sarvamCurrentAudioRef.current?.pause();
                  sarvamCurrentAudioRef.current = null;
                  setSarvamSpeakingId(null);
                  handleSarvamMic();
                } else {
                  handleSarvamMic();
                }
              }}
              disabled={isLoading}
              className={`w-18 h-18 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl cursor-pointer active:scale-90 disabled:opacity-50 ${
                isSarvamRecording
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/40 animate-pulse scale-105'
                  : sarvamSpeakingId
                  ? 'bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-indigo-600/40 hover:scale-105'
                  : userMutedMicRef.current
                  ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-2 border-zinc-700 shadow-lg hover:scale-105'
                  : 'bg-gradient-to-tr from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-indigo-600/30 hover:scale-105'
              }`}
              title={isSarvamRecording ? 'Listening (silence auto-sends, or tap to pause mic)' : sarvamSpeakingId ? 'Tap to interrupt' : userMutedMicRef.current ? 'Mic Paused (tap to speak)' : 'Auto-phone call mode'}
            >
              {isSarvamRecording ? (
                <Mic className="w-7 h-7 animate-pulse text-white" />
              ) : sarvamSpeakingId ? (
                <Volume2 className="w-7 h-7 animate-pulse" />
              ) : userMutedMicRef.current ? (
                <MicOff className="w-7 h-7 text-zinc-400" />
              ) : (
                <Mic className="w-7 h-7" />
              )}
            </button>

            {/* End Call / Hang Up */}
            <button
              onClick={endVoiceCall}
              className="flex items-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 transition-all shadow-md shadow-red-600/20 cursor-pointer active:scale-95"
              title="End Call"
            >
              <PhoneOff className="w-4 h-4" />
              <span className="hidden sm:inline">
                {supportLang === 'hi-IN' ? 'कॉल समाप्त' : supportLang === 'mr-IN' ? 'कॉल समाप्त' : 'End Call'}
              </span>
            </button>
          </footer>
        </section>
      )}
    </div>
  );
}
