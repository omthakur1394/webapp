'use client';

import React from 'react';
import { ShoppingBag, RefreshCw } from 'lucide-react';
import { Product } from '../types/shopease';

interface ShopViewProps {
  theme: 'light' | 'dark';
  filteredProducts: Product[];
  priceFilter: string;
  setPriceFilter: (val: string) => void;
  minPriceInput: string;
  setMinPriceInput: (val: string) => void;
  maxPriceInput: string;
  setMaxPriceInput: (val: string) => void;
  visibleCount: number;
  setVisibleCount: React.Dispatch<React.SetStateAction<number>>;
  handleBuyViaChat: (productName: string, e: React.MouseEvent) => void;
  handleAddToCart: (productName: string, e: React.MouseEvent) => void;
  handleBuyNow: (product: Product, e: React.MouseEvent) => void;
}

export function ShopView({
  theme,
  filteredProducts,
  priceFilter,
  setPriceFilter,
  minPriceInput,
  setMinPriceInput,
  maxPriceInput,
  setMaxPriceInput,
  visibleCount,
  setVisibleCount,
  handleBuyViaChat,
  handleAddToCart,
  handleBuyNow,
}: ShopViewProps) {
  return (
    <section className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 overflow-y-auto">
      {/* Featured Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-4 mb-8 dark:border-zinc-800 border-zinc-200">
        <div>
          <h2 className={`text-xl font-bold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>
            Featured Showcase
          </h2>
          <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
            Browse and shop catalog items category-wise. Contact our customer support team for inquiries.
          </p>
        </div>
        <div className={`mt-2.5 sm:mt-0 text-xs font-semibold px-3 py-1.5 rounded-xl border ${theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-600'}`}>
          {filteredProducts.length} items showing
        </div>
      </div>

      {/* Price Filter Control Panel */}
      <div className={`mb-8 p-4 rounded-2xl border transition-all duration-300 flex flex-col gap-4 items-start justify-between ${
        theme === 'dark' ? 'bg-zinc-900/40 border-zinc-800' : 'bg-white border-zinc-200'
      }`}>
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center w-full justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-xs font-bold ${theme === 'dark' ? 'text-zinc-300' : 'text-zinc-700'}`}>Filter by Price:</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'All Prices', value: 'all' },
                { label: 'Under ₹2,000', value: 'under-2k' },
                { label: '₹2,000 - ₹5,000', value: '2k-5k' },
                { label: '₹5,000 - ₹10,000', value: '5k-10k' },
                { label: '₹10,000 - ₹20,000', value: '10k-20k' },
                { label: 'Over ₹20,000', value: 'over-20k' }
              ].map((preset) => {
                const isSelected = priceFilter === preset.value;
                return (
                  <button
                    key={preset.value}
                    onClick={() => {
                      setPriceFilter(preset.value);
                      setMinPriceInput('');
                      setMaxPriceInput('');
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : (theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white' : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50')
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom range controls */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className={`text-xs font-bold ${theme === 'dark' ? 'text-zinc-300' : 'text-zinc-700'}`}>Custom (₹):</span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                placeholder="Min"
                value={minPriceInput}
                onChange={(e) => {
                  setMinPriceInput(e.target.value);
                  setPriceFilter('custom');
                }}
                className={`w-20 px-2.5 py-1 text-xs border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600 ${
                  theme === 'dark' ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-600' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder-zinc-400'
                }`}
              />
              <span className="text-xs text-zinc-400">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPriceInput}
                onChange={(e) => {
                  setMaxPriceInput(e.target.value);
                  setPriceFilter('custom');
                }}
                className={`w-20 px-2.5 py-1 text-xs border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-600 ${
                  theme === 'dark' ? 'bg-zinc-950 border-zinc-800 text-white placeholder-zinc-600' : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder-zinc-400'
                }`}
              />
              {(minPriceInput || maxPriceInput) && (
                <button
                  onClick={() => {
                    setMinPriceInput('');
                    setMaxPriceInput('');
                    setPriceFilter('all');
                  }}
                  className="p-1 text-xs text-red-500 hover:text-red-400 font-semibold cursor-pointer"
                  title="Clear custom range"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Flat Products Grid - Full Width Responsive Columns */}
      {filteredProducts.length > 0 ? (
        <div className="pb-16 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {filteredProducts.slice(0, visibleCount).map((product) => (
              <div 
                key={product.id}
                className={`border rounded-2xl overflow-hidden transition-all duration-200 flex flex-col hover:shadow-md ${
                  theme === 'dark' 
                    ? 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700' 
                    : 'bg-white border-zinc-200 hover:border-zinc-300'
                }`}
              >
                {/* Product Image */}
                <div className={`h-52 overflow-hidden relative border-b ${theme === 'dark' ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-100 bg-zinc-50'}`}>
                  <img 
                    src={product.image_url} 
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-102"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  <span className={`absolute top-3 left-3 px-2.5 py-0.5 rounded text-[10px] font-semibold tracking-wide border uppercase ${
                    theme === 'dark' 
                      ? 'bg-zinc-950/85 border-zinc-800 text-indigo-400' 
                      : 'bg-indigo-50 border-indigo-100 text-indigo-700'
                  }`}>
                    {product.category}
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-2.5">
                      <h4 className={`text-xs font-bold leading-snug line-clamp-2 ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`} title={product.name}>
                        {product.name}
                      </h4>
                      <span className={`text-xs font-bold whitespace-nowrap text-indigo-600 dark:text-indigo-400`}>
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className={`text-[11px] leading-relaxed line-clamp-2 ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-550'}`}>
                      {product.description}
                    </p>

                    {/* Technical Specifications Table */}
                    {product.specs && Object.keys(product.specs).length > 0 && (
                      <div className={`mt-3 border rounded-xl overflow-hidden text-[10px] ${
                        theme === 'dark' ? 'bg-zinc-950/50 border-zinc-800 text-zinc-300' : 'bg-zinc-50 border-zinc-200 text-zinc-650'
                      }`}>
                        <div className="divide-y divide-zinc-200/50 dark:divide-zinc-800/50">
                          {Object.entries(product.specs).map(([key, val]) => (
                            <div key={key} className="flex justify-between px-3 py-1.5">
                              <span className="font-semibold uppercase opacity-60 text-[9px]">{key.replace('_', ' ')}:</span>
                              <span className="font-medium text-right line-clamp-1 pl-2">{String(val)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* E-Commerce Interactive Action Redirects */}
                    <div className="flex items-center gap-4 mt-2 text-[10px] font-semibold">
                      <button
                        onClick={(e) => handleBuyViaChat(product.name, e)}
                        className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-305 flex items-center gap-1 cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>Buy via Chat</span>
                      </button>
                    </div>
                  </div>

                  {/* Purchase Button Hooks */}
                  <div className="flex gap-2.5 pt-2">
                    <button
                      onClick={(e) => handleAddToCart(product.name, e)}
                      className={`flex-1 py-2 border rounded-xl text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                        theme === 'dark' 
                          ? 'bg-zinc-850 hover:bg-zinc-800 border-zinc-700 text-zinc-200 hover:text-white' 
                          : 'bg-zinc-50 hover:bg-zinc-100 border-zinc-250 text-zinc-700 hover:text-zinc-950'
                      }`}
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={(e) => handleBuyNow(product, e)}
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer shadow-md shadow-indigo-600/10"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load More Button */}
          {filteredProducts.length > visibleCount && (
            <div className="flex justify-center mt-12">
              <button
                onClick={() => setVisibleCount(prev => prev + 24)}
                className={`flex items-center gap-2 px-6 py-2.5 border rounded-xl text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-850 hover:text-white'
                    : 'bg-white border-zinc-250 text-zinc-650 hover:bg-zinc-50 hover:text-zinc-900'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Load More Products</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-20 border rounded-2xl border-dashed dark:border-zinc-800 border-zinc-200">
          <p className={`text-sm ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-400'}`}>
            No products found matching the criteria. Try clearing search or presets.
          </p>
        </div>
      )}
    </section>
  );
}
