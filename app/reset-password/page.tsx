"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowRight, Loader2, CheckCircle } from "lucide-react";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (!token) {
      setError("Lien de réinitialisation invalide.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://chopchopapi.isroot.in'}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await res.json();

      if (res.ok) {
        setSuccess(true);
      } else {
        setError(data.message || "Le lien est invalide ou a expiré.");
      }
    } catch (err) {
      setError("Erreur de connexion au serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-8 bg-white dark:bg-[#1A1A1A] rounded-[24px] shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-gray-800">
      <div className="text-center mb-8">
        <Link href="/" className="w-14 h-14 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] rounded-2xl flex items-center justify-center text-2xl font-black text-white font-display mx-auto mb-4 shadow-sm">
          CC
        </Link>
        <h1 className="text-2xl font-bold font-display uppercase text-gray-900 dark:text-white mb-2">
          Nouveau mot de passe
        </h1>
        <p className="text-sm text-gray-500 font-body">Sécurisez votre compte</p>
      </div>

      {success ? (
        <div className="text-center animate-fade-in">
          <CheckCircle size={56} className="text-green-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-300 font-body mb-6">
            Votre mot de passe a été réinitialisé avec succès !
          </p>
          <Link href="/login" className="w-full p-3.5 flex items-center justify-center gap-2 rounded-xl bg-chopchop-red text-white font-bold font-body shadow-button hover:bg-red-700 transition-colors">
            Se connecter <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 p-3 rounded-xl text-sm font-medium text-center">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-gray-200 mb-1.5 font-body">
              Nouveau mot de passe
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full py-3 pr-3.5 pl-10 rounded-xl border-1.5 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white font-body outline-none focus:border-chopchop-red transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-gray-200 mb-1.5 font-body">
              Confirmer le mot de passe
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full py-3 pr-3.5 pl-10 rounded-xl border-1.5 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white font-body outline-none focus:border-chopchop-red transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full p-3.5 rounded-xl bg-chopchop-red text-white font-bold font-body mt-2 flex justify-center items-center gap-2 disabled:opacity-70 shadow-button hover:bg-red-700 transition-colors"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : "Sauvegarder"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111] flex items-center justify-center relative p-4">
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-red-500/5 blur-[100px] pointer-events-none"></div>

      <Suspense fallback={<Loader2 className="animate-spin text-chopchop-red" />}>
        <ResetPasswordContent />
      </Suspense>
    </main>
  );
}
