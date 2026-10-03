"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bike, ShieldCheck, ArrowRight, Upload, CheckCircle2, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";

export default function RegisterDriverPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    vehicleType: "MOTO",
    registrationNumber: "",
    identityCardUrl: "",
    drivingLicenseUrl: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.identityCardUrl) {
      setError("Veuillez fournir l'URL de votre pièce d'identité (CNI / Passeport).");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await api.post("/drivers/register", formData);
      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 3500);
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue lors de votre inscription.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-[#111111] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2 text-2xl font-black text-gray-900 dark:text-white mb-2">
          <span className="w-10 h-10 rounded-2xl bg-[#E8181B] flex items-center justify-center text-white text-xl">🚀</span>
          ChopChop <span className="text-[#E8181B]">Livreur</span>
        </Link>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Rejoignez la flotte ChopChop</h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Devenez livreur partenaire indépendant, gérez vos livraisons et recevez vos gains directement sur votre Wallet.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        {/* Partner Choice Switcher */}
        <div className="bg-gray-200 dark:bg-[#1A1A1A] p-1.5 rounded-2xl flex gap-2 mb-6 border border-gray-200 dark:border-[#2D2D2D]">
          <Link href="/register" className="flex-1 py-2.5 text-center rounded-xl font-bold text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all flex items-center justify-center gap-1.5">
            🏪 Restaurant Partenaire
          </Link>
          <Link href="/register/livreur" className="flex-1 py-2.5 text-center rounded-xl font-bold text-xs bg-white dark:bg-[#2D2D2D] text-gray-900 dark:text-white shadow-sm flex items-center justify-center gap-1.5">
            🚀 Livreur Partenaire
          </Link>
        </div>

        <div className="bg-white dark:bg-[#1A1A1A] py-8 px-6 shadow-2xl rounded-3xl border border-gray-100 dark:border-[#2D2D2D]">
          {success ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center mx-auto text-3xl">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white">Inscription enregistrée !</h2>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Votre dossier KYC est actuellement en attente de vérification par l&apos;équipe ChopChop. Vous serez redirigé vers la page de connexion...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="flex items-center gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-medium">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Prénom</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                    placeholder="Jean"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Nom</label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                    placeholder="Kouassi"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Téléphone</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                    placeholder="+2250700000000"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">E-mail (Optionnel)</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                    placeholder="jean@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Mot de passe</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                  placeholder="••••••••"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">Moyen de transport</label>
                  <select
                    value={formData.vehicleType}
                    onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                  >
                    <option value="MOTO">🏍️ Moto</option>
                    <option value="VELO">🚲 Vélo / Scooter</option>
                    <option value="VOITURE">🚗 Voiture</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">N° Immatriculation</label>
                  <input
                    type="text"
                    value={formData.registrationNumber}
                    onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                    placeholder="CI-1234-AB"
                  />
                </div>
              </div>

              {/* KYC Documents */}
              <div className="pt-3 border-t border-gray-100 dark:border-[#2D2D2D] space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                  <ShieldCheck className="w-5 h-5 text-[#E8181B]" /> Vérification d&apos;identité KYC
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                    URL Carte Nationale d&apos;Identité / Passeport (Obligatoire)
                  </label>
                  <input
                    type="url"
                    required
                    value={formData.identityCardUrl}
                    onChange={(e) => setFormData({ ...formData, identityCardUrl: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                    placeholder="https://example.com/mon-identite.png"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                    URL Permis de conduire (Optionnel)
                  </label>
                  <input
                    type="url"
                    value={formData.drivingLicenseUrl}
                    onChange={(e) => setFormData({ ...formData, drivingLicenseUrl: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:outline-none"
                    placeholder="https://example.com/mon-permis.png"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#E8181B] text-white font-black text-base rounded-2xl shadow-xl hover:bg-[#c81418] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Soumettre mon inscription <ArrowRight className="w-5 h-5" /></>
                )}
              </button>
            </form>
          )}

          <div className="mt-6 text-center text-sm text-gray-500">
            Déjà inscrit ?{" "}
            <Link href="/login" className="font-bold text-[#E8181B] hover:underline">
              Connexion
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
