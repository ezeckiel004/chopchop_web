"use client";

import { useState, useEffect } from "react";
import { X, Phone, Lock, Eye, EyeOff, User, MapPin, ArrowRight, Loader2, CheckCircle, Mail } from "lucide-react";
import { useAuthStore, API_URL } from "@/store/auth";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  /** Message contextuel affiché en haut du modal */
  reason?: string;
}

export default function AuthModal({ isOpen, onClose, onSuccess, reason }: AuthModalProps) {
  const [tab, setTab] = useState<"login" | "register">("login");

  // Login state
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  // Register state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);
  const [locationStep, setLocationStep] = useState(false);
  const [locationGranted, setLocationGranted] = useState<boolean | null>(null);
  const [success, setSuccess] = useState(false);

  const { login } = useAuthStore();

  // Fermer avec Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  // Reset quand on ferme
  useEffect(() => {
    if (!isOpen) {
      setTab("login");
      setLoginPhone(""); setLoginPassword(""); setLoginError("");
      setFirstName(""); setLastName(""); setPhone(""); setPassword(""); setEmail("");
      setRegisterError(""); setLocationStep(false); setLocationGranted(null); setSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // ── Connexion ──────────────────────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    const ok = await login(loginPhone, loginPassword);
    setLoginLoading(false);
    if (ok) {
      setSuccess(true);
      setTimeout(() => { onSuccess?.(); onClose(); }, 900);
    } else {
      setLoginError("Numéro ou mot de passe incorrect.");
    }
  };

  // ── Demander localisation ──────────────────────────────────────────────────
  const askLocation = async (): Promise<{ lat: number; lng: number } | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) { resolve(null); return; }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => resolve(null),
        { timeout: 8000 }
      );
    });
  };

  // ── Inscription ────────────────────────────────────────────────────────────
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError("");
    if (password.length < 6) { setRegisterError("Le mot de passe doit contenir au moins 6 caractères."); return; }
    if (!phone.trim()) { setRegisterError("Le numéro de téléphone est obligatoire."); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) { setRegisterError("Veuillez entrer une adresse email valide."); return; }

    // Passer à l'étape localisation
    setLocationStep(true);
  };

  const handleLocationAndFinish = async (grantLocation: boolean) => {
    setRegisterLoading(true);
    let coords: { lat: number; lng: number } | null = null;

    if (grantLocation) {
      setLocationGranted(null);
      coords = await askLocation();
      setLocationGranted(coords !== null);
    } else {
      setLocationGranted(false);
    }

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          password,
          role: "CLIENT",
          ...(coords ? { locationLat: coords.lat, locationLng: coords.lng } : {}),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || "Erreur lors de l'inscription.");
      }

      // Auto-login après inscription
      const ok = await login(phone.trim(), password);
      if (ok) {
        setSuccess(true);
        setTimeout(() => { onSuccess?.(); onClose(); }, 900);
      } else {
        setTab("login");
        setLocationStep(false);
        setRegisterError("Compte créé ! Connectez-vous maintenant.");
      }
    } catch (err: any) {
      setRegisterError(err.message || "Une erreur est survenue.");
      setLocationStep(false);
    } finally {
      setRegisterLoading(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      className="fixed inset-0 z-[9000] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white dark:bg-[#1A1A1A] w-full sm:max-w-md rounded-t-[28px] sm:rounded-[24px] shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="relative bg-gradient-to-br from-[#E8181B] to-[#FF6B35] px-6 pt-6 pb-8">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors"
          >
            <X size={16} />
          </button>

          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mb-3 text-white font-black font-['Barlow_Condensed',sans-serif] text-2xl shadow-lg">
              CC
            </div>
            {reason && (
              <div className="mb-2 px-4 py-1.5 bg-white/15 backdrop-blur rounded-full text-white text-xs font-semibold">
                🛒 {reason}
              </div>
            )}
            <h2 className="font-['Barlow_Condensed',sans-serif] font-black text-2xl text-white uppercase tracking-tight">
              {success ? "Bienvenue !" : tab === "login" ? "Bon retour !" : "Créer un compte"}
            </h2>
            <p className="text-white/80 text-sm mt-1">
              {success ? "Connexion réussie ✓" : tab === "login" ? "Connectez-vous pour commander" : "C'est rapide, on vous promet !"}
            </p>
          </div>

          {/* Tabs */}
          {!success && !locationStep && (
            <div className="flex mt-5 bg-white/10 rounded-xl p-1">
              {(["login", "register"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${tab === t
                    ? "bg-white text-[#E8181B] shadow-sm"
                    : "text-white/70 hover:text-white"
                  }`}
                >
                  {t === "login" ? "Connexion" : "Inscription"}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Success state */}
        {success && (
          <div className="px-6 py-10 flex flex-col items-center gap-3 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <CheckCircle size={36} className="text-emerald-500" />
            </div>
            <p className="font-bold text-gray-900 dark:text-white">Vous êtes connecté !</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Retour à votre commande…</p>
          </div>
        )}

        {/* Location step */}
        {!success && locationStep && (
          <div className="px-6 py-8 flex flex-col items-center gap-5 text-center">
            <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <MapPin size={32} className="text-blue-500" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">Partager ma localisation ?</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                Votre position nous aide à estimer les délais de livraison et à vous proposer les restaurants proches. Vous pouvez refuser sans problème.
              </p>
            </div>
            {registerError && (
              <div className="w-full bg-red-50 dark:bg-red-900/20 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-200 dark:border-red-700">
                {registerError}
              </div>
            )}
            <div className="flex gap-3 w-full">
              <button
                onClick={() => handleLocationAndFinish(false)}
                disabled={registerLoading}
                className="flex-1 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] text-gray-600 dark:text-gray-400 font-bold text-sm hover:bg-gray-50 dark:hover:bg-[#2D2D2D] transition-colors disabled:opacity-50"
              >
                Refuser
              </button>
              <button
                onClick={() => handleLocationAndFinish(true)}
                disabled={registerLoading}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#E8181B] to-[#FF6B35] text-white font-bold text-sm hover:shadow-lg hover:shadow-red-500/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {registerLoading ? <Loader2 size={16} className="animate-spin" /> : <><MapPin size={15} /> Autoriser</>}
              </button>
            </div>
          </div>
        )}

        {/* Login form */}
        {!success && !locationStep && tab === "login" && (
          <form onSubmit={handleLogin} className="px-6 py-6 flex flex-col gap-4">
            {loginError && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-200 dark:border-red-700 text-center">
                {loginError}
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">
                Numéro de téléphone
              </label>
              <div className="relative">
                <Phone size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="tel"
                  required
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  placeholder="+225 07 00 00 00 00"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">
                Mot de passe
              </label>
              <div className="relative">
                <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showLoginPwd ? "text" : "password"}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPwd((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showLoginPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#E8181B] to-[#FF6B35] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-lg shadow-red-500/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-500/30 transition-all disabled:opacity-60 disabled:translate-y-0"
            >
              {loginLoading ? <Loader2 size={18} className="animate-spin" /> : <><ArrowRight size={18} /> Se connecter</>}
            </button>

            <p className="text-center text-xs text-gray-400">
              Pas encore de compte ?{" "}
              <button type="button" onClick={() => setTab("register")} className="text-[#E8181B] font-semibold hover:underline">
                Créer un compte
              </button>
            </p>
          </form>
        )}

        {/* Register form */}
        {!success && !locationStep && tab === "register" && (
          <form onSubmit={handleRegister} className="px-6 py-6 flex flex-col gap-4">
            {registerError && !locationStep && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-200 dark:border-red-700 text-center">
                {registerError}
              </div>
            )}

            {/* Phone — champ principal */}
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">
                Téléphone <span className="text-[#E8181B]">*</span>
              </label>
              <div className="relative">
                <Phone size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+225 07 00 00 00 00"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                />
              </div>
            </div>

            {/* Nom & Prénom */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">
                  Prénom
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Kofi"
                    className="w-full pl-9 pr-3 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">
                  Nom
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Kouamé"
                  className="w-full px-3 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">
                Adresse Email <span className="text-[#E8181B]">*</span>
              </label>
              <div className="relative">
                <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@exemple.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 block">
                Mot de passe
              </label>
              <div className="relative">
                <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPwd ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Au moins 6 caractères"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none focus:border-[#E8181B] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#E8181B] to-[#FF6B35] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-lg shadow-red-500/25 hover:-translate-y-0.5 hover:shadow-xl transition-all"
            >
              Continuer <ArrowRight size={18} />
            </button>

            <p className="text-center text-xs text-gray-400">
              Déjà un compte ?{" "}
              <button type="button" onClick={() => setTab("login")} className="text-[#E8181B] font-semibold hover:underline">
                Se connecter
              </button>
            </p>
          </form>
        )}

        {/* Footer */}
        {!success && (
          <div className="px-6 pb-6 text-center">
            <p className="text-[11px] text-gray-400">
              🔒 Vos données sont protégées · ChopChop ne partage jamais vos informations
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
