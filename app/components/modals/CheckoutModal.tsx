'use client';

import React from 'react';
import { X, RefreshCw, CreditCard, ShieldCheck, Check } from 'lucide-react';
import { Product } from '../../types/shopease';

interface CheckoutModalProps {
  theme: 'light' | 'dark';
  buyProduct: Product;
  isOrderConfirmed: boolean;
  selectedHub: 'Mumbai Hub' | 'Nagpur Hub' | '';
  setSelectedHub: (hub: 'Mumbai Hub' | 'Nagpur Hub' | '') => void;
  shippingAddress: string;
  setShippingAddress: (addr: string) => void;
  savedAddresses: any[];
  isOrderPlacing: boolean;
  placedOrderId: string;
  placedOrderDetailsId: string;
  executeCheckout: (e: React.FormEvent) => void;
  onClose: () => void;
}

export function CheckoutModal({
  theme,
  buyProduct,
  isOrderConfirmed,
  selectedHub,
  setSelectedHub,
  shippingAddress,
  setShippingAddress,
  savedAddresses,
  isOrderPlacing,
  placedOrderId,
  placedOrderDetailsId,
  executeCheckout,
  onClose,
}: CheckoutModalProps) {
  return (
    <div className="fixed inset-0 bg-black/75 z-[60] flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn animate-duration-200">
      <div
        id="buy-product-modal"
        className={`border rounded-2xl max-w-md w-full p-6 shadow-2xl relative ${
          theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        <button
          id="close-buy-modal-btn"
          onClick={onClose}
          className={`absolute top-4 right-4 p-1.5 rounded-lg transition-colors cursor-pointer ${
            theme === 'dark' ? 'hover:bg-zinc-800 text-zinc-400 hover:text-white' : 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        {!isOrderConfirmed ? (
          <>
            <h3 className="font-bold text-base mb-2">Review Order</h3>
            <div className="flex gap-4.5 mb-5 items-center">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-zinc-50 border border-zinc-100 flex-shrink-0">
                <img
                  src={buyProduct.image_url}
                  alt={buyProduct.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80';
                  }}
                />
              </div>
              <div>
                <h4 className="text-xs font-bold leading-normal line-clamp-1">{buyProduct.name}</h4>
                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 mt-1 block">
                  ₹{buyProduct.price.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <form onSubmit={executeCheckout} className="space-y-4">
              <div>
                <label className={`block text-xs font-bold mb-1.5 ${theme === 'dark' ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  Delivery Hub
                </label>

                <select
                  id="hub-region-select"
                  required
                  value={selectedHub}
                  onChange={(e) => {
                    const hub = e.target.value as 'Mumbai Hub' | 'Nagpur Hub' | '';
                    setSelectedHub(hub);
                    if (hub === 'Mumbai Hub') {
                      setShippingAddress('123 Marine Drive, Mumbai, Maharashtra 400001');
                    } else if (hub === 'Nagpur Hub') {
                      setShippingAddress('45 Wardha Road, Nagpur, Maharashtra 440001');
                    } else {
                      setShippingAddress('');
                    }
                  }}
                  className={`w-full px-3 py-2.5 text-xs border rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600 mb-3 ${
                    theme === 'dark' ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-50 border-zinc-200 text-zinc-900'
                  }`}
                >
                  <option value="">-- Select Delivery Hub --</option>
                  <option value="Mumbai Hub">📍 Mumbai Hub</option>
                  <option value="Nagpur Hub">📍 Nagpur Hub</option>
                </select>

                <label className={`block text-xs font-bold mb-1.5 ${theme === 'dark' ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  Shipping Address
                </label>
                <textarea
                  id="shipping-address-input"
                  required
                  rows={2}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Address auto-fills from hub or type manually..."
                  className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600 ${
                    theme === 'dark' ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-650' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder-zinc-400'
                  }`}
                />
                {savedAddresses.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    <label className={`block text-[10px] font-bold ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      Or select a saved location:
                    </label>
                    <div className="flex flex-wrap gap-1.5 max-h-[85px] overflow-y-auto pr-1 py-0.5">
                      {savedAddresses.map((addr) => (
                        <button
                          key={addr._id}
                          type="button"
                          onClick={() => setShippingAddress(`${addr.address_line}, ${addr.city} (${addr.postal_code})`)}
                          className={`px-2.5 py-1 text-[10px] font-semibold border rounded-lg transition-all cursor-pointer truncate max-w-[200px] ${
                            shippingAddress === `${addr.address_line}, ${addr.city} (${addr.postal_code})`
                              ? 'bg-indigo-600/10 border-indigo-500 text-indigo-600 dark:text-indigo-400'
                              : theme === 'dark'
                              ? 'bg-zinc-850 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                              : 'bg-zinc-100 border-zinc-200 hover:border-zinc-300 text-zinc-650'
                          }`}
                        >
                          {addr.address_line}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                id="confirm-checkout-btn"
                type="submit"
                disabled={isOrderPlacing}
                className={`w-full py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white rounded-xl text-xs font-bold shadow-md active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  isOrderPlacing ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {isOrderPlacing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Processing Razorpay Payment...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    Pay with Razorpay • ₹{buyProduct.price.toLocaleString('en-IN')}
                  </>
                )}
              </button>
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-zinc-500 dark:text-zinc-400 mt-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Secured by Razorpay • UPI, Cards, NetBanking, Wallets</span>
              </div>
            </form>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-4 border border-emerald-500/25">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base mb-2">Order Confirmed!</h3>
            <p className={`text-xs leading-relaxed mb-4 font-normal ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Thank you! Your order for <strong>{buyProduct.name}</strong> has been successfully placed. We will dispatch it soon.
            </p>

            <div className={`text-left p-3 rounded-xl mb-6 border text-xs space-y-1.5 ${
              theme === 'dark' ? 'bg-zinc-950 border-zinc-800 text-zinc-300' : 'bg-zinc-50 border-zinc-150 text-zinc-700'
            }`}>
              <div className="flex justify-between">
                <span className="font-semibold text-zinc-500">Order ID:</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{placedOrderId}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold text-zinc-500">Details ID:</span>
                <span className="font-mono break-all">{placedOrderDetailsId}</span>
              </div>
            </div>

            <button
              id="dismiss-buy-modal-btn"
              onClick={onClose}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md active:scale-[0.98] transition-all cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
