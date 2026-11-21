"use client";

import { useState } from "react";
import Link from "next/link";
import { User, Store, FileText, Check, ArrowRight, ArrowLeft, Loader2, AlertCircle, MapPin } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import FormTicket from "./FormTicket";
import PhoneField, { CountryOption } from "./PhoneField";
import PasswordField from "./PasswordField";
import KycDropzone from "./KycDropzone";
import SuccessTicket from "./SuccessTicket";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";
import AddressPickerModal from "@/components/maps/AddressPickerModal";

export interface RestaurantWizardProps {
  onDataChange?: (data: { managerName: string; restaurantName: string; docCount: number; step: number }) => void;
}

export default function RestaurantWizard({ onDataChange }: RestaurantWizardProps) {
  const t = useTranslations("partner");
  const register = useAuthStore((s) => s.register);

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [mapPickerOpen, setMapPickerOpen] = useState(false);

  // Step 1: Manager
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("CI");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  // Step 2: Restaurant
  const [restaurantName, setRestaurantName] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [city, setCity] = useState("Abidjan");
  const [country, setCountry] = useState("CI");
  const [address, setAddress] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [coords, setCoords] = useState<{ lat?: number; lng?: number }>({});

  // Step 3: Documents & Visuels
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [rccmFile, setRccmFile] = useState<File | null>(null);
  const [idFile, setIdFile] = useState<File | null>(null);

  const notifyChange = (newStep = step, newResto = restaurantName, newLogo = logoFile, newRccm = rccmFile) => {
    let docs = 0;
    if (newLogo) docs++;
    if (coverFile) docs++;
    if (newRccm) docs++;
    if (idFile) docs++;

    onDataChange?.({
      managerName: `${firstName} ${lastName}`.trim(),
      restaurantName: newResto,
      docCount: docs,
      step: newStep,
    });
  };

  const uploadFile = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await api.upload<{ url: string }>("/upload", fd);
    return res.url;
  };

  const handleNextStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim() || !password) {
      setErrorMessage("Veuillez remplir tous les champs obligatoires du Manager.");
      return;
    }
    if (password !== passwordConfirm) {
      setErrorMessage("Les mots de passe ne correspondent pas.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Le mot de passe doit comporter au moins 8 caractères.");
      return;
    }

    setErrorMessage(null);
    setStep(2);
    notifyChange(2);
  };

  const handleNextStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restaurantName.trim() || !address.trim() || !cuisineType.trim()) {
      setErrorMessage("Veuillez renseigner le nom, la spécialité et l'adresse du restaurant.");
      return;
    }

    setErrorMessage(null);
    setStep(3);
    notifyChange(3);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    let logoUrl = "";
    let coverUrl = "";
    let documentUrl = "";
    let idDocumentUrl = "";

    try {
      if (logoFile) logoUrl = await uploadFile(logoFile);
      if (coverFile) coverUrl = await uploadFile(coverFile);
      if (rccmFile) documentUrl = await uploadFile(rccmFile);
      if (idFile) idDocumentUrl = await uploadFile(idFile);
    } catch (uploadErr) {
      console.warn("Upload fallback mode:", uploadErr);
    }

    try {
      const payload = {
        firstName,
        lastName,
        email,
        phone,
        password,
        restaurantName,
        city,
        country,
        address,
        cuisineType,
        registrationNumber: registrationNumber || undefined,
        latitude: coords.lat,
        longitude: coords.lng,
        logoUrl: logoUrl || undefined,
        coverUrl: coverUrl || undefined,
        documentUrl: documentUrl || undefined,
        idDocumentUrl: idDocumentUrl || undefined,
        role: "MANAGER",
      };

      const resOk = await register(payload);
      if (resOk) {
        setSuccess(true);
      } else {
        const authErr = useAuthStore.getState().authError;
        setErrorMessage(authErr || "Une erreur est survenue lors de l'enregistrement de votre restaurant.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Impossible de finaliser l'inscription.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return <SuccessTicket role="restaurant" />;
  }

  const stepsMeta = [
    { num: 1, label: "Manager", icon: User },
    { num: 2, label: "Restaurant", icon: Store },
    { num: 3, label: "Documents", icon: FileText },
  ];

  return (
    <div className="space-y-6">
      {/* STEPPER NAVIGATION */}
      <div className="px-4 sm:px-8">
        <div className="relative flex items-center justify-between max-w-sm mx-auto">
          {/* Progress bar background line */}
          <div
            className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-0.5 pointer-events-none"
            style={{ backgroundColor: "var(--line)" }}
          />

          {/* Active red line progress */}
          <div
            className="absolute left-6 top-1/2 -translate-y-1/2 h-0.5 bg-[#E8181B] transition-all duration-500 origin-left"
            style={{
              width: step === 1 ? "0%" : step === 2 ? "50%" : "calc(100% - 48px)",
            }}
          />

          {stepsMeta.map((s) => {
            const isCompleted = step > s.num;
            const isCurrent = step === s.num;
            const Icon = s.icon;

            return (
              <div key={s.num} className="relative z-10 flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (s.num < step) {
                      setStep(s.num);
                      notifyChange(s.num);
                    }
                  }}
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                    isCurrent
                      ? "bg-[#E8181B] text-white ring-4 ring-[#E8181B]/20 shadow-md scale-105"
                      : isCompleted
                      ? "bg-[#E8181B] text-white"
                      : "border text-[var(--muted)]"
                  }`}
                  style={{
                    backgroundColor: isCurrent || isCompleted ? "#E8181B" : "var(--card)",
                    borderColor: isCurrent || isCompleted ? "#E8181B" : "var(--line)",
                  }}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> : <Icon className="w-4 h-4" />}
                </button>
                <span
                  className={`text-[11px] font-mono-receipt font-bold tracking-wider uppercase ${
                    isCurrent ? "text-[#E8181B]" : "text-[var(--muted)]"
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* FORM TICKET CARD */}
      <FormTicket
        leftMeta="DOSSIER PARTENAIRE · RESTAURANT"
        rightMeta={`ÉTAPE ${step} / 3 · ~5 MIN`}
      >
        {errorMessage && (
          <div className="mb-6 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs sm:text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* STEP 1: INFORMATIONS DU MANAGER */}
        {step === 1 && (
          <form onSubmit={handleNextStep1} className="space-y-6">
            <h2 className="font-display-condensed font-black text-2xl sm:text-3xl uppercase tracking-tight text-[var(--text)] mb-6 leading-none">
              INFORMATIONS DU MANAGER
            </h2>

            {/* Row 1: Prénom + Nom */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="mgr-firstname"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2"
                >
                  Prénom <span className="text-[#E8181B]">*</span>
                </label>
                <input
                  id="mgr-firstname"
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    notifyChange(1);
                  }}
                  placeholder="Jean"
                  className="w-full px-4 py-3 sm:py-3.5 rounded-xl border text-sm font-medium transition-all outline-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
                  style={{
                    backgroundColor: "var(--card-2)",
                    borderColor: "var(--line)",
                    color: "var(--text)",
                  }}
                />
              </div>
              <div>
                <label
                  htmlFor="mgr-lastname"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2"
                >
                  Nom <span className="text-[#E8181B]">*</span>
                </label>
                <input
                  id="mgr-lastname"
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    notifyChange(1);
                  }}
                  placeholder="Kouassi"
                  className="w-full px-4 py-3 sm:py-3.5 rounded-xl border text-sm font-medium transition-all outline-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
                  style={{
                    backgroundColor: "var(--card-2)",
                    borderColor: "var(--line)",
                    color: "var(--text)",
                  }}
                />
              </div>
            </div>

            {/* Row 2: E-mail professionnel */}
            <div>
              <label
                htmlFor="mgr-email"
                className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2"
              >
                E-mail professionnel <span className="text-[#E8181B]">*</span>
              </label>
              <input
                id="mgr-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@restaurant.com"
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl border text-sm font-medium transition-all outline-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
                style={{
                  backgroundColor: "var(--card-2)",
                  borderColor: "var(--line)",
                  color: "var(--text)",
                }}
              />
            </div>

            {/* Row 3: Téléphone */}
            <div>
              <PhoneField
                label="Téléphone"
                required
                countryCode={countryCode}
                onCountryChange={(c: CountryOption) => setCountryCode(c.code)}
                value={phone}
                onChange={setPhone}
                placeholder="07 08 09 10 11"
              />
            </div>

            {/* Row 4: Mot de passe & Confirmation (2 cols) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <PasswordField
                id="mgr-password"
                name="password"
                label="Mot de passe"
                value={password}
                onChange={setPassword}
                showGauge
              />
              <PasswordField
                id="mgr-password-confirm"
                name="passwordConfirm"
                label="Confirmer le mot de passe"
                value={passwordConfirm}
                onChange={setPasswordConfirm}
                showGauge={false}
              />
            </div>

            {/* Terms note */}
            <p className="text-xs text-[var(--muted)] text-center">
              En continuant, vous acceptez nos conditions d'utilisation.
            </p>

            {/* Submit Step 1 Button */}
            <div>
              <button
                type="submit"
                className="w-full py-4 px-6 rounded-full bg-[#E8181B] hover:bg-[#d01518] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#E8181B]/25 transition-all active:scale-[0.99] cursor-pointer"
              >
                <span>Continuer</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-center text-xs text-[var(--muted)] font-medium mt-4">
                Déjà partenaire ?{" "}
                <Link href="/login" className="text-[#E8181B] font-bold hover:underline">
                  Se connecter
                </Link>
              </p>
            </div>
          </form>
        )}

        {/* STEP 2: LE RESTAURANT */}
        {step === 2 && (
          <form onSubmit={handleNextStep2} className="space-y-6">
            <h2 className="font-display-condensed font-black text-2xl sm:text-3xl uppercase tracking-tight text-[var(--text)] mb-6 leading-none">
              LE RESTAURANT
            </h2>

            {/* Restaurant Name */}
            <div>
              <label
                htmlFor="resto-name"
                className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2"
              >
                Nom du restaurant <span className="text-[#E8181B]">*</span>
              </label>
              <input
                id="resto-name"
                type="text"
                required
                value={restaurantName}
                onChange={(e) => {
                  setRestaurantName(e.target.value);
                  notifyChange(2, e.target.value);
                }}
                placeholder="Le Maquis Ivoire"
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl border text-sm font-medium transition-all outline-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
                style={{
                  backgroundColor: "var(--card-2)",
                  borderColor: "var(--line)",
                  color: "var(--text)",
                }}
              />
            </div>

            {/* Cuisine type + Ville */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="resto-cuisine"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2"
                >
                  Type de cuisine <span className="text-[#E8181B]">*</span>
                </label>
                <input
                  id="resto-cuisine"
                  type="text"
                  required
                  value={cuisineType}
                  onChange={(e) => setCuisineType(e.target.value)}
                  placeholder="Africaine, Grillades, Alloco..."
                  className="w-full px-4 py-3 sm:py-3.5 rounded-xl border text-sm font-medium transition-all outline-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
                  style={{
                    backgroundColor: "var(--card-2)",
                    borderColor: "var(--line)",
                    color: "var(--text)",
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="resto-city"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2"
                >
                  Ville <span className="text-[#E8181B]">*</span>
                </label>
                <input
                  id="resto-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Abidjan"
                  className="w-full px-4 py-3 sm:py-3.5 rounded-xl border text-sm font-medium transition-all outline-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
                  style={{
                    backgroundColor: "var(--card-2)",
                    borderColor: "var(--line)",
                    color: "var(--text)",
                  }}
                />
              </div>
            </div>

            {/* Adresse complète + Map Trigger */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="resto-address"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
                >
                  Adresse complète <span className="text-[#E8181B]">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setMapPickerOpen(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-mono-receipt font-bold text-[#E8181B] hover:underline cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Pointer sur la carte</span>
                </button>
              </div>
              <input
                id="resto-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Rue des Jardins, Deux Plateaux, Abidjan"
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl border text-sm font-medium transition-all outline-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
                style={{
                  backgroundColor: "var(--card-2)",
                  borderColor: "var(--line)",
                  color: "var(--text)",
                }}
              />
            </div>

            {/* Registration number */}
            <div>
              <label
                htmlFor="resto-rccm"
                className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2"
              >
                N° d'immatriculation / RCCM <span className="text-[var(--muted)] font-normal text-[10px]">(Optionnel)</span>
              </label>
              <input
                id="resto-rccm"
                type="text"
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                placeholder="CI-ABJ-2024-B-1234"
                className="w-full px-4 py-3 sm:py-3.5 rounded-xl border text-sm font-medium transition-all outline-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
                style={{
                  backgroundColor: "var(--card-2)",
                  borderColor: "var(--line)",
                  color: "var(--text)",
                }}
              />
            </div>

            {/* Step 2 Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  notifyChange(1);
                }}
                className="px-6 py-4 rounded-full border text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[var(--card-2)] transition-colors cursor-pointer"
                style={{
                  borderColor: "var(--line)",
                  color: "var(--text-soft)",
                }}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Précédent</span>
              </button>

              <button
                type="submit"
                className="flex-1 py-4 px-6 rounded-full bg-[#E8181B] hover:bg-[#d01518] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#E8181B]/25 transition-all active:scale-[0.99] cursor-pointer"
              >
                <span>Continuer</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: DOCUMENTS & BRANDING */}
        {step === 3 && (
          <form onSubmit={handleFinalSubmit} className="space-y-6">
            <h2 className="font-display-condensed font-black text-2xl sm:text-3xl uppercase tracking-tight text-[var(--text)] mb-6 leading-none">
              DOCUMENTS & VISUELS
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <KycDropzone
                id="resto-logo"
                label="Logo du restaurant"
                required={false}
                file={logoFile}
                onFileChange={(f) => {
                  setLogoFile(f);
                  notifyChange(3, restaurantName, f, rccmFile);
                }}
                accept="image/png,image/jpeg,image/webp"
                hintText="PNG, JPG, WebP · max 5 Mo"
              />

              <KycDropzone
                id="resto-cover"
                label="Photo de couverture"
                required={false}
                file={coverFile}
                onFileChange={setCoverFile}
                accept="image/png,image/jpeg,image/webp"
                hintText="PNG, JPG, WebP · max 10 Mo"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <KycDropzone
                id="resto-rccm-doc"
                label="Registre de commerce (RCCM)"
                required={false}
                file={rccmFile}
                onFileChange={(f) => {
                  setRccmFile(f);
                  notifyChange(3, restaurantName, logoFile, f);
                }}
                hintText="PDF, PNG ou JPG · max 10 Mo"
              />

              <KycDropzone
                id="resto-id-doc"
                label="Pièce d'identité du gérant"
                required={false}
                file={idFile}
                onFileChange={setIdFile}
                hintText="CNI ou Passeport · max 10 Mo"
              />
            </div>

            {/* Step 3 Buttons */}
            <div className="flex items-center gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setStep(2);
                  notifyChange(2);
                }}
                className="px-6 py-4 rounded-full border text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[var(--card-2)] transition-colors cursor-pointer"
                style={{
                  borderColor: "var(--line)",
                  color: "var(--text-soft)",
                }}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Précédent</span>
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-4 px-6 rounded-full bg-[#E8181B] hover:bg-[#d01518] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#E8181B]/25 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Création du restaurant...</span>
                  </>
                ) : (
                  <>
                    <span>Soumettre mon inscription</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </FormTicket>

      {/* Address Picker Modal */}
      {mapPickerOpen && (
        <AddressPickerModal
          isOpen={mapPickerOpen}
          onClose={() => setMapPickerOpen(false)}
          onSelectAddress={(selected) => {
            setAddress(selected.address);
            setCoords({ lat: selected.lat, lng: selected.lng });
            setMapPickerOpen(false);
          }}
          initialAddress={address}
        />
      )}
    </div>
  );
}
