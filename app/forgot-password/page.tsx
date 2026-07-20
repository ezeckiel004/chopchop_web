"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowRight, Loader2, CheckCircle, ArrowLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Veuillez entrer votre adresse email.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://chopchopapi.isroot.in'}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok || res.status === 200 || res.status === 201) {
        setSuccess(true);
      } else {
        setError(data.message || "Une erreur est survenue.");
      }
    } catch (err) {
      setError("Erreur de connexion au serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111] flex items-center justify-center relative p-4">
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-red-500/5 blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md mx-auto p-8 bg-white dark:bg-[#1A1A1A] rounded-[24px] shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-gray-800">
        <div className="text-center mb-8">
          <Link href="/" className="w-14 h-14 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] rounded-2xl flex items-center justify-center text-2xl font-black text-white font-display mx-auto mb-4 shadow-sm">
            CC
          </Link>
          <h1 className="text-2xl font-bold font-display uppercase text-gray-900 dark:text-white mb-2">
            Mot de passe oublié
          </h1>
          <p className="text-sm text-gray-500 font-body">
            Entrez votre adresse email pour recevoir un lien de réinitialisation.
          </p>
        </div>

        {success ? (
          <div className="text-center animate-fade-in">
            <CheckCircle size={56} className="text-green-500 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-300 font-body mb-6">
              Si un compte est associé à cette adresse email, vous recevrez un lien de réinitialisation sous peu.
            </p>
            <Link href="/login" className="w-full p-3.5 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#E8181B] to-[#FF6B35] text-white font-bold font-body shadow-[0_4px_14px_rgba(232,24,27,0.35)] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(232,24,27,0.45)] transition-all duration-200">
              Retour à la connexion <ArrowRight size={18} />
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
                Adresse Email
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="votre@email.com"
                  className="w-full py-3 pr-3.5 pl-10 rounded-xl border-1.5 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white font-body outline-none focus:border-[#E8181B] transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full p-3.5 rounded-xl font-body font-bold text-[15px] flex items-center justify-center gap-2 mt-2 transition-all duration-200 ${loading
                ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed shadow-none"
                : "bg-gradient-to-br from-[#E8181B] to-[#FF6B35] text-white shadow-[0_4px_14px_rgba(232,24,27,0.35)] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(232,24,27,0.45)]"
                }`}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : "Envoyer le lien"}
            </button>

            <div className="mt-4 text-center">
              <Link href="/login" className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 font-body hover:text-[#E8181B] dark:hover:text-[#E8181B] transition-colors">
                <ArrowLeft size={16} />
                Retour à la connexion
              </Link>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
