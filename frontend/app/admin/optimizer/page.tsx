'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch, OptimizationResult } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import {
  Cpu,
  Play,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sliders,
  DollarSign,
  PieChart,
  ArrowRight,
  Info
} from 'lucide-react';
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

export default function AdminOptimizerPage() {
  const [data, setData] = useState<OptimizationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [customCapacity, setCustomCapacity] = useState<number | ''>('');

  const fetchSummary = (capacity?: number) => {
    setRunning(true);
    const body = capacity ? { capacity } : {};
    apiFetch<OptimizationResult>('/api/optimizer/run', {
      method: 'POST',
      body: JSON.stringify(body),
    })
      .then((res) => {
        setData(res);
        setLoading(false);
        setRunning(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
        setRunning(false);
      });
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleRunCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cap = typeof customCapacity === 'number' ? customCapacity : undefined;
    fetchSummary(cap);
  };

  return (
    <div className="p-8 sm:p-10 space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6E2D8]">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1B382B]/10 text-[#1B382B] text-xs font-semibold mb-2">
            <Cpu className="w-3.5 h-3.5" />
            <span>Deterministic Algorithmic Suite</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321]">
            Intelligent Optimization Center
          </h1>
          <p className="text-xs text-[#5C6660] mt-1 max-w-2xl">
            Mathematical optimization hub executing 0/1 Knapsack Dynamic Programming, Longest Increasing Subsequence trend growth, QuickSort profit margin ranking, and Pareto 80/20 sales distribution.
          </p>
        </div>

        {/* Custom Capacity Constraint Form */}
        <form onSubmit={handleRunCustom} className="flex items-center gap-2 bg-white p-2 rounded-xl border border-[#E6E2D8] shadow-sm">
          <div className="flex flex-col">
            <span className="text-[10px] text-[#5C6660] uppercase font-bold px-1">Capacity Constraint</span>
            <input
              type="number"
              placeholder={`Default (${data?.total_available_stock || 100})`}
              value={customCapacity}
              onChange={(e) => setCustomCapacity(e.target.value ? parseInt(e.target.value) : '')}
              className="px-2 py-1 text-xs text-[#1E2321] rounded bg-[#F7F4EC] border border-[#E6E2D8] w-36 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={running}
            className="px-4 py-2.5 rounded-lg bg-[#1B382B] text-white text-xs font-semibold hover:bg-[#142B21] transition-all flex items-center gap-1.5 disabled:opacity-50 mt-auto"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>{running ? 'Computing...' : 'Recalculate'}</span>
          </button>
        </form>
      </div>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 bg-white rounded-xl border border-[#E6E2D8] animate-pulse" />
          ))}
        </div>
      ) : !data ? (
        <div className="text-center py-20 bg-white rounded-xl border border-[#E6E2D8]">
          <p className="text-sm text-[#5C6660]">Failed to calculate optimizations.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Key Algorithmic Indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-1">
              <span className="text-xs text-[#5C6660] font-medium">Knapsack Max Profit</span>
              <div className="font-serif text-2xl font-bold text-[#1B382B]">
                {formatINR(data.max_estimated_profit)}
              </div>
              <p className="text-[11px] text-[#7A8680]">Optimal menu yield given stock</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-1">
              <span className="text-xs text-[#5C6660] font-medium">Stock Budget (Capacity)</span>
              <div className="font-serif text-2xl font-bold text-[#1E2321]">
                {data.capacity_analyzed} <span className="text-xs font-sans text-[#5C6660]">units</span>
              </div>
              <p className="text-[11px] text-[#7A8680]">
                {data.total_available_stock} total ingredient units active
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-1">
              <span className="text-xs text-[#5C6660] font-medium">Trending Streak (LIS)</span>
              <div className="font-serif text-2xl font-bold text-[#C85A32]">
                {data.trending_growth_streak_lis} <span className="text-xs font-sans text-[#5C6660]">dishes</span>
              </div>
              <p className="text-[11px] text-[#7A8680]">Longest Increasing Subsequence</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-1">
              <span className="text-xs text-[#5C6660] font-medium">Selected vs Rejected</span>
              <div className="font-serif text-2xl font-bold text-[#1E2321]">
                {data.selected_dishes.length} <span className="text-xs font-sans text-[#5C6660]">/ {data.rejected_dishes.length}</span>
              </div>
              <p className="text-[11px] text-[#7A8680]">DP decision boundary count</p>
            </div>
          </div>

          {/* SECTION 1: 0/1 KNAPSACK OPTIMAL DISH SELECTION */}
          <div className="bg-white rounded-xl border border-[#E6E2D8] p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#F7F4EC]">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#1B382B] font-bold">Algorithm 1: Dynamic Programming</span>
                <h2 className="font-serif text-2xl font-medium text-[#1E2321] mt-0.5">
                  0/1 Knapsack Optimal Dish Portfolio
                </h2>
                <p className="text-xs text-[#5C6660] mt-1">
                  Solves the 0/1 Knapsack recurrence $DP[i][c] = \max(val + DP[i-1][c-wt], DP[i-1][c])$ to maximize net expected profit without violating total ingredient capacity constraints.
                </p>
              </div>
              <div className="mt-2 sm:mt-0 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#1B382B] text-white w-fit">
                Optimal Profit: {formatINR(data.max_estimated_profit)}
              </div>
            </div>

            {/* Selected vs Rejected lists */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Selected Dishes */}
              <div className="border border-[#E6E2D8] rounded-xl p-4 bg-[#FDFBF7] space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 pb-2 border-b border-[#E6E2D8]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Selected by Knapsack DP ({data.selected_dishes.length})</span>
                </div>
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {data.selected_dishes.map((d) => (
                    <div key={d.id} className="p-2.5 rounded-lg bg-white border border-[#E6E2D8] flex justify-between items-center text-xs">
                      <div>
                        <span className="font-medium text-[#1E2321] block">{d.name}</span>
                        <span className="text-[10px] text-[#7A8680]">Weight {d.weight} • Price {formatINR(d.price)}</span>
                      </div>
                      <span className="font-bold text-[#1B382B]">+{formatINR(d.profit)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rejected Dishes */}
              <div className="border border-[#E6E2D8] rounded-xl p-4 bg-[#FDFBF7] space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#5C6660] pb-2 border-b border-[#E6E2D8]">
                  <XCircle className="w-4 h-4 text-[#7A8680]" />
                  <span>Constrained Out / Rejected ({data.rejected_dishes.length})</span>
                </div>
                {data.rejected_dishes.length === 0 ? (
                  <div className="text-xs text-[#5C6660] py-8 text-center">
                    All available dishes fit within current stock capacity.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {data.rejected_dishes.map((d) => (
                      <div key={d.id} className="p-2.5 rounded-lg bg-white border border-[#E6E2D8] flex justify-between items-center text-xs opacity-70">
                        <div>
                          <span className="font-medium text-[#1E2321] block">{d.name}</span>
                          <span className="text-[10px] text-[#7A8680]">Weight {d.weight} • Price {formatINR(d.price)}</span>
                        </div>
                        <span className="text-[#5C6660]">+{formatINR(d.profit)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 2: PROFIT MARGIN RANKING (QUICKSORT) & PARETO 80/20 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* QuickSort Ranking */}
            <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#1B382B] font-bold">Algorithm 2: Divide & Conquer</span>
                <h3 className="font-serif text-xl font-medium text-[#1E2321]">
                  Profit Margin Ranking (QuickSort)
                </h3>
                <p className="text-xs text-[#5C6660] mt-0.5">
                  Dishes sorted by profit margin ratio $(Price - Cost) / Cost$ using recursive pivot partitioning.
                </p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.profit_margin_ranking_quicksort.slice(0, 8)}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E6E2D8" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} stroke="#7A8680" />
                    <YAxis tick={{ fontSize: 10 }} stroke="#7A8680" unit="%" />
                    <Tooltip formatter={(value) => [`${value}%`, 'Profit Margin']} />
                    <Bar dataKey="margin_pct" fill="#1B382B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pareto 80/20 Sales */}
            <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#1B382B] font-bold">Algorithm 3: Pareto Distribution</span>
                <h3 className="font-serif text-xl font-medium text-[#1E2321]">
                  Top 80% Revenue Contributors
                </h3>
                <p className="text-xs text-[#5C6660] mt-0.5">
                  Dishes responsible for the core 80% volume of cumulative sales.
                </p>
              </div>

              <div className="space-y-3">
                {data.pareto_top_80_percent.map((p) => (
                  <div key={p.id} className="p-3 rounded-lg bg-[#F7F4EC] text-xs space-y-1.5">
                    <div className="flex justify-between font-medium text-[#1E2321]">
                      <span>{p.name}</span>
                      <span className="font-bold text-[#1B382B]">{p.orders_sold} sold</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-[#5C6660]">
                      <span>Individual Share: {p.share_pct}%</span>
                      <span>Cumulative: {p.cumulative_pct}%</span>
                    </div>
                    <div className="w-full bg-[#E6E2D8] h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#C85A32] h-full" style={{ width: `${p.cumulative_pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 3: GREEDY PRICING & INVENTORY INTELLIGENCE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Greedy Suggestions */}
            <div className="lg:col-span-6 bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#C85A32] font-bold">Algorithm 4: Greedy Heuristics</span>
                <h3 className="font-serif text-xl font-medium text-[#1E2321]">
                  Dynamic Pricing & Discount Advice
                </h3>
                <p className="text-xs text-[#5C6660] mt-0.5">
                  Greedy rule-based price adjustments based on margin elasticity boundaries.
                </p>
              </div>

              <div className="space-y-2.5">
                {data.pricing_suggestions.map((s) => (
                  <div key={s.id} className="p-3 rounded-lg bg-[#FDFBF7] border border-[#E6E2D8] text-xs flex justify-between items-center">
                    <div>
                      <span className="font-medium text-[#1E2321]">{s.name}</span>
                      <p className="text-[11px] text-[#5C6660] mt-0.5">{s.recommendation}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-[#C85A32] block">{s.action}</span>
                      <span className="font-bold text-[#1B382B]">{formatINR(s.suggested_price)}</span>
                    </div>
                  </div>
                ))}

                {data.discount_suggestions.map((d) => (
                  <div key={d.id} className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200 text-xs flex justify-between items-center">
                    <div>
                      <span className="font-medium text-emerald-900">{d.name}</span>
                      <p className="text-[11px] text-emerald-700 mt-0.5">{d.reason}</p>
                    </div>
                    <span className="font-bold text-emerald-800 px-2 py-0.5 bg-emerald-100 rounded">
                      Suggest {d.suggested_discount_pct}% Off
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Inventory Shortage Predictions */}
            <div className="lg:col-span-6 bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-rose-700 font-bold">Algorithm 5: Inventory Telemetry</span>
                <h3 className="font-serif text-xl font-medium text-[#1E2321]">
                  Ingredient Shortage Alerts ({data.low_stock_alerts.length})
                </h3>
                <p className="text-xs text-[#5C6660] mt-0.5">
                  Ingredients currently breaching or approaching zero-fulfillment thresholds.
                </p>
              </div>

              {data.low_stock_alerts.length === 0 ? (
                <div className="p-8 text-center text-xs text-emerald-800 bg-emerald-50 rounded-xl border border-emerald-200">
                  All ingredients have sufficient stock to fulfill incoming knapsack demand!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {data.low_stock_alerts.map((alert) => (
                    <div key={alert.id} className="p-3 rounded-lg bg-rose-50/50 border border-rose-200 text-xs flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                        <div>
                          <span className="font-medium text-rose-950">{alert.name}</span>
                          <p className="text-[11px] text-rose-700">
                            Available: {alert.current_stock} {alert.unit} (Min required: {alert.min_required} {alert.unit})
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold uppercase text-rose-600 block">{alert.status}</span>
                        <span className="text-xs font-semibold text-rose-900">Reorder {alert.suggested_reorder} {alert.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

