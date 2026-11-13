'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import { Users, Mail, Phone, ShoppingBag } from 'lucide-react';

interface CustomerRecord {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  orders_count: number;
  total_spent: number;
  created_at?: string;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<CustomerRecord[]>('/api/analytics/customers')
      .then((data) => {
        setCustomers(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="p-8 sm:p-10 space-y-8 max-w-7xl">
      <div className="pb-6 border-b border-[#E6E2D8]">
        <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Guest Ledger</span>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">
          Customer Management
        </h1>
        <p className="text-xs text-[#5C6660] mt-1">
          Customer purchase frequency, lifetime value and contact details.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E6E2D8] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F4EC] text-[#5C6660] border-b border-[#E6E2D8]">
              <tr>
                <th className="p-4 font-medium">Guest Name</th>
                <th className="p-4 font-medium">Contact Email</th>
                <th className="p-4 font-medium">Phone</th>
                <th className="p-4 font-medium">Orders Placed</th>
                <th className="p-4 font-medium">Lifetime Spend</th>
                <th className="p-4 font-medium text-right">Member Since</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F7F4EC]">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-[#FDFBF7]">
                  <td className="p-4 font-medium text-[#1E2321] flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#1B382B]/10 text-[#1B382B] flex items-center justify-center font-bold text-[10px]">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    <span>{c.name}</span>
                  </td>
                  <td className="p-4 text-[#5C6660]">{c.email || '—'}</td>
                  <td className="p-4 text-[#5C6660]">{c.phone || '—'}</td>
                  <td className="p-4 font-medium text-[#1E2321]">{c.orders_count} tickets</td>
                  <td className="p-4 font-semibold text-[#1B382B]">{formatINR(c.total_spent)}</td>
                  <td className="p-4 text-[#7A8680] text-right">
                    {c.created_at ? new Date(c.created_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

