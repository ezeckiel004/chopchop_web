"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ShoppingBag, Clock, CheckCircle2, Bike, Package,
  UtensilsCrossed, Eye, X, RefreshCw, AlertCircle, CreditCard, ExternalLink, MapPin
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";
import DeliveryTrackingModal from "./DeliveryTrackingModal";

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
  paymentStatus: "PENDING" | "PAID" | "FAILED";
  paymentMethod?: string;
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
  const { accessToken, user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Order | null>(null);

  // Payment modal state for dashboard retries
  const [payModalOrder, setPayModalOrder] = useState<Order | null>(null);
  const [payMethod, setPayMethod] = useState<string>("MTN_MONEY");
  const [payPhone, setPayPhone] = useState<string>("");
  const [payLoading, setPayLoading] = useState(false);
  const [payFeedback, setPayFeedback] = useState<string | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    if (!accessToken) return;
    try {
      const data = await api.get<Order[]>("/client/orders");
      if (Array.isArray(data)) setOrders(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [accessToken]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // Poll active orders every 10 seconds
  useEffect(() => {
    const hasActive = orders.some(o => ["PENDING", "PREPARING", "READY"].includes(o.status));
    if (!hasActive) return;
    const id = setInterval(fetchOrders, 10000);
    return () => clearInterval(id);
  }, [orders, fetchOrders]);

  const handleVerifyPayment = async (orderId: string) => {
    setVerifyingId(orderId);
    try {
      const res = await api.get<any>(`/payment/verify/${orderId}`);
      await fetchOrders();
      alert(`Statut du paiement : ${res.status === 'PAID' || res.status === 'APPROVED' ? 'Paiement confirmé avec succès ! ✅' : res.message || 'Paiement toujours en attente'}`);
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la vérification.');
    } finally {
      setVerifyingId(null);
    }
  };

  const handleInitiatePay = async () => {
    if (!payModalOrder) return;
    setPayLoading(true);
    setPayFeedback(null);

    try {
      const res = await api.post<any>('/payment/init', {
        orderId: payModalOrder.id,
        amount: 50,
        method: payMethod,
        phoneNumber: payPhone || (user as any)?.phone || '',
      });

      if (res.providerLink) {
        window.open(res.providerLink, '_blank');
      }

      setPayFeedback(res.message || 'Paiement initié (50 FCFA Mode Test). Vérification en cours...');

      // Auto poll for 15s
      let attempts = 0;
      const interval = setInterval(async () => {
        attempts++;
        const verify = await api.get<any>(`/payment/verify/${payModalOrder.id}`);
        if (verify.status === 'PAID' || verify.status === 'APPROVED') {
          clearInterval(interval);
          setPayFeedback('✓ Paiement validé avec succès ! (50 FCFA)');
          fetchOrders();
          setTimeout(() => setPayModalOrder(null), 2000);
        } else if (attempts >= 5) {
          clearInterval(interval);
          fetchOrders();
        }
      }, 3000);
    } catch (e: any) {
      setPayFeedback(e.message || 'Échec de l\'initialisation du paiement');
    } finally {
      setPayLoading(false);
    }
  };

  const activeOrders = orders.filter(o => ["PENDING", "PREPARING", "READY"].includes(o.status));
  const pastOrders = orders.filter(o => !["PENDING", "PREPARING", "READY"].includes(o.status));

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 min-h-screen bg-gray-50 dark:bg-[#111111]">
      <div className="max-w-3xl mx-auto">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-['Barlow_Condensed',sans-serif] font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white">
              Mes commandes
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Suivez l&apos;évolution de vos livraisons et validez vos paiements Mobile Money.
            </p>
          </div>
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
                    const isPaid = order.paymentStatus === 'PAID';
                    const isFailed = order.paymentStatus === 'FAILED';

                    return (
                      <div key={order.id} className={`bg-white dark:bg-[#1A1A1A] rounded-2xl border-2 ${cfg.border} shadow-sm overflow-hidden`}>
                        <div className={`h-1.5 w-full ${
                          order.status === "PENDING" ? "bg-amber-400" :
                          order.status === "PREPARING" ? "bg-blue-500 animate-pulse" :
                          "bg-emerald-500"
                        }`} />
                        <div className="p-5">
                          <div className="flex items-start justify-between gap-3 mb-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-['Barlow_Condensed',sans-serif] font-black text-xl text-gray-900 dark:text-white">
                                  #{order.orderNumber}
                                </span>
                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${
                                  isPaid
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                                    : isFailed
                                    ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                                }`}>
                                  {isPaid ? 'Payé ✅' : isFailed ? 'Échoué ❌' : 'En attente ⏳'}
                                </span>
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

                          {/* Bouton Suivi en direct sur Carte pour les livraisons */}
                          {order.orderMode === "DELIVERY" && (
                            <button
                              onClick={() => setTrackingOrderId(order.id)}
                              className="w-full mt-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/20 text-[#E8181B] dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 border border-red-200 dark:border-red-800 text-xs font-black transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                            >
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E8181B] opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E8181B]"></span>
                              </span>
                              <MapPin size={14} />
                              <span>Suivre la livraison en direct sur la carte 🛵</span>
                            </button>
                          )}

                          {/* Action Buttons for Payment */}
                          <div className="mt-2.5 flex flex-col sm:flex-row gap-2">
                            <button
                              onClick={() => setSelected(order)}
                              className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] text-xs font-bold text-gray-600 dark:text-gray-300 hover:border-[#E8181B] hover:text-[#E8181B] transition-all flex items-center justify-center gap-1.5"
                            >
                              <Eye size={14} /> Détails
                            </button>

                            {order.paymentMethod === "CASH" ? (
                              <div className="flex-1 py-2.5 px-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 text-xs font-bold flex items-center justify-center gap-1.5">
                                <span>💵 À régler en espèces à la livraison ({Number(order.totalAmount).toLocaleString("fr-FR")} F)</span>
                              </div>
                            ) : !isPaid ? (
                              <>
                                <button
                                  onClick={() => handleVerifyPayment(order.id)}
                                  disabled={verifyingId === order.id}
                                  className="flex-1 py-2.5 rounded-xl bg-gray-100 dark:bg-[#252525] text-gray-800 dark:text-gray-200 hover:bg-gray-200 text-xs font-bold transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                                >
                                  <RefreshCw size={13} className={verifyingId === order.id ? "animate-spin" : ""} />
                                  Vérifier le paiement
                                </button>

                                <button
                                  onClick={() => {
                                    setPayModalOrder(order);
                                    setPayPhone((user as any)?.phone || '');
                                    setPayFeedback(null);
                                  }}
                                  className="flex-1 py-2.5 rounded-xl bg-[#E8181B] text-white hover:bg-[#c81418] text-xs font-black shadow-sm transition-all flex items-center justify-center gap-1.5"
                                >
                                  <CreditCard size={14} />
                                  Payer (50 F Test)
                                </button>
                              </>
                            ) : null}
                          </div>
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
                    const isPaid = order.paymentStatus === 'PAID';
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
                          <div className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                            <span>#{order.orderNumber}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'}`}>
                              {isPaid ? 'Payé' : 'Non payé'}
                            </span>
                          </div>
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

      {/* Payment Retry Modal */}
      {payModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setPayModalOrder(null)}>
          <div className="bg-white dark:bg-[#1A1A1A] w-full max-w-md rounded-3xl p-6 shadow-2xl border border-gray-100 dark:border-[#2D2D2D] relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setPayModalOrder(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-white">
              <X size={20} />
            </button>

            <h3 className="font-extrabold text-xl text-gray-900 dark:text-white mb-1">
              Régler la commande #{payModalOrder.orderNumber}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Montant réel : {Number(payModalOrder.totalAmount).toLocaleString("fr-FR")} FCFA • <strong className="text-[#E8181B]">Montant test : 50 FCFA</strong>
            </p>

            {payFeedback && (
              <div className={`p-3.5 mb-4 rounded-xl text-xs font-semibold ${
                payFeedback.includes('Échec') || payFeedback.includes('Erreur')
                  ? 'bg-red-50 text-red-600 border border-red-200'
                  : 'bg-green-50 text-green-700 border border-green-200'
              }`}>
                {payFeedback}
              </div>
            )}

            <div className="space-y-3 mb-4">
              <label className="block text-xs font-bold uppercase text-gray-500">Moyen de paiement</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'MTN_MONEY', label: 'MTN MoMo', icon: '📱' },
                  { id: 'MOOV_MONEY', label: 'Moov Money', icon: '📱' },
                  { id: 'CELTIIS_MONEY', label: 'Celtiis Cash', icon: '📱' },
                  { id: 'WAVE', label: 'Wave', icon: '🌊' },
                  { id: 'ORANGE_MONEY', label: 'Orange Money', icon: '📱' },
                  { id: 'CARD', label: 'Carte Bancaire', icon: '💳' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPayMethod(m.id)}
                    className={`p-3 rounded-xl border-2 text-left font-bold text-xs flex items-center gap-2 transition-all ${
                      payMethod === m.id
                        ? 'border-[#E8181B] bg-red-50/50 dark:bg-red-950/20 text-[#E8181B]'
                        : 'border-gray-200 dark:border-[#2D2D2D] text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <span>{m.icon}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {payMethod !== 'CARD' && (
              <div className="mb-5">
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Numéro Mobile Money</label>
                <input
                  type="tel"
                  value={payPhone}
                  onChange={(e) => setPayPhone(e.target.value)}
                  placeholder="22997000000"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm outline-none"
                />
              </div>
            )}

            <button
              onClick={handleInitiatePay}
              disabled={payLoading}
              className="w-full py-3.5 bg-[#E8181B] text-white rounded-xl font-bold text-sm shadow-lg hover:bg-[#c81418] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {payLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Procéder au Paiement (50 FCFA Test)'
              )}
            </button>
          </div>
        </div>
      )}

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

      {trackingOrderId && (
        <DeliveryTrackingModal
          orderId={trackingOrderId}
          isOpen={!!trackingOrderId}
          onClose={() => setTrackingOrderId(null)}
        />
      )}
    </div>
  );
}
