'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import CustomerNavbar from '@/components/layout/CustomerNavbar';
import CustomerFooter from '@/components/layout/CustomerFooter';
import { apiFetch, MenuItem, Category } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { Search, Clock, Plus, Check } from 'lucide-react';

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const [addedIds, setAddedIds] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    Promise.all([
      apiFetch<Category[]>('/api/menu/categories'),
      apiFetch<MenuItem[]>('/api/menu/items?available_only=true'),
    ])
      .then(([cats, items]) => {
        setCategories(cats);
        setMenuItems(items);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load menu data:', err);
        setLoading(false);
      });
  }, []);

  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = selectedCategory ? item.category_id === selectedCategory : true;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAdd = (dish: MenuItem) => {
    addToCart(dish, 1);
    setAddedIds((prev) => ({ ...prev, [dish.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [dish.id]: false }));
    }, 1200);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFBF7]">
      <CustomerNavbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="mb-10 text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Seasonal Palette</span>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#1E2321]">Dining Menu</h1>
          <p className="text-xs sm:text-sm text-[#5C6660]">
            Each culinary dish is balanced with precise ingredient measurements and prepared to order.
          </p>
        </div>

        {/* Search and Category Filters */}
        <div className="flex flex-col md:flex-row gap-6 items-center justify-between mb-10 pb-6 border-b border-[#E6E2D8]">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 scrollbar-none">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === null
                  ? 'bg-[#1B382B] text-white shadow-sm'
                  : 'bg-[#F7F4EC] text-[#5C6660] hover:text-[#1E2321]'
              }`}
            >
              All Courses ({menuItems.length})
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === c.id
                    ? 'bg-[#1B382B] text-white shadow-sm'
                    : 'bg-[#F7F4EC] text-[#5C6660] hover:text-[#1E2321]'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#5C6660] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search dishes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-full bg-[#F7F4EC] border border-[#E6E2D8] text-xs text-[#1E2321] focus:outline-none focus:border-[#1B382B]"
            />
          </div>
        </div>

        {/* Menu Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 bg-[#F7F4EC] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-[#E6E2D8]">
            <p className="text-sm text-[#5C6660]">No dishes found matching your selection.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((dish) => (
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
                    <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-semibold text-[#1B382B] shadow-sm">
                      {formatINR(dish.price)}
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs text-[#5C6660] mb-1.5">
                      <span className="px-2 py-0.5 rounded bg-[#F7F4EC] font-medium">{dish.category_name}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {dish.prep_time} mins</span>
                    </div>
                    <Link href={`/menu/${dish.id}`} className="hover:text-[#1B382B]">
                      <h3 className="font-serif text-xl font-medium text-[#1E2321]">{dish.name}</h3>
                    </Link>
                    <p className="text-xs text-[#5C6660] mt-2 line-clamp-2">
                      Freshly prepared in our kitchen with strict recipe proportions and fresh ingredients.
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 border-t border-[#F7F4EC] flex items-center justify-between">
                  <Link
                    href={`/menu/${dish.id}`}
                    className="text-xs text-[#5C6660] hover:text-[#1E2321] font-medium underline"
                  >
                    View Details
                  </Link>
                  <button
                    onClick={() => handleAdd(dish)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition-all ${
                      addedIds[dish.id]
                        ? 'bg-[#1B382B] text-white'
                        : 'bg-[#F7F4EC] text-[#1E2321] hover:bg-[#1B382B] hover:text-white'
                    }`}
                  >
                    {addedIds[dish.id] ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to Order</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <CustomerFooter />
    </div>
  );
}

