'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch, RecipeLink, MenuItem, Ingredient } from '@/lib/api';
import { ChefHat, Plus, Trash2, ArrowRight } from 'lucide-react';

export default function AdminRecipesPage() {
  const [recipes, setRecipes] = useState<RecipeLink[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [selectedMenuId, setSelectedMenuId] = useState('');
  const [selectedIngId, setSelectedIngId] = useState('');
  const [qtyNeeded, setQtyNeeded] = useState('');

  const fetchRecipeData = () => {
    Promise.all([
      apiFetch<RecipeLink[]>('/api/inventory/recipes'),
      apiFetch<MenuItem[]>('/api/menu/items'),
      apiFetch<Ingredient[]>('/api/inventory/ingredients'),
    ])
      .then(([recData, itemData, ingData]) => {
        setRecipes(recData);
        setMenuItems(itemData);
        setIngredients(ingData);
        if (itemData[0]) setSelectedMenuId(String(itemData[0].id));
        if (ingData[0]) setSelectedIngId(String(ingData[0].id));
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRecipeData();
  }, []);

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMenuId || !selectedIngId || !qtyNeeded) return;

    try {
      await apiFetch(`/api/inventory/recipes?menu_item_id=${selectedMenuId}`, {
        method: 'POST',
        body: JSON.stringify({
          ingredient_id: parseInt(selectedIngId),
          qty_needed: parseFloat(qtyNeeded),
        }),
      });
      setQtyNeeded('');
      fetchRecipeData();
    } catch (err: any) {
      alert(err.message || 'Failed to add recipe link');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this recipe link?')) return;
    try {
      await apiFetch(`/api/inventory/recipes/${id}`, { method: 'DELETE' });
      fetchRecipeData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    }
  };

  return (
    <div className="p-8 sm:p-10 space-y-8 max-w-7xl">
      <div className="pb-6 border-b border-[#E6E2D8]">
        <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">BOM Matrix</span>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">
          Recipe & Cost Mapping
        </h1>
        <p className="text-xs text-[#5C6660] mt-1">
          Connect culinary dishes directly to ingredient quantities for automated stock depletion and profit calculation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Add Link Form */}
        <div className="lg:col-span-4 bg-white p-6 rounded-xl border border-[#E6E2D8] shadow-sm space-y-4">
          <h2 className="font-serif text-xl font-medium text-[#1E2321] pb-2 border-b border-[#F7F4EC]">
            Add Ingredient Link
          </h2>

          <form onSubmit={handleAddLink} className="space-y-4 text-xs">
            <div>
              <label className="block text-[#1E2321] font-medium mb-1">Select Menu Dish</label>
              <select
                value={selectedMenuId}
                onChange={(e) => setSelectedMenuId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321]"
              >
                {menuItems.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#1E2321] font-medium mb-1">Required Ingredient</label>
              <select
                value={selectedIngId}
                onChange={(e) => setSelectedIngId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321]"
              >
                {ingredients.map((i) => (
                  <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#1E2321] font-medium mb-1">Quantity Needed per Serving</label>
              <input
                type="number"
                step="0.001"
                required
                value={qtyNeeded}
                onChange={(e) => setQtyNeeded(e.target.value)}
                placeholder="E.g. 0.25 (kg) or 2 (pcs)"
                className="w-full px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#1B382B] text-white font-medium hover:bg-[#142B21] transition-all"
            >
              Link to Recipe
            </button>
          </form>
        </div>

        {/* Existing Recipe Links Table */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-[#E6E2D8] overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[#F7F4EC] flex justify-between items-center">
            <h3 className="font-serif text-lg font-medium text-[#1E2321]">
              Active Recipe Mappings ({recipes.length})
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F7F4EC] text-[#5C6660]">
                <tr>
                  <th className="p-3.5 font-medium">Dish</th>
                  <th className="p-3.5 font-medium">Mapped Ingredient</th>
                  <th className="p-3.5 font-medium">Serving Requirement</th>
                  <th className="p-3.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F7F4EC]">
                {recipes.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FDFBF7]">
                    <td className="p-3.5 font-medium text-[#1E2321]">{r.dish_name}</td>
                    <td className="p-3.5 text-[#5C6660]">{r.ingredient_name}</td>
                    <td className="p-3.5 font-semibold text-[#1B382B]">
                      {r.qty_needed} {r.unit}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="text-[#5C6660] hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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

