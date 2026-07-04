"use client";

import { useState } from "react";
import { CreditCard, CheckCircle, AlertCircle, TrendingUp, Filter, RefreshCw, Eye } from "lucide-react";

export default function AbonnementsContent() {
  const [filter, setFilter] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<string | null>(null);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const transactions = [
    { id: "TRX-1092", restaurant: "Le Bon Coin Abidjan", amount: "25 000 FCFA", plan: "Croissance", status: "success", date: "04 Jui 2026", method: "Wave" },
    { id: "TRX-1093", restaurant: "Karim 24 Cotonou", amount: "75 000 FCFA", plan: "Business", status: "success", date: "03 Jui 2026", method: "MTN MoMo" },
    { id: "TRX-1094", restaurant: "Chez Fatou", amount: "15 000 FCFA", plan: "Starter", status: "failed", date: "02 Jui 2026", method: "Orange Money" },
    { id: "TRX-1095", restaurant: "Burger King Lomé", amount: "75 000 FCFA", plan: "Business", status: "success", date: "01 Jui 2026", method: "Carte Bancaire" },
    { id: "TRX-1096", restaurant: "Maquis Le Terminal", amount: "25 000 FCFA", plan: "Croissance", status: "pending", date: "01 Jui 2026", method: "Wave" },
  ];

  const filteredTransactions = filter === "all" ? transactions : transactions.filter(t => t.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white">
            Suivi des Abonnements
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">Supervisez les revenus récurrents et l'état des paiements</p>
        </div>
        <button 
          onClick={handleRefresh}
          className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] rounded-xl shadow-sm hover:shadow-md hover:border-[#E8181B]/30 transition-all duration-300 group"
        >
          <RefreshCw size={18} className={`text-gray-500 dark:text-gray-400 group-hover:text-[#E8181B] transition-colors ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="font-inter font-semibold text-sm">Actualiser</span>
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: "MRR Total", value: "245 000 FCFA", color: "text-blue-600", bg: "bg-blue-600/10", icon: <TrendingUp size={24} />, trend: "+12.5%" },
          { label: "Abonnements Actifs", value: "87", color: "text-emerald-500", bg: "bg-emerald-500/10", icon: <CheckCircle size={24} />, trend: "+5" },
          { label: "Paiements Échoués", value: "3", color: "text-red-500", bg: "bg-red-500/10", icon: <AlertCircle size={24} />, trend: "-2" },
          { label: "Nouveaux (Ce mois)", value: "12", color: "text-[#E8181B]", bg: "bg-[#E8181B]/10", icon: <CreditCard size={24} />, trend: "+4" },
        ].map((kpi, i) => (
          <div key={i} className="bg-white dark:bg-[#1A1A1A] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br from-gray-50 to-transparent dark:from-gray-700/20 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="flex items-start justify-between relative z-10">
              <div className={`w-12 h-12 rounded-xl ${kpi.bg} ${kpi.color} flex items-center justify-center shadow-inner`}>
                {kpi.icon}
              </div>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${kpi.trend.startsWith('+') ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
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

      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]/50 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D]/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 className="font-inter font-bold text-lg text-gray-900 dark:text-white">Dernières Transactions</h3>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-400" />
            <select 
              className="bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] text-gray-700 dark:text-gray-300 text-sm rounded-lg focus:ring-[#E8181B] focus:border-[#E8181B] block p-2 outline-none transition-colors"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">Toutes les transactions</option>
              <option value="success">Réussies</option>
              <option value="pending">En attente</option>
              <option value="failed">Échouées</option>
            </select>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-inter">
            <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-50 dark:bg-[#111111]/50">
              <tr>
                <th className="px-6 py-4 font-semibold">ID</th>
                <th className="px-6 py-4 font-semibold">Restaurant</th>
                <th className="px-6 py-4 font-semibold">Montant & Plan</th>
                <th className="px-6 py-4 font-semibold">Méthode</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Statut</th>
                <th className="px-6 py-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
              {filteredTransactions.map((trx) => (
                <tr key={trx.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/20 transition-colors group">
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">{trx.id}</td>
                  <td className="px-6 py-4 font-medium">{trx.restaurant}</td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900 dark:text-white">{trx.amount}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{trx.plan}</div>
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
                      {trx.status === 'success' ? 'Réussi' : trx.status === 'pending' ? 'En attente' : 'Échoué'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => setSelectedTransaction(selectedTransaction === trx.id ? null : trx.id)}
                      className="p-2 text-gray-400 hover:text-[#E8181B] hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTransactions.length === 0 && (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400 font-inter">
              Aucune transaction trouvée pour ce filtre.
            </div>
          )}
        </div>
      </div>

      {selectedTransaction && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 opacity-100 transition-opacity">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-2xl w-full max-w-md p-6 transform scale-100 transition-transform border border-gray-100 dark:border-[#2D2D2D]">
            <h3 className="font-barlow font-bold text-2xl mb-4 text-gray-900 dark:text-white">Détails de la transaction</h3>
            <p className="text-gray-600 dark:text-gray-300 font-inter mb-6">ID: <span className="font-bold text-gray-900 dark:text-white">{selectedTransaction}</span></p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setSelectedTransaction(null)}
                className="px-5 py-2.5 bg-gray-100 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-200 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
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
