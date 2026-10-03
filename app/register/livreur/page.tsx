"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bike,
  ShieldCheck,
  ArrowRight,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  FileText,
  Image as ImageIcon,
  X,
  FileCheck,
} from "lucide-react";
import { api } from "@/lib/api";
import PhoneInput from "@/components/ui/PhoneInput";
import Image from "next/image";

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
  });

  // State des fichiers KYC
  const [idCardFile, setIdCardFile] = useState<File | null>(null);
  const [idCardPreview, setIdCardPreview] = useState<string | null>(null);

  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [licensePreview, setLicensePreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Gestion des prévisualisations de fichiers
  const handleIdCardChange = (file: File | undefined) => {
    if (!file) return;
    setIdCardFile(file);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setIdCardPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setIdCardPreview(null);
    }
  };

  const handleLicenseChange = (file: File | undefined) => {
    if (!file) return;
    setLicenseFile(file);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setLicensePreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setLicensePreview(null);
    }
  };

  // Helper pour téléverser un fichier sur Cloudflare R2 via l'API /upload
  const uploadSingleFile = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await api.upload<{ url: string }>("/upload", fd);
    return res.url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idCardFile) {
      setError("Veuillez sélectionner le fichier de votre pièce d'identité (CNI ou Passeport).");
      return;
    }

    setLoading(true);
    setError("");
    setStatusMessage("Téléversement des documents sur Cloudflare R2...");

    try {
      // Upload de la pièce d'identité sur Cloudflare R2
      const identityCardUrl = await uploadSingleFile(idCardFile);

      // Upload du permis de conduire si fourni
      let drivingLicenseUrl: string | undefined = undefined;
      if (licenseFile) {
        drivingLicenseUrl = await uploadSingleFile(licenseFile);
      }

      setStatusMessage("Enregistrement de votre profil livreur...");

      await api.post("/drivers/register", {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        email: formData.email || undefined,
        password: formData.password,
        vehicleType: formData.vehicleType,
        registrationNumber: formData.registrationNumber || undefined,
        identityCardUrl,
        drivingLicenseUrl,
      });

      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 3500);
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue lors du téléversement de vos fichiers.");
    } finally {
      setLoading(false);
      setStatusMessage("");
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
                Votre dossier KYC et vos pièces justificatives ont été téléversés avec succès. Votre dossier est en cours de vérification par l&apos;équipe ChopChop. Vous serez redirigé vers la page de connexion...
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
                <PhoneInput
                  value={formData.phone}
                  onChange={(fullPhone) => setFormData({ ...formData, phone: fullPhone })}
                  label="Téléphone"
                  required
                />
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

              {/* KYC Documents Upload Section (Cloudflare R2) */}
              <div className="pt-4 border-t border-gray-100 dark:border-[#2D2D2D] space-y-5">
                <div className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                  <ShieldCheck className="w-5 h-5 text-[#E8181B]" /> Documents KYC d&apos;identité (Cloudflare R2)
                </div>

                {/* File Upload 1: Carte Nationale d'Identité / Passeport */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-2">
                    Carte d&apos;Identité (CNI) ou Passeport <span className="text-[#E8181B]">*</span>
                  </label>

                  {idCardFile ? (
                    <div className="relative p-3 rounded-2xl border-2 border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-center justify-between">
                      <div className="flex items-center gap-3 truncate">
                        {idCardPreview ? (
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-emerald-300">
                            <Image src={idCardPreview} alt="Id Card Preview" fill className="object-cover" unoptimized />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 flex items-center justify-center shrink-0">
                            <FileCheck className="w-6 h-6" />
                          </div>
                        )}
                        <div className="truncate text-left">
                          <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{idCardFile.name}</p>
                          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                            {(idCardFile.size / (1024 * 1024)).toFixed(2)} MB • Prêt pour Cloudflare R2
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setIdCardFile(null); setIdCardPreview(null); }}
                        className="p-1.5 rounded-full hover:bg-red-100 text-gray-400 hover:text-red-600 transition-colors"
                        title="Changer de fichier"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-[#2D2D2D] hover:border-[#E8181B] rounded-2xl p-5 cursor-pointer bg-gray-50 dark:bg-[#111111] hover:bg-red-50/20 transition-all text-center group">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,application/pdf"
                        className="hidden"
                        onChange={(e) => handleIdCardChange(e.target.files?.[0])}
                      />
                      <UploadCloud className="w-8 h-8 text-gray-400 group-hover:text-[#E8181B] mb-2 transition-colors" />
                      <p className="text-xs font-bold text-gray-700 dark:text-gray-300">
                        Cliquez ou glissez votre CNI / Passeport
                      </p>
                      <span className="text-[11px] text-gray-400 mt-1">Formats acceptés : PNG, JPG, WebP ou PDF (max 10 MB)</span>
                    </label>
                  )}
                </div>

                {/* File Upload 2: Permis de conduire (Optionnel) */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-2">
                    Permis de Conduire <span className="text-gray-400 font-normal">(Optionnel)</span>
                  </label>

                  {licenseFile ? (
                    <div className="relative p-3 rounded-2xl border-2 border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-center justify-between">
                      <div className="flex items-center gap-3 truncate">
                        {licensePreview ? (
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-emerald-300">
                            <Image src={licensePreview} alt="License Preview" fill className="object-cover" unoptimized />
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 flex items-center justify-center shrink-0">
                            <FileCheck className="w-6 h-6" />
                          </div>
                        )}
                        <div className="truncate text-left">
                          <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{licenseFile.name}</p>
                          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                            {(licenseFile.size / (1024 * 1024)).toFixed(2)} MB • Prêt pour Cloudflare R2
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setLicenseFile(null); setLicensePreview(null); }}
                        className="p-1.5 rounded-full hover:bg-red-100 text-gray-400 hover:text-red-600 transition-colors"
                        title="Changer de fichier"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-[#2D2D2D] hover:border-[#E8181B] rounded-2xl p-5 cursor-pointer bg-gray-50 dark:bg-[#111111] hover:bg-red-50/20 transition-all text-center group">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,application/pdf"
                        className="hidden"
                        onChange={(e) => handleLicenseChange(e.target.files?.[0])}
                      />
                      <UploadCloud className="w-8 h-8 text-gray-400 group-hover:text-[#E8181B] mb-2 transition-colors" />
                      <p className="text-xs font-bold text-gray-700 dark:text-gray-300">
                        Cliquez ou glissez votre permis de conduire
                      </p>
                      <span className="text-[11px] text-gray-400 mt-1">Formats acceptés : PNG, JPG, WebP ou PDF (max 10 MB)</span>
                    </label>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#E8181B] text-white font-black text-base rounded-2xl shadow-xl hover:bg-[#c81418] transition-all flex flex-col items-center justify-center gap-1 disabled:opacity-60"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span className="text-sm">{statusMessage || "Patientez..."}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span>Soumettre mon inscription</span> <ArrowRight className="w-5 h-5" />
                  </div>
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
