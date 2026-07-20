"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Lien de vérification invalide ou manquant.");
      return;
    }

    const verify = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://chopchopapi.isroot.in'}/auth/verify-email?token=${token}`);
        const data = await res.json();

        if (res.ok) {
          setStatus("success");
          setMessage(data.message || "Email vérifié avec succès.");
        } else {
          setStatus("error");
          setMessage(data.message || "Le lien de vérification a expiré ou est invalide.");
        }
      } catch (err) {
        setStatus("error");
        setMessage("Erreur de connexion au serveur.");
      }
    };

    verify();
  }, [token]);

  return (
    <div className="w-full max-w-md mx-auto p-8 text-center bg-white dark:bg-[#1A1A1A] rounded-[24px] shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-gray-800">
      <Link href="/" className="w-14 h-14 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] rounded-2xl flex items-center justify-center text-2xl font-black text-white font-display mx-auto mb-6 shadow-sm">
        CC
      </Link>

      <h1 className="text-2xl font-bold font-display uppercase mb-6 text-gray-900 dark:text-white">
        Vérification de l'email
      </h1>

      {status === "loading" && (
        <div className="flex flex-col items-center">
          <Loader2 size={48} className="animate-spin text-chopchop-red mb-4" />
          <p className="text-gray-500 font-body">Vérification en cours...</p>
        </div>
      )}

      {status === "success" && (
        <div className="flex flex-col items-center animate-fade-in">
          <CheckCircle size={64} className="text-green-500 mb-4" />
          <p className="text-gray-600 dark:text-gray-300 font-body mb-8">{message}</p>
          <Link href="/login" className="w-full p-3.5 rounded-xl bg-chopchop-red text-white font-bold font-body shadow-button hover:scale-[1.02] transition-transform">
            Se connecter maintenant
          </Link>
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center animate-fade-in">
          <XCircle size={64} className="text-red-500 mb-4" />
          <p className="text-gray-600 dark:text-gray-300 font-body mb-8">{message}</p>
          <Link href="/register" className="w-full p-3.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-bold font-body hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
            Retour à l'inscription
          </Link>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111] flex items-center justify-center relative p-4">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-red-500/5 blur-[100px] pointer-events-none"></div>

      <Suspense fallback={<Loader2 className="animate-spin text-chopchop-red" />}>
        <VerifyEmailContent />
      </Suspense>
    </main>
  );
}
