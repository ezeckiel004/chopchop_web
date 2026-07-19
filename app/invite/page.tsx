"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Check, AlertCircle, Loader2 } from "lucide-react";
import { API_URL } from "@/store/auth";

function InviteContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [step, setStep] = useState<"loading" | "form" | "success" | "error">("loading");
  const [invitationInfo, setInvitationInfo] = useState<any>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!token) {
      setStep("error");
      setErrorMsg("Lien d'invitation invalide.");
      return;
    }

    fetch(`${API_URL}/auth/invite/validate?token=${token}`)
      .then(res => res.json())
      .then(data => {
        if (data.email) {
          setInvitationInfo(data);
          setStep("form");
        } else {
          setStep("error");
          setErrorMsg(data.message || "Cette invitation n'est plus valide.");
        }
      })
      .catch(() => {
        setStep("error");
        setErrorMsg("Erreur de connexion au serveur.");
      });
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (password.length < 8) {
      setErrorMsg("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Les mots de passe ne correspondent pas.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/auth/invite/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, phone: phone || undefined }),
      });

      const data = await res.json();
      if (res.ok) {
        setStep("success");
      } else {
        setErrorMsg(data.message || "Erreur lors de la création du compte.");
      }
    } catch {
      setErrorMsg("Erreur de connexion au serveur.");
    } finally {
      setSubmitting(false);
    }
  };

  if (step === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] dark:bg-[#111111]">
        <Loader2 className="animate-spin text-[#E8181B]" size={40} />
      </div>
    );
  }

  if (step === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] dark:bg-[#111111] p-4">
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-8 max-w-md w-full text-center shadow-lg">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-500" size={32} />
          </div>
          <h1 className="font-['Barlow_Condensed'] font-black text-2xl uppercase text-gray-900 dark:text-white mb-2">
            Invitation invalide
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-['Inter']">{errorMsg}</p>
        </div>
      </div>
    );
  }

  if (step === "success") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] dark:bg-[#111111] p-4">
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-8 max-w-md w-full text-center shadow-lg">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
            <Check className="text-emerald-500" size={32} />
          </div>
          <h1 className="font-['Barlow_Condensed'] font-black text-2xl uppercase text-gray-900 dark:text-white mb-2">
            Compte créé !
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-['Inter'] mb-6">
            Votre compte a été créé avec succès. Vous pouvez maintenant vous connecter.
          </p>
          <button
            onClick={() => router.push("/login")}
            className="btn-primary w-full justify-center"
          >
            Se connecter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] dark:bg-[#111111] p-4">
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-8 max-w-md w-full shadow-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <Image
            src="/chopchop_logo_1783116873430.png"
            alt="ChopChop"
            width={80}
            height={80}
            className="mx-auto mb-4"
          />
          <h1 className="font-['Barlow_Condensed'] font-black text-2xl uppercase text-gray-900 dark:text-white mb-1">
            Rejoignez l&apos;équipe
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-['Inter']">
            Vous êtes invité à rejoindre{" "}
            <strong className="text-[#E8181B]">{invitationInfo?.restaurantName}</strong>
            {" "}en tant que{" "}
            <strong>{invitationInfo?.role === "MANAGER" ? "Manager" : invitationInfo?.role === "CASHIER" ? "Caissière" : "Staff"}</strong>
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="bg-gray-50 dark:bg-[#111111] rounded-xl p-4">
            <p className="text-xs text-gray-400 dark:text-gray-500 font-['Inter'] mb-1">Email</p>
            <p className="text-sm font-bold text-gray-900 dark:text-white font-['Inter']">{invitationInfo?.email}</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 font-['Inter']">
              Mot de passe <span className="text-[#E8181B]">*</span>
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm focus:border-[#E8181B] bg-gray-50 dark:bg-[#111111] outline-none transition-colors"
              placeholder="Minimum 8 caractères"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 font-['Inter']">
              Confirmer le mot de passe <span className="text-[#E8181B]">*</span>
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm focus:border-[#E8181B] bg-gray-50 dark:bg-[#111111] outline-none transition-colors"
              placeholder="Retapez votre mot de passe"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 font-['Inter']">
              Téléphone <span className="text-gray-400 font-normal">(optionnel)</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm focus:border-[#E8181B] bg-gray-50 dark:bg-[#111111] outline-none transition-colors"
              placeholder="+225 01 02 03 04"
            />
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 text-sm text-red-500 font-['Inter'] bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-xl">
              <AlertCircle size={14} />
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full justify-center mt-2 disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              "Créer mon compte"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function InvitePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] dark:bg-[#111111]">
        <Loader2 className="animate-spin text-[#E8181B]" size={40} />
      </div>
    }>
      <InviteContent />
    </Suspense>
  );
}
