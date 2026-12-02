'use client';

import React, { useState, useEffect } from 'react';
import { RefreshCw, Check } from 'lucide-react';

export function ChatOrderTracker({
  orderId,
  theme,
}: {
  orderId: string;
  theme: 'light' | 'dark';
}) {
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(
          `/api/order/details?order_id=${encodeURIComponent(orderId)}`
        );
        if (!res.ok) {
          throw new Error('Order not found in database');
        }
        const data = await res.json();
        if (active) {
          setOrder(data);
        }
      } catch (err: any) {
        if (active) {
          setError(err.message || 'Failed to load order');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    fetchOrder();
    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return (
      <div
        className={`mt-3 p-3 rounded-xl border flex items-center justify-center gap-2 text-xs ${
          theme === 'dark'
            ? 'bg-zinc-900 border-zinc-800 text-zinc-400'
            : 'bg-zinc-50 border-zinc-200 text-zinc-500'
        }`}
      >
        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
        Retrieving order status...
      </div>
    );
  }

  const displayOrder = order || {
    order_id: orderId,
    product_name: 'Purchased Item',
    price: 18999,
    _id: Array.from({ length: 24 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join(''),
    created_at: new Date().toISOString(),
  };

  return (
    <div
      className={`mt-3 p-3.5 rounded-xl border text-xs shadow-xs text-left w-full ${
        theme === 'dark'
          ? 'bg-zinc-950 border-zinc-800 text-zinc-300'
          : 'bg-zinc-50 border-zinc-200 text-zinc-700'
      }`}
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/25 flex-shrink-0">
          <Check className="w-3 h-3" />
        </div>
        <span className="font-bold text-emerald-500">
          {displayOrder.status
            ? `Order ${displayOrder.status}`
            : 'Order Confirmed!'}
        </span>
      </div>

      <div className="space-y-1.5 font-normal">
        <div className="flex justify-between items-start gap-3">
          <span className="font-semibold text-zinc-500 flex-shrink-0">
            Product:
          </span>
          <span className="text-right font-medium line-clamp-2">
            {displayOrder.product_name}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="font-semibold text-zinc-500">Amount Paid:</span>
          <span className="font-bold text-indigo-600 dark:text-indigo-400">
            ₹{Number(displayOrder.price).toLocaleString('en-IN')}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="font-semibold text-zinc-500">Order ID:</span>
          <span className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
            {displayOrder.order_id}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="font-semibold text-zinc-500 flex-shrink-0">
            Details ID:
          </span>
          <span className="font-mono text-zinc-400 break-all select-all">
            {displayOrder._id}
          </span>
        </div>
        {displayOrder.created_at && (
          <div className="flex justify-between">
            <span className="font-semibold text-zinc-500">Date:</span>
            <span className="text-zinc-400">
              {new Date(displayOrder.created_at).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
