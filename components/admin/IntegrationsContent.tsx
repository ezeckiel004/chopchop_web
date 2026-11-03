"use client";

import React, { useState, useEffect } from "react";
import { Network, Plus, CheckCircle2, RefreshCw, Key, ShieldCheck, ToggleLeft, ToggleRight, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";

export default function IntegrationsContent() {
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Key form states
  const [whatsappKey, setWhatsappKey] = useState("WA-LIVE-CHOPCHOP-2026");
  const [smsGateway, setSmsGateway] = useState("Twilio");
  const [sebpayKey, setSebpayKey] = useState("SEBPAY-LIVE-KEY-CHOPCHOP");

  // New integration modal state
  const [isAdding, setIsAdding] = useState(false);
  const [newProvider, setNewProvider] = useState("");
  const [newCountry, setNewCountry] = useState("Bénin");

  const fetchIntegrations = async () => {
    setLoading(true);
    try {
      const data = await api.get<any[]>("/admin/integrations");
      setIntegrations(data);
      // Populate keys from DB if available
      const wa = data.find((i: any) => i.provider?.toLowerCase().includes("whatsapp"));
      if (wa?.credentials?.apiKey) setWhatsappKey(wa.credentials.apiKey);
      const seb = data.find((i: any) => i.provider?.toLowerCase().includes("sebpay"));
      if (seb?.credentials?.apiKey) setSebpayKey(seb.credentials.apiKey);
    } catch (err: any) {
      console.error(err);
      setFeedback({ type: "error", text: "Impossible de charger les intégrations." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const toggleIntegration = async (item: any) => {
    setSavingId(item.id);
    try {
      const updated = await api.patch<any>(`/admin/integrations/${item.id}`, {
        isActive: !item.isActive,
      });
      setIntegrations((prev) => prev.map((i) => (i.id === item.id ? { ...i, isActive: updated.isActive } : i)));
      setFeedback({
        type: "success",
        text: `Passerelle ${item.provider} (${item.country}) ${!item.isActive ? "activée" : "désactivée"} avec succès.`,
      });
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "Erreur lors de la mise à jour." });
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveApi = async () => {
    setSavingId("api-keys");
    try {
      // Find or update WhatsApp & Sebpay integrations in DB
      const wa = integrations.find((i: any) => i.provider?.toLowerCase().includes("whatsapp"));
      if (wa) {
        await api.patch(`/admin/integrations/${wa.id}`, {
          credentials: { ...wa.credentials, apiKey: whatsappKey },
        });
      }
      const seb = integrations.find((i: any) => i.provider?.toLowerCase().includes("sebpay"));
      if (seb) {
        await api.patch(`/admin/integrations/${seb.id}`, {
          credentials: { ...seb.credentials, apiKey: sebpayKey },
        });
      }

      setFeedback({ type: "success", text: "Clés d'API enregistrées et synchronisées avec succès !" });
      setTimeout(() => setFeedback(null), 4000);
      fetchIntegrations();
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "Erreur de sauvegarde des clés." });
    } finally {
      setSavingId(null);
    }
  };

  const handleCreateIntegration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProvider) return;
    try {
      const created = await api.post<any>("/admin/integrations", {
        provider: newProvider,
        country: newCountry,
        isActive: true,
      });
      setIntegrations((prev) => [...prev, created]);
      setIsAdding(false);
      setNewProvider("");
      setFeedback({ type: "success", text: `Nouvelle intégration ${newProvider} ajoutée !` });
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "Erreur lors de la création." });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <Network className="text-[#E8181B]" size={36} />
            Intégrations & Passerelles
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">
            Gérez les passerelles de paiement Mobile Money, WhatsApp et SMS de la plateforme
          </p>
        </div>

        <button
          onClick={fetchIntegrations}
          disabled={loading}
          className="p-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-500 hover:text-[#E8181B] transition-all flex items-center gap-2 text-xs font-bold self-start cursor-pointer"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Actualiser
        </button>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl text-sm font-semibold flex items-center justify-between shadow-sm ${
            feedback.type === "success"
              ? "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400 border border-green-200"
              : "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border border-red-200"
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="font-bold ml-4 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mobile Money & Payments */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="text-emerald-500" size={20} />
                Opérateurs de Paiement Actifs
              </h3>
              <button
                onClick={() => setIsAdding(true)}
                className="px-3 py-1.5 bg-[#E8181B]/10 text-[#E8181B] hover:bg-[#E8181B]/20 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus size={14} /> Ajouter
              </button>
            </div>

            <div className="space-y-3">
              {integrations
                .filter((item: any) => !item.provider?.toLowerCase().includes("whatsapp") && !item.provider?.toLowerCase().includes("sms"))
                .map((provider: any) => (
                  <div
                    key={provider.id}
                    className="flex items-center justify-between p-3.5 bg-gray-50 dark:bg-[#111111] rounded-xl border border-gray-100 dark:border-[#2D2D2D]"
                  >
                    <div>
                      <div className="font-bold text-gray-900 dark:text-white text-sm">{provider.provider}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{provider.country}</div>
                    </div>
                    <button
                      onClick={() => toggleIntegration(provider)}
                      disabled={savingId === provider.id}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                        provider.isActive ? "bg-emerald-500" : "bg-gray-300 dark:bg-gray-700"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          provider.isActive ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                ))}
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-6 italic">
            Les passerelles activées apparaissent instantanément comme options de paiement pour les clients et restaurants.
          </p>
        </div>

        {/* API Credentials & Communications */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Key className="text-amber-500" size={20} />
              Passerelles Communication & Passerelle Principale
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
                  Clé Publique SebPay Gateway
                </label>
                <input
                  type="text"
                  value={sebpayKey}
                  onChange={(e) => setSebpayKey(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl text-sm font-mono outline-none focus:border-[#E8181B]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
                  Clé API WhatsApp Business
                </label>
                <input
                  type="text"
                  value={whatsappKey}
                  onChange={(e) => setWhatsappKey(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl text-sm font-mono outline-none focus:border-[#E8181B]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
                  Passerelle SMS Transactionnelle
                </label>
                <select
                  value={smsGateway}
                  onChange={(e) => setSmsGateway(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl text-sm font-semibold outline-none focus:border-[#E8181B]"
                >
                  <option value="Twilio">Twilio Global</option>
                  <option value="MessageBird">MessageBird Africa</option>
                  <option value="Hubtel">Hubtel West Africa</option>
                </select>
              </div>

              <button
                onClick={handleSaveApi}
                disabled={savingId === "api-keys"}
                className="w-full py-3 bg-[#E8181B] text-white rounded-xl font-bold text-sm hover:bg-[#c81418] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-red-500/20"
              >
                {savingId === "api-keys" ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <>Enregistrer les clés en base de données</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Add Integration */}
      {isAdding && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateIntegration}
            className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-2xl w-full max-w-md p-6 border border-gray-100 dark:border-[#2D2D2D] space-y-4"
          >
            <h3 className="font-barlow font-bold text-2xl text-gray-900 dark:text-white">
              Ajouter une passerelle opérateur
            </h3>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
                Nom de l&apos;opérateur / Service
              </label>
              <input
                type="text"
                required
                value={newProvider}
                onChange={(e) => setNewProvider(e.target.value)}
                placeholder="Ex: Celtiis Cash ou Moov Money"
                className="w-full px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl text-sm outline-none focus:border-[#E8181B]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
                Pays de couverture
              </label>
              <input
                type="text"
                required
                value={newCountry}
                onChange={(e) => setNewCountry(e.target.value)}
                placeholder="Ex: Bénin, Côte d'Ivoire..."
                className="w-full px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl text-sm outline-none focus:border-[#E8181B]"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 bg-gray-100 dark:bg-[#2D2D2D] text-gray-700 dark:text-gray-300 rounded-xl text-sm font-semibold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#E8181B] text-white rounded-xl text-sm font-bold cursor-pointer"
              >
                Ajouter
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
