"use client";

import { useState, useEffect } from "react";
import { Search, Calendar, ChevronDown, CheckCircle, Clock, XCircle, Eye, Filter } from "lucide-react";
import { useAuthStore, API_URL } from "@/store/auth";

export default function HistoriqueContent() {
  const { accessToken } = useAuthStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState("Tout");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => {
    if (accessToken) {
      fetch(`${API_URL}/manager/orders`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setOrders(data);
        }
      })
      .catch(console.error);
    }
  }, [accessToken]);

  const filteredOrders = orders.filter(
    (order) => {
      const orderIdMatch = order.orderNumber?.toLowerCase().includes(search.toLowerCase());
      const customerName = order.customerName || (order.customer ? `${order.customer.firstName} ${order.customer.lastName}` : 'Client Inconnu');
      const customerMatch = customerName.toLowerCase().includes(search.toLowerCase());
      
      const orderDateObj = new Date(order.createdAt);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      const isToday = orderDateObj.toDateString() === today.toDateString();
      const isYesterday = orderDateObj.toDateString() === yesterday.toDateString();

      let dateMatch = true;
      if (filterDate === "Aujourd'hui") dateMatch = isToday;
      if (filterDate === "Hier") dateMatch = isYesterday;

      return (orderIdMatch || customerMatch) && dateMatch;
    }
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
              <tbody className="divide-y divide-gray-100 dark:divide-[#2D2D2D]">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                      Aucune commande trouvée.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const customerName = order.customerName || (order.customer ? `${order.customer.firstName} ${order.customer.lastName}` : 'Client Inconnu');
                    const itemsCount = order.items ? order.items.reduce((acc: number, item: any) => acc + item.quantity, 0) : 0;
                    return (
                    <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-[#111111]/50 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-bold text-gray-900 dark:text-white bg-gray-100 dark:bg-[#2D2D2D] px-3 py-1 rounded-md text-sm">{order.orderNumber}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-medium">
                        <div className="flex items-center gap-2">
                          <Clock size={14} className="text-gray-400" />
                          {new Date(order.createdAt).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-semibold text-gray-900 dark:text-white text-sm">{customerName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-500 dark:text-gray-400">
                        {itemsCount} <span className="text-gray-400 font-normal">articles</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-extrabold text-lg text-gray-900 dark:text-white font-['Barlow_Condensed',_sans-serif]">
                          {Number(order.totalAmount).toLocaleString("fr-FR")}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {order.status === "DELIVERED" ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-900/30 dark:border-emerald-800">
                            <CheckCircle size={14} /> Livrée
                          </span>
                        ) : order.status === "CANCELLED" ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-red-100 dark:bg-red-900/30 dark:border-red-800">
                            <XCircle size={14} /> Annulée
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-900/30 dark:border-amber-800">
                            <Clock size={14} /> {order.status}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button 
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors focus:outline-none"
                          title="Voir les détails"
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  )})
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination Dummy */}
          <div className="px-6 py-4 border-t border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] flex items-center justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Affichage de {filteredOrders.length} sur {orders.length}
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
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">{selectedOrder.orderNumber} • {new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 bg-gray-200 dark:bg-[#1A1A1A]/50 text-gray-500 dark:text-gray-400 rounded-full hover:bg-gray-200 dark:bg-[#1A1A1A] transition-colors">
                <XCircle size={20} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Client</div>
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {selectedOrder.customerName || (selectedOrder.customer ? `${selectedOrder.customer.firstName} ${selectedOrder.customer.lastName}` : 'Client Inconnu')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Statut</div>
                  {selectedOrder.status === "DELIVERED" ? (
                    <span className="text-emerald-600 font-bold text-sm">Livrée</span>
                  ) : selectedOrder.status === "CANCELLED" ? (
                    <span className="text-red-600 font-bold text-sm">Annulée</span>
                  ) : (
                    <span className="text-amber-600 font-bold text-sm">{selectedOrder.status}</span>
                  )}
                </div>
              </div>
              
              <div className="bg-gray-50 dark:bg-[#111111] rounded-xl p-4 border border-gray-100 dark:border-[#2D2D2D] mb-6">
                <div className="flex justify-between items-center font-bold text-sm text-gray-900 dark:text-white mb-2">
                  <span>{selectedOrder.items ? selectedOrder.items.reduce((acc: number, item: any) => acc + item.quantity, 0) : 0} Articles</span>
                  <span className="font-['Barlow_Condensed',_sans-serif] text-lg">{Number(selectedOrder.totalAmount).toLocaleString("fr-FR")} FCFA</span>
                </div>
                {selectedOrder.items && selectedOrder.items.length > 0 && (
                  <ul className="text-sm text-gray-500 dark:text-gray-400 mt-2 space-y-1">
                    {selectedOrder.items.map((item: any) => (
                      <li key={item.id} className="flex justify-between">
                        <span>{item.quantity}x {item.productNameSnapshot}</span>
                        <span>{Number(item.unitPriceSnapshot).toLocaleString("fr-FR")} F</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              
              <button 
                onClick={() => setSelectedOrder(null)}
                className="w-full py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black font-bold text-sm hover:opacity-90 transition-opacity"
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
