"use client";

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Tag, Calendar, Percent, DollarSign } from 'lucide-react';
import { useAuthStore, API_URL } from "@/store/auth";

type Promotion = {
  id: string;
  name: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  startDate: string;
  endDate: string;
  applicableItems: string[];
  isActive: boolean;
};

export default function PromotionsContent() {
  const { accessToken } = useAuthStore();
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newPromo, setNewPromo] = useState<Partial<Promotion>>({ discountType: 'PERCENTAGE', discountValue: 0, applicableItems: [] });

  const fetchPromotions = async () => {
    if (!accessToken) return;
    try {
      const res = await fetch(`${API_URL}/manager/promotions`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPromotions(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, [accessToken]);

  const handleAdd = async () => {
    if (newPromo.name && accessToken) {
      try {
        const payload = {
          name: newPromo.name,
          discountType: newPromo.discountType,
          discountValue: Number(newPromo.discountValue),
          startDate: newPromo.startDate,
          endDate: newPromo.endDate,
          items: newPromo.applicableItems || []
        };
        const res = await fetch(`${API_URL}/manager/promotions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          fetchPromotions();
          setIsAdding(false);
          setNewPromo({ discountType: 'PERCENTAGE', discountValue: 0, applicableItems: [] });
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const toggleActive = async (id: string) => {
    if (!accessToken) return;
    setPromotions(promotions.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p));
    try {
      await fetch(`${API_URL}/manager/promotions/${id}/toggle`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
    } catch (e) {
      console.error(e);
      fetchPromotions(); // revert on fail
    }
  };

  const deletePromo = async (id: string) => {
    if (!accessToken) return;
    setPromotions(promotions.filter(p => p.id !== id));
    try {
      await fetch(`${API_URL}/manager/promotions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
    } catch (e) {
      console.error(e);
      fetchPromotions(); // revert on fail
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Promotions</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Gérez vos codes promo et réductions</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 bg-[#E8181B] hover:bg-red-700 text-white px-4 py-2 rounded-xl transition-transform hover:scale-105 active:scale-95"
        >
          <Plus size={20} />
          <span>Nouvelle promotion</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D] animate-in fade-in slide-in-from-top-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Créer une promotion</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Nom de l'offre</label>
              <input
                type="text"
                value={newPromo.name || ''}
                onChange={(e) => setNewPromo({ ...newPromo, name: e.target.value })}
                className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E8181B] focus:border-transparent outline-none transition-all"
                placeholder="Ex: Soldes d'hiver"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Type de réduction</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setNewPromo({ ...newPromo, discountType: 'PERCENTAGE' })}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl border transition-colors ${newPromo.discountType === 'PERCENTAGE' ? 'bg-red-50 dark:bg-red-950/30 border-[#E8181B] text-[#E8181B]' : 'bg-white dark:bg-[#1A1A1A] border-gray-200 dark:border-[#2D2D2D] text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                >
                  <Percent size={18} />
                  <span>Pourcentage</span>
                </button>
                <button
                  onClick={() => setNewPromo({ ...newPromo, discountType: 'FIXED' })}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl border transition-colors ${newPromo.discountType === 'FIXED' ? 'bg-red-50 dark:bg-red-950/30 border-[#E8181B] text-[#E8181B]' : 'bg-white dark:bg-[#1A1A1A] border-gray-200 dark:border-[#2D2D2D] text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                >
                  <DollarSign size={18} />
                  <span>Prix fixe</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Valeur</label>
              <input
                type="number"
                value={newPromo.discountValue || ''}
                onChange={(e) => setNewPromo({ ...newPromo, discountValue: Number(e.target.value) })}
                className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E8181B] focus:border-transparent outline-none transition-all"
                placeholder="Ex: 15"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Date de début</label>
                <input
                  type="date"
                  value={newPromo.startDate || ''}
                  onChange={(e) => setNewPromo({ ...newPromo, startDate: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E8181B] focus:border-transparent outline-none transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Date de fin</label>
                <input
                  type="date"
                  value={newPromo.endDate || ''}
                  onChange={(e) => setNewPromo({ ...newPromo, endDate: e.target.value })}
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#E8181B] focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleAdd}
              disabled={!newPromo.name || !newPromo.discountValue}
              className="px-6 py-2 bg-gray-900 dark:bg-white text-white dark:text-black rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Enregistrer
            </button>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-black/50 border-b border-gray-100 dark:border-[#2D2D2D]">
              <tr>
                <th className="px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">Promotion</th>
                <th className="px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">Réduction</th>
                <th className="px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">Période</th>
                <th className="px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400">Statut</th>
                <th className="px-6 py-4 text-sm font-medium text-gray-500 dark:text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {promotions.map((promo) => (
                <tr key={promo.id} className="hover:bg-gray-50/50 dark:hover:bg-black/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${promo.isActive ? 'bg-red-50 dark:bg-red-950/30 text-[#E8181B]' : 'bg-gray-100 dark:bg-[#1A1A1A] text-gray-500 dark:text-gray-400'}`}>
                        <Tag size={18} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{promo.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{(promo.applicableItems || []).join(', ')}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 font-semibold text-gray-900 dark:text-white">
                      {promo.discountType === 'PERCENTAGE' ? `${promo.discountValue}%` : `${promo.discountValue}€`}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <Calendar size={14} className="text-gray-400" />
                      <span>{new Date(promo.startDate).toLocaleDateString()} au {new Date(promo.endDate).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleActive(promo.id)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${promo.isActive ? 'bg-[#E8181B]' : 'bg-gray-200 dark:bg-[#2D2D2D]'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${promo.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => deletePromo(promo.id)} className="p-2 text-gray-400 hover:text-[#E8181B] hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {promotions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    Aucune promotion active
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
