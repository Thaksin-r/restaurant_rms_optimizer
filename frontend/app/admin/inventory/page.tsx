'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch, Ingredient, WS_BASE_URL } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import { AlertTriangle, Plus, RefreshCw, CheckCircle2, Sliders, X } from 'lucide-react';

export default function AdminInventoryPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIng, setSelectedIng] = useState<Ingredient | null>(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustAction, setAdjustAction] = useState<'adjust' | 'set'>('adjust');

  const fetchIngredients = () => {
    apiFetch<Ingredient[]>('/api/inventory/ingredients')
      .then((data) => {
        setIngredients(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchIngredients();

    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(WS_BASE_URL);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.event === 'INVENTORY_UPDATED' || msg.event === 'NEW_ORDER') {
            fetchIngredients();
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

  const handleStockUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIng) return;

    try {
      await apiFetch(`/api/inventory/ingredients/${selectedIng.id}/adjust`, {
        method: 'POST',
        body: JSON.stringify({
          amount: parseFloat(adjustAmount),
          action: adjustAction,
        }),
      });
      setSelectedIng(null);
      setAdjustAmount('');
      fetchIngredients();
    } catch (err: any) {
      alert(err.message || 'Failed to update stock');
    }
  };

  return (
    <div className="p-8 sm:p-10 space-y-8 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6E2D8]">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Live Storage</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">
            Inventory & Ingredient Stock
          </h1>
          <p className="text-xs text-[#5C6660] mt-1">
            Real-time pantry counts tied automatically to kitchen order fulfillment.
          </p>
        </div>

        <button
          onClick={fetchIngredients}
          className="px-4 py-2 rounded-full border border-[#E6E2D8] bg-white text-xs text-[#5C6660] hover:text-[#1E2321] flex items-center gap-1.5 shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Stock</span>
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl border border-[#E6E2D8] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F4EC] text-[#5C6660] border-b border-[#E6E2D8]">
              <tr>
                <th className="p-4 font-medium">Ingredient</th>
                <th className="p-4 font-medium">Current Stock</th>
                <th className="p-4 font-medium">Min Required</th>
                <th className="p-4 font-medium">Max Capacity</th>
                <th className="p-4 font-medium">Unit Cost</th>
                <th className="p-4 font-medium">Condition</th>
                <th className="p-4 font-medium text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F7F4EC]">
              {ingredients.map((ing) => (
                <tr key={ing.id} className="hover:bg-[#FDFBF7]">
                  <td className="p-4 font-medium text-[#1E2321]">{ing.name}</td>
                  <td className="p-4 font-semibold text-[#1E2321]">
                    {ing.stock} <span className="text-[#5C6660] font-normal">{ing.unit}</span>
                  </td>
                  <td className="p-4 text-[#5C6660]">
                    {ing.min_required} {ing.unit}
                  </td>
                  <td className="p-4 text-[#7A8680]">
                    {ing.max_capacity} {ing.unit}
                  </td>
                  <td className="p-4 text-[#5C6660]">{formatINR(ing.cost_price)}</td>
                  <td className="p-4">
                    {ing.status === 'CRITICAL' ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 flex items-center gap-1 w-fit">
                        <AlertTriangle className="w-3 h-3 text-rose-600" />
                        CRITICAL OUT
                      </span>
                    ) : ing.status === 'LOW' ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 flex items-center gap-1 w-fit">
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                        LOW STOCK
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 flex items-center gap-1 w-fit">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        SUFFICIENT
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => {
                        setSelectedIng(ing);
                        setAdjustAmount('10');
                        setAdjustAction('adjust');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#F7F4EC] text-[#1B382B] hover:bg-[#1B382B] hover:text-white font-medium text-[11px] transition-colors"
                    >
                      <Sliders className="w-3 h-3" />
                      <span>Adjust</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      {selectedIng && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E6E2D8] p-6 max-w-sm w-full shadow-xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-[#F7F4EC]">
              <h3 className="font-serif text-lg font-medium text-[#1E2321]">
                Adjust Stock: {selectedIng.name}
              </h3>
              <button
                onClick={() => setSelectedIng(null)}
                className="p-1 text-[#5C6660] hover:text-[#1E2321]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleStockUpdate} className="space-y-4 text-xs">
              <div className="text-xs text-[#5C6660]">
                Current Level: <strong className="text-[#1E2321]">{selectedIng.stock} {selectedIng.unit}</strong>
              </div>

              <div>
                <label className="block text-[#1E2321] font-medium mb-1">Adjustment Action</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustAction('adjust')}
                    className={`py-2 rounded border text-xs font-medium ${
                      adjustAction === 'adjust' ? 'bg-[#1B382B] text-white' : 'bg-[#F7F4EC] text-[#5C6660]'
                    }`}
                  >
                    Add / Subtract
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustAction('set')}
                    className={`py-2 rounded border text-xs font-medium ${
                      adjustAction === 'set' ? 'bg-[#1B382B] text-white' : 'bg-[#F7F4EC] text-[#5C6660]'
                    }`}
                  >
                    Set Exact Total
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[#1E2321] font-medium mb-1">
                  Amount in {selectedIng.unit}
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  placeholder="E.g. 20 or -5"
                  className="w-full px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedIng(null)}
                  className="px-4 py-2 rounded-lg border border-[#E6E2D8] text-[#5C6660]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#1B382B] text-white font-medium"
                >
                  Save Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

