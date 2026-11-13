'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import CustomerNavbar from '@/components/layout/CustomerNavbar';
import CustomerFooter from '@/components/layout/CustomerFooter';
import { apiFetch, MenuItem } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { ArrowRight, Sparkles, Clock, CheckCircle2, ShieldCheck, TrendingUp, Cpu } from 'lucide-react';

export default function HomePage() {
  const [featuredDishes, setFeaturedDishes] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const [addedId, setAddedId] = useState<number | null>(null);

  useEffect(() => {
    apiFetch<MenuItem[]>('/api/menu/items?available_only=true')
      .then((data) => {
        setFeaturedDishes(data.slice(0, 6));
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load menu items:', err);
        setLoading(false);
      });
  }, []);

  const handleAdd = (dish: MenuItem) => {
    addToCart(dish, 1);
    setAddedId(dish.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <CustomerNavbar />

      <main className="flex-grow">
        {/* Editorial Hero Section */}
        <section className="relative overflow-hidden bg-[#1B382B] text-[#FDFBF7] py-24 sm:py-32 border-b border-[#142B21]">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#FDFBF7_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FDFBF7]/10 border border-[#FDFBF7]/20 text-xs font-sans tracking-widest uppercase text-[#E6E2D8]">
                  <Sparkles className="w-3.5 h-3.5 text-[#C85A32]" />
                  <span>Culinary Craft Meets Algorithmic Precision</span>
                </div>
                <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl tracking-tight leading-[1.08] font-medium">
                  Where authentic flavor meets mathematical balance.
                </h1>
                <p className="text-base sm:text-lg text-[#D1CCBF] font-light max-w-2xl leading-relaxed">
                  Every dish is governed by strict recipe-based inventory synchronization, dynamic margin calculations, and real-time kitchen dispatching.
                </p>
                <div className="pt-4 flex flex-wrap gap-4">
                  <Link
                    href="/menu"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C85A32] text-white font-medium hover:bg-[#A64724] transition-all shadow-md text-sm"
                  >
                    <span>Explore Dining Menu</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/admin/optimizer"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/10 text-white font-medium hover:bg-white/20 transition-all border border-white/20 text-sm"
                  >
                    <Cpu className="w-4 h-4 text-[#E6E2D8]" />
                    <span>View Optimization Engine</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 relative">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl border-4 border-white/10 relative bg-[#2C332F]">
                  <img
                    src="https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1000&auto=format&fit=crop"
                    alt="Authentic Gourmet Dining"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8 text-white">
                    <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Chef Signature</span>
                    <h3 className="font-serif text-2xl font-normal mt-1">Chicken Biriyani Royal</h3>
                    <p className="text-xs text-[#D1CCBF] mt-1 font-light">Layered basmati rice, tender chicken & whole toasted aromatic spices.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Value Proposition Grid */}
        <section className="py-16 bg-[#F7F4EC] border-b border-[#E6E2D8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-8 bg-[#FDFBF7] rounded-xl border border-[#E6E2D8] shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-[#1B382B]/10 flex items-center justify-center text-[#1B382B] mb-5">
                  <Cpu className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-medium text-[#1E2321] mb-2">0/1 Knapsack Optimization</h3>
                <p className="text-xs text-[#5C6660] leading-relaxed">
                  Maximizes kitchen profit output given live ingredient capacities using deterministic dynamic programming rather than opaque approximations.
                </p>
              </div>

              <div className="p-8 bg-[#FDFBF7] rounded-xl border border-[#E6E2D8] shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-[#C85A32]/10 flex items-center justify-center text-[#C85A32] mb-5">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-medium text-[#1E2321] mb-2">Ingredient Stock Safety</h3>
                <p className="text-xs text-[#5C6660] leading-relaxed">
                  Every order deducts precise recipe measurements in real time, preventing unfulfillable orders and food waste.
                </p>
              </div>

              <div className="p-8 bg-[#FDFBF7] rounded-xl border border-[#E6E2D8] shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-[#1B382B]/10 flex items-center justify-center text-[#1B382B] mb-5">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-medium text-[#1E2321] mb-2">Sales Analytics & Pareto 80/20</h3>
                <p className="text-xs text-[#5C6660] leading-relaxed">
                  Dynamic analysis of revenue concentration, LIS sales trajectory identification, and greedy margin heuristics.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Seasonal Dishes */}
        <section className="py-20 bg-[#FDFBF7]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
              <div>
                <span className="text-xs font-sans uppercase tracking-widest text-[#C85A32] font-semibold">Carefully Curated</span>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-2">Chef&apos;s Featured Selection</h2>
              </div>
              <Link
                href="/menu"
                className="mt-4 sm:mt-0 text-sm font-medium text-[#1B382B] hover:text-[#C85A32] flex items-center gap-1 group"
              >
                <span>View Full Menu</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-72 bg-[#F7F4EC] rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {featuredDishes.map((dish) => (
                  <div
                    key={dish.id}
                    className="bg-white rounded-xl border border-[#E6E2D8] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="aspect-[16/10] overflow-hidden bg-[#F7F4EC] relative">
                        <img
                          src={
                            dish.image_url ||
                            'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop'
                          }
                          alt={dish.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-semibold text-[#1B382B]">
                          {formatINR(dish.price)}
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="flex items-center gap-2 text-xs text-[#5C6660] mb-1">
                          <span className="px-2 py-0.5 rounded bg-[#F7F4EC] font-medium">{dish.category_name}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {dish.prep_time} mins</span>
                        </div>
                        <h4 className="font-serif text-xl font-medium text-[#1E2321] mt-1">{dish.name}</h4>
                        <p className="text-xs text-[#5C6660] mt-2 line-clamp-2">
                          Crafted with fresh farm-sourced ingredients and calibrated recipe proportions.
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-2 border-t border-[#F7F4EC] flex items-center justify-between">
                      <Link
                        href={`/menu/${dish.id}`}
                        className="text-xs text-[#5C6660] hover:text-[#1E2321] font-medium underline"
                      >
                        Details
                      </Link>
                      <button
                        onClick={() => handleAdd(dish)}
                        className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                          addedId === dish.id
                            ? 'bg-[#1B382B] text-white'
                            : 'bg-[#F7F4EC] text-[#1E2321] hover:bg-[#1B382B] hover:text-white'
                        }`}
                      >
                        {addedId === dish.id ? 'Added ✓' : 'Add to Tasting'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <CustomerFooter />
    </div>
  );
}
