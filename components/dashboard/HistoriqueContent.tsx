"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search, Calendar, ChevronDown, CheckCircle, Clock, XCircle,
  Eye, Filter, Printer, RefreshCw, Bike, Package, UtensilsCrossed,
  ChefHat, Truck
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";
import { printThermalReceipt } from "@/lib/print";

type OrderStatus = "PENDING" | "PREPARING" | "READY" | "DELIVERED" | "CANCELLED";
type OrderMode = "DINE_IN" | "TAKEAWAY" | "DELIVERY";

const STATUS_CONFIG: Record<OrderStatus, { label: string; emoji: string; bg: string; text: string; border: string }> = {
  PENDING:   { label: "Reçue",          emoji: "📥", bg: "bg-amber-50 dark:bg-amber-900/20",    text: "text-amber-700 dark:text-amber-400",   border: "border-amber-200 dark:border-amber-700"   },
  PREPARING: { label: "En préparation", emoji: "🍳", bg: "bg-blue-50 dark:bg-blue-900/20",      text: "text-blue-700 dark:text-blue-400",     border: "border-blue-200 dark:border-blue-700"     },
  READY:     { label: "Prête",          emoji: "✅", bg: "bg-emerald-50 dark:bg-emerald-900/20",text: "text-emerald-700 dark:text-emerald-400",border: "border-emerald-200 dark:border-emerald-700"},
  DELIVERED: { label: "Livrée",         emoji: "🛵", bg: "bg-gray-100 dark:bg-gray-800",        text: "text-gray-600 dark:text-gray-400",     border: "border-gray-200 dark:border-gray-700"     },
  CANCELLED: { label: "Annulée",        emoji: "❌", bg: "bg-red-50 dark:bg-red-900/20",        text: "text-red-700 dark:text-red-400",       border: "border-red-200 dark:border-red-700"       },
};

const STATUS_NEXT: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: "PREPARING",
  PREPARING: "READY",
  READY: "DELIVERED",
};

const MODE_CONFIG: Record<OrderMode, { label: string; icon: React.ReactNode }> = {
  DINE_IN:  { label: "Sur place",  icon: <UtensilsCrossed size={13} /> },
  TAKEAWAY: { label: "À emporter", icon: <Package size={13} /> },
  DELIVERY: { label: "Livraison",  icon: <Bike size={13} /> },
};

function printTicket(order: any, type: "kitchen" | "customer" = "customer") {
  printThermalReceipt({
    orderNumber: order.orderNumber,
    customerName: order.customerName || (order.customer ? `${order.customer.firstName} ${order.customer.lastName}` : undefined),
    customerPhone: order.customer?.phone,
    orderMode: order.orderMode,
    tableNumber: order.tableNumber,
    items: order.items || [],
    totalAmount: order.totalAmount,
    discountAmount: order.discountAmount,
    deliveryFee: order.orderMode === "DELIVERY" ? (Number(order.deliveryAssignment?.deliveryFee) || 1000) : 0,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    createdAt: order.createdAt,
    restaurantName: order.restaurant?.name,
    restaurantPhone: order.restaurant?.owner?.phone || order.restaurant?.phone,
    restaurantAddress: order.restaurant?.address ? `${order.restaurant.address}, ${order.restaurant.city || ''}` : undefined,
  }, type);
}

