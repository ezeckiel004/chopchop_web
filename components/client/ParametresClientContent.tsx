"use client";

import { useState } from "react";
import { Save, Loader2, CheckCircle, Mail, Phone, Lock, Shield } from "lucide-react";
import { useAuthStore, API_URL } from "@/store/auth";

export default function ParametresClientContent() {
  const { user, accessToken } = useAuthStore();

  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [savingSettings, setSavingSettings] = useState(false);
  const [savedSettings, setSavedSettings] = useState(false);
  const [errorSettings, setErrorSettings] = useState("");

  const [savingPassword, setSavingPassword] = useState(false);
  const [savedPassword, setSavedPassword] = useState(false);
  const [errorPassword, setErrorPassword] = useState("");

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setErrorSettings("");
    try {
      // Simulation appel API pour l'instant (à lier avec le vrai endpoint backend)
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSavedSettings(true);
      setTimeout(() => setSavedSettings(false), 2500);
    } catch (err: any) {
      setErrorSettings(err.message || "Erreur de sauvegarde");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      setErrorPassword("Veuillez remplir tous les champs");
      return;
    }
    setSavingPassword(true);
    setErrorPassword("");
    try {
      // Simulation appel API
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSavedPassword(true);
      setCurrentPassword("");
      setNewPassword("");
      setTimeout(() => setSavedPassword(false), 2500);
    } catch (err: any) {
      setErrorPassword(err.message || "Erreur lors du changement de mot de passe");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 min-h-screen bg-gray-50 dark:bg-[#111111]">
      <div className="max-w-3xl mx-auto">
        <h1 className="font-['Barlow_Condensed',sans-serif] font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white mb-6">
          Paramètres du compte
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Section Informations de contact */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl border border-gray-100 dark:border-[#2D2D2D] shadow-sm overflow-hidden h-fit">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-[#2D2D2D]">
              <h2 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                <Shield size={18} className="text-[#E8181B]" /> Contact & Identité
              </h2>
            </div>
            <form onSubmit={handleSaveSettings} className="p-6 flex flex-col gap-5">
              {errorSettings && (
                <div className="bg-red-50 dark:bg-red-900/20 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-200 dark:border-red-700">
                  {errorSettings}
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">Adresse Email</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">Téléphone</label>
                <div className="relative">
                  <Phone size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+225 07 00 00 00 00"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings || savedSettings}
                className={`w-full py-3.5 mt-2 rounded-xl font-bold text-[15px] flex items-center justify-center gap-2 transition-all ${
                  savedSettings
                    ? "bg-emerald-500 text-white"
                    : "bg-gradient-to-r from-[#E8181B] to-[#FF6B35] text-white shadow-lg shadow-red-500/25 hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
                }`}
              >
                {savingSettings ? (
                  <><Loader2 size={18} className="animate-spin" /> Sauvegarde…</>
                ) : savedSettings ? (
                  <><CheckCircle size={18} /> Sauvegardé !</>
                ) : (
                  <><Save size={18} /> Mettre à jour les infos</>
                )}
              </button>
            </form>
          </div>

          {/* Section Mot de passe */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl border border-gray-100 dark:border-[#2D2D2D] shadow-sm overflow-hidden h-fit">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-[#2D2D2D]">
              <h2 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                <Lock size={18} className="text-[#E8181B]" /> Sécurité
              </h2>
            </div>
            <form onSubmit={handleSavePassword} className="p-6 flex flex-col gap-5">
              {errorPassword && (
                <div className="bg-red-50 dark:bg-red-900/20 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-200 dark:border-red-700">
                  {errorPassword}
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">Mot de passe actuel</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">Nouveau mot de passe</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPassword || savedPassword}
                className={`w-full py-3.5 mt-2 rounded-xl font-bold text-[15px] flex items-center justify-center gap-2 transition-all ${
                  savedPassword
                    ? "bg-emerald-500 text-white"
                    : "bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 shadow-lg hover:-translate-y-0.5 disabled:opacity-60"
                }`}
              >
                {savingPassword ? (
                  <><Loader2 size={18} className="animate-spin" /> Modification…</>
                ) : savedPassword ? (
                  <><CheckCircle size={18} /> Mot de passe modifié !</>
                ) : (
                  <><Lock size={18} /> Changer le mot de passe</>
                )}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
