"use client";

import { useState } from "react";
import { Trash2, Building2, Search, ArrowRight, TrendingUp, TrendingDown, Star, MapPin, Store, ExternalLink, Users, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useRestaurantStore } from "@/store/restaurant";

export default function EtablissementsContent() {
  const { restaurants, restaurantId, selectRestaurant, setRestaurants } = useRestaurantStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const uniqueRestaurants = Array.from(new Map(restaurants.map(r => [r.id, r])).values());
  const filtered = uniqueRestaurants.filter(r => r.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleDeleteRestaurant = async (id: string, name: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer l'établissement "${name}" ?`)) return;
    setDeletingId(id);
    try {
      await api.delete(`/manager/restaurants/${id}`);
      const updated = await api.get<any[]>('/manager/restaurants');
      setRestaurants(updated || []);
      alert('Établissement supprimé avec succès.');
    } catch (err: any) {
      alert(err.message || "Erreur lors de la suppression de l'établissement.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Établissements</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Gérez vos différents restaurants et comparez leurs performances</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fast Switcher */}
        <div className="lg:col-span-1 bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-5 flex flex-col h-full">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Sélecteur rapide</h2>
          
          <div className="relative mb-4">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Rechercher..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] text-gray-900 dark:text-white rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-[#E8181B]/50 focus:border-[#E8181B]"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-2">
            {filtered.length === 0 && (
              <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">Aucun établissement trouvé</p>
            )}
            {filtered.map((r) => (
              <button
                key={r.id}
                onClick={() => selectRestaurant(r.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  restaurantId === r.id 
                    ? "border-[#E8181B] bg-red-50 dark:bg-red-900/10 shadow-sm" 
                    : "border-transparent hover:border-gray-200 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className={`font-semibold ${restaurantId === r.id ? "text-[#E8181B]" : "text-gray-900 dark:text-white"}`}>
                    {r.name}
                  </span>
                  <span className={`w-2 h-2 rounded-full ${r.status === 'ACTIVE' ? 'bg-green-500' : r.status === 'PENDING' ? 'bg-yellow-500' : 'bg-gray-300 dark:bg-gray-600'}`}></span>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                  <span className="px-1.5 py-0.5 bg-gray-100 dark:bg-[#2D2D2D] rounded text-[10px] font-medium uppercase">{r.ownership}</span>
                  {r._count && (
                    <span className="ml-1">{r._count.orders} commandes</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Cards Grid */}
        <div className="lg:col-span-2 space-y-4">
          {uniqueRestaurants.map((r) => (
            <div
              key={r.id}
              className={`bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border p-5 transition-all ${
                restaurantId === r.id
                  ? "border-[#E8181B] ring-1 ring-[#E8181B]/20"
                  : "border-gray-100 dark:border-[#2D2D2D] hover:border-gray-200 dark:hover:border-gray-700"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  {r.logoUrl ? (
                    <img src={r.logoUrl} alt="" className="w-12 h-12 rounded-xl object-cover shadow-sm" />
                  ) : (
                    <div className="w-12 h-12 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-red-500/20">
                      {r.name.substring(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-lg">{r.name}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`w-2 h-2 rounded-full ${r.status === 'ACTIVE' ? 'bg-green-500' : r.status === 'PENDING' ? 'bg-yellow-500' : 'bg-gray-300'}`}></span>
                      <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">{r.status === 'ACTIVE' ? 'Actif' : r.status === 'PENDING' ? 'En attente' : 'Inactif'}</span>
                      <span className="px-2 py-0.5 bg-gray-100 dark:bg-[#2D2D2D] rounded text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">{r.ownership}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {restaurantId !== r.id && (
                    <button
                      onClick={() => selectRestaurant(r.id)}
                      className="px-3 py-1.5 text-sm font-medium text-[#E8181B] border border-[#E8181B]/30 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      Sélectionner
                    </button>
                  )}
                  {r.slug && (
                    <Link
                      href={`/restaurant/${r.slug}`}
                      target="_blank"
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-[#2D2D2D] transition-colors"
                      title="Voir le site public"
                    >
                      <ExternalLink size={16} />
                    </Link>
                  )}
                  {uniqueRestaurants.length > 1 && r.ownership === 'OWNER' && (
                    <button
                      onClick={() => handleDeleteRestaurant(r.id, r.name)}
                      disabled={deletingId === r.id}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Supprimer cet établissement"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>

              {r._count && (
                <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-100 dark:border-[#2D2D2D]">
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">{r._count.orders}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1 mt-1">
                      <ShoppingBag size={12} /> Commandes
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">{r._count.products}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1 mt-1">
                      <Store size={12} /> Produits
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900 dark:text-white">{r._count.team}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1 mt-1">
                      <Users size={12} /> Équipe
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {uniqueRestaurants.length === 0 && (
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-12 text-center">
              <Building2 size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Aucun établissement</h3>
              <p className="text-gray-500 dark:text-gray-400">Vous n'avez pas encore de restaurant associé à votre compte.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
