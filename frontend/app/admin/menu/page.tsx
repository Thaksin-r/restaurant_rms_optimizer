'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch, MenuItem, Category } from '@/lib/api';
import { formatINR } from '@/lib/utils';
import { Plus, Edit2, Trash2, Check, X, Clock } from 'lucide-react';

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formCost, setFormCost] = useState('');
  const [formPrep, setFormPrep] = useState('15');
  const [formCat, setFormCat] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formAvailable, setFormAvailable] = useState(true);

  const fetchMenuData = () => {
    Promise.all([
      apiFetch<MenuItem[]>('/api/menu/items'),
      apiFetch<Category[]>('/api/menu/categories'),
    ])
      .then(([menuData, catData]) => {
        setItems(menuData);
        setCategories(catData);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMenuData();
  }, []);

  const openCreate = () => {
    setEditingItem(null);
    setFormName('');
    setFormPrice('');
    setFormCost('');
    setFormPrep('15');
    setFormCat(categories[0]?.id ? String(categories[0].id) : '');
    setFormImage('');
    setFormAvailable(true);
    setShowCreateModal(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormPrice(String(item.price));
    setFormCost(String(item.cost_price || 0));
    setFormPrep(String(item.prep_time || 15));
    setFormCat(item.category_id ? String(item.category_id) : '');
    setFormImage(item.image_url || '');
    setFormAvailable(item.is_available);
    setShowCreateModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: formName,
      price: parseFloat(formPrice),
      cost_price: parseFloat(formCost) || 0,
      prep_time: parseInt(formPrep) || 15,
      category_id: formCat ? parseInt(formCat) : null,
      image_url: formImage || null,
      is_available: formAvailable,
    };

    try {
      if (editingItem) {
        await apiFetch(`/api/menu/items/${editingItem.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/api/menu/items', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setShowCreateModal(false);
      fetchMenuData();
    } catch (err: any) {
      alert(err.message || 'Failed to save menu dish');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this dish?')) return;
    try {
      await apiFetch(`/api/menu/items/${id}`, { method: 'DELETE' });
      fetchMenuData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete dish');
    }
  };

  return (
    <div className="p-8 sm:p-10 space-y-8 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6E2D8]">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#C85A32] font-semibold">Catalog Control</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1E2321] mt-1">
            Menu Management
          </h1>
          <p className="text-xs text-[#5C6660] mt-1">Configure dishes, base prices, prep times and availability toggles.</p>
        </div>

        <button
          onClick={openCreate}
          className="px-5 py-2.5 rounded-full bg-[#1B382B] text-white text-xs font-semibold hover:bg-[#142B21] transition-all flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Dish</span>
        </button>
      </div>

      {/* Menu Table */}
      <div className="bg-white rounded-xl border border-[#E6E2D8] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F4EC] text-[#5C6660] border-b border-[#E6E2D8]">
              <tr>
                <th className="p-4 font-medium">Dish</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium">Est. Cost</th>
                <th className="p-4 font-medium">Prep</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F7F4EC]">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-[#FDFBF7]">
                  <td className="p-4 font-medium text-[#1E2321] flex items-center gap-3">
                    <img
                      src={
                        item.image_url ||
                        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=200&auto=format&fit=crop'
                      }
                      alt={item.name}
                      className="w-10 h-10 rounded-lg object-cover bg-[#F7F4EC]"
                    />
                    <span>{item.name}</span>
                  </td>
                  <td className="p-4 text-[#5C6660]">{item.category_name}</td>
                  <td className="p-4 font-semibold text-[#1B382B]">{formatINR(item.price)}</td>
                  <td className="p-4 text-[#7A8680]">{formatINR(item.cost_price || 0)}</td>
                  <td className="p-4 text-[#5C6660]">{item.prep_time} min</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        item.is_available
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {item.is_available ? 'Available' : 'Disabled'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => openEdit(item)}
                      className="p-1.5 text-[#5C6660] hover:text-[#1B382B]"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 text-[#5C6660] hover:text-rose-600"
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

      {/* Modal Dialog for Create/Edit */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E6E2D8] p-8 max-w-md w-full shadow-xl space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-[#F7F4EC]">
              <h3 className="font-serif text-xl font-medium text-[#1E2321]">
                {editingItem ? 'Edit Dish' : 'Create New Dish'}
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-[#5C6660] hover:text-[#1E2321]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#1E2321] font-medium mb-1">Dish Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#1E2321] font-medium mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321]"
                  />
                </div>
                <div>
                  <label className="block text-[#1E2321] font-medium mb-1">Base Cost (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formCost}
                    onChange={(e) => setFormCost(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#1E2321] font-medium mb-1">Prep Time (mins)</label>
                  <input
                    type="number"
                    value={formPrep}
                    onChange={(e) => setFormPrep(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321]"
                  />
                </div>
                <div>
                  <label className="block text-[#1E2321] font-medium mb-1">Category</label>
                  <select
                    value={formCat}
                    onChange={(e) => setFormCat(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321]"
                  >
                    <option value="">None</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#1E2321] font-medium mb-1">Image URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#E6E2D8] text-[#1E2321]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="availCheck"
                  checked={formAvailable}
                  onChange={(e) => setFormAvailable(e.target.checked)}
                  className="w-4 h-4 text-[#1B382B] rounded"
                />
                <label htmlFor="availCheck" className="text-xs text-[#1E2321] font-medium">
                  Dish is currently active & available to order
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-[#F7F4EC]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#E6E2D8] text-xs text-[#5C6660]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#1B382B] text-white text-xs font-semibold"
                >
                  Save Dish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

