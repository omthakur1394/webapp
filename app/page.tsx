'use client';

import React, { useState, useEffect } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { SalesAgentLogo } from './components/Logos';
import productsData from './data/products.json';
import { Product } from './types/shopease';
import { AccountModal } from './components/modals/AccountModal';
import { AuthModal } from './components/modals/AuthModal';
import { CheckoutModal } from './components/modals/CheckoutModal';
import { ConfirmModals } from './components/modals/ConfirmModals';
import { InboxModal } from './components/modals/InboxModal';
import { LoginScreen } from './components/LoginScreen';
import { Navbar } from './components/Navbar';
import { ChatSidebar } from './components/ChatSidebar';
import { ChatWindow } from './components/ChatWindow';
import { VoiceSupportView } from './components/VoiceSupportView';
import { ShopView } from './components/ShopView';
import { useAccountAndOrders } from './hooks/useAccountAndOrders';
import { useChatSessions } from './hooks/useChatSessions';
import { useVoiceSupport } from './hooks/useVoiceSupport';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeView, setActiveView] = useState<'shop' | 'chat' | 'voice-support' | 'grievance'>('shop');

  // Storefront & Drawer UI states
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [drawerWidth, setDrawerWidth] = useState(520);
  const [isResizingDrawer, setIsResizingDrawer] = useState(false);
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedNavTab, setSelectedNavTab] = useState('All');
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);
  const [priceFilter, setPriceFilter] = useState<string>('all');
  const [minPriceInput, setMinPriceInput] = useState<string>('');
  const [maxPriceInput, setMaxPriceInput] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const account = useAccountAndOrders({ setToastMessage });

  const chat = useChatSessions({
    currentUser: account.currentUser,
    savedAddresses: account.savedAddresses,
    setToastMessage,
    setIsAuthModalOpen: account.setIsAuthModalOpen,
    setPlacedOrderId: account.setPlacedOrderId,
    setPlacedOrderDetailsId: account.setPlacedOrderDetailsId,
    setCartCount: account.setCartCount,
    fetchUserOrders: account.fetchUserOrders,
    fetchWalletBalance: account.fetchWalletBalance,
    setActiveView,
    isChatOpen,
    setIsChatOpen,
  });

  const voice = useVoiceSupport({
    activeView,
    currentUser: account.currentUser,
    supportSessions: chat.supportSessions,
    setSupportSessions: chat.setSupportSessions,
    activeSupportSessionId: chat.activeSupportSessionId,
    isLoading: chat.isLoading,
    setIsLoading: chat.setIsLoading,
    inputValue: chat.inputValue,
    setInputValue: chat.setInputValue,
    inputRef: chat.inputRef,
    cleanCitation: chat.cleanCitation,
    setToastMessage,
  });

  // Load initial session, theme, and chat history on mount
  useEffect(() => {
    setMounted(true);
    account.loadSavedUser();

    const savedTheme = localStorage.getItem('shopease_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
    }

    chat.loadInitialSessions();
  }, []);

  // Save theme selection to localStorage and synchronize document root class & color scheme
  useEffect(() => {
    localStorage.setItem('shopease_theme', theme);
    if (typeof document !== 'undefined') {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
        document.documentElement.style.colorScheme = 'dark';
      } else {
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
        document.documentElement.style.colorScheme = 'light';
      }
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Reset pagination visibleCount when filters or search change
  useEffect(() => {
    setVisibleCount(24);
  }, [selectedCategory, productSearchQuery, priceFilter, minPriceInput, maxPriceInput]);

  // Auto fade out toast notifications
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Auto focus chat input field when drawer opens
  useEffect(() => {
    if (isChatOpen) {
      const timer = setTimeout(() => {
        chat.inputRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isChatOpen]);

  // Mouse Drag Resizer logic for Chat Drawer sidebar width
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizingDrawer) return;
      const newWidth = window.innerWidth - e.clientX;
      const clampedWidth = Math.max(340, Math.min(newWidth, window.innerWidth - 80));
      setDrawerWidth(clampedWidth);
    };

    const handleMouseUp = () => {
      setIsResizingDrawer(false);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };

    if (isResizingDrawer) {
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'ew-resize';
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizingDrawer]);

  // Storefront Filtering Logic
  const filteredProducts = (productsData as Product[]).filter(product => {
    if (selectedCategory !== 'All') {
      if (selectedCategory === 'Hot offers') {
        if (product.price >= 4000) return false;
      } else if (selectedCategory === 'Gift boxes') {
        if (product.category !== 'Accessories' && product.category !== 'Fashion') return false;
      } else if (product.category !== selectedCategory) {
        return false;
      }
    }

    if (priceFilter === 'under-2k') {
      if (product.price >= 2000) return false;
    } else if (priceFilter === '2k-5k') {
      if (product.price < 2000 || product.price > 5000) return false;
    } else if (priceFilter === '5k-10k') {
      if (product.price < 5000 || product.price > 10000) return false;
    } else if (priceFilter === '10k-20k') {
      if (product.price < 10000 || product.price > 20000) return false;
    } else if (priceFilter === 'over-20k') {
      if (product.price < 20000) return false;
    } else if (priceFilter === 'custom') {
      const min = parseFloat(minPriceInput);
      const max = parseFloat(maxPriceInput);
      if (!isNaN(min) && product.price < min) return false;
      if (!isNaN(max) && product.price > max) return false;
    }

    const query = productSearchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      Object.values(product.specs).some(val => typeof val === 'string' && val.toLowerCase().includes(query))
    );
  });

  const renderChatWindow = (isDrawerMode = false) => (
    <ChatWindow
      isDrawerMode={isDrawerMode}
      theme={theme}
      toggleTheme={toggleTheme}
      salesSessions={chat.salesSessions}
      setSalesSessions={chat.setSalesSessions}
      supportSessions={chat.supportSessions}
      setSupportSessions={chat.setSupportSessions}
      activeSalesSessionId={chat.activeSalesSessionId}
      activeSupportSessionId={chat.activeSupportSessionId}
      salesInputValue={chat.salesInputValue}
      setSalesInputValue={chat.setSalesInputValue}
      supportInputValue={chat.supportInputValue}
      setSupportInputValue={chat.setSupportInputValue}
      isSalesLoading={chat.isSalesLoading}
      isSupportLoading={chat.isSupportLoading}
      salesInputRef={chat.salesInputRef}
      supportInputRef={chat.supportInputRef}
      handleSendMessage={chat.handleSendMessage}
      isSidebarOpen={chat.isSidebarOpen}
      setIsSidebarOpen={chat.setIsSidebarOpen}
      handleResetSession={chat.handleResetSession}
      setIsChatOpen={setIsChatOpen}
      chatContainerRef={chat.chatContainerRef}
      handleScroll={chat.handleScroll}
      handledPromptIds={chat.handledPromptIds}
      setHandledPromptIds={chat.setHandledPromptIds}
      triggerChatRazorpayPayment={chat.triggerChatRazorpayPayment}
      copyToClipboard={chat.copyToClipboard}
      copiedId={chat.copiedId}
      formatTime={chat.formatTime}
      messagesEndRef={chat.messagesEndRef}
      showScrollButton={chat.showScrollButton}
      scrollToBottom={chat.scrollToBottom}
      currentUser={account.currentUser}
      userOrders={account.userOrders}
      handleMicClick={chat.handleMicClick}
      isListening={chat.isListening}
    />
  );

  if (!mounted) {
    return (
      <div className={`min-h-screen w-full flex items-center justify-center transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-950 text-zinc-400' : 'bg-zinc-50 text-zinc-500'}`}>
        <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!account.currentUser) {
    return (
      <LoginScreen
        theme={theme}
        toggleTheme={toggleTheme}
        authTab={account.authTab}
        setAuthTab={account.setAuthTab}
        authError={account.authError}
        setAuthError={account.setAuthError}
        showPassword={account.showPassword}
        setShowPassword={account.setShowPassword}
        authUsername={account.authUsername}
        setAuthUsername={account.setAuthUsername}
        authEmail={account.authEmail}
        setAuthEmail={account.setAuthEmail}
        authPassword={account.authPassword}
        setAuthPassword={account.setAuthPassword}
        authLoading={account.authLoading}
        handleLogin={account.handleLogin}
        handleRegister={account.handleRegister}
      />
    );
  }

  return (
    <main className={`flex flex-col font-sans transition-colors duration-300 ${
      activeView === 'shop' ? 'min-h-screen' : 'h-screen max-h-screen overflow-hidden'
    } ${theme === 'dark' ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>

      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        activeView={activeView}
        setActiveView={setActiveView}
        setIsChatOpen={setIsChatOpen}
        productSearchQuery={productSearchQuery}
        setProductSearchQuery={setProductSearchQuery}
        sarvamCurrentAudioRef={voice.sarvamCurrentAudioRef}
        setSarvamSpeakingId={voice.setSarvamSpeakingId}
        setSupportGatePassed={voice.setSupportGatePassed}
        setSupportOrderId={voice.setSupportOrderId}
        setSupportFirstMsg={voice.setSupportFirstMsg}
        setSupportGateError={voice.setSupportGateError}
        currentUser={account.currentUser}
        fetchUserOrders={account.fetchUserOrders}
        fetchUserAddresses={account.fetchUserAddresses}
        fetchUserInbox={account.fetchUserInbox}
        activeAccountTab={account.activeAccountTab}
        setActiveAccountTab={account.setActiveAccountTab}
        isAccountModalOpen={account.isAccountModalOpen}
        setIsAccountModalOpen={account.setIsAccountModalOpen}
        setIsInboxModalOpen={account.setIsInboxModalOpen}
        setIsAuthModalOpen={account.setIsAuthModalOpen}
        setAuthError={account.setAuthError}
        setToastMessage={setToastMessage}
        cartCount={account.cartCount}
        walletBalance={account.walletBalance}
        handleLogout={account.handleLogout}
        selectedNavTab={selectedNavTab}
        setSelectedNavTab={setSelectedNavTab}
        isCategoryDropdownOpen={isCategoryDropdownOpen}
        setIsCategoryDropdownOpen={setIsCategoryDropdownOpen}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        salesInputRef={chat.salesInputRef}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-row overflow-hidden relative min-h-0">
        {activeView === 'chat' ? (
          <div className="w-full h-full flex flex-row overflow-hidden min-h-0">
            <ChatSidebar
              theme={theme}
              isSidebarOpen={chat.isSidebarOpen}
              setIsSidebarOpen={chat.setIsSidebarOpen}
              createNewSession={chat.createNewSession}
              searchQuery={chat.searchQuery}
              setSearchQuery={chat.setSearchQuery}
              filteredSessions={chat.filteredSessions}
              activeSupportSessionId={chat.activeSupportSessionId}
              setActiveSupportSessionId={chat.setActiveSupportSessionId}
              editingSessionId={chat.editingSessionId}
              editTitle={chat.editTitle}
              setEditTitle={chat.setEditTitle}
              handleRenameSession={chat.handleRenameSession}
              cancelEditingSession={chat.cancelEditingSession}
              handleRenameBlur={chat.handleRenameBlur}
              startEditingSession={chat.startEditingSession}
              handleDeleteSession={chat.handleDeleteSession}
              setClearConfirmOpen={chat.setClearConfirmOpen}
            />
            {renderChatWindow(false)}
          </div>
        ) : activeView === 'voice-support' ? (
          <VoiceSupportView
            theme={theme}
            supportGatePassed={voice.supportGatePassed}
            setSupportGatePassed={voice.setSupportGatePassed}
            supportLang={voice.supportLang}
            setSupportLang={voice.setSupportLang}
            supportOrderId={voice.supportOrderId}
            setSupportOrderId={voice.setSupportOrderId}
            supportGateError={voice.supportGateError}
            setSupportGateError={voice.setSupportGateError}
            currentUser={account.currentUser}
            userOrders={account.userOrders}
            userMutedMicRef={voice.userMutedMicRef}
            activeSupportSessionId={chat.activeSupportSessionId}
            supportSessions={chat.supportSessions}
            setSupportSessions={chat.setSupportSessions}
            isSupportAutoSpeak={voice.isSupportAutoSpeak}
            speakWithSarvam={voice.speakWithSarvam}
            callDuration={voice.callDuration}
            showCaptions={voice.showCaptions}
            setShowCaptions={voice.setShowCaptions}
            endVoiceCall={voice.endVoiceCall}
            isSarvamRecording={voice.isSarvamRecording}
            isLoading={chat.isLoading}
            sarvamSpeakingId={voice.sarvamSpeakingId}
            setSarvamSpeakingId={voice.setSarvamSpeakingId}
            sarvamCurrentAudioRef={voice.sarvamCurrentAudioRef}
            handleSarvamMic={voice.handleSarvamMic}
            lastSpokenAnswer={voice.lastSpokenAnswer}
          />
        ) : activeView === 'shop' ? (
          <ShopView
            theme={theme}
            filteredProducts={filteredProducts}
            priceFilter={priceFilter}
            setPriceFilter={setPriceFilter}
            minPriceInput={minPriceInput}
            setMinPriceInput={setMinPriceInput}
            maxPriceInput={maxPriceInput}
            setMaxPriceInput={setMaxPriceInput}
            visibleCount={visibleCount}
            setVisibleCount={setVisibleCount}
            handleBuyViaChat={chat.handleBuyViaChat}
            handleAddToCart={account.handleAddToCart}
            handleBuyNow={account.handleBuyNow}
          />
        ) : null}
      </div>

      {/* Floating Chat Bubble widget (Shop view only, drawer closed) */}
      {activeView === 'shop' && !isChatOpen && (
        <button
          id="chat-bubble-btn"
          onClick={() => {
            setIsChatOpen(true);
            setToastMessage('Sales Agent opened!');
            setTimeout(() => {
              chat.inputRef.current?.focus();
            }, 150);
          }}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-tr from-blue-600 via-sky-500 to-cyan-500 hover:scale-105 active:scale-95 transition-all z-40 cursor-pointer animate-bounce shadow-2xl p-1.5 flex items-center justify-center"
          title="Open Sales Agent"
        >
          <SalesAgentLogo className="w-11 h-11 drop-shadow-md" />
        </button>
      )}

      {/* Sliding Support Chat Drawer (Shop view only) */}
      {activeView === 'shop' && isChatOpen && (
        <>
          <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-xs transition-opacity duration-300" onClick={() => setIsChatOpen(false)} />
          <div
            id="support-chat-drawer"
            style={{ width: typeof window !== 'undefined' && window.innerWidth < 640 ? '100%' : `${drawerWidth}px` }}
            className={`fixed top-0 right-0 h-full border-l shadow-2xl flex flex-col z-50 overflow-hidden max-w-full ${
              isResizingDrawer ? 'transition-none select-none' : 'transition-all duration-150'
            } ${
              theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200'
            }`}
          >
            <div
              onMouseDown={(e) => {
                e.preventDefault();
                setIsResizingDrawer(true);
              }}
              className="absolute top-0 left-0 bottom-0 w-2 hover:w-3 bg-transparent hover:bg-indigo-500/40 cursor-ew-resize z-50 flex items-center justify-center transition-all group"
              title="Click and drag left/right to resize chat drawer width"
            >
              <div className="w-1 h-12 rounded-full bg-zinc-500/40 group-hover:bg-indigo-400 transition-colors shadow-sm" />
            </div>

            {renderChatWindow(true)}
          </div>
        </>
      )}

      {/* My Account Modal */}
      {account.isAccountModalOpen && (
        <AccountModal
          theme={theme}
          activeAccountTab={account.activeAccountTab}
          setActiveAccountTab={account.setActiveAccountTab}
          isOrdersLoading={account.isOrdersLoading}
          userOrders={account.userOrders}
          isAddressesLoading={account.isAddressesLoading}
          savedAddresses={account.savedAddresses}
          editingAddressId={account.editingAddressId}
          setEditingAddressId={account.setEditingAddressId}
          newAddressLine={account.newAddressLine}
          setNewAddressLine={account.setNewAddressLine}
          newCity={account.newCity}
          setNewCity={account.setNewCity}
          newPostalCode={account.newPostalCode}
          setNewPostalCode={account.setNewPostalCode}
          newAddressIsDefault={account.newAddressIsDefault}
          setNewAddressIsDefault={account.setNewAddressIsDefault}
          handleSaveAddress={account.handleSaveAddress}
          handleDeleteAddress={account.handleDeleteAddress}
          onClose={() => {
            account.setIsAccountModalOpen(false);
            account.setEditingAddressId(null);
            account.setNewAddressLine('');
            account.setNewCity('');
            account.setNewPostalCode('');
            account.setNewAddressIsDefault(false);
          }}
        />
      )}

      {/* Glassmorphic Authentication Modal */}
      {account.isAuthModalOpen && (
        <AuthModal
          theme={theme}
          authTab={account.authTab}
          setAuthTab={account.setAuthTab}
          authUsername={account.authUsername}
          setAuthUsername={account.setAuthUsername}
          authEmail={account.authEmail}
          setAuthEmail={account.setAuthEmail}
          authPassword={account.authPassword}
          setAuthPassword={account.setAuthPassword}
          authError={account.authError}
          setAuthError={account.setAuthError}
          authLoading={account.authLoading}
          showPassword={account.showPassword}
          setShowPassword={account.setShowPassword}
          handleLogin={account.handleLogin}
          handleRegister={account.handleRegister}
          onClose={() => {
            account.setIsAuthModalOpen(false);
            account.setAuthError(null);
            account.setShowPassword(false);
          }}
        />
      )}

      {/* Buy Now Checkout & Order Confirmation Modal */}
      {account.buyProduct && (
        <CheckoutModal
          theme={theme}
          buyProduct={account.buyProduct}
          isOrderConfirmed={account.isOrderConfirmed}
          selectedHub={account.selectedHub}
          setSelectedHub={account.setSelectedHub}
          shippingAddress={account.shippingAddress}
          setShippingAddress={account.setShippingAddress}
          savedAddresses={account.savedAddresses}
          isOrderPlacing={account.isOrderPlacing}
          placedOrderId={account.placedOrderId}
          placedOrderDetailsId={account.placedOrderDetailsId}
          executeCheckout={account.executeCheckout}
          onClose={() => account.setBuyProduct(null)}
        />
      )}

      {/* Delete / Clear / Reset Chat Confirmation Modals */}
      <ConfirmModals
        theme={theme}
        deleteConfirmSessionId={chat.deleteConfirmSessionId}
        setDeleteConfirmSessionId={chat.setDeleteConfirmSessionId}
        executeDeleteSession={chat.executeDeleteSession}
        clearConfirmOpen={chat.clearConfirmOpen}
        setClearConfirmOpen={chat.setClearConfirmOpen}
        onClearAllHistory={chat.clearAllHistory}
        resetConfirmOpen={chat.resetConfirmOpen}
        setResetConfirmOpen={chat.setResetConfirmOpen}
        executeResetSession={chat.executeResetSession}
      />

      {/* Grievance & Support Inbox Modal */}
      {account.isInboxModalOpen && (
        <InboxModal
          theme={theme}
          currentUser={account.currentUser}
          isInboxLoading={account.isInboxLoading}
          userTickets={account.userTickets}
          onClose={() => account.setIsInboxModalOpen(false)}
          onOpenAuth={() => {
            account.setIsInboxModalOpen(false);
            account.setIsAuthModalOpen(true);
          }}
        />
      )}

      {/* Floating Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 animate-slideIn">
          <div className="bg-indigo-600 text-white text-xs font-bold px-4.5 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-indigo-550/20 animate-pulse">
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </main>
  );
}
