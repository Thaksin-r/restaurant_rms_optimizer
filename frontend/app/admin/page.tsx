'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch, WS_BASE_URL } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import {
  DollarSign,
  ShoppingBag,
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Flame,
  Radio
} from 'lucide-react';

interface DashboardStats {
  today_revenue: number;
  total_revenue: number;
  today_orders: number;
  pending_orders: number;
  completed_orders: number;
  low_stock_count: number;
  best_selling_dishes: Array<{
    id: number;
    name: string;
    orders_sold: number;
    price: number;
  }>;
  recent_transactions: Array<{
    id: number;
    customer_name: string;
    total: number;
    status: string;
    created_at: string;
  }>;
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [livePulse, setLivePulse] = useState(false);

  const fetchStats = () => {
    apiFetch<DashboardStats>('/api/analytics/dashboard-stats')
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchStats();

    // Setup live listener for incoming orders
    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(WS_BASE_URL);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.event === 'NEW_ORDER' || msg.event === 'ORDER_STATUS_CHANGED' || msg.event === 'INVENTORY_UPDATED') {
            setLivePulse(true);
            setTimeout(() => setLivePulse(false), 2000);
            fetchStats();
          }
        } catch {
          // ignore ping
        }
      };
    } catch (e) {
      console.warn(e);
    }

    return () => {
      if (ws) ws.close();
    };
  }, []);

  return (
    <div className="p-8 sm:p-10 space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6E2D8]">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Kitchen Operations</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">
            Shopkeeper Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {livePulse && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 animate-bounce">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
              Live Order Event Received!
            </span>
          )}
          <Link
            href="/admin/optimizer"
            className="px-5 py-2.5 rounded-full bg-[#1B382B] text-white text-xs font-semibold hover:bg-[#142B21] transition-all flex items-center gap-2 shadow-sm"
          >
            <span>Run 0/1 Knapsack Optimizer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Today's Revenue */}
        <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-[#5C6660]">
            <span>Today&apos;s Revenue</span>
            <div className="p-2 rounded-lg bg-[#1B382B]/10 text-[#1B382B]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-2xl font-bold text-[#1E2321]">
            {stats ? formatINR(stats.today_revenue) : '...'}
          </div>
          <div className="text-[11px] text-[#7A8680]">
            All-time: {stats ? formatINR(stats.total_revenue) : '...'}
          </div>
        </div>

        {/* Total Orders Today */}
        <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-[#5C6660]">
            <span>Today&apos;s Tickets</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-2xl font-bold text-[#1E2321]">
            {stats ? stats.today_orders : '...'}
          </div>
          <div className="text-[11px] text-[#7A8680]">
            Real orders placed today
          </div>
        </div>

        {/* Pending Orders */}
        <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-[#5C6660]">
            <span>Kitchen Queue</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-2xl font-bold text-[#C85A32]">
            {stats ? stats.pending_orders : '...'}
          </div>
          <div className="text-[11px] text-[#7A8680]">
            Needs immediate cooking dispatch
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs text-[#5C6660]">
            <span>Low Stock Alerts</span>
            <div className="p-2 rounded-lg bg-rose-50 text-rose-700">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="font-serif text-2xl font-bold text-rose-700">
            {stats ? stats.low_stock_count : '...'}
          </div>
          <div className="text-[11px] text-[#7A8680]">
            Ingredients below min threshold
          </div>
        </div>
      </div>

      {/* Grid: Best-Sellers & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Best Selling Dishes */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#F7F4EC]">
            <h2 className="font-serif text-xl font-medium text-[#1E2321] flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#C85A32]" />
              <span>Top Sold Dishes</span>
            </h2>
            <Link href="/admin/menu" className="text-xs text-[#1B382B] hover:underline font-medium">
              View Catalog
            </Link>
          </div>

          <div className="space-y-3">
            {stats?.best_selling_dishes?.map((dish, i) => (
              <div key={dish.id} className="flex items-center justify-between p-3 rounded-lg bg-[#F7F4EC] text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-5 text-center font-bold text-[#5C6660]">#{i + 1}</span>
                  <div>
                    <span className="font-medium text-[#1E2321] block">{dish.name}</span>
                    <span className="text-[11px] text-[#7A8680]">{formatINR(dish.price)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-[#1B382B]">{dish.orders_sold} sold</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Kitchen Transactions */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#F7F4EC]">
            <h2 className="font-serif text-xl font-medium text-[#1E2321]">Recent Live Orders</h2>
            <Link href="/admin/orders" className="text-xs text-[#1B382B] hover:underline font-medium">
              Manage All Orders
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#E6E2D8] text-[#5C6660]">
                  <th className="py-2.5 font-medium">Ticket</th>
                  <th className="py-2.5 font-medium">Customer</th>
                  <th className="py-2.5 font-medium">Total</th>
                  <th className="py-2.5 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F7F4EC]">
                {stats?.recent_transactions?.map((t) => (
                  <tr key={t.id} className="hover:bg-[#FDFBF7]">
                    <td className="py-3 font-medium text-[#1E2321]">#{t.id}</td>
                    <td className="py-3 text-[#5C6660]">{t.customer_name}</td>
                    <td className="py-3 font-semibold text-[#1B382B]">{formatINR(t.total)}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F7F4EC] text-[#1E2321] capitalize">
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href="/admin/orders"
                        className="text-xs text-[#1B382B] hover:text-[#C85A32] font-medium"
                      >
                        Inspect →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

