"use client";

import { useState, useEffect } from "react";
import { Wallet, TrendingUp, ArrowDownLeft, ArrowUpRight, RefreshCw, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { useRestaurantStore } from "@/store/restaurant";
import { api } from "@/lib/api";

export default function FinancesContent() {
  const { accessToken, user } = useAuthStore();
  const { restaurantId } = useRestaurantStore();

  const [wallet, setWallet] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("MTN_MONEY");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [remittingOrderId, setRemittingOrderId] = useState<string | null>(null);
  const [cashTab, setCashTab] = useState<"pending" | "settled">("pending");

  const fetchWallet = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const [walletData, ordersData] = await Promise.all([
        api.get<any>("/wallet/me"),
        api.get<any[]>("/manager/orders").catch(() => []),
      ]);
      setWallet(walletData);
      setOrders(ordersData || []);
    } catch (e: any) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, [accessToken, restaurantId]);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) < 500) {
      setMessage({ type: "error", text: "Le montant minimum de retrait est de 500 FCFA." });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      const res = await api.post<any>(
        "/wallet/withdraw",
        {
          amount: Number(amount),
          method,
          phoneNumber: phone || (user as any)?.phone || "",
        }
      );

      setMessage({
        type: "success",
        text: res.message || `Demande de retrait de ${amount} FCFA vers ${method} exécutée avec succès !`,
      });
      setAmount("");
      fetchWallet();
    } catch (err: any) {
      setMessage({
        type: "error",
        text: err.message || "Erreur lors de la demande de retrait.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmCashRemittance = async (orderId: string) => {
    if (!confirm("Confirmez-vous avoir reçu la totalité des espèces correspondant au prix des mets pour cette commande ?")) {
      return;
    }
    setRemittingOrderId(orderId);
    try {
      await api.patch(`/manager/orders/${orderId}/cash-remittance`);
      await fetchWallet();
      alert("✓ Restitution des espèces confirmée avec succès ! La commande est désormais soldée.");
    } catch (err: any) {
      alert(err.message || "Erreur lors de la confirmation de la restitution.");
    } finally {
      setRemittingOrderId(null);
    }
  };

  const balance = Number(wallet?.balance || 0);
  const transactions = wallet?.transactions || [];

  const totalEarnings = transactions
    .filter((t: any) => t.type === "ORDER_EARNING")
    .reduce((acc: number, t: any) => acc + Number(t.amount), 0);

  const totalWithdrawals = transactions
    .filter((t: any) => t.type === "WITHDRAWAL")
    .reduce((acc: number, t: any) => acc + Number(t.amount), 0);

  const getFoodPrice = (o: any): number => {
    if (o?.items && o.items.length > 0) {
      const itemsSum = o.items.reduce(
        (sum: number, it: any) =>
          sum + Number(it.unitPriceSnapshot || it.price || 0) * Number(it.quantity || it.qty || 1),
        0
      );
      const discount = Number(o.discountAmount || 0);
      return Math.max(0, itemsSum - discount);
    }
    return Number(o?.totalAmount || 0);
  };

  const cashDeliveryOrders = orders.filter(
    (o: any) => o.orderMode === "DELIVERY" && o.paymentMethod === "CASH" && o.status === "DELIVERED"
  );

  const pendingCashOrders = cashDeliveryOrders.filter(
    (o: any) => !o.deliveryAssignment?.cashRemitted
  );

  const settledCashOrders = cashDeliveryOrders.filter(
    (o: any) => !!o.deliveryAssignment?.cashRemitted
  );

  const totalCashToCollect = pendingCashOrders.reduce((sum: number, o: any) => {
    return sum + getFoodPrice(o);
  }, 0);

  const totalCashSettled = settledCashOrders.reduce((sum: number, o: any) => {
    return sum + getFoodPrice(o);
  }, 0);

  return (
    <div className="p-4 md:p-8 overflow-auto h-screen bg-gray-50 dark:bg-[#111111] pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="font-['Barlow_Condensed'] font-black text-3xl md:text-4xl uppercase text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
            <Wallet className="text-[#E8181B]" /> Finances & Solde
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-['Inter'] font-medium">
            Gérez votre solde disponible et demandez vos retraits Mobile Money en temps réel.
          </p>
        </div>

        <button
          onClick={fetchWallet}
          className="p-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-500 hover:text-[#E8181B] hover:border-red-300 transition-all flex items-center gap-2 text-xs font-bold"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Actualiser
        </button>
      </div>

      {/* Message feedback */}
      {message && (
        <div
          className={`p-4 mb-6 rounded-2xl text-sm font-semibold flex items-center justify-between shadow-sm ${
            message.type === "success"
              ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400 border border-green-200"
              : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border border-red-200"
          }`}
        >
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="font-bold ml-4">
            ✕
          </button>
        </div>
      )}

      {/* Wallet Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Card 1: Balance */}
        <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-black p-6 rounded-3xl text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-white/60">Solde disponible</span>
            <div className="font-['Barlow_Condensed'] font-black text-3xl sm:text-4xl mt-2 mb-1">
              {balance.toLocaleString("fr-FR")} <span className="text-xl text-[#E8181B]">FCFA</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">Disponible immédiatement pour retrait</p>
          </div>
          <div className="mt-6 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-bold text-emerald-400">Compte Actif</span>
          </div>
        </div>

        {/* Card 2: Cumulative Sales Revenue */}
        <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl border border-gray-100 dark:border-[#2D2D2D] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">CA Payé en ligne</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
                <ArrowDownLeft size={20} />
              </div>
            </div>
            <div className="font-['Barlow_Condensed'] font-black text-3xl sm:text-4xl text-gray-900 dark:text-white">
              {totalEarnings.toLocaleString("fr-FR")} <span className="text-xl text-gray-400">F</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 font-medium">
            Cumul des paiements mobiles & cartes
          </p>
        </div>

        {/* Card 3: Cash Deliveries */}
        <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl border-2 border-amber-300 dark:border-amber-700/60 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Espèces à percevoir
              </span>
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center text-lg">
                💵
              </div>
            </div>
            <div className="font-['Barlow_Condensed'] font-black text-3xl sm:text-4xl text-amber-950 dark:text-amber-200 font-mono">
              {totalCashToCollect.toLocaleString("fr-FR")} <span className="text-xl text-amber-600">F</span>
            </div>
          </div>
          <p className="text-xs text-amber-800 dark:text-amber-400 mt-4 font-medium">
            {pendingCashOrders.length} commande{pendingCashOrders.length > 1 ? "s" : ""} en attente de remise par les livreurs
          </p>
        </div>

        {/* Card 4: Total Withdrawals */}
        <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl border border-gray-100 dark:border-[#2D2D2D] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Retraits</span>
              <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-500 flex items-center justify-center">
                <ArrowUpRight size={20} />
              </div>
            </div>
            <div className="font-['Barlow_Condensed'] font-black text-3xl sm:text-4xl text-gray-900 dark:text-white">
              {totalWithdrawals.toLocaleString("fr-FR")} <span className="text-xl text-gray-400">F</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 font-medium">
            Vers vos comptes Mobile Money
          </p>
        </div>
      </div>

      {/* Cash Remittance Section for Restaurant */}
      {cashDeliveryOrders.length > 0 && (
        <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl border-2 border-amber-300 dark:border-amber-700/60 shadow-sm mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-['Barlow_Condensed'] font-black text-2xl uppercase tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
                <span>💵</span> Suivi des Espèces des Commandes Livrées
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Ces commandes ont été livrées en espèces. Les livreurs ont encaissé les fonds et doivent vous remettre en main propre le prix des mets.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold px-3 py-1.5 rounded-full shrink-0 ${totalCashToCollect > 0 ? "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"}`}>
                {totalCashToCollect > 0 ? `${totalCashToCollect.toLocaleString("fr-FR")} FCFA à percevoir` : "Toutes les espèces sont perçues ✓"}
              </span>
            </div>
          </div>

          {/* Tabs: En attente vs Soldées */}
          <div className="flex border-b border-gray-100 dark:border-[#2D2D2D] gap-4 pt-2">
            <button
              onClick={() => setCashTab("pending")}
              className={`pb-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
                cashTab === "pending"
                  ? "border-[#E8181B] text-[#E8181B]"
                  : "border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              }`}
            >
              <span>En attente de perception</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200">
                {pendingCashOrders.length}
              </span>
            </button>

            <button
              onClick={() => setCashTab("settled")}
              className={`pb-2.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
                cashTab === "settled"
                  ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
                  : "border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              }`}
            >
              <span>Espèces reçues & soldées</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200">
                {settledCashOrders.length}
              </span>
            </button>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-[#2D2D2D]">
            {(cashTab === "pending" ? pendingCashOrders : settledCashOrders).length === 0 ? (
              <div className="py-8 text-center text-sm text-gray-400">
                {cashTab === "pending"
                  ? "Aucune restitution d'espèces en attente."
                  : "Aucune restitution d'espèces encore enregistrée dans l'historique."}
              </div>
            ) : (
              (cashTab === "pending" ? pendingCashOrders : settledCashOrders).map((o: any) => {
                const restDue = getFoodPrice(o);
                const driverUser = o.deliveryAssignment?.driver?.user;
                const isRemitted = !!o.deliveryAssignment?.cashRemitted;
                const remittedAt = o.deliveryAssignment?.cashRemittedAt;

                return (
                  <div key={o.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-sm">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 dark:text-white font-mono">#{o.orderNumber}</span>
                        <span className="text-xs text-gray-500">• {o.customerName}</span>
                        {isRemitted && (
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 rounded-full">
                            ✓ Soldé
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Livrée le {new Date(o.createdAt).toLocaleDateString("fr-FR")} à {new Date(o.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                        {isRemitted && remittedAt && (
                          <span className="ml-2 text-emerald-600 dark:text-emerald-400 font-semibold">
                            • Restitution confirmée le {new Date(remittedAt).toLocaleDateString("fr-FR")} à {new Date(remittedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        )}
                      </p>
                      {driverUser && (
                        <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 mt-1">
                          🛵 Livreur : {driverUser.firstName} {driverUser.lastName} {driverUser.phone && `• 📞 ${driverUser.phone}`}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 self-end md:self-center">
                      <div className="text-right">
                        <span className="text-xs text-gray-400 block">
                          {isRemitted ? "Montant des mets perçu :" : "Montant des mets à percevoir :"}
                        </span>
                        <span className={`text-lg font-black font-mono ${isRemitted ? "text-emerald-600 dark:text-emerald-400" : "text-[#E8181B] dark:text-red-400"}`}>
                          {restDue.toLocaleString("fr-FR")} FCFA
                        </span>
                      </div>

                      {driverUser?.phone && (
                        <a
                          href={`tel:${driverUser.phone}`}
                          className="px-3 py-2 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 hover:bg-amber-100 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                          title="Appeler le livreur"
                        >
                          📞 Appeler
                        </a>
                      )}

                      {!isRemitted && (
                        <button
                          onClick={() => handleConfirmCashRemittance(o.id)}
                          disabled={remittingOrderId === o.id}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          {remittingOrderId === o.id ? "Validation..." : "✓ Confirmer espèces reçues"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Main Content Row: Withdrawal Form & Transactions History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Withdrawal Form */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl p-6 sm:p-8 border border-gray-100 dark:border-[#2D2D2D] shadow-sm">
          <h3 className="font-['Barlow_Condensed'] font-black text-2xl uppercase tracking-tight text-gray-900 dark:text-white mb-2">
            Demander un Retrait
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">
            Recevez vos revenus directement sur votre compte Mobile Money via SebPay.
          </p>

          <form onSubmit={handleWithdraw} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                Montant à retirer (FCFA)
              </label>
              <input
                type="number"
                required
                min={500}
                max={balance}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Ex: 10000"
                className="w-full px-4 py-3.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white font-bold text-sm outline-none focus:border-[#E8181B]"
              />
              {Number(amount) >= 500 && (
                <div className="mt-2.5 p-3 bg-gray-50 dark:bg-[#111111] rounded-xl border border-gray-100 dark:border-[#2D2D2D] text-xs space-y-1.5 font-medium">
                  <div className="flex justify-between text-gray-500">
                    <span>Montant débité du solde :</span>
                    <span className="font-bold text-gray-700 dark:text-gray-300">{Number(amount).toLocaleString("fr-FR")} FCFA</span>
                  </div>
                  <div className="flex justify-between text-amber-600 dark:text-amber-400">
                    <span>Frais transfert Mobile Money :</span>
                    <span className="font-bold">-150 FCFA</span>
                  </div>
                  <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-1.5 border-t border-gray-200 dark:border-gray-800">
                    <span>Montant net versé :</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">{Math.max(0, Number(amount) - 150).toLocaleString("fr-FR")} FCFA</span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                Moyen de paiement Mobile Money
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm font-semibold outline-none focus:border-[#E8181B]"
              >
                <option value="MTN_MONEY">📱 MTN Mobile Money (Bénin / CI)</option>
                <option value="MOOV_MONEY">📱 Moov Money (Bénin / CI)</option>
                <option value="CELTIIS_MONEY">📱 Celtiis Cash (Bénin)</option>
                <option value="WAVE">🌊 Wave (Sénégal / CI)</option>
                <option value="ORANGE_MONEY">📱 Orange Money</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                Numéro de Téléphone Récepteur
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="22997000000"
                className="w-full px-4 py-3.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white font-bold text-sm outline-none focus:border-[#E8181B]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || balance < 500}
              className="w-full py-4 bg-[#E8181B] text-white rounded-xl font-bold text-sm shadow-lg shadow-red-500/20 hover:bg-[#c81418] transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Send size={16} /> Confirmer le retrait via SebPay
                </>
              )}
            </button>
          </form>
        </div>

        {/* Transactions History */}
        <div className="lg:col-span-2 bg-white dark:bg-[#1A1A1A] rounded-3xl p-6 sm:p-8 border border-gray-100 dark:border-[#2D2D2D] shadow-sm">
          <h3 className="font-['Barlow_Condensed'] font-black text-2xl uppercase tracking-tight text-gray-900 dark:text-white mb-6">
            Historique des Transactions
          </h3>

          {transactions.length === 0 ? (
            <p className="text-gray-500 text-sm italic py-8 text-center">Aucune transaction enregistrée dans votre portefeuille.</p>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-[#2D2D2D]">
              {transactions.map((t: any) => {
                const isEarning = t.type === "ORDER_EARNING";
                return (
                  <div key={t.id} className="py-4 flex justify-between items-center text-sm">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-base shrink-0 ${
                        isEarning ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40" : "bg-red-50 text-red-500 dark:bg-red-950/40"
                      }`}>
                        {isEarning ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">{t.description}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(t.createdAt).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                    <span className={`font-['Barlow_Condensed'] font-black text-xl ${isEarning ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
                      {isEarning ? "+" : "-"}{Number(t.amount).toLocaleString("fr-FR")} F
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
