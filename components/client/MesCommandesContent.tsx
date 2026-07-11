"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ShoppingBag, Clock, CheckCircle2, Bike, Package,
  UtensilsCrossed, Eye, X, RefreshCw, AlertCircle
} from "lucide-react";
import { useAuthStore, API_URL } from "@/store/auth";

type OrderStatus = "PENDING" | "PREPARING" | "READY" | "DELIVERED" | "CANCELLED";
type OrderMode = "DINE_IN" | "TAKEAWAY" | "DELIVERY";

const STATUS_CONFIG: Record<OrderStatus, { label: string; emoji: string; bg: string; text: string; border: string; step: number }> = {
  PENDING:   { label: "Commande reçue",     emoji: "📥", bg: "bg-amber-50 dark:bg-amber-900/20",    text: "text-amber-700 dark:text-amber-400",    border: "border-amber-200 dark:border-amber-700",    step: 1 },
  PREPARING: { label: "En préparation",     emoji: "🍳", bg: "bg-blue-50 dark:bg-blue-900/20",      text: "text-blue-700 dark:text-blue-400",      border: "border-blue-200 dark:border-blue-700",      step: 2 },
  READY:     { label: "Prête à récupérer",  emoji: "✅", bg: "bg-emerald-50 dark:bg-emerald-900/20",text: "text-emerald-700 dark:text-emerald-400", border: "border-emerald-200 dark:border-emerald-700", step: 3 },
  DELIVERED: { label: "Livrée",             emoji: "🛵", bg: "bg-gray-100 dark:bg-gray-800",        text: "text-gray-600 dark:text-gray-400",      border: "border-gray-200 dark:border-gray-700",      step: 4 },
  CANCELLED: { label: "Annulée",            emoji: "❌", bg: "bg-red-50 dark:bg-red-900/20",        text: "text-red-700 dark:text-red-400",        border: "border-red-200 dark:border-red-700",        step: 0 },
};

const MODE_CONFIG: Record<OrderMode, { label: string; icon: React.ReactNode }> = {
  DINE_IN:  { label: "Sur place",  icon: <UtensilsCrossed size={14} /> },
  TAKEAWAY: { label: "À emporter", icon: <Package size={14} /> },
  DELIVERY: { label: "Livraison",  icon: <Bike size={14} /> },
};

interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  orderMode: OrderMode;
  totalAmount: number;
  createdAt: string;
  items: { id: string; productNameSnapshot: string; quantity: number; unitPriceSnapshot: number }[];
  restaurant?: { name: string; slug: string; logoUrl?: string };
}

