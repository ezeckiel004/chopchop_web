"use client";

import React, { useState, useEffect } from "react";
import { Settings, Save, RefreshCw, CheckCircle2, Globe, ShieldAlert, Layers } from "lucide-react";
import { api } from "@/lib/api";

export default function ParametresAdminContent() {
  const [settings, setSettings] = useState<any>({
    brandName: "ChopChop Platform",
    legalUrl: "https://chopchop.africa/legal",
    supportEmail: "support@chopchop.africa",
    maintenanceMode: false,
    languages: [
      { id: "fr", name: "Français", active: true },
      { id: "en", name: "Anglais", active: true },
      { id: "pt", name: "Portugais", active: false },
      { id: "ar", name: "Arabe", active: false },
    ],
    countries: [
      { id: "ci", name: "Côte d'Ivoire", currency: "FCFA (XOF)", active: true },
      { id: "sn", name: "Sénégal", currency: "FCFA (XOF)", active: true },
      { id: "bj", name: "Bénin", currency: "FCFA (XOF)", active: true },
      { id: "cm", name: "Cameroun", currency: "FCFA (XAF)", active: false },
      { id: "ma", name: "Maroc", currency: "MAD", active: false },
    ],
    allowedThemes: ["Classique Clair", "Moderne Sombre", "Minimaliste Épuré"],
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const data = await api.get<any>("/admin/settings");
      if (data) setSettings(data);
    } catch (err: any) {
      console.error(err);
      setFeedback({ type: "error", text: "Impossible de charger les paramètres." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const toggleLanguage = (id: string) => {
    setSettings((prev: any) => ({
      ...prev,
      languages: prev.languages.map((l: any) => (l.id === id ? { ...l, active: !l.active } : l)),
    }));
  };

  const toggleCountry = (id: string) => {
    setSettings((prev: any) => ({
      ...prev,
      countries: prev.countries.map((c: any) => (c.id === id ? { ...c, active: !c.active } : c)),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patch("/admin/settings", settings);
      setFeedback({ type: "success", text: "Paramètres globaux enregistrés avec succès en base de données !" });
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "Erreur lors de la sauvegarde." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-barlow font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
            <Settings className="text-[#E8181B]" size={36} />
            Paramètres Globaux de la Plateforme
          </h1>
          <p className="font-inter text-gray-500 dark:text-gray-400 mt-1">
            Configurez l&apos;identité, les langues, les devises et le comportement global de ChopChop
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-3 bg-[#E8181B] text-white rounded-xl font-bold text-sm hover:bg-[#c81418] transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-red-500/20 disabled:opacity-50"
        >
          {saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
          Enregistrer les modifications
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
        {/* General Settings */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6 space-y-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Layers className="text-[#E8181B]" size={20} /> Marque & Coordonnées Globales
          </h3>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
              Nom officiel de la plateforme
            </label>
            <input
              type="text"
              value={settings.brandName || ""}
              onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl text-sm font-semibold outline-none focus:border-[#E8181B]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
              Email support principal
            </label>
            <input
              type="email"
              value={settings.supportEmail || ""}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl text-sm font-semibold outline-none focus:border-[#E8181B]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-1">
              URL Mentions Légales & CGU
            </label>
            <input
              type="text"
              value={settings.legalUrl || ""}
              onChange={(e) => setSettings({ ...settings, legalUrl: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl text-sm font-semibold outline-none focus:border-[#E8181B]"
            />
          </div>

          <div className="pt-2">
            <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-2">
              Langues autorisées sur les vitrines
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(settings.languages || []).map((lang: any) => (
                <div
                  key={lang.id}
                  onClick={() => toggleLanguage(lang.id)}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    lang.active
                      ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 font-bold"
                      : "border-gray-200 dark:border-[#2D2D2D] text-gray-400 dark:text-gray-500"
                  }`}
                >
                  <span className="text-sm">{lang.name}</span>
                  <span className="text-xs">{lang.active ? "✓ Actif" : "Inactif"}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Countries & Localisation */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-6 space-y-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Globe className="text-blue-500" size={20} /> Pays et Devises Autorisés
          </h3>

          <div className="space-y-3">
            {(settings.countries || []).map((country: any) => (
              <div
                key={country.id}
                className="flex items-center justify-between p-3.5 bg-gray-50 dark:bg-[#111111] rounded-xl border border-gray-100 dark:border-[#2D2D2D]"
              >
                <div>
                  <div className="font-bold text-gray-900 dark:text-white text-sm">{country.name}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{country.currency}</div>
                </div>
                <button
                  onClick={() => toggleCountry(country.id)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    country.active ? "bg-emerald-500" : "bg-gray-300 dark:bg-gray-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      country.active ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-[#2D2D2D]">
            <h4 className="text-xs font-bold uppercase text-gray-700 dark:text-gray-300 mb-2">
              Thèmes de vitrines restaurant actifs
            </h4>
            <div className="flex flex-wrap gap-2">
              {(settings.allowedThemes || []).map((theme: string, idx: number) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 bg-gray-100 dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] rounded-xl text-xs font-bold text-gray-800 dark:text-gray-200"
                >
                  {theme}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
