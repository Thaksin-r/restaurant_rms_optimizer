'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts';
import { TrendingUp, DollarSign, Calendar, BarChart2 } from 'lucide-react';

interface RevenueTrend {
  date: string;
  revenue: number;
  orders: number;
}

export default function AdminAnalyticsPage() {
  const [trends, setTrends] = useState<RevenueTrend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<RevenueTrend[]>('/api/analytics/revenue-trends')
      .then((data) => {
        setTrends(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const totalPeriodRevenue = trends.reduce((acc, t) => acc + t.revenue, 0);
  const totalPeriodOrders = trends.reduce((acc, t) => acc + t.orders, 0);

  return (
    <div className="p-8 sm:p-10 space-y-8 max-w-7xl">
      <div className="pb-6 border-b border-[#E6E2D8]">
        <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Business Intelligence</span>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">
          Revenue & Sales Analytics
        </h1>
        <p className="text-xs text-[#5C6660] mt-1">
          Historical order volume trajectories and daily financial performance.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-2">
          <span className="text-xs text-[#5C6660]">Period Total Revenue</span>
          <div className="font-serif text-3xl font-bold text-[#1B382B]">
            {formatINR(totalPeriodRevenue)}
          </div>
          <p className="text-[11px] text-[#7A8680]">Across logged historical order dates</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-2">
          <span className="text-xs text-[#5C6660]">Total Fulfillment Volume</span>
          <div className="font-serif text-3xl font-bold text-[#1E2321]">
            {totalPeriodOrders} <span className="text-sm font-sans font-normal text-[#5C6660]">completed orders</span>
          </div>
          <p className="text-[11px] text-[#7A8680]">Verified customer transactions</p>
        </div>
      </div>

      {/* Revenue Trend Chart */}
      <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#F7F4EC]">
          <h2 className="font-serif text-xl font-medium text-[#1E2321] flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#1B382B]" />
            <span>Daily Revenue Performance</span>
          </h2>
        </div>

        <div className="h-80 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E6E2D8" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#7A8680" />
              <YAxis tick={{ fontSize: 11 }} stroke="#7A8680" />
              <Tooltip formatter={(value) => [formatINR(Number(value)), 'Revenue']} />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#1B382B"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#1B382B' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Daily Orders Bar Chart */}
      <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#F7F4EC]">
          <h2 className="font-serif text-xl font-medium text-[#1E2321] flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-[#C85A32]" />
            <span>Daily Order Volume</span>
          </h2>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E6E2D8" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#7A8680" />
              <YAxis tick={{ fontSize: 11 }} stroke="#7A8680" />
              <Tooltip formatter={(value) => [`${value} orders`, 'Order Count']} />
              <Bar dataKey="orders" fill="#C85A32" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