function StatusTracker({ status }: { status: OrderStatus }) {
  if (status === "CANCELLED") {
    return (
      <div className="flex items-center gap-2 text-red-600 text-sm font-semibold bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-xl border border-red-200 dark:border-red-700">
        <AlertCircle size={16} /> Commande annulée
      </div>
    );
  }

  const steps = [
    { key: "PENDING", label: "Reçue", emoji: "📥" },
    { key: "PREPARING", label: "Préparation", emoji: "🍳" },
    { key: "READY", label: "Prête", emoji: "✅" },
    { key: "DELIVERED", label: "Livrée", emoji: "🛵" },
  ];
  const currentStep = STATUS_CONFIG[status]?.step ?? 0;

  return (
    <div className="flex items-center gap-1 w-full">
      {steps.map((step, i) => {
        // compute done properly
        const stepNum = STATUS_CONFIG[step.key as OrderStatus]?.step ?? 0;
        const isDone = currentStep > stepNum;
        const isActive = currentStep === stepNum;

        return (
          <div key={step.key} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all ${
                isDone ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/30" :
                isActive ? "bg-[#E8181B] text-white shadow-md shadow-red-500/30 ring-4 ring-red-100 dark:ring-red-900/30 animate-pulse" :
                "bg-gray-200 dark:bg-[#2D2D2D] text-gray-400"
              }`}>
                {isDone ? <CheckCircle2 size={16} /> : step.emoji}
              </div>
              <span className={`text-[10px] font-semibold text-center leading-tight ${
                isActive ? "text-[#E8181B]" : isDone ? "text-emerald-600 dark:text-emerald-400" : "text-gray-400"
              }`}>
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-0.5 flex-1 mx-1 rounded-full transition-all ${
                currentStep > stepNum ? "bg-emerald-400" : "bg-gray-200 dark:bg-[#2D2D2D]"
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function MesCommandesContent() {
  const { accessToken } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Order | null>(null);

  const fetchOrders = useCallback(async () => {
    if (!accessToken) return;
    try {
      const res = await fetch(`${API_URL}/client/orders`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setOrders(data);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [accessToken]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // Poll toutes les 15s pour les commandes actives
  useEffect(() => {
    const hasActive = orders.some(o => ["PENDING", "PREPARING", "READY"].includes(o.status));
    if (!hasActive) return;
    const id = setInterval(fetchOrders, 15000);
    return () => clearInterval(id);
  }, [orders, fetchOrders]);

  const activeOrders = orders.filter(o => ["PENDING", "PREPARING", "READY"].includes(o.status));
  const pastOrders = orders.filter(o => !["PENDING", "PREPARING", "READY"].includes(o.status));

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 min-h-screen bg-gray-50 dark:bg-[#111111]">
      <div className="max-w-3xl mx-auto">

        <div className="flex items-center justify-between mb-6">
          <h1 className="font-['Barlow_Condensed',sans-serif] font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white">
            Mes commandes
          </h1>
          <button
            onClick={() => { setLoading(true); fetchOrders(); }}
            className="p-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-500 hover:text-[#E8181B] hover:border-red-300 transition-all"
            title="Actualiser"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-5 border border-gray-100 dark:border-[#2D2D2D] animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-[#2D2D2D] rounded w-1/3 mb-4" />
                <div className="h-10 bg-gray-100 dark:bg-[#2D2D2D] rounded-xl w-full" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-24">
            <ShoppingBag size={56} className="mx-auto mb-4 text-gray-300 dark:text-gray-600" />
            <p className="font-bold text-xl text-gray-500 dark:text-gray-400">Aucune commande</p>
            <p className="text-sm text-gray-400 mt-2">Vos commandes apparaîtront ici après votre premier achat.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">

            {/* Commandes actives */}
            {activeOrders.length > 0 && (
              <div>
                <h2 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#E8181B] animate-pulse inline-block" />
                  En cours ({activeOrders.length})
                </h2>
                <div className="flex flex-col gap-3">
                  {activeOrders.map(order => {
                    const cfg = STATUS_CONFIG[order.status];
                    const modeCfg = order.orderMode ? MODE_CONFIG[order.orderMode] : null;
                    return (
                      <div key={order.id} className={`bg-white dark:bg-[#1A1A1A] rounded-2xl border-2 ${cfg.border} shadow-sm overflow-hidden`}>
                        {/* Status bar */}
                        <div className={`h-1.5 w-full ${
                          order.status === "PENDING" ? "bg-amber-400" :
                          order.status === "PREPARING" ? "bg-blue-500 animate-pulse" :
                          "bg-emerald-500"
                        }`} />
                        <div className="p-5">
                          <div className="flex items-start justify-between gap-3 mb-4">
                            <div>
                              <div className="font-['Barlow_Condensed',sans-serif] font-black text-xl text-gray-900 dark:text-white">
                                #{order.orderNumber}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                                {order.restaurant?.name} · {new Date(order.createdAt).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-['Barlow_Condensed',sans-serif] font-black text-xl text-gray-900 dark:text-white">
                                {Number(order.totalAmount).toLocaleString("fr-FR")} F
                              </div>
                              {modeCfg && (
                                <div className="flex items-center justify-end gap-1 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                  {modeCfg.icon} {modeCfg.label}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Progress tracker */}
                          <StatusTracker status={order.status} />

                          <button
                            onClick={() => setSelected(order)}
                            className="mt-4 w-full py-2 rounded-xl border border-gray-200 dark:border-[#2D2D2D] text-sm font-semibold text-gray-600 dark:text-gray-400 hover:border-[#E8181B] hover:text-[#E8181B] transition-all flex items-center justify-center gap-2"
                          >
                            <Eye size={15} /> Voir les détails
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Historique */}
            {pastOrders.length > 0 && (
              <div>
                <h2 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Historique ({pastOrders.length})
                </h2>
                <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl border border-gray-100 dark:border-[#2D2D2D] overflow-hidden">
                  {pastOrders.map((order, i) => {
                    const cfg = STATUS_CONFIG[order.status];
                    return (
                      <div
                        key={order.id}
                        className={`flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-[#111111]/50 transition-colors ${i > 0 ? "border-t border-gray-100 dark:border-[#2D2D2D]" : ""}`}
                        onClick={() => setSelected(order)}
                      >
                        <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-[#2D2D2D] flex items-center justify-center text-xl shrink-0">
                          {cfg.emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm text-gray-900 dark:text-white">#{order.orderNumber}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {order.restaurant?.name} · {new Date(order.createdAt).toLocaleDateString("fr-FR")}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-['Barlow_Condensed',sans-serif] font-bold text-base text-gray-900 dark:text-white">
                            {Number(order.totalAmount).toLocaleString("fr-FR")} F
                          </div>
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>
                            {cfg.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-gray-900/50 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="bg-white dark:bg-[#1A1A1A] w-full sm:max-w-md rounded-t-[28px] sm:rounded-[24px] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-gray-100 dark:border-[#2D2D2D] flex justify-between items-center">
              <div>
                <h3 className="font-['Barlow_Condensed',sans-serif] font-black text-2xl text-gray-900 dark:text-white">#{selected.orderNumber}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(selected.createdAt).toLocaleString("fr-FR")}</p>
              </div>
              <button onClick={() => setSelected(null)} className="w-8 h-8 rounded-full bg-gray-100 dark:bg-[#2D2D2D] flex items-center justify-center text-gray-500 hover:text-red-600 transition-colors">
                <X size={16} />
              </button>
            </div>
            <div className="overflow-y-auto p-5 flex flex-col gap-5">
              <StatusTracker status={selected.status} />

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 dark:bg-[#111111] rounded-xl p-3 border border-gray-100 dark:border-[#2D2D2D]">
                  <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">Restaurant</div>
                  <div className="font-bold text-sm text-gray-900 dark:text-white">{selected.restaurant?.name ?? "—"}</div>
                </div>
                <div className="bg-gray-50 dark:bg-[#111111] rounded-xl p-3 border border-gray-100 dark:border-[#2D2D2D]">
                  <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">Mode</div>
                  <div className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1">
                    {selected.orderMode ? MODE_CONFIG[selected.orderMode]?.icon : null}
                    {selected.orderMode ? MODE_CONFIG[selected.orderMode]?.label : "—"}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Articles commandés</div>
                <div className="rounded-xl border border-gray-100 dark:border-[#2D2D2D] overflow-hidden">
                  {selected.items.map((item, i) => (
                    <div key={item.id} className={`flex justify-between items-center px-4 py-3 text-sm ${i % 2 === 0 ? "bg-gray-50 dark:bg-[#111111]" : "bg-white dark:bg-[#1A1A1A]"}`}>
                      <span className="text-gray-700 dark:text-gray-300">{item.quantity}× {item.productNameSnapshot}</span>
                      <span className="font-bold text-gray-900 dark:text-white">{(item.quantity * Number(item.unitPriceSnapshot)).toLocaleString("fr-FR")} F</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center px-4 py-3 bg-gray-900 dark:bg-[#0A0A0A]">
                    <span className="font-bold text-white text-sm">Total</span>
                    <span className="font-['Barlow_Condensed',sans-serif] font-black text-xl text-[#FF6B35]">
                      {Number(selected.totalAmount).toLocaleString("fr-FR")} FCFA
                    </span>
                  </div>
                </div>
              </div>

              <button onClick={() => setSelected(null)} className="w-full py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-black font-bold text-sm hover:opacity-90 transition-opacity">
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
