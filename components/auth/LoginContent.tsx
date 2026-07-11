"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth";
import { Lock, Mail, ArrowRight, Loader2 } from "lucide-react";

export default function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const success = await login(email, password);
    
    if (success) {
      const user = useAuthStore.getState().user;
      const role = user?.role?.toUpperCase()?.trim();
      if (role === "SUPERADMIN") {
        window.location.href = "/admin/restaurants";
      } else if (role === "MANAGER" || role === "STAFF") {
        window.location.href = "/dashboard/commandes";
      } else if (role === "CLIENT") {
        window.location.href = "/compte/commandes";
      } else {
        window.location.href = "/";
      }
    } else {
      setError("Identifiants incorrects. Veuillez réessayer.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[440px] px-6">
      <div className="text-center mb-10">
        <Link href="/" className="w-14 h-14 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] rounded-2xl flex items-center justify-center text-2xl font-black text-white font-display mx-auto mb-4 shadow-[0_8px_24px_rgba(232,24,27,0.3)] hover:scale-105 transition-transform">
          CC
        </Link>
        <h1 className="font-display font-black text-[32px] uppercase text-gray-900 dark:text-white mb-2">
          Bon retour sur <span className="text-[#E8181B]">ChopChop</span>
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 font-body m-0">
          Connectez-vous à votre espace de gestion.
        </p>
      </div>

      <div className="bg-white dark:bg-[#1A1A1A] rounded-[24px] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)] border border-gray-100 dark:border-gray-800">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 p-3 rounded-xl text-[13px] font-medium text-center">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[13px] font-semibold text-gray-900 dark:text-gray-200 mb-1.5 font-body">
              Adresse Email ou Téléphone
            </label>
            <div className="relative">
              <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kantchiezeckiel@gmail.com"
                className="w-full py-3 pr-3.5 pl-10 rounded-xl border-1.5 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-body text-sm outline-none transition-colors focus:border-[#E8181B] dark:focus:border-[#E8181B] placeholder:text-gray-400 dark:placeholder:text-gray-600"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[13px] font-semibold text-gray-900 dark:text-gray-200 font-body">
                Mot de passe
              </label>
              <Link href="/forgot-password" className="text-[12px] text-[#E8181B] hover:underline font-semibold font-body">
                Mot de passe oublié ?
              </Link>
            </div>
            <div className="relative">
              <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full py-3 pr-3.5 pl-10 rounded-xl border-1.5 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-body text-sm outline-none transition-colors focus:border-[#E8181B] dark:focus:border-[#E8181B] placeholder:text-gray-400 dark:placeholder:text-gray-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full p-3.5 rounded-xl font-body font-bold text-[15px] flex items-center justify-center gap-2 mt-2 transition-all duration-200 ${
              loading 
                ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed shadow-none" 
                : "bg-gradient-to-br from-[#E8181B] to-[#FF6B35] text-white shadow-[0_4px_14px_rgba(232,24,27,0.35)] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(232,24,27,0.45)]"
            }`}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : (
              <>
                Se connecter
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>

      <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400 font-body">
        Pas encore partenaire ?{" "}
        <Link href="/register" className="text-[#E8181B] font-semibold hover:underline">
          Inscrivez votre restaurant
        </Link>
      </div>

      {/* Helper text for the prompt */}
      <div className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400 font-body bg-white dark:bg-[#1A1A1A] p-3 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
        <p className="font-semibold mb-1">Accès Super Admin :</p>
        <p className="my-0.5"><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">kantchiezeckiel@gmail.com</code> / <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">ChopChop2026!</code></p>
      </div>
    </div>
  );
}
