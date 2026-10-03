"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bike, Wallet, CheckCircle2, Clock, AlertTriangle, ArrowRight,
  ShieldCheck, MapPin, Phone, RefreshCw, LogOut, Check, ArrowUpRight
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function DriverDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  const [activeTab, setActiveTab] = useState<"deliveries" | "wallet" | "profile">("deliveries");
  const [profile, setProfile] = useState<any>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [availableDeliveries, setAvailableDeliveries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Withdraw form state
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState("WAVE");
  const [withdrawPhone, setWithdrawPhone] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const p = await api.get<any>("/drivers/me");
      setProfile(p);

      if (p.kycStatus === "APPROVED") {
        const pool = await api.get<any[]>("/drivers/deliveries/available");
        setAvailableDeliveries(pool);

        const w = await api.get<any>("/wallet/me");
        setWallet(w);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    loadData();
  }, [isAuthenticated]);

  const toggleStatus = async (newStatus: "AVAILABLE" | "OFFLINE") => {
    setActionLoading(true);
    try {
      const updated = await api.patch<any>("/drivers/status", { status: newStatus });
      setProfile({ ...profile, status: updated.status });
      setMessage({ type: "success", text: `Statut mis à jour : ${newStatus === "AVAILABLE" ? "En ligne" : "Hors ligne"}` });
      loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Erreur lors du changement de statut." });
    } finally {
      setActionLoading(false);
    }
  };

  const acceptDelivery = async (orderId: string) => {
    setActionLoading(true);
    try {
      await api.post(`/drivers/deliveries/${orderId}/accept`);
      setMessage({ type: "success", text: "Livraison acceptée et prise en charge !" });
      loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Impossible d'accepter cette livraison." });
    } finally {
      setActionLoading(false);
    }
  };

  const updateDeliveryStatus = async (orderId: string, status: "PICKED_UP" | "DELIVERED") => {
    setActionLoading(true);
    try {
      await api.patch(`/drivers/deliveries/${orderId}/status`, { status });
      setMessage({
        type: "success",
        text: status === "PICKED_UP" ? "Commande récupérée en cuisine !" : "Commande marquée comme livrée ! Vos gains ont été crédités sur votre Wallet.",
      });
      loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Erreur lors de la mise à jour du statut." });
    } finally {
      setActionLoading(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!withdrawAmount || Number(withdrawAmount) < 500) {
      setMessage({ type: "error", text: "Le montant minimum de retrait est de 500 FCFA." });
      return;
    }

    setActionLoading(true);
    try {
      const res = await api.post<any>("/wallet/withdraw", {
        amount: Number(withdrawAmount),
        method: withdrawMethod,
        phoneNumber: withdrawPhone || (user as any)?.phone || "",
      });
      setMessage({ type: "success", text: res.message });
      setWithdrawAmount("");
      loadData();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Erreur lors du retrait." });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#111111] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#E8181B] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <ProtectedRoute allowedRoles={["DRIVER", "SUPERADMIN"]}>
      <div className="min-h-screen bg-gray-50 dark:bg-[#111111]">
        {/* Top Header */}
        <header className="bg-white dark:bg-[#1A1A1A] border-b border-gray-100 dark:border-[#2D2D2D] sticky top-0 z-40 px-4 py-3 shadow-sm">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#E8181B] text-white flex items-center justify-center font-black text-xl">
                🚀
              </div>
              <div>
                <h1 className="font-black text-base text-gray-900 dark:text-white leading-tight">
                  {user?.firstName} {user?.lastName}
                </h1>
                <span className="text-xs text-gray-500 font-medium">Livreur Indépendant</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {profile?.kycStatus === "APPROVED" && (
                <button
                  onClick={() => toggleStatus(profile?.status === "AVAILABLE" ? "OFFLINE" : "AVAILABLE")}
                  disabled={actionLoading}
                  className={`px-4 py-2 rounded-full font-bold text-xs flex items-center gap-2 transition-all shadow-md ${
                    profile?.status === "AVAILABLE"
                      ? "bg-green-500 text-white"
                      : "bg-gray-200 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-300"
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${profile?.status === "AVAILABLE" ? "bg-white animate-pulse" : "bg-gray-400"}`} />
                  {profile?.status === "AVAILABLE" ? "En Ligne" : "Hors Ligne"}
                </button>
              )}

              <button
                onClick={() => { logout(); router.push("/login"); }}
                className="p-2 rounded-xl text-gray-400 hover:text-red-600 transition-colors"
                title="Déconnexion"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="max-w-5xl mx-auto px-4 py-6">
          {message && (
            <div
              className={`p-4 rounded-2xl mb-6 text-sm font-semibold flex items-center justify-between ${
                message.type === "success"
                  ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200"
                  : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200"
              }`}
            >
              <span>{message.text}</span>
              <button onClick={() => setMessage(null)} className="font-bold ml-4">✕</button>
            </div>
          )}

          {/* KYC Status Warning Banner */}
          {profile?.kycStatus !== "APPROVED" && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-6 rounded-3xl mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-amber-900 dark:text-amber-300">
                    {profile?.kycStatus === "PENDING" ? "Dossier KYC en cours de vérification" : "Dossier KYC Rejeté"}
                  </h2>
                  <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                    {profile?.kycStatus === "PENDING"
                      ? "L'équipe d'administration ChopChop vérifie vos pièces d'identité. Vous pourrez accepter des livraisons dès validation."
                      : `Raison du rejet : ${profile?.kycRejectionReason || "Documents non conformes"}.`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="flex bg-white dark:bg-[#1A1A1A] p-1.5 rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] mb-6 gap-1">
            <button
              onClick={() => setActiveTab("deliveries")}
              className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                activeTab === "deliveries"
                  ? "bg-[#E8181B] text-white shadow-md"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#2D2D2D]"
              }`}
            >
              <Bike className="w-4 h-4" /> Livraisons
            </button>
            <button
              onClick={() => setActiveTab("wallet")}
              className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                activeTab === "wallet"
                  ? "bg-[#E8181B] text-white shadow-md"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#2D2D2D]"
              }`}
            >
              <Wallet className="w-4 h-4" /> Portefeuille ({Number(wallet?.balance || 0).toLocaleString()} F)
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                activeTab === "profile"
                  ? "bg-[#E8181B] text-white shadow-md"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#2D2D2D]"
              }`}
            >
              <ShieldCheck className="w-4 h-4" /> Mon Profil KYC
            </button>
          </div>

          {/* TAB 1: DELIVERIES */}
          {activeTab === "deliveries" && (
            <div className="space-y-6">
              {/* Active Deliveries */}
              {profile?.deliveries?.filter((d: any) => d.status !== "DELIVERED" && d.status !== "CANCELLED").length > 0 && (
                <div>
                  <h2 className="text-xl font-black text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-green-500 animate-ping" /> Course en cours
                  </h2>
                  <div className="space-y-4">
                    {profile.deliveries
                      .filter((d: any) => d.status !== "DELIVERED" && d.status !== "CANCELLED")
                      .map((delivery: any) => (
                        <div key={delivery.id} className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl shadow-xl border-2 border-[#E8181B]">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-[#E8181B] font-bold text-xs rounded-full">
                                Commande #{delivery.order?.orderNumber}
                              </span>
                              <h3 className="text-xl font-black text-gray-900 dark:text-white mt-2">
                                {delivery.order?.customerName}
                              </h3>
                            </div>
                            <div className="text-right">
                              <span className="text-2xl font-black text-[#E8181B]">{Number(delivery.deliveryFee).toLocaleString()} FCFA</span>
                              <p className="text-xs text-gray-500">Gain de livraison</p>
                            </div>
                          </div>

                          <div className="bg-gray-50 dark:bg-[#111111] p-4 rounded-2xl mb-6 space-y-2 text-sm">
                            <p className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                              <MapPin className="w-4 h-4 text-[#E8181B]" /> {delivery.order?.address || "Abidjan"}
                            </p>
                            <p className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                              <Phone className="w-4 h-4 text-green-500" /> {delivery.order?.phone || "Non renseigné"}
                            </p>
                          </div>

                          <div className="flex gap-3">
                            {delivery.status === "ASSIGNED" && (
                              <button
                                onClick={() => updateDeliveryStatus(delivery.orderId, "PICKED_UP")}
                                disabled={actionLoading}
                                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-md hover:bg-blue-700 transition-colors"
                              >
                                1. Marquer comme Récupéré en cuisine
                              </button>
                            )}
                            {delivery.status === "PICKED_UP" && (
                              <button
                                onClick={() => updateDeliveryStatus(delivery.orderId, "DELIVERED")}
                                disabled={actionLoading}
                                className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold text-sm shadow-md hover:bg-green-700 transition-colors"
                              >
                                2. Valider la Livraison au Client
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {/* Available Pool Deliveries */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-black text-gray-900 dark:text-white">Courses Disponibles ({availableDeliveries.length})</h2>
                  <button onClick={loadData} className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white flex items-center gap-1 font-bold">
                    <RefreshCw className="w-3.5 h-3.5" /> Actualiser
                  </button>
                </div>

                {availableDeliveries.length === 0 ? (
                  <div className="bg-white dark:bg-[#1A1A1A] p-12 rounded-3xl text-center border border-gray-100 dark:border-[#2D2D2D]">
                    <div className="text-5xl mb-4">🏍️</div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Aucune course disponible</h3>
                    <p className="text-gray-500 text-sm mt-1">Les nouvelles demandes de livraison apparaîtront ici automatiquement.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {availableDeliveries.map((order: any) => (
                      <div key={order.id} className="bg-white dark:bg-[#1A1A1A] p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <span className="font-bold text-xs text-gray-400">Commande #{order.orderNumber}</span>
                            <h3 className="font-black text-lg text-gray-900 dark:text-white">{order.restaurant?.name}</h3>
                          </div>
                          <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-bold text-sm rounded-full">
                            +1 000 FCFA
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 mb-4 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {order.restaurant?.address}, {order.restaurant?.city}
                        </p>

                        <button
                          onClick={() => acceptDelivery(order.id)}
                          disabled={actionLoading}
                          className="w-full py-3 bg-[#E8181B] text-white rounded-2xl font-bold text-sm shadow-md hover:bg-[#c81418] transition-all flex items-center justify-center gap-2"
                        >
                          Accepter cette livraison <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: WALLET */}
          {activeTab === "wallet" && (
            <div className="space-y-6">
              {/* Balance Card */}
              <div className="bg-gradient-to-br from-gray-900 to-black p-8 rounded-3xl text-white shadow-2xl relative overflow-hidden">
                <span className="text-xs font-bold uppercase tracking-wider text-white/60">Solde disponible Wallet</span>
                <h2 className="text-4xl md:text-5xl font-black mt-2 mb-6">{Number(wallet?.balance || 0).toLocaleString()} FCFA</h2>
                <div className="flex flex-wrap gap-4 text-sm font-semibold">
                  <span className="bg-white/10 px-4 py-2 rounded-full border border-white/10">Devise : FCFA</span>
                  <span className="bg-white/10 px-4 py-2 rounded-full border border-white/10">Statut : Actif</span>
                </div>
              </div>

              {/* Withdrawal Form */}
              <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
                <h3 className="text-lg font-black text-gray-900 dark:text-white mb-4">Demander un retrait vers Mobile Money</h3>
                <form onSubmit={handleWithdraw} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Montant (FCFA)</label>
                      <input
                        type="number"
                        required
                        min={500}
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        placeholder="Ex: 5000"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Méthode de retrait</label>
                      <select
                        value={withdrawMethod}
                        onChange={(e) => setWithdrawMethod(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm"
                      >
                        <option value="WAVE">Wave Senegal / Côte d&apos;Ivoire</option>
                        <option value="MTN_MONEY">MTN Mobile Money</option>
                        <option value="ORANGE_MONEY">Orange Money</option>
                        <option value="MOOV_MONEY">Moov Money</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">N° Téléphone Récepteur</label>
                      <input
                        type="tel"
                        required
                        value={withdrawPhone}
                        onChange={(e) => setWithdrawPhone(e.target.value)}
                        placeholder="+2250700000000"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-6 py-3 bg-[#E8181B] text-white rounded-xl font-bold text-sm shadow-md hover:bg-[#c81418] transition-all"
                  >
                    Confirmer la demande de retrait
                  </button>
                </form>
              </div>

              {/* Transactions History */}
              <div className="bg-[#1A1A1A] p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
                <h3 className="text-lg font-black text-gray-900 dark:text-white mb-4">Historique des Transactions</h3>
                {wallet?.transactions?.length === 0 ? (
                  <p className="text-gray-500 text-sm italic py-4">Aucune transaction enregistrée.</p>
                ) : (
                  <div className="divide-y divide-gray-100 dark:divide-[#2D2D2D]">
                    {wallet?.transactions?.map((t: any) => (
                      <div key={t.id} className="py-3 flex justify-between items-center text-sm">
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white">{t.description}</p>
                          <p className="text-xs text-gray-400">{new Date(t.createdAt).toLocaleDateString("fr-FR")}</p>
                        </div>
                        <span className={`font-black ${t.type === "WITHDRAWAL" ? "text-red-500" : "text-green-500"}`}>
                          {t.type === "WITHDRAWAL" ? "-" : "+"}{Number(t.amount).toLocaleString()} FCFA
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: PROFILE KYC */}
          {activeTab === "profile" && (
            <div className="bg-white dark:bg-[#1A1A1A] p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] space-y-6">
              <h2 className="text-2xl font-black text-gray-900 dark:text-white">Dossier de Vérification KYC</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase">Moyen de transport</label>
                  <p className="font-bold text-gray-900 dark:text-white text-lg mt-1">{profile?.vehicleType}</p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase">Immatriculation</label>
                  <p className="font-bold text-gray-900 dark:text-white text-lg mt-1">{profile?.registrationNumber || "Non renseigné"}</p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase">Carte Nationale d&apos;Identité / Passeport</label>
                  {profile?.identityCardUrl ? (
                    <a href={profile.identityCardUrl} target="_blank" rel="noopener noreferrer" className="text-[#E8181B] font-bold text-sm underline flex items-center gap-1 mt-1">
                      Voir le document <ArrowUpRight className="w-4 h-4" />
                    </a>
                  ) : (
                    <p className="text-gray-400 italic text-sm">Non fourni</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase">Permis de conduire</label>
                  {profile?.drivingLicenseUrl ? (
                    <a href={profile.drivingLicenseUrl} target="_blank" rel="noopener noreferrer" className="text-[#E8181B] font-bold text-sm underline flex items-center gap-1 mt-1">
                      Voir le document <ArrowUpRight className="w-4 h-4" />
                    </a>
                  ) : (
                    <p className="text-gray-400 italic text-sm">Non fourni</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}
