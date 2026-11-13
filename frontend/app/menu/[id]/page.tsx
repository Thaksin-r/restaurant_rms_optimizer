'use client';

import React, { useEffect, useState, use, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import CustomerNavbar from '@/components/layout/CustomerNavbar';
import CustomerFooter from '@/components/layout/CustomerFooter';
import { apiFetch, MenuItem } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { Clock, Plus, Minus, ArrowLeft, ShieldCheck, Check } from 'lucide-react';

function DishDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const id = resolvedParams?.id;
  const [dish, setDish] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    if (id) {
      apiFetch<MenuItem>(`/api/menu/items/${id}`)
        .then((data) => {
          setDish(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [id]);

  const handleAddToCart = () => {
    if (!dish) return;
    addToCart(dish, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[#5C6660]">
        Loading culinary details...
      </div>
    );
  }

  if (!dish) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-sm text-[#5C6660]">Dish not found or is currently unavailable.</p>
        <button
          onClick={() => router.push('/menu')}
          className="px-5 py-2.5 rounded-full bg-[#1B382B] text-white text-xs"
        >
          Return to Menu
        </button>
      </div>
    );
  }

  return (
    <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 py-12 w-full">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-xs text-[#5C6660] hover:text-[#1E2321] mb-8 font-medium"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Menu</span>
      </button>

      <div className="bg-white rounded-2xl border border-[#E6E2D8] overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-2">
        {/* Dish Image */}
        <div className="aspect-[4/3] md:aspect-auto relative bg-[#F7F4EC]">
          <img
            src={
              dish.image_url ||
              'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop'
            }
            alt={dish.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Details & Controls */}
        <div className="p-8 sm:p-10 flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#F7F4EC] text-xs font-semibold text-[#1B382B]">
                {dish.category_name}
              </span>
              <span className="flex items-center gap-1 text-xs text-[#5C6660]">
                <Clock className="w-3.5 h-3.5" /> {dish.prep_time} mins prep
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321]">
              {dish.name}
            </h1>

            <div className="text-2xl font-serif font-bold text-[#1B382B]">
              {formatINR(dish.price)}
            </div>

            <p className="text-xs text-[#5C6660] leading-relaxed">
              Prepared with precision following calibrated recipe weight constraints. Each ingredient is cross-checked against live kitchen inventory to guarantee maximum freshness and fulfillment reliability.
            </p>

            <div className="pt-4 border-t border-[#F7F4EC] space-y-2">
              <div className="flex items-center gap-2 text-xs text-[#1B382B]">
                <ShieldCheck className="w-4 h-4 text-[#1B382B]" />
                <span className="font-medium">Recipe-backed ingredient stock verified</span>
              </div>
              <div className="text-[11px] text-[#7A8680]">
                Taxes (5% GST) calculated transparently at checkout.
              </div>
            </div>
          </div>

          {/* Quantity Selector & Add Button */}
          <div className="pt-6 border-t border-[#E6E2D8] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#1E2321]">Select Quantity</span>
              <div className="flex items-center border border-[#E6E2D8] rounded-full bg-[#F7F4EC] px-2 py-1">
                <button
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  className="p-1 text-[#5C6660] hover:text-[#1E2321]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-xs font-semibold text-[#1E2321]">{qty}</span>
                <button
                  onClick={() => setQty((prev) => prev + 1)}
                  className="p-1 text-[#5C6660] hover:text-[#1E2321]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              className={`w-full py-3.5 rounded-full text-xs font-semibold tracking-wide uppercase transition-all shadow-sm flex items-center justify-center gap-2 ${
                added
                  ? 'bg-[#1B382B] text-white'
                  : 'bg-[#C85A32] text-white hover:bg-[#A64724]'
              }`}
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added {qty} to Cart</span>
                </>
              ) : (
                <span>Add to Order • {formatINR(dish.price * qty)}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function DishDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <CustomerNavbar />
      <Suspense fallback={<div className="p-20 text-center text-xs text-[#5C6660]">Loading dish...</div>}>
        <DishDetailContent params={params} />
      </Suspense>
      <CustomerFooter />
    </div>
  );
}
