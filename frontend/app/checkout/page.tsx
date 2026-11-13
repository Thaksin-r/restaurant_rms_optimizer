'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import CustomerNavbar from '@/components/layout/CustomerNavbar';
import CustomerFooter from '@/components/layout/CustomerFooter';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, Order } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import { ShieldCheck, CreditCard, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, subtotal, clearCart } = useCart();
  const { user } = useAuth();

  const [customerName, setCustomerName] = useState(user?.username || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [orderType, setOrderType] = useState<'takeaway' | 'dine-in'>('takeaway');
  const [tableNumber, setTableNumber] = useState('1');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (cart.length === 0) {
      setError('Your cart is empty');
      return;
    }

    if (!customerName.trim()) {
      setError('Customer name is required');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        order_type: orderType,
        table_id: orderType === 'dine-in' ? parseInt(tableNumber) || 1 : null,
        customer_name: customerName,
        customer_phone: customerPhone || null,
        customer_email: customerEmail || null,
        items: cart.map((item) => ({
          menu_item_id: item.dish.id,
          qty: item.qty,
        })),
      };

      const createdOrder = await apiFetch<Order>('/api/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      clearCart();
      router.push(`/orders/${createdOrder.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to place order');
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#FDFBF7]">
        <CustomerNavbar />
        <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
          <p className="text-sm text-[#5C6660]">Your cart is empty. Please select dishes before checkout.</p>
          <button
            onClick={() => router.push('/menu')}
            className="px-6 py-2.5 rounded-full bg-[#1B382B] text-white text-xs font-medium"
          >
            Explore Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <CustomerNavbar />

      <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 py-12 w-full">
        <button
          onClick={() => router.push('/cart')}
          className="inline-flex items-center gap-1.5 text-xs text-[#5C6660] hover:text-[#1E2321] mb-6 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Cart</span>
        </button>

        <div className="mb-8">
          <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Fulfillment</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">Finalize Checkout</h1>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Guest / Contact Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 space-y-5 shadow-sm">
              <h2 className="font-serif text-xl font-medium text-[#1E2321] pb-3 border-b border-[#F7F4EC]">
                Guest Information
              </h2>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-[#1E2321] font-medium mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="E.g. Alexander Vance"
                    className="w-full px-4 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-xs text-[#1E2321] focus:outline-none focus:border-[#1B382B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#1E2321] font-medium mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-xs text-[#1E2321] focus:outline-none focus:border-[#1B382B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#1E2321] font-medium mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="alexander@domain.com"
                      className="w-full px-4 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-xs text-[#1E2321] focus:outline-none focus:border-[#1B382B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#1E2321] font-medium mb-2">Order Dining Type</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setOrderType('takeaway')}
                      className={`py-2.5 px-4 rounded-lg border text-xs font-medium text-center transition-all ${
                        orderType === 'takeaway'
                          ? 'border-[#1B382B] bg-[#1B382B] text-white'
                          : 'border-[#E6E2D8] bg-[#F7F4EC] text-[#5C6660]'
                      }`}
                    >
                      Takeaway Kiosk
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderType('dine-in')}
                      className={`py-2.5 px-4 rounded-lg border text-xs font-medium text-center transition-all ${
                        orderType === 'dine-in'
                          ? 'border-[#1B382B] bg-[#1B382B] text-white'
                          : 'border-[#E6E2D8] bg-[#F7F4EC] text-[#5C6660]'
                      }`}
                    >
                      Dine-in Table
                    </button>
                  </div>
                </div>

                {orderType === 'dine-in' && (
                  <div>
                    <label className="block text-[#1E2321] font-medium mb-1.5">Table Number</label>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-xs text-[#1E2321] focus:outline-none focus:border-[#1B382B]"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Payment Method Details */}
            <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 space-y-4 shadow-sm">
              <h2 className="font-serif text-xl font-medium text-[#1E2321] pb-3 border-b border-[#F7F4EC]">
                Payment Guarantee
              </h2>
              <div className="p-4 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-md text-[#1B382B]">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#1E2321]">Integrated Sandbox Gateway</div>
                    <div className="text-[11px] text-[#5C6660]">Pre-authorized test checkout (Zero simulated charges)</div>
                  </div>
                </div>
                <span className="text-xs font-medium text-[#1B382B]">Verified ✓</span>
              </div>
            </div>
          </div>

          {/* Order Bill Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 space-y-5 sticky top-28 shadow-sm">
              <h2 className="font-serif text-xl font-medium text-[#1E2321] pb-3 border-b border-[#F7F4EC]">
                Order Items ({cart.length})
              </h2>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.dish.id} className="flex justify-between items-center text-xs">
                    <div>
                      <span className="font-medium text-[#1E2321]">{item.dish.name}</span>
                      <span className="text-[#5C6660] ml-2">× {item.qty}</span>
                    </div>
                    <span className="text-[#1E2321] font-medium">{formatINR(item.dish.price * item.qty)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#F7F4EC] space-y-2.5 text-xs">
                <div className="flex justify-between text-[#5C6660]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#1E2321]">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#5C6660]">
                  <span>5% GST</span>
                  <span className="font-medium text-[#1E2321]">{formatINR(tax)}</span>
                </div>
                <div className="pt-3 border-t border-[#F7F4EC] flex justify-between text-base font-semibold text-[#1E2321]">
                  <span>Total Amount</span>
                  <span className="font-serif text-xl text-[#1B382B]">{formatINR(total)}</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-full bg-[#1B382B] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#142B21] transition-all disabled:opacity-50 shadow-sm"
                >
                  {loading ? 'Transacting & Deducting Stock...' : `Place & Pay ${formatINR(total)}`}
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#5C6660]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1B382B]" />
                <span>Instant kitchen dispatch & recipe stock validation</span>
              </div>
            </div>
          </div>
        </form>
      </main>

      <CustomerFooter />
    </div>
  );
}

