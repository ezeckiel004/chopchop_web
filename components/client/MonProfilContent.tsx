"use client";

import { useState, useEffect } from "react";
import { User, Phone, Save, Loader2, CheckCircle, Eye, EyeOff, Lock } from "lucide-react";
import { useAuthStore, API_URL } from "@/store/auth";

export default function MonProfilContent() {
  const { user, accessToken } = useAuthStore();

  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setFirstName(user?.firstName ?? "");
    setLastName(user?.lastName ?? "");
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/client/profile`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ firstName: firstName.trim(), lastName: lastName.trim() }),
      });
      if (!res.ok) throw new Error("Erreur lors de la sauvegarde.");
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err: any) {
      setError(err.message || "Erreur");
    } finally {
      setSaving(false);
    }
  };

  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "?";

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 min-h-screen bg-gray-50 dark:bg-[#111111]">
      <div className="max-w-2xl mx-auto">

        <h1 className="font-['Barlow_Condensed',sans-serif] font-black text-3xl md:text-4xl uppercase tracking-tight text-gray-900 dark:text-white mb-6">
          Mon profil
        </h1>

        {/* Avatar card */}
        <div className="bg-gradient-to-br from-[#E8181B] to-[#FF6B35] rounded-2xl p-6 mb-6 flex items-center gap-5 shadow-lg shadow-red-500/20">
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center font-black text-white text-3xl font-['Barlow_Condensed',sans-serif] shadow-inner shrink-0">
            {initials}
          </div>
          <div>
            <div className="font-bold text-white text-2xl font-['Barlow_Condensed',sans-serif]">
              {firstName} {lastName}
            </div>
            <div className="text-white/70 text-sm mt-1 font-semibold">Client ChopChop</div>
            <div className="mt-2 px-3 py-1 bg-white/20 backdrop-blur rounded-full text-white text-xs font-bold inline-block">
              {user?.email ?? user?.id?.slice(0, 8) + "…"}
            </div>
          </div>
        </div>

        {/* Profile form */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl border border-gray-100 dark:border-[#2D2D2D] shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-[#2D2D2D]">
            <h2 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
              <User size={18} className="text-[#E8181B]" /> Informations personnelles
            </h2>
          </div>
          <form onSubmit={handleSave} className="p-6 flex flex-col gap-5">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-200 dark:border-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">Prénom</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  placeholder="Kofi"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">Nom</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  placeholder="Kouamé"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                />
              </div>
            </div>

            {/* Phone — read only */}
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block flex items-center gap-1">
                <Phone size={12} /> Téléphone
              </label>
              <div className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] bg-gray-100 dark:bg-[#0A0A0A] text-gray-500 dark:text-gray-500 text-sm flex items-center gap-2">
                <Phone size={15} className="text-gray-400 shrink-0" />
                {/* phone not in user store, display placeholder */}
                <span>Modifiable depuis les paramètres du compte</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || saved}
              className={`w-full py-3.5 rounded-xl font-bold text-[15px] flex items-center justify-center gap-2 transition-all ${
                saved
                  ? "bg-emerald-500 text-white"
                  : "bg-gradient-to-r from-[#E8181B] to-[#FF6B35] text-white shadow-lg shadow-red-500/25 hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
              }`}
            >
              {saving ? (
                <><Loader2 size={18} className="animate-spin" /> Sauvegarde…</>
              ) : saved ? (
                <><CheckCircle size={18} /> Profil mis à jour !</>
              ) : (
                <><Save size={18} /> Sauvegarder</>
              )}
            </button>
          </form>
        </div>

        {/* Placeholder fidélité */}
        <div className="mt-6 bg-white dark:bg-[#1A1A1A] rounded-2xl border border-gray-100 dark:border-[#2D2D2D] shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-500 font-bold text-lg">⭐</div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">Programme de fidélité</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Gagnez des points à chaque commande</p>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-[#111111] rounded-xl p-4 border border-gray-100 dark:border-[#2D2D2D] text-center">
            <div className="font-['Barlow_Condensed',sans-serif] font-black text-4xl text-amber-500">0</div>
            <div className="text-sm text-gray-500 dark:text-gray-400 font-semibold mt-1">points accumulés</div>
          </div>
        </div>
      </div>
    </div>
  );
}
