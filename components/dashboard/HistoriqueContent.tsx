"use client";

import { useState } from "react";
import { Search, Calendar, ChevronDown, CheckCircle, Clock, XCircle, Eye, Filter } from "lucide-react";

const initialOrders = [
  { id: "#1023", date: "03 Juil 2026, 19:30", customer: "Koffi M.", total: 12500, status: "delivered", items: 3 },
  { id: "#1022", date: "03 Juil 2026, 18:45", customer: "Awa D.", total: 8000, status: "delivered", items: 2 },
  { id: "#1021", date: "03 Juil 2026, 13:15", customer: "Cédric T.", total: 24000, status: "cancelled", items: 5 },
  { id: "#1020", date: "02 Juil 2026, 20:10", customer: "Fatoumata S.", total: 15500, status: "delivered", items: 4 },
  { id: "#1019", date: "02 Juil 2026, 14:20", customer: "Jean B.", total: 4500, status: "delivered", items: 1 },
  { id: "#1018", date: "01 Juil 2026, 12:05", customer: "Alice Z.", total: 11000, status: "cancelled", items: 2 },
];

export default function HistoriqueContent() {
  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState("Aujourd'hui");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<typeof initialOrders[0] | null>(null);

  const filteredOrders = initialOrders.filter(
    (order) =>
      (order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.toLowerCase().includes(search.toLowerCase())) &&
      (filterDate === "Tout" || (filterDate === "Aujourd'hui" && order.date.includes("03 Juil")) || (filterDate === "Hier" && order.date.includes("02 Juil")))
  );

  return (
    <div className="p-6 md:p-8 bg-gray-50 dark:bg-[#111111] min-h-screen text-gray-900 dark:text-white font-sans">
      <div className="max-w-6xl mx-auto">
        <h1 className="font-extrabold text-3xl md:text-4xl uppercase text-gray-900 dark:text-white mb-8 tracking-tight font-['Barlow_Condensed',_sans-serif]">
          Historique des commandes
        </h1>

        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] overflow-hidden">
          {/* Toolbar */}
          <div className="p-5 border-b border-gray-100 dark:border-[#2D2D2D] flex flex-col sm:flex-row gap-4 justify-between items-center bg-gray-50 dark:bg-[#111111]/50">
            <div className="relative w-full sm:max-w-md">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par N° ou client..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-full border-2 border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm focus:outline-none focus:border-red-500 transition-colors shadow-sm"
              />
            </div>
            
            <div className="relative w-full sm:w-auto">
              <button 
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-full border-2 border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center justify-between sm:justify-center gap-3 hover:border-gray-200 dark:border-[#2D2D2D] hover:bg-gray-50 dark:bg-[#111111] transition-all shadow-sm focus:outline-none"
              >
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-gray-400" />
                  {filterDate}
                </div>
                <ChevronDown size={14} className={`text-gray-400 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Filter Dropdown */}
              {isFilterOpen && (
                <div className="absolute right-0 mt-2 w-full sm:w-48 bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#2D2D2D] rounded-xl shadow-lg z-10 overflow-hidden">
                  {["Aujourd'hui", "Hier", "Tout"].map((date) => (
                    <button
                      key={date}
                      onClick={() => { setFilterDate(date); setIsFilterOpen(false); }}
                      className={`w-full text-left px-4 py-3 text-sm font-medium hover:bg-gray-50 dark:bg-[#111111] transition-colors ${filterDate === date ? 'text-red-600 bg-red-50/50' : 'text-gray-700 dark:text-gray-300'}`}
                    >
                      {date}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-gray-50 dark:bg-[#111111]/80 border-b border-gray-100 dark:border-[#2D2D2D]">
                  {["Commande", "Date & Heure", "Client", "Articles", "Total (FCFA)", "Statut", "Actions"].map((col) => (
                    <th key={col} className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                      Aucune commande trouvée.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 dark:bg-[#111111]/50 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-bold text-gray-900 dark:text-white bg-gray-100 dark:bg-[#2D2D2D] px-3 py-1 rounded-md text-sm">{order.id}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-medium">
                        <div className="flex items-center gap-2">
                          <Clock size={14} className="text-gray-400" />
                          {order.date}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-semibold text-gray-900 dark:text-white text-sm">{order.customer}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-500 dark:text-gray-400">
                        {order.items} <span className="text-gray-400 font-normal">articles</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-extrabold text-lg text-gray-900 dark:text-white font-['Barlow_Condensed',_sans-serif]">
                          {order.total.toLocaleString("fr-FR")}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {order.status === "delivered" ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                            <CheckCircle size={14} /> Livrée
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-red-100">
                            <XCircle size={14} /> Annulée
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button 
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors focus:outline-none"
                          title="Voir les détails"
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination Dummy */}
          <div className="px-6 py-4 border-t border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] flex items-center justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Affichage de {filteredOrders.length} sur {initialOrders.length}
            </span>
            <div className="flex gap-2">
              <button className="px-4 py-2 rounded-lg border border-gray-200 dark:border-[#2D2D2D] text-sm font-semibold text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:bg-[#111111] disabled:opacity-50" disabled>Précédent</button>
              <button className="px-4 py-2 rounded-lg border border-gray-200 dark:border-[#2D2D2D] text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-[#111111]">Suivant</button>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center bg-gray-50 dark:bg-[#111111]/50">
              <div>
                <h3 className="font-extrabold text-xl text-gray-900 dark:text-white font-['Barlow_Condensed',_sans-serif]">Détails de la commande</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">{selectedOrder.id} • {selectedOrder.date}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 bg-gray-200 dark:bg-[#1A1A1A]/50 text-gray-500 dark:text-gray-400 rounded-full hover:bg-gray-200 dark:bg-[#1A1A1A] transition-colors">
                <XCircle size={20} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Client</div>
                  <div className="font-semibold text-gray-900 dark:text-white">{selectedOrder.customer}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Statut</div>
                  {selectedOrder.status === "delivered" ? (
                    <span className="text-emerald-600 font-bold text-sm">Livrée</span>
                  ) : (
                    <span className="text-red-600 font-bold text-sm">Annulée</span>
                  )}
                </div>
              </div>
              
              <div className="bg-gray-50 dark:bg-[#111111] rounded-xl p-4 border border-gray-100 dark:border-[#2D2D2D] mb-6">
                <div className="flex justify-between items-center font-bold text-sm text-gray-900 dark:text-white mb-2">
                  <span>{selectedOrder.items} Articles</span>
                  <span className="font-['Barlow_Condensed',_sans-serif] text-lg">{selectedOrder.total.toLocaleString("fr-FR")} FCFA</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">(Détails des articles masqués dans la démo)</p>
              </div>
              
              <button 
                onClick={() => setSelectedOrder(null)}
                className="w-full py-3 rounded-xl bg-gray-900 text-white font-bold text-sm hover:bg-gray-800 transition-colors"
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
