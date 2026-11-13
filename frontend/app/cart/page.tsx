'use client';

import React from 'react';
import Link from 'next/link';
import CustomerNavbar from '@/components/layout/CustomerNavbar';
import CustomerFooter from '@/components/layout/CustomerFooter';
import { useCart } from '@/context/CartContext';
import { formatINR } from '@/lib/utils';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';

export default function CartPage() {
  const { cart, updateQty, removeFromCart, subtotal, clearCart } = useCart();
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <CustomerNavbar />

      <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 py-12 w-full">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#E6E2D8]">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Tasting Order</span>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">Your Cart</h1>
          </div>
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs text-[#5C6660] hover:text-[#C85A32] underline"
            >
              Clear Cart
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-[#E6E2D8] p-8 space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#F7F4EC] flex items-center justify-center text-[#5C6660] mx-auto">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-medium text-[#1E2321]">Your cart is currently empty</h2>
            <p className="text-xs text-[#5C6660] max-w-sm mx-auto">
              Explore our chef-curated culinary items and start crafting your dining order.
            </p>
            <div className="pt-2">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1B382B] text-white text-xs font-semibold hover:bg-[#142B21] transition-all"
              >
                <span>Browse Dining Menu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Cart Items List */}
            <div className="lg:col-span-7 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.dish.id}
                  className="bg-white rounded-xl border border-[#E6E2D8] p-5 flex items-center gap-4 justify-between"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={
                        item.dish.image_url ||
                        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop'
                      }
                      alt={item.dish.name}
                      className="w-16 h-16 rounded-lg object-cover bg-[#F7F4EC]"
                    />
                    <div>
                      <h3 className="font-serif text-base font-medium text-[#1E2321]">
                        {item.dish.name}
                      </h3>
                      <p className="text-xs text-[#5C6660] mt-0.5">
                        {formatINR(item.dish.price)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Qty Adjuster */}
                    <div className="flex items-center border border-[#E6E2D8] rounded-full bg-[#F7F4EC] px-2 py-0.5">
                      <button
                        onClick={() => updateQty(item.dish.id, item.qty - 1)}
                        className="p-1 text-[#5C6660] hover:text-[#1E2321]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-semibold text-[#1E2321]">
                        {item.qty}
                      </span>
                      <button
                        onClick={() => updateQty(item.dish.id, item.qty + 1)}
                        className="p-1 text-[#5C6660] hover:text-[#1E2321]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right min-w-[70px]">
                      <span className="text-xs font-semibold text-[#1B382B]">
                        {formatINR(item.dish.price * item.qty)}
                      </span>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.dish.id)}
                      className="text-[#5C6660] hover:text-[#C85A32] p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 space-y-5 sticky top-28">
                <h2 className="font-serif text-xl font-medium text-[#1E2321] pb-3 border-b border-[#F7F4EC]">
                  Bill Breakdown
                </h2>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between text-[#5C6660]">
                    <span>Items Subtotal</span>
                    <span className="font-medium text-[#1E2321]">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#5C6660]">
                    <span>GST (5%)</span>
                    <span className="font-medium text-[#1E2321]">{formatINR(tax)}</span>
                  </div>
                  <div className="pt-3 border-t border-[#F7F4EC] flex justify-between text-sm font-semibold text-[#1E2321]">
                    <span>Estimated Total</span>
                    <span className="font-serif text-lg text-[#1B382B]">{formatINR(total)}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/checkout"
                    className="w-full py-3.5 rounded-full bg-[#1B382B] text-white text-xs font-semibold tracking-wide uppercase hover:bg-[#142B21] transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <p className="text-[11px] text-[#7A8680] text-center leading-normal">
                  Inventory stock is dynamically reserved upon checkout order placement.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <CustomerFooter />
    </div>
  );
}

