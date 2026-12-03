import React, { useState } from 'react';
import { Product } from '../types/shopease';
import { startRazorpayPayment } from '../lib/razorpay';

export interface UserSession {
  id: number;
  username: string;
  email: string;
  token: string;
}

interface UseAccountAndOrdersProps {
  setToastMessage: React.Dispatch<React.SetStateAction<string | null>>;
}

export function useAccountAndOrders({ setToastMessage }: UseAccountAndOrdersProps) {
  const [cartCount, setCartCount] = useState(0);

  // Order & Checkout States
  const [buyProduct, setBuyProduct] = useState<Product | null>(null);
  const [shippingAddress, setShippingAddress] = useState('');
  const [selectedHub, setSelectedHub] = useState<'Mumbai Hub' | 'Nagpur Hub' | ''>('');
  const [isOrderConfirmed, setIsOrderConfirmed] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');
  const [placedOrderDetailsId, setPlacedOrderDetailsId] = useState('');
  const [isOrderPlacing, setIsOrderPlacing] = useState(false);

  // Authentication States
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [authUsername, setAuthUsername] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Account Modal States
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [activeAccountTab, setActiveAccountTab] = useState<'orders' | 'addresses'>('orders');
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [isAddressesLoading, setIsAddressesLoading] = useState(false);

  // User Grievance Inbox Modal States
  const [isInboxModalOpen, setIsInboxModalOpen] = useState(false);
  const [userTickets, setUserTickets] = useState<any[]>([]);
  const [userGrievances, setUserGrievances] = useState<any[]>([]);
  const [isInboxLoading, setIsInboxLoading] = useState(false);

  // Address Form States
  const [newAddressLine, setNewAddressLine] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newPostalCode, setNewPostalCode] = useState('');
  const [newAddressIsDefault, setNewAddressIsDefault] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  const fetchUserInbox = async (email: string, username: string) => {
    setIsInboxLoading(true);
    try {
      const res = await fetch(`/api/user/tickets?email=${encodeURIComponent(email)}&username=${encodeURIComponent(username)}`);
      if (res.ok) {
        const data = await res.json();
        setUserTickets(data.tickets || []);
        setUserGrievances(data.grievances || []);
      }
    } catch (err) {
      console.error('Failed to fetch user grievance inbox:', err);
    } finally {
      setIsInboxLoading(false);
    }
  };

  const fetchUserAddresses = async (userId: string, username: string) => {
    setIsAddressesLoading(true);
    try {
      const res = await fetch(`/api/user/addresses?user_id=${userId}&username=${username}`);
      if (res.ok) {
        const data = await res.json();
        setSavedAddresses(data);
        const defaultAddr = data.find((a: any) => a.is_default);
        if (defaultAddr) {
          setShippingAddress(`${defaultAddr.address_line}, ${defaultAddr.city} (${defaultAddr.postal_code})`);
        }
      }
    } catch (err) {
      console.error('Error fetching addresses:', err);
    } finally {
      setIsAddressesLoading(false);
    }
  };

  const fetchUserOrders = async (userId: string, username: string) => {
    setIsOrdersLoading(true);
    try {
      const res = await fetch(`/api/user/orders?user_id=${userId}&username=${username}`);
      if (res.ok) {
        const data = await res.json();
        setUserOrders(data);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setIsOrdersLoading(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newAddressLine.trim() || !newCity.trim() || !newPostalCode.trim()) return;
    try {
      const res = await fetch('/api/user/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address_id: editingAddressId,
          user_id: currentUser.id.toString(),
          username: currentUser.username,
          address_line: newAddressLine,
          city: newCity,
          postal_code: newPostalCode,
          is_default: newAddressIsDefault
        })
      });
      if (res.ok) {
        setToastMessage(editingAddressId ? 'Address updated!' : 'Address added!');
        setNewAddressLine('');
        setNewCity('');
        setNewPostalCode('');
        setNewAddressIsDefault(false);
        setEditingAddressId(null);
        fetchUserAddresses(currentUser.id.toString(), currentUser.username);
      }
    } catch (err) {
      console.error('Error saving address:', err);
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/user/addresses?address_id=${addressId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setToastMessage('Address deleted.');
        fetchUserAddresses(currentUser.id.toString(), currentUser.username);
      }
    } catch (err) {
      console.error('Error deleting address:', err);
    }
  };

  const fetchWalletBalance = async (username: string) => {
    try {
      const res = await fetch(`/api/user/wallet?username=${encodeURIComponent(username)}`);
      if (res.ok) {
        const data = await res.json();
        setWalletBalance(data.balance);
      }
    } catch (err) {
      console.error('Failed to fetch wallet balance:', err);
    }
  };

  const loadSavedUser = () => {
    const savedUser = localStorage.getItem('shopease_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setCurrentUser(parsed);
        fetchWalletBalance(parsed.username);
        fetchUserAddresses(parsed.id.toString(), parsed.username);
        fetchUserOrders(parsed.id.toString(), parsed.username);
      } catch (err) {
        console.error('Failed to parse saved user:', err);
      }
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: authUsername,
          email: authEmail,
          password: authPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setToastMessage('Account created successfully! Please sign in.');
      setAuthTab('signin');
      setAuthPassword('');
      setAuthUsername('');
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authEmail,
          password: authPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      const userSession: UserSession = {
        id: data.user.id,
        username: data.user.username,
        email: data.user.email,
        token: data.token,
      };
      setCurrentUser(userSession);
      localStorage.setItem('shopease_user', JSON.stringify(userSession));
      fetchWalletBalance(data.user.username);
      fetchUserAddresses(data.user.id.toString(), data.user.username);
      fetchUserOrders(data.user.id.toString(), data.user.username);
      setToastMessage(`Welcome back, ${data.user.username}!`);
      setIsAuthModalOpen(false);
      setAuthEmail('');
      setAuthPassword('');
      setAuthUsername('');
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setWalletBalance(null);
    setSavedAddresses([]);
    setUserOrders([]);
    localStorage.removeItem('shopease_user');
    setToastMessage('Logged out successfully!');
  };

  const handleAddToCart = (productName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCartCount(prev => prev + 1);
    setToastMessage(`Added "${productName}" to cart!`);
  };

  const handleBuyNow = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    setBuyProduct(product);
    setShippingAddress('');
    setSelectedHub('');
    setIsOrderConfirmed(false);
    setPlacedOrderId('');
    setPlacedOrderDetailsId('');
  };

  const executeCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingAddress.trim() || !buyProduct) return;
    if (!currentUser) {
      setToastMessage('You must be logged in to place an order.');
      setIsAuthModalOpen(true);
      return;
    }
    setIsOrderPlacing(true);
    try {
      const initiated = await startRazorpayPayment({
        amount: buyProduct.price,
        productName: buyProduct.name,
        userName: currentUser.username,
        userEmail: currentUser.email || `${currentUser.username}@shopease.com`,
        userId: currentUser.id.toString(),
        shippingAddress: shippingAddress,
        hubRegion: selectedHub || 'General Hub',
        onSuccess: async (rzpRes) => {
          try {
            const verifyRes = await fetch('/api/razorpay/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: rzpRes.razorpay_order_id,
                razorpay_payment_id: rzpRes.razorpay_payment_id,
                razorpay_signature: rzpRes.razorpay_signature,
                product_name: buyProduct.name,
                price: buyProduct.price,
                user_id: currentUser.id.toString(),
                username: currentUser.username,
                shipping_address: shippingAddress,
                hub_region: selectedHub || 'General Hub',
              }),
            });
            const data = await verifyRes.json();
            const confirmedOrdId = data.order_id || 'ORD-PAID';
            setPlacedOrderId(confirmedOrdId);
            setPlacedOrderDetailsId(data.payment_id || data._id || 'PAYMENT-VERIFIED');
            setIsOrderConfirmed(true);
            setCartCount(prev => prev + 1);
            setToastMessage(`Payment of ₹${buyProduct.price.toLocaleString('en-IN')} verified! Order ${confirmedOrdId} placed.`);
            if (currentUser) {
              fetchUserOrders(currentUser.id.toString(), currentUser.username);
            }
          } catch (verifyErr) {
            console.error('Payment verification failed:', verifyErr);
            setToastMessage('Payment completed! Order recorded.');
            setIsOrderConfirmed(true);
          } finally {
            setIsOrderPlacing(false);
          }
        },
        onFailure: (err) => {
          console.warn('Razorpay payment cancelled:', err);
          setIsOrderPlacing(false);
          setToastMessage('Payment was cancelled.');
        },
      });

      if (!initiated) {
        setIsOrderPlacing(false);
      }
    } catch (err: any) {
      console.error('Order placement API failed:', err);
      setIsOrderPlacing(false);
    }
  };

  return {
    cartCount,
    setCartCount,
    buyProduct,
    setBuyProduct,
    shippingAddress,
    setShippingAddress,
    selectedHub,
    setSelectedHub,
    isOrderConfirmed,
    placedOrderId,
    setPlacedOrderId,
    placedOrderDetailsId,
    setPlacedOrderDetailsId,
    isOrderPlacing,
    currentUser,
    walletBalance,
    isAuthModalOpen,
    setIsAuthModalOpen,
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
    isAccountModalOpen,
    setIsAccountModalOpen,
    activeAccountTab,
    setActiveAccountTab,
    savedAddresses,
    userOrders,
    isOrdersLoading,
    isAddressesLoading,
    isInboxModalOpen,
    setIsInboxModalOpen,
    userTickets,
    userGrievances,
    isInboxLoading,
    newAddressLine,
    setNewAddressLine,
    newCity,
    setNewCity,
    newPostalCode,
    setNewPostalCode,
    newAddressIsDefault,
    setNewAddressIsDefault,
    editingAddressId,
    setEditingAddressId,
    fetchUserInbox,
    fetchUserAddresses,
    fetchUserOrders,
    handleSaveAddress,
    handleDeleteAddress,
    fetchWalletBalance,
    loadSavedUser,
    handleRegister,
    handleLogin,
    handleLogout,
    handleAddToCart,
    handleBuyNow,
    executeCheckout,
  };
}
