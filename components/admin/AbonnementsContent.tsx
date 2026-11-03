"use client";

import { useState, useEffect } from "react";
import { CreditCard, CheckCircle, AlertCircle, TrendingUp, Filter, RefreshCw, Eye, Store, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";

export default function AbonnementsContent() {
  const [filter, setFilter] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [subscriptionsData, setSubscriptionsData] = useState<any>({
    transactions: [],
    activeRestaurants: [],
    stats: {
      totalMRR: 0,
      activeSubscribers: 0,
      starterCount: 0,
      croissanceCount: 0,
      businessCount: 0,
    }
  });
  const [selectedTransaction, setSelectedTransaction] = useState<any | null>(null);

  const fetchSubscriptions = async () => {
    setIsRefreshing(true);
    try {
      const data = await api.get<any>("/admin/subscriptions");
      setSubscriptionsData(data);
    } catch (err) {
      console.error("Failed to load subscriptions", err);
    } finally {
      setIsRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const stats = subscriptionsData?.stats || {
    totalMRR: 0,
    activeSubscribers: 0,
    starterCount: 0,
    croissanceCount: 0,
    businessCount: 0,
  };

  // Build the list of records to display (transactions or fallback active subscriptions)
  const rows = subscriptionsData?.transactions?.length > 0
    ? subscriptionsData.transactions.map((t: any) => ({
        id: t.id ? `TRX-${t.id.substring(0, 6).toUpperCase()}` : "TRX-AUTO",
        restaurant: t.restaurant?.name || "Restaurant",
        plan: t.plan || t.restaurant?.currentPlan || "STARTER",
        amount: `${Number(t.amount || 0).toLocaleString("fr-FR")} FCFA`,
        method: t.paymentMethod || "SEBPAY (Mobile Money)",
        date: new Date(t.transactionDate || t.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }),
        status: (t.status || "SUCCESS").toLowerCase(),
        full: t,
      }))
    : (subscriptionsData?.activeRestaurants || []).map((r: any) => {
        const planPrice = r.currentPlan === "BUSINESS" ? 75000 : r.currentPlan === "CROISSANCE" ? 40000 : 15000;
        return {
          id: `SUB-${r.id.substring(0, 6).toUpperCase()}`,
          restaurant: r.name,
          plan: r.currentPlan || "STARTER",
          amount: `${planPrice.toLocaleString("fr-FR")} FCFA`,
          method: "Abonnement Actif",
          date: new Date(r.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }),
          status: "success",
          full: r,
        };
      });

  const filteredTransactions = filter === "all" ? rows : rows.filter((t: any) => t.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <CreditCard className="text-[#E8181B]" size={36} />
            Suivi des Abonnements SaaS
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">Supervisez les revenus récurrents (MRR), les plans et l&apos;état des abonnements</p>
        </div>
        <button 
          onClick={fetchSubscriptions}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] rounded-xl shadow-sm hover:shadow-md hover:border-[#E8181B]/30 transition-all duration-300 group disabled:opacity-50"
        >
          <RefreshCw size={18} className={`text-gray-500 dark:text-gray-400 group-hover:text-[#E8181B] transition-colors ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="font-inter font-semibold text-sm">Actualiser</span>
        </button>
      </div>
      
      {/* Dynamic KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: "MRR Total Estimé", value: `${stats.totalMRR.toLocaleString("fr-FR")} FCFA`, color: "text-blue-600", bg: "bg-blue-600/10", icon: <TrendingUp size={24} />, trend: "Récurrent" },
          { label: "Abonnements Actifs", value: `${stats.activeSubscribers}`, color: "text-emerald-500", bg: "bg-emerald-500/10", icon: <CheckCircle size={24} />, trend: `${stats.activeSubscribers} restos` },
          { label: "Plan Business (75k/m)", value: `${stats.businessCount}`, color: "text-purple-600", bg: "bg-purple-600/10", icon: <ShieldCheck size={24} />, trend: "0% com" },
          { label: "Starter & Croissance", value: `${stats.starterCount + stats.croissanceCount}`, color: "text-[#E8181B]", bg: "bg-[#E8181B]/10", icon: <Store size={24} />, trend: `${stats.starterCount} Starter / ${stats.croissanceCount} Croiss.` },
        ].map((kpi, i) => (
          <div key={i} className="bg-white dark:bg-[#1A1A1A] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br from-gray-50 to-transparent dark:from-gray-700/20 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="flex items-start justify-between relative z-10">
              <div className={`w-12 h-12 rounded-xl ${kpi.bg} ${kpi.color} flex items-center justify-center shadow-inner`}>
                {kpi.icon}
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                {kpi.trend}
              </span>
            </div>
            <div className="mt-4 relative z-10">
              <div className="font-barlow font-bold text-3xl text-gray-900 dark:text-white tracking-tight">{kpi.value}</div>
              <div className="text-sm font-medium text-gray-500 dark:text-gray-400 font-inter mt-1">{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Subscriptions Table */}
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]/50 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D]/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 className="font-inter font-bold text-lg text-gray-900 dark:text-white">Abonnements & Transactions Récentes</h3>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-400" />
            <select 
              className="bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] text-gray-700 dark:text-gray-300 text-sm rounded-lg focus:ring-[#E8181B] focus:border-[#E8181B] block p-2 outline-none transition-colors"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">Tous les statuts</option>
              <option value="success">Actif / Réussi</option>
              <option value="pending">En attente</option>
              <option value="failed">Échoué</option>
            </select>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-inter">
            <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-50 dark:bg-[#111111]/50">
              <tr>
                <th className="px-6 py-4 font-semibold">Référence</th>
                <th className="px-6 py-4 font-semibold">Restaurant</th>
                <th className="px-6 py-4 font-semibold">Montant & Plan</th>
                <th className="px-6 py-4 font-semibold">Méthode</th>
                <th className="px-6 py-4 font-semibold">Date d&apos;adhésion</th>
                <th className="px-6 py-4 font-semibold">Statut</th>
                <th className="px-6 py-4 font-semibold text-right">Détails</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
              {filteredTransactions.map((trx: any) => (
                <tr key={trx.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors group">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">{trx.id}</td>
                  <td className="px-6 py-4 font-medium">{trx.restaurant}</td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900 dark:text-white">{trx.amount}</div>
                    <div className="text-xs font-semibold text-[#E8181B]">{trx.plan}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{trx.method}</td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{trx.date}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      trx.status === 'success' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                      trx.status === 'pending' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                      'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      {trx.status === 'success' && <CheckCircle size={12} />}
                      {trx.status === 'pending' && <RefreshCw size={12} className="animate-spin" />}
                      {trx.status === 'failed' && <AlertCircle size={12} />}
                      {trx.status === 'success' ? 'Actif' : trx.status === 'pending' ? 'En attente' : 'Échoué'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setSelectedTransaction(trx)}
                      className="p-2 text-gray-400 hover:text-[#E8181B] hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors cursor-pointer"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTransactions.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400 font-inter">
              Aucun abonnement ou transaction trouvé.
            </div>
          )}
        </div>
      </div>

      {selectedTransaction && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-2xl w-full max-w-md p-6 border border-gray-100 dark:border-[#2D2D2D] space-y-4">
            <h3 className="font-barlow font-bold text-2xl text-gray-900 dark:text-white">Détails de l&apos;Abonnement</h3>
            <div className="p-4 bg-gray-50 dark:bg-[#111111] rounded-xl space-y-2 text-sm font-inter">
              <div className="flex justify-between">
                <span className="text-gray-500">Référence :</span>
                <span className="font-bold text-gray-900 dark:text-white">{selectedTransaction.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Restaurant :</span>
                <span className="font-bold text-gray-900 dark:text-white">{selectedTransaction.restaurant}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Formule :</span>
                <span className="font-bold text-[#E8181B]">{selectedTransaction.plan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tarif périodique :</span>
                <span className="font-bold text-gray-900 dark:text-white">{selectedTransaction.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Mode :</span>
                <span className="font-bold text-gray-700 dark:text-gray-300">{selectedTransaction.method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Date :</span>
                <span className="font-bold text-gray-700 dark:text-gray-300">{selectedTransaction.date}</span>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button 
                onClick={() => setSelectedTransaction(null)}
                className="px-5 py-2.5 bg-gray-100 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-200 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors cursor-pointer"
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
