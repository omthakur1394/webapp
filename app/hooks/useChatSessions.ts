import React, { useState, useEffect, useRef } from 'react';
import { Message, ChatSession } from '../types/shopease';
import { startRazorpayPayment } from '../lib/razorpay';
import { UserSession } from './useAccountAndOrders';

interface UseChatSessionsProps {
  currentUser: UserSession | null;
  savedAddresses: any[];
  setToastMessage: React.Dispatch<React.SetStateAction<string | null>>;
  setIsAuthModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setPlacedOrderId: React.Dispatch<React.SetStateAction<string>>;
  setPlacedOrderDetailsId: React.Dispatch<React.SetStateAction<string>>;
  setCartCount: React.Dispatch<React.SetStateAction<number>>;
  fetchUserOrders: (userId: string, username: string) => Promise<void>;
  fetchWalletBalance: (username: string) => Promise<void>;
  setActiveView: React.Dispatch<React.SetStateAction<'shop' | 'chat' | 'voice-support' | 'grievance'>>;
  isChatOpen: boolean;
  setIsChatOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export function useChatSessions({
  currentUser,
  savedAddresses,
  setToastMessage,
  setIsAuthModalOpen,
  setPlacedOrderId,
  setPlacedOrderDetailsId,
  setCartCount,
  fetchUserOrders,
  fetchWalletBalance,
  setActiveView,
  isChatOpen,
  setIsChatOpen,
}: UseChatSessionsProps) {
  // Support chat sessions states
  const [supportSessions, setSupportSessions] = useState<ChatSession[]>([]);
  const [activeSupportSessionId, setActiveSupportSessionId] = useState<string>('');

  // Sales assistant sessions states
  const [salesSessions, setSalesSessions] = useState<ChatSession[]>([]);
  const [activeSalesSessionId, setActiveSalesSessionId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const [supportInputValue, setSupportInputValue] = useState('');
  const [salesInputValue, setSalesInputValue] = useState('');
  const [isSupportLoading, setIsSupportLoading] = useState(false);
  const [isSalesLoading, setIsSalesLoading] = useState(false);
  const inputValue = supportInputValue;
  const setInputValue = setSupportInputValue;
  const isLoading = isSupportLoading;
  const setIsLoading = setIsSupportLoading;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [handledPromptIds, setHandledPromptIds] = useState<Record<string, 'approved' | 'rejected'>>({});

  // Custom modal confirmation states
  const [deleteConfirmSessionId, setDeleteConfirmSessionId] = useState<string | null>(null);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Scroll & Input Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const supportInputRef = useRef<HTMLInputElement>(null);
  const salesInputRef = useRef<HTMLInputElement>(null);
  const inputRef = salesInputRef;

  // Web Speech API (Browser Voice-to-Text) states
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const initialInputRef = useRef<string>('');
  const speechTargetDrawerRef = useRef<boolean>(false);

  // Default welcome support session initializer
  const initializeDefaultSupportSession = (existing: ChatSession[] = []) => {
    const welcomeId = crypto.randomUUID();
    const welcomeSession: ChatSession = {
      id: welcomeId,
      title: 'Welcome Support Chat',
      messages: [
        {
          id: 'support-welcome',
          role: 'assistant',
          content: "Hi there! I'm ShopEase Support, your customer service assistant. How can I help you today? You can ask about tracking, returns, sizing, or general inquiries.",
          timestamp: new Date()
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const updated = [welcomeSession, ...existing];
    setSupportSessions(updated);
    setActiveSupportSessionId(welcomeId);
  };

  // Default welcome sales session initializer
  const initializeDefaultSalesSession = (existing: ChatSession[] = []) => {
    const welcomeId = crypto.randomUUID();
    const welcomeSession: ChatSession = {
      id: welcomeId,
      title: 'Sales Recommendations',
      messages: [
        {
          id: 'sales-welcome',
          role: 'assistant',
          content: "Hello! I'm your Personal Sales Assistant. I can recommend top products, answer questions, and help you place and track your orders directly here. How can I help you today?",
          timestamp: new Date()
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const updated = [welcomeSession, ...existing];
    setSalesSessions(updated);
    setActiveSalesSessionId(welcomeId);
  };

  const loadInitialSessions = () => {
    // 1. Load Support Sessions
    const savedSupport = localStorage.getItem('shopease_support_sessions');
    const savedSupportActiveId = localStorage.getItem('shopease_active_support_session_id');

    if (savedSupport) {
      try {
        const parsed: ChatSession[] = JSON.parse(savedSupport).map((s: any) => ({
          ...s,
          createdAt: new Date(s.createdAt || Date.now()),
          updatedAt: new Date(s.updatedAt || Date.now()),
          messages: s.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
        }));
        setSupportSessions(parsed);
        if (savedSupportActiveId && parsed.some(s => s.id === savedSupportActiveId)) {
          setActiveSupportSessionId(savedSupportActiveId);
        } else if (parsed.length > 0) {
          setActiveSupportSessionId(parsed[0].id);
        } else {
          initializeDefaultSupportSession(parsed);
        }
      } catch (err) {
        console.error('Failed to parse support sessions:', err);
        initializeDefaultSupportSession();
      }
    } else {
      const legacySessions = localStorage.getItem('shopease_chat_sessions');
      const legacyActiveId = localStorage.getItem('shopease_active_session_id');
      if (legacySessions) {
        try {
          const parsed: ChatSession[] = JSON.parse(legacySessions).map((s: any) => ({
            ...s,
            createdAt: new Date(s.createdAt || Date.now()),
            updatedAt: new Date(s.updatedAt || Date.now()),
            messages: s.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
          }));
          setSupportSessions(parsed);
          setActiveSupportSessionId(legacyActiveId || parsed[0].id);
          localStorage.setItem('shopease_support_sessions', legacySessions);
          if (legacyActiveId) localStorage.setItem('shopease_active_support_session_id', legacyActiveId);
        } catch (err) {
          initializeDefaultSupportSession();
        }
      } else {
        initializeDefaultSupportSession();
      }
    }

    // 2. Load Sales Sessions
    const savedSales = localStorage.getItem('shopease_sales_sessions');
    const savedSalesActiveId = localStorage.getItem('shopease_active_sales_session_id');

    if (savedSales) {
      try {
        const parsed: ChatSession[] = JSON.parse(savedSales).map((s: any) => ({
          ...s,
          createdAt: new Date(s.createdAt || Date.now()),
          updatedAt: new Date(s.updatedAt || Date.now()),
          messages: s.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
        }));
        setSalesSessions(parsed);
        if (savedSalesActiveId && parsed.some(s => s.id === savedSalesActiveId)) {
          setActiveSalesSessionId(savedSalesActiveId);
        } else if (parsed.length > 0) {
          setActiveSalesSessionId(parsed[0].id);
        } else {
          initializeDefaultSalesSession(parsed);
        }
      } catch (err) {
        console.error('Failed to parse sales sessions:', err);
        initializeDefaultSalesSession();
      }
    } else {
      initializeDefaultSalesSession();
    }
  };

  // Persist sessions & active IDs to localStorage
  useEffect(() => {
    if (supportSessions.length > 0) {
      localStorage.setItem('shopease_support_sessions', JSON.stringify(supportSessions));
    }
  }, [supportSessions]);

  useEffect(() => {
    if (activeSupportSessionId) {
      localStorage.setItem('shopease_active_support_session_id', activeSupportSessionId);
    }
  }, [activeSupportSessionId]);

  useEffect(() => {
    if (salesSessions.length > 0) {
      localStorage.setItem('shopease_sales_sessions', JSON.stringify(salesSessions));
    }
  }, [salesSessions]);

  useEffect(() => {
    if (activeSalesSessionId) {
      localStorage.setItem('shopease_active_sales_session_id', activeSalesSessionId);
    }
  }, [activeSalesSessionId]);

  // Initialize browser Speech Recognition (Speech-to-Text API)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = 'en-IN';

        rec.onstart = () => { setIsListening(true); };
        rec.onend = () => { setIsListening(false); };
        rec.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
        };
        rec.onresult = (event: any) => {
          let parts: string[] = [];
          for (let i = 0; i < event.results.length; i++) {
            parts.push(event.results[i][0].transcript);
          }
          const transcript = parts.join(' ').trim();
          const base = initialInputRef.current.trim();
          const finalVal = base ? `${base} ${transcript}` : transcript;
          if (speechTargetDrawerRef.current) {
            setSalesInputValue(finalVal);
          } else {
            setSupportInputValue(finalVal);
          }
        };
        recognitionRef.current = rec;
      }
    }
    return () => { if (recognitionRef.current) { recognitionRef.current.abort(); } };
  }, []);

  const handleScroll = () => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      const isFar = scrollHeight - scrollTop - clientHeight > 250;
      setShowScrollButton(isFar);
    }
  };

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  // Scroll to bottom whenever messages or loading state changes
  useEffect(() => {
    scrollToBottom();
  }, [supportSessions, salesSessions, isLoading]);

  const cleanCitation = (text: string): string => {
    return text.replace(/\[\d+\]/g, '').replace(/\s+/g, ' ').trim();
  };

  const createNewSession = (existingSessions: ChatSession[] = supportSessions) => {
    const newId = crypto.randomUUID();
    const newSession: ChatSession = {
      id: newId,
      title: 'New Chat',
      messages: [
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: "Hi there! I'm ShopEase Support, your customer service assistant. How can I help you today? You can ask about tracking, returns, sizing, or general inquiries.",
          timestamp: new Date()
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const updated = [newSession, ...existingSessions];
    setSupportSessions(updated);
    setActiveSupportSessionId(newId);
    setInputValue('');
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteConfirmSessionId(id);
  };

  const executeDeleteSession = (id: string) => {
    const updated = supportSessions.filter(s => s.id !== id);
    setSupportSessions(updated);
    if (activeSupportSessionId === id) {
      if (updated.length > 0) {
        setActiveSupportSessionId(updated[0].id);
      } else {
        initializeDefaultSupportSession();
      }
    }
  };

  const startEditingSession = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingSessionId(id);
    setEditTitle(currentTitle);
  };

  const handleRenameSession = (id: string) => {
    if (!editTitle.trim()) return;
    setSupportSessions(prev => prev.map(s => {
      if (s.id === id) {
        return {
          ...s,
          title: editTitle.trim(),
          updatedAt: new Date()
        };
      }
      return s;
    }));
    setEditingSessionId(null);
  };

  const cancelEditingSession = () => {
    setEditingSessionId(null);
  };

  const handleRenameBlur = (id: string) => {
    handleRenameSession(id);
  };

  const handleMicClick = (isDrawer = false) => {
    if (!recognitionRef.current) {
      alert('Voice typing is not supported in this browser. Please try Google Chrome or Microsoft Edge.');
      return;
    }
    speechTargetDrawerRef.current = isDrawer;
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        initialInputRef.current = isDrawer ? salesInputValue : supportInputValue;
        recognitionRef.current.start();
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
      }
    }
  };

