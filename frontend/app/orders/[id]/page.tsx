'use client';

import React, { useEffect, useState, use, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import CustomerNavbar from '@/components/layout/CustomerNavbar';
import CustomerFooter from '@/components/layout/CustomerFooter';
import { apiFetch, Order, WS_BASE_URL } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import { CheckCircle2, Clock, ChefHat, Bell, AlertCircle, ArrowLeft, Radio } from 'lucide-react';

function OrderTrackingContent({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const id = resolvedParams?.id;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [liveConnected, setLiveConnected] = useState(false);

  useEffect(() => {
    if (!id) return;

    // Fetch initial order data
    apiFetch<Order>(`/api/orders/${id}`)
      .then((data) => {
        setOrder(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });

    // Establish WebSocket for live telemetry
    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(WS_BASE_URL);
      ws.onopen = () => setLiveConnected(true);
      ws.onclose = () => setLiveConnected(false);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (
            msg.event === 'ORDER_STATUS_CHANGED' &&
            msg.data.order_id === parseInt(id as string)
          ) {
            setOrder((prev) => (prev ? { ...prev, status: msg.data.status } : prev));
          }
        } catch {
          // ignore plain text ping/pong
        }
      };
    } catch (e) {
      console.warn('WebSocket connection error, fallback to static state:', e);
    }

    return () => {
      if (ws) ws.close();
    };
  }, [id]);

  const stages = [
    { key: 'pending', label: 'Order Received', desc: 'Sent to kitchen queue' },
    { key: 'confirmed', label: 'Confirmed', desc: 'Ingredients inspected & allocated' },
    { key: 'preparing', label: 'In Kitchen', desc: 'Chef actively crafting dishes' },
    { key: 'ready', label: 'Ready', desc: 'Packed and prepared for dispatch' },
    { key: 'completed', label: 'Completed', desc: 'Served or handed to guest' },
  ];

  const getStageIndex = (status: string) => {
    const idx = stages.findIndex((s) => s.key === status);
    return idx >= 0 ? idx : 0;
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center text-xs text-[#5C6660]">
        Connecting to kitchen order feed...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <p className="text-sm text-[#5C6660]">Order #{id} not found.</p>
        <button
          onClick={() => router.push('/orders')}
          className="px-6 py-2.5 rounded-full bg-[#1B382B] text-white text-xs"
        >
          Back to Orders
        </button>
      </div>
    );
  }

  const currentIdx = getStageIndex(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 py-12 w-full">
      <button
        onClick={() => router.push('/orders')}
        className="inline-flex items-center gap-1.5 text-xs text-[#5C6660] hover:text-[#1E2321] mb-6 font-medium"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>All Orders</span>
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-[#E6E2D8]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Live Ticket</span>
            {liveConnected && (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Live Sync
              </span>
            )}
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">
            Order #{order.id}
          </h1>
        </div>
        <div className="text-left sm:text-right">
          <span className="text-xs text-[#5C6660] uppercase tracking-wider block">Customer Name</span>
          <span className="font-serif text-lg font-medium text-[#1E2321]">{order.customer_name || 'Guest'}</span>
        </div>
      </div>

      {/* Live Status Pipeline */}
      <div className="bg-white rounded-2xl border border-[#E6E2D8] p-8 shadow-sm mb-8">
        <h2 className="font-serif text-xl font-medium text-[#1E2321] mb-8">Preparation Progress</h2>

        {isCancelled ? (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <span className="font-bold">This order was cancelled.</span> Stock has been automatically restored.
            </div>
          </div>
        ) : (
          <div className="relative">
            {/* Progress Line */}
            <div className="absolute top-4 left-4 right-4 h-0.5 bg-[#E6E2D8] hidden sm:block -z-0">
              <div
                className="h-full bg-[#1B382B] transition-all duration-500"
                style={{ width: `${(currentIdx / (stages.length - 1)) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 sm:gap-2 relative z-10">
              {stages.map((stage, i) => {
                const completed = i <= currentIdx;
                const isCurrent = i === currentIdx;

                return (
                  <div key={stage.key} className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                        completed
                          ? 'bg-[#1B382B] text-white shadow-sm'
                          : 'bg-[#F7F4EC] text-[#7A8680] border border-[#E6E2D8]'
                      } ${isCurrent ? 'ring-4 ring-[#1B382B]/20 scale-110' : ''}`}
                    >
                      {completed ? '✓' : i + 1}
                    </div>
                    <div>
                      <div className={`text-xs font-medium ${isCurrent ? 'text-[#1B382B] font-bold' : 'text-[#1E2321]'}`}>
                        {stage.label}
                      </div>
                      <div className="text-[10px] text-[#7A8680] mt-0.5 leading-tight sm:max-w-[120px]">
                        {stage.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Order Details & Bill Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 shadow-sm space-y-4">
          <h3 className="font-serif text-lg font-medium text-[#1E2321] pb-2 border-b border-[#F7F4EC]">
            Ordered Items
          </h3>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between items-center text-xs">
                <div>
                  <span className="font-medium text-[#1E2321]">{item.dish_name}</span>
                  <span className="text-[#5C6660] ml-2">× {item.qty}</span>
                </div>
                <span className="font-semibold text-[#1E2321]">{formatINR(item.line_total)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 shadow-sm space-y-4">
          <h3 className="font-serif text-lg font-medium text-[#1E2321] pb-2 border-b border-[#F7F4EC]">
            Receipt Summary
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-[#5C6660]">
              <span>Type</span>
              <span className="font-medium text-[#1E2321] capitalize">{order.order_type}</span>
            </div>
            {order.table_id && (
              <div className="flex justify-between text-[#5C6660]">
                <span>Table Number</span>
                <span className="font-medium text-[#1E2321]">Table #{order.table_id}</span>
              </div>
            )}
            <div className="flex justify-between text-[#5C6660]">
              <span>Subtotal</span>
              <span className="font-medium text-[#1E2321]">{formatINR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#5C6660]">
              <span>5% GST</span>
              <span className="font-medium text-[#1E2321]">{formatINR(order.tax)}</span>
            </div>
            <div className="pt-3 border-t border-[#F7F4EC] flex justify-between text-base font-semibold text-[#1E2321]">
              <span>Total Paid</span>
              <span className="font-serif text-lg text-[#1B382B]">{formatINR(order.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function OrderTrackingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <CustomerNavbar />
      <Suspense fallback={<div className="p-20 text-center text-xs text-[#5C6660]">Loading ticket...</div>}>
        <OrderTrackingContent params={params} />
      </Suspense>
      <CustomerFooter />
    </div>
  );
}
