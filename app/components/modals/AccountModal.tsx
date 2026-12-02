'use client';

import React from 'react';
import { X, Truck, Check } from 'lucide-react';

interface AccountModalProps {
  theme: 'light' | 'dark';
  activeAccountTab: 'orders' | 'addresses';
  setActiveAccountTab: (tab: 'orders' | 'addresses') => void;
  isOrdersLoading: boolean;
  userOrders: any[];
  isAddressesLoading: boolean;
  savedAddresses: any[];
  editingAddressId: string | null;
  setEditingAddressId: (id: string | null) => void;
  newAddressLine: string;
  setNewAddressLine: (val: string) => void;
  newCity: string;
  setNewCity: (val: string) => void;
  newPostalCode: string;
  setNewPostalCode: (val: string) => void;
  newAddressIsDefault: boolean;
  setNewAddressIsDefault: (val: boolean) => void;
  handleSaveAddress: (e: React.FormEvent) => void;
  handleDeleteAddress: (id: string) => void;
  onClose: () => void;
}

export function AccountModal({
  theme,
  activeAccountTab,
  setActiveAccountTab,
  isOrdersLoading,
  userOrders,
  isAddressesLoading,
  savedAddresses,
  editingAddressId,
  setEditingAddressId,
  newAddressLine,
  setNewAddressLine,
  newCity,
  setNewCity,
  newPostalCode,
  setNewPostalCode,
  newAddressIsDefault,
  setNewAddressIsDefault,
  handleSaveAddress,
  handleDeleteAddress,
  onClose,
}: AccountModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn animate-duration-200">
      <div
        id="account-modal"
        className={`border rounded-2xl max-w-3xl w-full p-6 shadow-2xl transition-all duration-200 relative flex flex-col max-h-[85vh] ${
          theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 p-1.5 rounded-lg transition-colors cursor-pointer ${
            theme === 'dark' ? 'hover:bg-zinc-800 text-zinc-400 hover:text-white' : 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          👤 User Account Dashboard
        </h2>

        <div className="flex border-b mb-4 dark:border-zinc-800 border-zinc-150">
          <button
            onClick={() => setActiveAccountTab('orders')}
            className={`py-2 px-4 border-b-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              activeAccountTab === 'orders'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-700'
            }`}
          >
            📋 Order History
          </button>
          <button
            onClick={() => setActiveAccountTab('addresses')}
            className={`py-2 px-4 border-b-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              activeAccountTab === 'addresses'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-700'
            }`}
          >
            📍 Saved Addresses
          </button>
        </div>

        <div className="overflow-y-auto pr-1 flex-1 py-1">
          {activeAccountTab === 'orders' && (
            <div className="space-y-4">
              {isOrdersLoading ? (
                <div className="text-center py-6 text-xs text-zinc-500">Loading order history...</div>
              ) : userOrders.length === 0 ? (
                <div className="text-center py-6 text-xs text-zinc-500">No orders placed yet.</div>
              ) : (
                userOrders.map((order) => (
                  <div
                    key={order._id}
                    className={`p-4 border rounded-xl shadow-xs transition-all ${
                      theme === 'dark' ? 'bg-zinc-850 border-zinc-850/45' : 'bg-zinc-50 border-zinc-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b dark:border-zinc-800 border-zinc-200">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-indigo-600 dark:text-indigo-400">
                          {order.order_id}
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          {new Date(order.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          order.status === 'Delivered'
                            ? 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                            : order.status === 'Out for Delivery'
                            ? 'bg-purple-500/10 text-purple-500 border-purple-500/20'
                            : order.status === 'Dispatched'
                            ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20'
                            : order.status === 'Placed'
                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                            : order.status === 'Refunded'
                            ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                            : order.status === 'Returned'
                            ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                            : 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-500">Product:</span>
                        <span className="font-medium text-right max-w-[280px] truncate">{order.product_name}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-500">Price:</span>
                        <span className="font-bold">₹{Number(order.price).toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t dark:border-zinc-800 border-zinc-200">
                      {(() => {
                        const orderDate = new Date(order.created_at);
                        const expectedDelivery = new Date(orderDate.getTime() + 7 * 24 * 60 * 60 * 1000);
                        const expectedDateFormatted =
                          order.estimated_delivery ||
                          expectedDelivery.toLocaleDateString('en-IN', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          });
                        const deliveredDateFormatted = order.delivered_at
                          ? new Date(order.delivered_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
                          : expectedDateFormatted;

                        return (
                          <>
                            <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500 mb-2">
                              <span>Shipment Tracking</span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  order.status === 'Delivered'
                                    ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                                    : order.status === 'Out for Delivery'
                                    ? 'bg-purple-500/10 text-purple-500 border border-purple-500/20'
                                    : order.status === 'Dispatched'
                                    ? 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20'
                                    : order.status === 'Placed'
                                    ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                    : 'bg-zinc-500/10 text-zinc-500 border border-zinc-500/20'
                                }`}
                              >
                                {order.status}
                              </span>
                            </div>
                            <div className="grid grid-cols-4 gap-1.5 text-center mb-2.5">
                              {['Placed', 'Dispatched', 'Out for Delivery', 'Delivered'].map((step, idx) => {
                                const stages = ['Placed', 'Dispatched', 'Out for Delivery', 'Delivered'];
                                const currentIdx = stages.indexOf(order.status);
                                const isDone = currentIdx >= idx;
                                const isCurrent = currentIdx === idx;
                                return (
                                  <div key={step} className="flex flex-col items-center">
                                    <div
                                      className={`w-full h-1.5 rounded-full mb-1 transition-all ${
                                        isDone ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-zinc-200 dark:bg-zinc-700/60'
                                      }`}
                                    />
                                    <span
                                      className={`text-[9px] sm:text-[10px] leading-tight ${
                                        isCurrent
                                          ? 'font-bold text-indigo-600 dark:text-indigo-400'
                                          : isDone
                                          ? 'font-medium text-zinc-700 dark:text-zinc-300'
                                          : 'text-zinc-400 dark:text-zinc-500'
                                      }`}
                                    >
                                      {step}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>

                            <div className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60">
                              <span className="text-zinc-500 font-medium flex items-center gap-1.5 text-[11px]">
                                <Truck className="w-3.5 h-3.5 text-indigo-500" />
                                {order.status === 'Delivered' ? 'Delivery Completed:' : 'Expected Delivery:'}
                              </span>
                              <span className="font-bold text-[11px]">
                                {order.status === 'Delivered' ? (
                                  <span className="text-emerald-500 flex items-center gap-1">
                                    <Check className="w-3 h-3" /> Delivered on {deliveredDateFormatted}
                                  </span>
                                ) : order.status === 'Out for Delivery' ? (
                                  <span className="text-purple-500 font-bold">
                                    Today by 8:00 PM ({expectedDateFormatted})
                                  </span>
                                ) : order.status === 'Paused' || order.status === 'On Hold' ? (
                                  <span className="text-amber-500">Fulfillment Paused</span>
                                ) : (
                                  <span className="text-indigo-600 dark:text-indigo-400">
                                    Expected by {expectedDateFormatted}
                                  </span>
                                )}
                              </span>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeAccountTab === 'addresses' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveAddress}
                className={`p-4 border rounded-xl space-y-3 ${
                  theme === 'dark' ? 'bg-zinc-850/50 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
                }`}
              >
                <h3 className="text-xs font-bold">
                  {editingAddressId ? '✏️ Edit Saved Address' : '➕ Add New Address'}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] text-zinc-400 font-bold mb-1">Street Address</label>
                    <input
                      type="text"
                      required
                      value={newAddressLine}
                      onChange={(e) => setNewAddressLine(e.target.value)}
                      placeholder="e.g. 123 Main St, Apt 4"
                      className={`w-full px-3 py-1.5 border rounded-lg text-xs outline-none transition-all ${
                        theme === 'dark' ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-zinc-200'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-zinc-400 font-bold mb-1">City</label>
                    <input
                      type="text"
                      required
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      placeholder="e.g. Springfield"
                      className={`w-full px-3 py-1.5 border rounded-lg text-xs outline-none transition-all ${
                        theme === 'dark' ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-zinc-200'
                      }`}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex gap-4">
                    <div className="w-[120px]">
                      <label className="block text-[10px] text-zinc-400 font-bold mb-1">Postal Code</label>
                      <input
                        type="text"
                        required
                        value={newPostalCode}
                        onChange={(e) => setNewPostalCode(e.target.value)}
                        placeholder="e.g. 627001"
                        className={`w-full px-3 py-1.5 border rounded-lg text-xs outline-none transition-all ${
                          theme === 'dark' ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-zinc-200'
                        }`}
                      />
                    </div>
                    <label className="flex items-center gap-1.5 self-end pb-2.5 cursor-pointer text-xs select-none">
                      <input
                        type="checkbox"
                        checked={newAddressIsDefault}
                        onChange={(e) => setNewAddressIsDefault(e.target.checked)}
                        className="w-3.5 h-3.5 accent-indigo-600 rounded cursor-pointer"
                      />
                      Set as Default
                    </label>
                  </div>
                  <div className="flex gap-2 self-end pb-1.5">
                    {editingAddressId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAddressId(null);
                          setNewAddressLine('');
                          setNewCity('');
                          setNewPostalCode('');
                          setNewAddressIsDefault(false);
                        }}
                        className={`px-3 py-1.5 border rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          theme === 'dark' ? 'border-zinc-700 text-zinc-300 hover:bg-zinc-800' : 'border-zinc-200 text-zinc-650 hover:bg-zinc-100'
                        }`}
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs cursor-pointer shadow-md shadow-indigo-600/10 active:scale-[0.98] transition-all"
                    >
                      {editingAddressId ? 'Save Changes' : 'Add Address'}
                    </button>
                  </div>
                </div>
              </form>

              <div className="space-y-3">
                <h3 className="text-xs font-bold">📍 Saved Locations</h3>
                {isAddressesLoading ? (
                  <div className="text-center py-4 text-xs text-zinc-500">Loading saved locations...</div>
                ) : savedAddresses.length === 0 ? (
                  <div className="text-center py-4 text-xs text-zinc-500">No saved addresses found.</div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {savedAddresses.map((addr) => (
                      <div
                        key={addr._id}
                        className={`p-3 border rounded-xl relative flex flex-col justify-between gap-3 transition-all ${
                          addr.is_default
                            ? 'border-indigo-500/50 bg-indigo-500/[0.02] dark:bg-indigo-500/[0.01]'
                            : theme === 'dark' ? 'bg-zinc-850 border-zinc-800' : 'bg-white border-zinc-200'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            <span className="font-bold text-xs">{addr.address_line}</span>
                            {addr.is_default && (
                              <span className="text-[8px] font-extrabold px-1.5 py-0.5 bg-indigo-600 text-white uppercase rounded-full">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-zinc-400">
                            {addr.city} ({addr.postal_code})
                          </p>
                        </div>
                        <div className="flex items-center gap-2 border-t pt-2 dark:border-zinc-800 border-zinc-150 justify-end">
                          <button
                            onClick={() => {
                              setEditingAddressId(addr._id);
                              setNewAddressLine(addr.address_line);
                              setNewCity(addr.city);
                              setNewPostalCode(addr.postal_code);
                              setNewAddressIsDefault(addr.is_default);
                            }}
                            className="text-[10px] text-indigo-500 hover:text-indigo-400 font-bold transition-colors cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteAddress(addr._id)}
                            className="text-[10px] text-red-500 hover:text-red-400 font-bold transition-colors cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