export default function HistoriqueContent() {
  const { accessToken } = useAuthStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState("Tout");
  const [filterStatus, setFilterStatus] = useState<OrderStatus | "Tout">("Tout");
  const [filterMode, setFilterMode] = useState<OrderMode | "Tout">("Tout");
  const [filterMinAmount, setFilterMinAmount] = useState("");
  const [filterMaxAmount, setFilterMaxAmount] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const data = await api.get<any[]>('/manager/orders');
      if (Array.isArray(data)) setOrders(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const updateStatus = async (orderId: string, newStatus: OrderStatus) => {
    if (!accessToken) return;
    setUpdatingId(orderId);
    try {
      await api.patch(`/manager/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: newStatus } : o));
      if (selectedOrder?.id === orderId) setSelectedOrder((prev: any) => ({ ...prev, status: newStatus }));
    } catch (e) { console.error(e); }
    finally { setUpdatingId(null); }
  };

  const filteredOrders = orders.filter((order) => {
    const customerName = order.customerName || (order.customer ? `${order.customer.firstName} ${order.customer.lastName}` : "Client Inconnu");
    const matchSearch = order.orderNumber?.toLowerCase().includes(search.toLowerCase()) || customerName.toLowerCase().includes(search.toLowerCase());

    const orderDate = new Date(order.createdAt);
    const today = new Date();
    const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
    const isToday = orderDate.toDateString() === today.toDateString();
    const isYesterday = orderDate.toDateString() === yesterday.toDateString();
    const dateMatch =
      filterDate === "Tout" ? true :
      filterDate === "Aujourd'hui" ? isToday :
      filterDate === "Hier" ? isYesterday : true;

    const statusMatch = filterStatus === "Tout" || order.status === filterStatus;
    const modeMatch = filterMode === "Tout" || order.orderMode === filterMode;
    const amount = Number(order.totalAmount);
    const minMatch = !filterMinAmount || amount >= parseFloat(filterMinAmount);
    const maxMatch = !filterMaxAmount || amount <= parseFloat(filterMaxAmount);

    return matchSearch && dateMatch && statusMatch && modeMatch && minMatch && maxMatch;
  });

  const hasActiveFilters = filterStatus !== "Tout" || filterMode !== "Tout" || filterMinAmount || filterMaxAmount || filterDate !== "Tout";

  return (
    <div className="p-4 md:p-6 bg-gray-50 dark:bg-[#111111] min-h-screen text-gray-900 dark:text-white font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h1 className="font-extrabold text-3xl md:text-4xl uppercase text-gray-900 dark:text-white tracking-tight font-['Barlow_Condensed',_sans-serif]">
            Historique des commandes
          </h1>
          <button
            onClick={fetchOrders}
            className="p-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-500 dark:text-gray-400 hover:text-red-600 hover:border-red-300 transition-all"
            title="Actualiser"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] overflow-hidden">
          {/* Toolbar */}
          <div className="p-4 md:p-5 border-b border-gray-100 dark:border-[#2D2D2D] flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row gap-3 items-center">
              {/* Search */}
              <div className="relative flex-1 w-full">
                <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par N° ou client..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-full border-2 border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm focus:outline-none focus:border-red-500 transition-colors shadow-sm"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* Date filter dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsFilterOpen((v) => !v)}
                    className="px-4 py-2.5 rounded-full border-2 border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 hover:border-gray-200 dark:hover:border-[#2D2D2D] transition-all shadow-sm focus:outline-none whitespace-nowrap"
                  >
                    <Calendar size={15} className="text-gray-400" />
                    {filterDate}
                    <ChevronDown size={13} className={`text-gray-400 transition-transform ${isFilterOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isFilterOpen && (
                    <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#2D2D2D] rounded-xl shadow-lg z-10 overflow-hidden">
                      {["Aujourd'hui", "Hier", "Tout"].map((d) => (
                        <button
                          key={d}
                          onClick={() => { setFilterDate(d); setIsFilterOpen(false); }}
                          className={`w-full text-left px-4 py-3 text-sm font-medium hover:bg-gray-50 dark:hover:bg-[#111111] transition-colors ${filterDate === d ? "text-red-600 bg-red-50/50 dark:bg-red-900/20" : "text-gray-700 dark:text-gray-300"}`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Advanced filter toggle */}
                <button
                  onClick={() => setIsFilterOpen(false)}
                  className={`px-4 py-2.5 rounded-full border-2 text-sm font-semibold flex items-center gap-2 transition-all ${
                    hasActiveFilters
                      ? "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-600"
                      : "border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-400"
                  } whitespace-nowrap shadow-sm`}
                  title="Filtres avancés"
                >
                  <Filter size={15} /> Filtres {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />}
                </button>
              </div>
            </div>

            {/* Advanced filters row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="py-2 px-3 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm font-semibold focus:outline-none focus:border-red-400 transition-colors text-gray-700 dark:text-gray-300"
              >
                <option value="Tout">Tous les statuts</option>
                {(Object.keys(STATUS_CONFIG) as OrderStatus[]).map((s) => (
                  <option key={s} value={s}>{STATUS_CONFIG[s].emoji} {STATUS_CONFIG[s].label}</option>
                ))}
              </select>

              <select
                value={filterMode}
                onChange={(e) => setFilterMode(e.target.value as any)}
                className="py-2 px-3 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm font-semibold focus:outline-none focus:border-red-400 transition-colors text-gray-700 dark:text-gray-300"
              >
                <option value="Tout">Tous les modes</option>
                {(Object.keys(MODE_CONFIG) as OrderMode[]).map((m) => (
                  <option key={m} value={m}>{MODE_CONFIG[m].label}</option>
                ))}
              </select>

              <input
                type="number"
                placeholder="Min (FCFA)"
                value={filterMinAmount}
                onChange={(e) => setFilterMinAmount(e.target.value)}
                className="py-2 px-3 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm font-semibold focus:outline-none focus:border-red-400 transition-colors placeholder-gray-400"
              />
              <input
                type="number"
                placeholder="Max (FCFA)"
                value={filterMaxAmount}
                onChange={(e) => setFilterMaxAmount(e.target.value)}
                className="py-2 px-3 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm font-semibold focus:outline-none focus:border-red-400 transition-colors placeholder-gray-400"
              />
            </div>

            {hasActiveFilters && (
              <button
                onClick={() => { setFilterStatus("Tout"); setFilterMode("Tout"); setFilterMinAmount(""); setFilterMaxAmount(""); setFilterDate("Tout"); }}
                className="self-end text-xs font-bold text-red-600 hover:underline"
              >
                Réinitialiser les filtres ×
              </button>
            )}
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-gray-50 dark:bg-[#111111]/80 border-b border-gray-100 dark:border-[#2D2D2D]">
                  {["Commande", "Date & Heure", "Client", "Mode", "Articles", "Total (FCFA)", "Statut", "Actions"].map((col) => (
                    <th key={col} className="px-5 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-[#2D2D2D]">
                {loading ? (
                  <tr><td colSpan={8} className="px-5 py-12 text-center text-gray-400"><RefreshCw size={20} className="animate-spin mx-auto mb-2" /><br />Chargement…</td></tr>
                ) : filteredOrders.length === 0 ? (
                  <tr><td colSpan={8} className="px-5 py-12 text-center text-gray-400">Aucune commande trouvée.</td></tr>
                ) : filteredOrders.map((order) => {
                  const customerName = order.customerName || (order.customer ? `${order.customer.firstName} ${order.customer.lastName}` : "Client Inconnu");
                  const itemsCount = (order.items || []).reduce((acc: number, i: any) => acc + i.quantity, 0);
                  const statusCfg = STATUS_CONFIG[order.status as OrderStatus];
                  const modeCfg = order.orderMode ? MODE_CONFIG[order.orderMode as OrderMode] : null;
                  const nextStatus = STATUS_NEXT[order.status as OrderStatus];
                  const isUpdating = updatingId === order.id;

                  return (
                    <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-[#111111]/50 transition-colors group">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="font-bold text-gray-900 dark:text-white bg-gray-100 dark:bg-[#2D2D2D] px-3 py-1 rounded-md text-sm">{order.orderNumber}</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-medium">
                        <div className="flex items-center gap-2">
                          <Clock size={13} className="text-gray-400" />
                          {new Date(order.createdAt).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="font-semibold text-gray-900 dark:text-white text-sm">{customerName}</div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        {modeCfg && (
                          <span className="flex items-center gap-1 text-xs font-semibold text-gray-500 dark:text-gray-400">
                            {modeCfg.icon} {modeCfg.label}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-sm font-medium text-gray-500 dark:text-gray-400">
                        {itemsCount} <span className="text-gray-400 font-normal">articles</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        {order.orderMode === "DELIVERY" ? (() => {
                          const foodPrice = order.items && order.items.length > 0
                            ? order.items.reduce((s: number, it: any) => s + (Number(it.unitPriceSnapshot || 0) * Number(it.quantity || 1)), 0) - Number(order.discountAmount || 0)
                            : Math.max(0, Number(order.totalAmount || 0) - 1000);
                          const fee = Math.max(0, Number(order.totalAmount || 0) - foodPrice);
                          return (
                            <div>
                              <span className="font-extrabold text-lg text-gray-900 dark:text-white font-['Barlow_Condensed',_sans-serif]">
                                {foodPrice.toLocaleString("fr-FR")}
                              </span>
                              {fee > 0 && (
                                <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold" title="Frais de livraison reversés au livreur">
                                  (+ {fee.toLocaleString("fr-FR")} F livreur)
                                </div>
                              )}
                            </div>
                          );
                        })() : (
                          <span className="font-extrabold text-lg text-gray-900 dark:text-white font-['Barlow_Condensed',_sans-serif]">
                            {Number(order.totalAmount).toLocaleString("fr-FR")}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        {statusCfg ? (
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${statusCfg.bg} ${statusCfg.text} border ${statusCfg.border}`}>
                            {statusCfg.emoji} {statusCfg.label}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">{order.status}</span>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          {/* One-click next status */}
                          {nextStatus && (
                            <button
                              onClick={() => updateStatus(order.id, nextStatus)}
                              disabled={isUpdating}
                              title={`→ ${STATUS_CONFIG[nextStatus].label}`}
                              className={`px-2 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all disabled:opacity-60 ${
                                nextStatus === "PREPARING" ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 hover:bg-blue-200" :
                                nextStatus === "READY" ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-200" :
                                "bg-gray-100 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-300 hover:bg-gray-200"
                              }`}
                            >
                              {isUpdating ? <RefreshCw size={12} className="animate-spin" /> : <>{STATUS_CONFIG[nextStatus].emoji}</>}
                            </button>
                          )}
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            title="Voir les détails"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => printTicket(order, "kitchen")}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                            title="Imprimer le bon de cuisine (80mm)"
                          >
                            <ChefHat size={16} />
                          </button>
                          <button
                            onClick={() => printTicket(order, "customer")}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                            title="Imprimer le ticket client (80mm)"
                          >
                            <Printer size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination info */}
          <div className="px-5 py-4 border-t border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] flex items-center justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              Affichage de <b>{filteredOrders.length}</b> sur <b>{orders.length}</b> commandes
            </span>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl w-full max-w-md overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center bg-gray-50 dark:bg-[#111111]/50">
              <div>
                <h3 className="font-extrabold text-xl text-gray-900 dark:text-white font-['Barlow_Condensed',_sans-serif]">Détails de la commande</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
                  {selectedOrder.orderNumber} • {new Date(selectedOrder.createdAt).toLocaleString("fr-FR")}
                </p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 bg-gray-200 dark:bg-[#2D2D2D] text-gray-500 dark:text-gray-400 rounded-full hover:bg-gray-300 transition-colors">
                <XCircle size={20} />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Client</div>
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {selectedOrder.customerName || (selectedOrder.customer ? `${selectedOrder.customer.firstName} ${selectedOrder.customer.lastName}` : "Client Inconnu")}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-1">Statut</div>
                  {STATUS_CONFIG[selectedOrder.status as OrderStatus] ? (
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${STATUS_CONFIG[selectedOrder.status as OrderStatus].bg} ${STATUS_CONFIG[selectedOrder.status as OrderStatus].text} border ${STATUS_CONFIG[selectedOrder.status as OrderStatus].border}`}>
                      {STATUS_CONFIG[selectedOrder.status as OrderStatus].emoji} {STATUS_CONFIG[selectedOrder.status as OrderStatus].label}
                    </span>
                  ) : <span className="text-xs">{selectedOrder.status}</span>}
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-[#111111] rounded-xl p-4 border border-gray-100 dark:border-[#2D2D2D]">
                <div className="flex justify-between items-center font-bold text-sm text-gray-900 dark:text-white mb-2">
                  <span>{selectedOrder.items ? selectedOrder.items.reduce((a: number, i: any) => a + i.quantity, 0) : 0} Articles</span>
                  <span className="font-['Barlow_Condensed',_sans-serif] text-lg">{Number(selectedOrder.totalAmount).toLocaleString("fr-FR")} FCFA</span>
                </div>
                {selectedOrder.items?.length > 0 && (
                  <ul className="text-sm text-gray-500 dark:text-gray-400 mt-2 space-y-1">
                    {selectedOrder.items.map((item: any) => (
                      <li key={item.id} className="flex justify-between">
                        <span>{item.quantity}× {item.productNameSnapshot}</span>
                        <span>{Number(item.unitPriceSnapshot * item.quantity).toLocaleString("fr-FR")} F</span>
                      </li>
                    ))}
                  </ul>
                )}
                {selectedOrder.orderMode === "DELIVERY" && (() => {
                  const foodPrice = selectedOrder.items && selectedOrder.items.length > 0
                    ? selectedOrder.items.reduce((s: number, it: any) => s + (Number(it.unitPriceSnapshot || 0) * Number(it.quantity || 1)), 0) - Number(selectedOrder.discountAmount || 0)
                    : Math.max(0, Number(selectedOrder.totalAmount) - 1000);
                  const fee = Math.max(0, Number(selectedOrder.totalAmount) - foodPrice);
                  return (
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-[#2D2D2D] space-y-1.5 text-xs">
                      <div className="flex justify-between text-gray-700 dark:text-gray-300">
                        <span>Part restaurant (mets) :</span>
                        <strong className="font-mono text-emerald-600 dark:text-emerald-400">{foodPrice.toLocaleString("fr-FR")} FCFA</strong>
                      </div>
                      {fee > 0 && (
                        <div className="flex justify-between text-amber-700 dark:text-amber-400">
                          <span>Frais livraison (livreur) :</span>
                          <strong className="font-mono">+{fee.toLocaleString("fr-FR")} FCFA</strong>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div className="flex gap-2">
                {STATUS_NEXT[selectedOrder.status as OrderStatus] && (
                  <button
                    onClick={() => updateStatus(selectedOrder.id, STATUS_NEXT[selectedOrder.status as OrderStatus]!)}
                    disabled={updatingId === selectedOrder.id}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold text-sm hover:shadow-lg hover:shadow-red-500/30 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {updatingId === selectedOrder.id ? <RefreshCw size={14} className="animate-spin" /> : (
                      <>{STATUS_CONFIG[STATUS_NEXT[selectedOrder.status as OrderStatus]!].emoji} → {STATUS_CONFIG[STATUS_NEXT[selectedOrder.status as OrderStatus]!].label}</>
                    )}
                  </button>
                )}
                <button
                  onClick={() => printTicket(selectedOrder, "kitchen")}
                  className="px-3 py-3 rounded-xl border-2 border-amber-200 dark:border-amber-900/40 text-amber-700 dark:text-amber-400 font-bold text-sm hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all flex items-center gap-1.5"
                  title="Imprimer le bon de cuisine (80mm)"
                >
                  <ChefHat size={16} /> Bon Cuisine
                </button>
                <button
                  onClick={() => printTicket(selectedOrder, "customer")}
                  className="px-3 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] text-gray-600 dark:text-gray-400 font-bold text-sm hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all flex items-center gap-1.5"
                  title="Imprimer le ticket de caisse client (80mm)"
                >
                  <Printer size={16} /> Ticket Caisse
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black font-bold text-sm hover:opacity-90 transition-opacity"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
