'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch, Order, WS_BASE_URL } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import { Check, X, Clock, ChefHat, CheckCircle2, AlertCircle, Filter, ArrowUpDown } from 'lucide-react';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchOrders = () => {
    apiFetch<Order[]>('/api/orders')
      .then((data) => {
        setOrders(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrders();

    // Listen to real-time events
    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(WS_BASE_URL);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.event === 'NEW_ORDER' || msg.event === 'ORDER_STATUS_CHANGED') {
            fetchOrders();
          }
        } catch {
          // ignore
        }
      };
    } catch (e) {
      console.warn(e);
    }

    return () => {
      if (ws) ws.close();
    };
  }, []);

  const handleUpdateStatus = async (orderId: number, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      await apiFetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      fetchOrders();
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (filterStatus === 'all') return true;
    return o.status === filterStatus;
  });

  const statuses = ['all', 'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];

  return (
    <div className="p-8 sm:p-10 space-y-8 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6E2D8]">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Kitchen Dispatch</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">
            Order Management
          </h1>
          <p className="text-xs text-[#5C6660] mt-1">Live order board synchronized with kitchen stations.</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${
                filterStatus === s
                  ? 'bg-[#1B382B] text-white shadow-sm'
                  : 'bg-white border border-[#E6E2D8] text-[#5C6660] hover:text-[#1E2321]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 bg-white rounded-xl border border-[#E6E2D8] animate-pulse" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-[#E6E2D8] p-8">
          <p className="text-sm text-[#5C6660]">No orders found for &quot;{filterStatus}&quot;.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-xl border border-[#E6E2D8] p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F7F4EC]">
                <div className="flex items-center gap-3">
                  <span className="font-serif text-lg font-bold text-[#1E2321]">
                    Ticket #{order.id}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F7F4EC] text-[#1B382B] capitalize">
                    {order.status}
                  </span>
                  <span className="text-xs text-[#5C6660] capitalize">
                    ({order.order_type}{order.table_id ? ` - Table #${order.table_id}` : ''})
                  </span>
                </div>
                <div className="text-xs text-[#5C6660]">
                  Placed {new Date(order.created_at).toLocaleTimeString()} ({new Date(order.created_at).toLocaleDateString()})
                </div>
              </div>

              {/* Items row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {order.items.map((it) => (
                  <div key={it.id} className="p-2.5 rounded-lg bg-[#F7F4EC] text-xs flex justify-between items-center">
                    <div>
                      <span className="font-medium text-[#1E2321]">{it.dish_name}</span>
                      <span className="text-[#5C6660] ml-2">× {it.qty}</span>
                    </div>
                    <span className="font-semibold text-[#1B382B]">{formatINR(it.line_total)}</span>
                  </div>
                ))}
              </div>

              {/* Status Update Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#F7F4EC]">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#5C6660]">Guest: <strong className="text-[#1E2321]">{order.customer_name || 'Guest'}</strong></span>
                  <span className="text-xs text-[#5C6660]">•</span>
                  <span className="text-xs text-[#5C6660]">Total: <strong className="text-[#1B382B]">{formatINR(order.total)}</strong></span>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto">
                  <span className="text-xs text-[#5C6660] mr-1">Move Status:</span>
                  {['confirmed', 'preparing', 'ready', 'completed', 'cancelled'].map((st) => (
                    <button
                      key={st}
                      disabled={updatingId === order.id || order.status === st}
                      onClick={() => handleUpdateStatus(order.id, st)}
                      className={`px-3 py-1 rounded text-[11px] font-medium capitalize border transition-all ${
                        order.status === st
                          ? 'bg-[#1B382B] text-white border-[#1B382B] opacity-90'
                          : 'bg-white text-[#1E2321] border-[#E6E2D8] hover:bg-[#F7F4EC]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

