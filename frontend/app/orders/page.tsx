'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import CustomerNavbar from '@/components/layout/CustomerNavbar';
import CustomerFooter from '@/components/layout/CustomerFooter';
import { apiFetch, Order } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { Clock, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CustomerOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If user has customer_id, filter by it, otherwise load all recent orders
    const endpoint = user?.customer_id
      ? `/api/orders?customer_id=${user.customer_id}`
      : '/api/orders';

    apiFetch<Order[]>(endpoint)
      .then((data) => {
        setOrders(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [user]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">Completed</span>;
      case 'preparing':
        return <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">In Kitchen</span>;
      case 'ready':
        return <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">Ready for Pickup</span>;
      case 'confirmed':
        return <span className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold">Confirmed</span>;
      case 'cancelled':
        return <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold">Cancelled</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-semibold">Pending</span>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <CustomerNavbar />

      <main className="flex-grow max-w-5xl mx-auto px-4 sm:px-6 py-12 w-full">
        <div className="mb-8">
          <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Account Activity</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">My Orders</h1>
          <p className="text-xs text-[#5C6660] mt-1">Review live preparation updates and receipt histories.</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-28 bg-white rounded-xl border border-[#E6E2D8] animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-[#E6E2D8] p-8 space-y-4">
            <h2 className="font-serif text-2xl font-medium text-[#1E2321]">No orders placed yet</h2>
            <p className="text-xs text-[#5C6660]">When you place orders, live status updates will appear here.</p>
            <div className="pt-2">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1B382B] text-white text-xs font-semibold hover:bg-[#142B21]"
              >
                Browse Menu
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-xl border border-[#E6E2D8] p-6 shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3">
                    <span className="font-serif text-lg font-medium text-[#1E2321]">
                      Order #{order.id}
                    </span>
                    {getStatusBadge(order.status)}
                    <span className="text-xs text-[#5C6660] capitalize">({order.order_type})</span>
                  </div>

                  <p className="text-xs text-[#5C6660]">
                    Placed on {new Date(order.created_at).toLocaleDateString()} at{' '}
                    {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>

                  <div className="text-xs text-[#1E2321] pt-1 font-medium">
                    {order.items.length} items: {order.items.map((i) => `${i.dish_name} (×${i.qty})`).join(', ')}
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F7F4EC]">
                  <span className="font-serif text-lg font-bold text-[#1B382B]">
                    {formatINR(order.total)}
                  </span>
                  <Link
                    href={`/orders/${order.id}`}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#F7F4EC] text-[#1B382B] hover:bg-[#1B382B] hover:text-white text-xs font-semibold transition-colors"
                  >
                    <span>Track Live</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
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

