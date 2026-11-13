'use client';

import React from 'react';
import { Settings, Shield, Database, Radio, Check } from 'lucide-react';

export default function AdminSettingsPage() {
  return (
    <div className="p-8 sm:p-10 space-y-8 max-w-5xl">
      <div className="pb-6 border-b border-[#E6E2D8]">
        <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Configuration</span>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">
          Store & System Settings
        </h1>
        <p className="text-xs text-[#5C6660] mt-1">
          Global restaurant parameters, tax computations, and WebSocket telemetry status.
        </p>
      </div>

      <div className="space-y-6">
        {/* Tax & Financials */}
        <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-4">
          <h2 className="font-serif text-xl font-medium text-[#1E2321] pb-2 border-b border-[#F7F4EC]">
            Financial & Tax Rules
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8]">
              <span className="text-[#5C6660] block mb-1">Goods & Services Tax (GST)</span>
              <div className="font-bold text-base text-[#1E2321]">5.00% Standard Restaurant GST</div>
              <p className="text-[11px] text-[#7A8680] mt-1">Applied transparently during bill calculation</p>
            </div>
            <div className="p-4 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8]">
              <span className="text-[#5C6660] block mb-1">Currency Format</span>
              <div className="font-bold text-base text-[#1E2321]">Indian Rupee (₹ INR)</div>
              <p className="text-[11px] text-[#7A8680] mt-1">Localized number formatting (e.g. ₹1,200.00)</p>
            </div>
          </div>
        </div>

        {/* Algorithm Knobs */}
        <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-4">
          <h2 className="font-serif text-xl font-medium text-[#1E2321] pb-2 border-b border-[#F7F4EC]">
            Optimization Parameters
          </h2>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-lg bg-[#FDFBF7] border border-[#E6E2D8]">
              <div>
                <span className="font-medium text-[#1E2321] block">Knapsack Capacity Cap</span>
                <span className="text-[11px] text-[#5C6660]">Maximum scaling ceiling prevents dynamic programming matrix blowup</span>
              </div>
              <span className="font-mono text-xs font-bold text-[#1B382B]">1,000 units</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-[#FDFBF7] border border-[#E6E2D8]">
              <div>
                <span className="font-medium text-[#1E2321] block">Greedy Margin Thresholds</span>
                <span className="text-[11px] text-[#5C6660]">Low margin alert (&lt;20%) and competitive discount trigger (&gt;60%)</span>
              </div>
              <span className="font-mono text-xs font-bold text-[#1B382B]">20% / 60%</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-[#FDFBF7] border border-[#E6E2D8]">
              <div>
                <span className="font-medium text-[#1E2321] block">Pareto Cutoff Target</span>
                <span className="text-[11px] text-[#5C6660]">Cumulative volume proportion for top dish identification</span>
              </div>
              <span className="font-mono text-xs font-bold text-[#1B382B]">80.0%</span>
            </div>
          </div>
        </div>

        {/* Telemetry Status */}
        <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-4">
          <h2 className="font-serif text-xl font-medium text-[#1E2321] pb-2 border-b border-[#F7F4EC]">
            System Telemetry & Architecture
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2 text-emerald-800">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Full-duplex WebSocket dispatcher active for kitchen status & inventory broadcasts.</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-800">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Database schema migrations applied: orders.status ENUM updated with full lifecycle.</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-800">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Bcrypt password hashing enabled for role-based access control.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