  const triggerChatRazorpayPayment = async (productName: string, price: number, isDrawer = false, sessionId?: string) => {
    if (!currentUser) {
      setToastMessage('Please sign in to complete checkout.');
      setIsAuthModalOpen(true);
      return;
    }
    const targetAddress = savedAddresses[0]
      ? `${savedAddresses[0].address_line}, ${savedAddresses[0].city} (${savedAddresses[0].postal_code})`
      : '123 E-Commerce Way, Tech City';

    const currentSessionId = sessionId || (isDrawer ? activeSalesSessionId : activeSupportSessionId);

    setToastMessage(`Opening Razorpay Checkout for ₹${price.toLocaleString('en-IN')}...`);
    await startRazorpayPayment({
      amount: price,
      productName,
      userName: currentUser.username,
      userEmail: currentUser.email || `${currentUser.username}@shopease.com`,
      userId: currentUser.id.toString(),
      shippingAddress: targetAddress,
      hubRegion: 'General Hub',
      onSuccess: async (rzpRes) => {
        try {
          const verifyRes = await fetch('/api/razorpay/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: rzpRes.razorpay_order_id,
              razorpay_payment_id: rzpRes.razorpay_payment_id,
              razorpay_signature: rzpRes.razorpay_signature,
              product_name: productName,
              price: price,
              user_id: currentUser.id.toString(),
              username: currentUser.username,
              shipping_address: targetAddress,
              hub_region: 'General Hub',
            }),
          });
          const data = await verifyRes.json();
          const ordId = data.order_id || 'ORD-PAID';
          setPlacedOrderId(ordId);
          setPlacedOrderDetailsId(data.payment_id || data._id || 'PAYMENT-VERIFIED');

          const confirmMsg: Message = {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: `**Order Placed & Paid via Razorpay!**\n\nYour payment for **${productName}** has been verified.\n\n- **Amount Paid**: ₹${price.toLocaleString('en-IN')}\n- **Order ID**: **${ordId}**\n- **Payment ID**: \`${rzpRes.razorpay_payment_id}\`\n- **Status**: Paid & Placed`,
            timestamp: new Date()
          };
          const setter = isDrawer ? setSalesSessions : setSupportSessions;
          setter(prev => prev.map(s => {
            if (s.id === currentSessionId) {
              return { ...s, messages: [...s.messages, confirmMsg], updatedAt: new Date() };
            }
            return s;
          }));

          setCartCount(prev => prev + 1);
          setToastMessage(`Payment of ₹${price.toLocaleString('en-IN')} successful! Order ${ordId} placed.`);
          if (currentUser) {
            fetchUserOrders(currentUser.id.toString(), currentUser.username);
          }
        } catch (vErr) {
          console.error('Chat payment verification failed:', vErr);
        }
      },
      onFailure: () => {
        setToastMessage('Payment was cancelled.');
      }
    });
  };

  const handleSendMessage = async (text: string, isDrawerMode = false) => {
    const currentLoading = isDrawerMode ? isSalesLoading : isSupportLoading;
    if (!text.trim() || currentLoading) return;

    if (isDrawerMode) {
      // --- SALES ASSISTANT CONVERSATION (DRAWER OVERLAY) ---
      const currentSessionId = activeSalesSessionId;
      if (!currentSessionId) return;

      const activeSession = salesSessions.find(s => s.id === currentSessionId);
      const lastBotMsg = activeSession?.messages.slice().reverse().find(m => m.role === 'assistant');
      const isPendingApproval = Boolean(
        lastBotMsg && (
          lastBotMsg.content.includes('⚠️') ||
          lastBotMsg.content.toLowerCase().includes('confirm if you would like to place') ||
          lastBotMsg.content.toLowerCase().includes('confirm and place your order') ||
          (lastBotMsg.content.toLowerCase().includes('confirm') && (lastBotMsg.content.toLowerCase().includes('order for') || lastBotMsg.content.toLowerCase().includes('place the order')))
        )
      );

      const textLower = text.trim().toLowerCase();
      if (isPendingApproval && (textLower === 'approve' || textLower === 'approved' || textLower === 'yes' || textLower === 'confirm')) {
        if (lastBotMsg?.id) setHandledPromptIds(prev => ({ ...prev, [lastBotMsg.id]: 'approved' }));
        const prodMatch = lastBotMsg!.content.match(/order for (?:the )?\*\*?([^*?]+?)\*\*?(?: for ₹?([\d,]+))?/i);
        const pName = prodMatch ? prodMatch[1].trim() : 'Requested Product';
        const pPrice = prodMatch && prodMatch[2] ? parseInt(prodMatch[2].replace(/,/g, ''), 10) : 1799;
        setSalesInputValue('');
        triggerChatRazorpayPayment(pName, pPrice, true, currentSessionId);
        return;
      }

      let messageToSend = text;
      if (isPendingApproval && (textLower === 'reject' || textLower === 'rejected')) {
        if (lastBotMsg?.id) setHandledPromptIds(prev => ({ ...prev, [lastBotMsg.id]: 'rejected' }));
        messageToSend = 'cancel';
      }

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content: messageToSend,
        timestamp: new Date()
      };

      setSalesSessions(prev => prev.map(s => {
        if (s.id === currentSessionId) {
          let newTitle = s.title;
          if (s.title === 'Sales Recommendations' || s.title === 'New Chat') {
            newTitle = text.length > 30 ? text.substring(0, 30) + '...' : text;
          }
          return {
            ...s,
            title: newTitle,
            messages: [...s.messages, userMessage],
            updatedAt: new Date()
          };
        }
        return s;
      }));

      setSalesInputValue('');
      setIsSalesLoading(true);

      try {
        const res = await fetch('/api/order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            chat: messageToSend,
            thread_id: currentSessionId,
            username: currentUser?.username || '',
            user_id: currentUser?.id?.toString() || currentUser?.username || '',
            shipping_address: currentUser ? '123 E-Commerce Way, Tech City' : ''
          }),
        });

        if (!res.ok) {
          throw new Error(`Order API returned status ${res.status}`);
        }

        let data: any;
        try {
          data = await res.json();
        } catch (parseErr) {
          const textBody = await res.text().catch(() => '');
          data = { res: textBody };
        }

        let botMessageContent =
          (typeof data.res === 'string' && data.res.trim() !== '' ? data.res : null)
          || (typeof data.order_id === 'string' ? `Your order has been placed successfully. Order ID: ${data.order_id}.` : null)
          || (typeof data.message === 'string' ? data.message : null)
          || (typeof data.detail === 'string' ? data.detail : null)
          || (typeof data.error === 'string' ? data.error : null)
          || "I'm sorry, I couldn't process your request. Please try again.";

        const ordMatch = botMessageContent.match(/ORD-[A-Z0-9]{8}/i) || (typeof data.order_id === 'string' && data.order_id ? [data.order_id] : null);
        const isOrderPlacedMsg = !botMessageContent.includes('Human Confirmation') &&
                                 !data?.requires_confirmation &&
                                 Boolean(ordMatch || /successfully placed|has been.*placed|executed successfully|order placed/i.test(botMessageContent));

        let newOrderId = ordMatch ? ordMatch[0].toUpperCase() : '';
        if (isOrderPlacedMsg) {
          if (!newOrderId && typeof data?.order_id === 'string' && data.order_id) {
            newOrderId = data.order_id.toUpperCase();
          }
          if (newOrderId && !botMessageContent.includes(newOrderId)) {
            botMessageContent += `\n\nOrder ID: **${newOrderId}**`;
          }

          if (newOrderId) {
            setPlacedOrderId(newOrderId);
            setPlacedOrderDetailsId(newOrderId);
          }
          if (currentUser) {
            fetchUserOrders(currentUser.id.toString(), currentUser.username);
          }
        }

        const botMessage: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: botMessageContent,
          timestamp: new Date()
        };

        setSalesSessions(prev => prev.map(s => {
          if (s.id === currentSessionId) {
            return {
              ...s,
              messages: [...s.messages, botMessage],
              updatedAt: new Date()
            };
          }
          return s;
        }));
      } catch (err) {
        console.error('Sales Assistant failed:', err);
        const botMessage: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: "I'm sorry, I encountered an error while processing your request. Please try again.",
          timestamp: new Date()
        };
        setSalesSessions(prev => prev.map(s => {
          if (s.id === currentSessionId) {
            return {
              ...s,
              messages: [...s.messages, botMessage],
              updatedAt: new Date()
            };
          }
          return s;
        }));
      } finally {
        setIsSalesLoading(false);
      }

    } else {
      // --- CUSTOMER SERVICE SUPPORT CONVERSATION (FULLSCREEN VIEW) ---
      const currentSessionId = activeSupportSessionId;
      if (!currentSessionId) return;

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: 'user',
        content: text,
        timestamp: new Date()
      };

      setSupportSessions(prev => prev.map(s => {
        if (s.id === currentSessionId) {
          let newTitle = s.title;
          if (s.title === 'New Chat' || s.title === 'Welcome Support Chat') {
            newTitle = text.length > 30 ? text.substring(0, 30) + '...' : text;
          }
          return {
            ...s,
            title: newTitle,
            messages: [...s.messages, userMessage],
            updatedAt: new Date()
          };
        }
        return s;
      }));

      setSupportInputValue('');
      setIsSupportLoading(true);

      try {
        const orderMatch = text.match(/ORD-[A-Z0-9]{8}/i) || text.match(/\b\d{5,}\b/);
        const extractedOrderId = orderMatch ? orderMatch[0].toUpperCase() : '';

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            question: text,
            order_id: extractedOrderId,
            thread_id: currentSessionId,
            user_id: currentUser?.id?.toString() || '',
            username: currentUser?.username || '',
          })
        });

        if (response.status === 403) {
          const forbiddenMsg = '⚠️ This order does not belong to your account. Please check your Order ID.';
          const botMessage: Message = {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: forbiddenMsg,
            timestamp: new Date()
          };
          setSupportSessions(prev => prev.map(s => {
            if (s.id === currentSessionId) {
              return {
                ...s,
                messages: [...s.messages, botMessage],
                updatedAt: new Date()
              };
            }
            return s;
          }));
          return;
        }

        if (!response.ok) {
          throw new Error(`API returned status ${response.status}`);
        }

        const data = await response.json();
        const cleanedResponse = cleanCitation(data.res || '');

        const botMessage: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: cleanedResponse,
          timestamp: new Date()
        };

        setSupportSessions(prev => prev.map(s => {
          if (s.id === currentSessionId) {
            return {
              ...s,
              messages: [...s.messages, botMessage],
              updatedAt: new Date()
            };
          }
          return s;
        }));

        if (currentUser) {
          fetchWalletBalance(currentUser.username);
          fetchUserOrders(currentUser.id.toString(), currentUser.username);
        }
      } catch (err: any) {
        console.error('Support Chat API request failed:', err);
        const mockReplies = [
          "Thank you for contacting ShopEase support! Since our AI support agent is currently undergoing maintenance, our human support staff will review your message and get back to you shortly.",
          "Hello! I am the ShopEase assistant. Our AI support module is currently offline for updates. If you have questions about returns, active promotions, or shipping, please check back soon!",
          "Thanks for your message! Our backend assistant is offline right now, but your inquiry has been logged. We appreciate your patience!"
        ];
        const randomReply = mockReplies[Math.floor(Math.random() * mockReplies.length)];

        const botMessage: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: randomReply,
          timestamp: new Date()
        };

        setSupportSessions(prev => prev.map(s => {
          if (s.id === currentSessionId) {
            return {
              ...s,
              messages: [...s.messages, botMessage],
              updatedAt: new Date()
            };
          }
          return s;
        }));
      } finally {
        setIsSupportLoading(false);
      }
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  const handleResetSession = () => {
    setResetConfirmOpen(true);
  };

  const executeResetSession = () => {
    const newSessionId = crypto.randomUUID();
    if (isChatOpen) {
      setActiveSalesSessionId(newSessionId);
      setSalesSessions(prev => prev.map(s => {
        if (s.id === activeSalesSessionId) {
          return {
            ...s,
            id: newSessionId,
            title: 'Sales Recommendations',
            messages: [
              {
                id: crypto.randomUUID(),
                role: 'assistant',
                content: "Session reset. Hello! I'm your Personal Sales Assistant. How can I help you today?",
                timestamp: new Date()
              }
            ],
            updatedAt: new Date()
          };
        }
        return s;
      }));
    } else {
      setActiveSupportSessionId(newSessionId);
      setSupportSessions(prev => prev.map(s => {
        if (s.id === activeSupportSessionId) {
          return {
            ...s,
            id: newSessionId,
            title: 'Welcome Support Chat',
            messages: [
              {
                id: crypto.randomUUID(),
                role: 'assistant',
                content: "Session reset. Hello! I'm ShopEase Support, your customer service assistant. How can I help you today?",
                timestamp: new Date()
              }
            ],
            updatedAt: new Date()
          };
        }
        return s;
      }));
    }
  };

  const clearAllHistory = () => {
    localStorage.removeItem('shopease_support_sessions');
    localStorage.removeItem('shopease_active_support_session_id');
    localStorage.removeItem('shopease_sales_sessions');
    localStorage.removeItem('shopease_active_sales_session_id');
    setSupportSessions([]);
    setSalesSessions([]);
    initializeDefaultSupportSession();
    initializeDefaultSalesSession();
    setClearConfirmOpen(false);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const filteredSessions = supportSessions.filter(session =>
    session.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAskAI = (productName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveView('chat');
    setIsChatOpen(false);
    setSupportInputValue(`Tell me more about the ${productName} please.`);
    setToastMessage('Redirected to Chat Assistant!');
    setTimeout(() => supportInputRef.current?.focus(), 100);
  };

  const handleBuyViaChat = (productName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setIsChatOpen(true);
    setSalesInputValue(`I want to buy the ${productName}`);
    setToastMessage(`Opened Sales Assistant for "${productName}"!`);
    setTimeout(() => salesInputRef.current?.focus(), 100);
  };

  return {
    supportSessions,
    setSupportSessions,
    activeSupportSessionId,
    setActiveSupportSessionId,
    salesSessions,
    setSalesSessions,
    activeSalesSessionId,
    setActiveSalesSessionId,
    searchQuery,
    setSearchQuery,
    isSidebarOpen,
    setIsSidebarOpen,
    editingSessionId,
    editTitle,
    setEditTitle,
    supportInputValue,
    setSupportInputValue,
    salesInputValue,
    setSalesInputValue,
    isSupportLoading,
    isSalesLoading,
    inputValue,
    setInputValue,
    isLoading,
    setIsLoading,
    copiedId,
    handledPromptIds,
    setHandledPromptIds,
    deleteConfirmSessionId,
    setDeleteConfirmSessionId,
    clearConfirmOpen,
    setClearConfirmOpen,
    resetConfirmOpen,
    setResetConfirmOpen,
    messagesEndRef,
    chatContainerRef,
    showScrollButton,
    supportInputRef,
    salesInputRef,
    inputRef,
    isListening,
    loadInitialSessions,
    initializeDefaultSupportSession,
    initializeDefaultSalesSession,
    createNewSession,
    handleDeleteSession,
    executeDeleteSession,
    startEditingSession,
    handleRenameSession,
    cancelEditingSession,
    handleRenameBlur,
    handleMicClick,
    handleScroll,
    scrollToBottom,
    cleanCitation,
    triggerChatRazorpayPayment,
    handleSendMessage,
    handleFormSubmit,
    handleResetSession,
    executeResetSession,
    clearAllHistory,
    copyToClipboard,
    formatTime,
    filteredSessions,
    handleAskAI,
    handleBuyViaChat,
  };
}
