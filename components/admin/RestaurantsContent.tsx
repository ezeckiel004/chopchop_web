"use client";

import { useState, useEffect } from "react";
import { Search, MapPin, Star, MoreVertical, ShieldCheck, ShieldAlert, Filter, ChevronRight, CheckCircle, XCircle, Trash2 } from "lucide-react";
import { api } from "@/lib/api";

export default function RestaurantsContent() {
  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [selectedResto, setSelectedResto] = useState<any>(null);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const data = await api.get<any[]>("/admin/restaurants");
        const mapped = data.map((r: any) => ({
          id: r.id,
          name: r.name,
          city: r.city,
          country: r.country,
          plan: r.currentPlan,
          status: r.status.toLowerCase(),
          mrr: Number(r.mrrContribution),
          rating: r.averageRating,
          address: r.address,
          description: r.description || '',
          speciality: r.speciality,
          registrationNumber: r.registrationNumber,
          documentUrl: r.documentUrl,
          owner: r.owner,
          createdAt: r.createdAt
        }));
        setRestaurants(mapped);
      } catch (error) {
        console.error("Failed to fetch restaurants", error);
      }
    };
    fetchRestaurants();
  }, []);

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      await api.patch(`/admin/restaurants/${id}/status`, { status: newStatus.toUpperCase(), reason: `Changé par l'administrateur` });
      setRestaurants(restaurants.map(r => r.id === id ? { ...r, status: newStatus.toLowerCase() } : r));
      setSelectedResto(null);
    } catch (error) {
      console.error("Failed to update status", error);
    }
  };

  const deleteRestaurant = async (id: string, name: string) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer DÉFINITIVEMENT le restaurant "${name}" et toutes ses données associées (menus, commandes, avis) ? Cette action est irréversible.`)) {
      return;
    }
    try {
      await api.delete(`/admin/restaurants/${id}`);
      setRestaurants(restaurants.filter(r => r.id !== id));
      setSelectedResto(null);
    } catch (error) {
      console.error("Failed to delete restaurant", error);
      alert("Erreur lors de la suppression définitive du restaurant.");
    }
  };

  const filtered = restaurants.filter(r => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) || r.city.toLowerCase().includes(search.toLowerCase());
    const matchCountry = countryFilter === "all" || r.country === countryFilter;
    const matchStatus = statusFilter === "all" || r.status === statusFilter;
    return matchSearch && matchCountry && matchStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white">
            Restaurants Partenaires
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">
            Gérez les <span className="font-bold text-[#E8181B]">{restaurants.length}</span> restaurants inscrits sur la plateforme.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]/50 overflow-hidden">
        {/* Toolbar */}
        <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D]/50 flex flex-col lg:flex-row gap-4 justify-between items-center bg-gray-50 dark:bg-[#111111]/30 dark:bg-[#1A1A1A]/50">
          <div className="relative w-full lg:w-96">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom ou ville..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] focus:ring-2 focus:ring-[#E8181B]/50 focus:border-[#E8181B] outline-none transition-all dark:text-white shadow-sm font-inter text-sm"
            />
          </div>
          <div className="flex gap-3 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 hide-scrollbar">
            <div className="flex items-center gap-2 bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-3 py-1.5 shadow-sm">
              <Filter size={14} className="text-gray-400" />
              <select 
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="bg-transparent text-sm font-inter font-medium text-gray-700 dark:text-gray-200 outline-none cursor-pointer py-1.5 min-w-[120px]"
              >
                <option value="all">Tous les pays</option>
                <option value="CI">Côte d'Ivoire (CI)</option>
                <option value="BJ">Bénin (BJ)</option>
                <option value="SN">Sénégal (SN)</option>
                <option value="TG">Togo (TG)</option>
              </select>
            </div>
            <div className="flex items-center gap-2 bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-3 py-1.5 shadow-sm">
              <ShieldCheck size={14} className="text-gray-400" />
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent text-sm font-inter font-medium text-gray-700 dark:text-gray-200 outline-none cursor-pointer py-1.5 min-w-[120px]"
              >
                <option value="all">Tous les statuts</option>
                <option value="active">Actifs</option>
                <option value="pending">En attente</option>
                <option value="suspended">Suspendus</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left font-inter">
            <thead className="bg-gray-50 dark:bg-[#111111]/50 border-b border-gray-100 dark:border-[#2D2D2D]/50">
              <tr>
                {["Restaurant", "Localisation", "Plan SaaS", "MRR", "Note", "Statut", ""].map((col) => (
                  <th key={col} className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors group cursor-pointer" onClick={() => setSelectedResto(r)}>
                  <td className="px-6 py-5">
                    <div className="font-bold text-gray-900 dark:text-white text-base mb-0.5">{r.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">ID: {r.id.substring(0,8)}...</div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 font-medium">
                      <MapPin size={16} className="text-gray-400" /> 
                      {r.city}, <span className="uppercase text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-[#1A1A1A] px-1.5 rounded text-xs">{r.country}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                      r.plan === 'BUSINESS' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                      r.plan === 'CROISSANCE' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                      'bg-gray-100 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-300'
                    }`}>
                      {r.plan}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="font-barlow font-bold text-lg text-gray-900 dark:text-white">
                      {r.mrr > 0 ? `${r.mrr.toLocaleString("fr-FR")} F` : '-'}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-[#1A1A1A] px-2 py-1 rounded-lg w-max">
                      <Star size={14} className={r.rating > 0 ? "text-amber-400 fill-amber-400" : "text-gray-300 dark:text-gray-600"} />
                      <span className="text-sm font-bold text-gray-700 dark:text-gray-200">{r.rating > 0 ? r.rating : "N/A"}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      {r.status === "active" && (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2.5 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-800/30">
                          <ShieldCheck size={14} /> Actif
                        </span>
                      )}
                      {r.status === "pending" && (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2.5 py-1.5 rounded-lg border border-amber-100 dark:border-amber-800/30 animate-pulse">
                          En attente
                        </span>
                      )}
                      {r.status === "suspended" && (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2.5 py-1.5 rounded-lg border border-red-100 dark:border-red-800/30">
                          <ShieldAlert size={14} /> Suspendu
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button className="p-2 text-gray-400 hover:text-[#E8181B] bg-white dark:bg-[#1A1A1A] hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all shadow-sm border border-gray-100 dark:border-[#2D2D2D] group-hover:border-red-100 dark:group-hover:border-red-900/30">
                      <ChevronRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-16 text-gray-500 dark:text-gray-400 font-inter text-lg">
              Aucun restaurant ne correspond à votre recherche.
            </div>
          )}
        </div>
      </div>

      {/* Modal / Side Panel */}
      {selectedResto && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex justify-end">
          <div className="bg-white dark:bg-[#1A1A1A] w-full max-w-md h-full shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col">
            <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center bg-gray-50 dark:bg-[#111111]/50 dark:bg-[#111111]/50">
              <h2 className="font-barlow font-bold text-2xl text-gray-900 dark:text-white">Détails Restaurant</h2>
              <button 
                onClick={() => setSelectedResto(null)}
                className="p-2 bg-white dark:bg-[#2D2D2D] text-gray-500 dark:text-gray-400 rounded-full hover:text-gray-900 dark:hover:text-white shadow-sm transition-colors"
              >
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto space-y-6">
              <div className="text-center">
                <div className="w-24 h-24 bg-gray-100 dark:bg-[#2D2D2D] rounded-full mx-auto mb-4 border-4 border-white dark:border-[#2D2D2D] shadow-lg flex items-center justify-center">
                  <MapPin size={32} className="text-[#E8181B]" />
                </div>
                <h3 className="font-inter font-bold text-2xl text-gray-900 dark:text-white">{selectedResto.name}</h3>
                <p className="text-gray-500 dark:text-gray-400 font-medium mt-1">{selectedResto.city}, {selectedResto.country}</p>
              </div>

              <div className="bg-gray-50 dark:bg-[#111111]/50 p-4 rounded-2xl border border-gray-100 dark:border-[#2D2D2D]/50 space-y-3">
                <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-[#2D2D2D]">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Date d'inscription</span>
                  <span className="font-bold text-gray-900 dark:text-white">
                    {new Date(selectedResto.createdAt).toLocaleDateString("fr-FR")}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-[#2D2D2D]">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Adresse</span>
                  <span className="font-bold text-gray-900 dark:text-white text-right max-w-[200px] truncate">{selectedResto.address}</span>
                </div>
                <div className="flex flex-col gap-2 pb-3 border-b border-gray-200 dark:border-[#2D2D2D]">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Propriétaire (Gérant)</span>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-900 dark:text-white">{selectedResto.owner?.firstName} {selectedResto.owner?.lastName}</span>
                    <a href={`mailto:${selectedResto.owner?.email}`} className="text-[#E8181B] text-sm hover:underline">{selectedResto.owner?.email}</a>
                  </div>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-[#2D2D2D]">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Plan Actuel</span>
                  <span className="font-bold text-gray-900 dark:text-white">{selectedResto.plan}</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-[#2D2D2D]">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Revenu (MRR)</span>
                  <span className="font-bold text-[#E8181B]">{selectedResto.mrr.toLocaleString('fr-FR')} FCFA</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-[#2D2D2D]">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Statut</span>
                  <span className={`font-bold ${selectedResto.status === 'active' ? 'text-emerald-500' : selectedResto.status === 'pending' ? 'text-amber-500' : 'text-red-500'}`}>
                    {selectedResto.status.toUpperCase()}
                  </span>
                </div>
                
                <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-[#2D2D2D]">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Spécialité</span>
                  <span className="font-bold text-gray-900 dark:text-white max-w-[200px] truncate">{selectedResto.speciality || 'Non définie'}</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-[#2D2D2D]">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Numéro d'immatriculation</span>
                  <span className="font-bold text-gray-900 dark:text-white max-w-[200px] truncate">{selectedResto.registrationNumber || 'Non fourni'}</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-[#2D2D2D]">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Pièce Jointe</span>
                  {selectedResto.documentUrl ? (
                    <a href={selectedResto.documentUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-blue-500 hover:underline">
                      Voir le document
                    </a>
                  ) : (
                    <span className="font-bold text-gray-500">Non fourni</span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] space-y-3">
              {selectedResto.status === 'pending' && (
                <button 
                  onClick={() => updateStatus(selectedResto.id, 'ACTIVE')}
                  className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-inter font-bold shadow-lg shadow-emerald-500/30 transition-all flex justify-center items-center gap-2"
                >
                  <CheckCircle size={20} /> Approuver l'inscription
                </button>
              )}
              {selectedResto.status === 'active' && (
                <button 
                  onClick={() => updateStatus(selectedResto.id, 'SUSPENDED')}
                  className="w-full py-3.5 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 text-red-600 rounded-xl font-inter font-bold transition-all flex justify-center items-center gap-2"
                >
                  <ShieldAlert size={20} /> Suspendre le compte
                </button>
              )}
              {selectedResto.status === 'suspended' && (
                <button 
                  onClick={() => updateStatus(selectedResto.id, 'ACTIVE')}
                  className="w-full py-3.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/40 text-emerald-600 rounded-xl font-inter font-bold transition-all flex justify-center items-center gap-2"
                >
                  <CheckCircle size={20} /> Réactiver le compte
                </button>
              )}
              <button 
                onClick={() => deleteRestaurant(selectedResto.id, selectedResto.name)}
                className="w-full py-3 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 text-red-600 rounded-xl font-inter font-bold transition-all flex justify-center items-center gap-2 border border-red-200 dark:border-red-900/40"
              >
                <Trash2 size={18} /> Supprimer définitivement ce restaurant
              </button>
              <button 
                onClick={() => setSelectedResto(null)}
                className="w-full py-3.5 bg-gray-100 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl font-inter font-bold transition-all"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
