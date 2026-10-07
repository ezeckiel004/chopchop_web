"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Store,
  User,
  FileText,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  UploadCloud,
  Image as ImageIcon,
  FileCheck,
  X,
  MapPin,
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";
import Image from "next/image";
import { useTranslations } from "@/lib/i18n";
import PhoneInput from "@/components/ui/PhoneInput";
import CountrySelect from "@/components/ui/CountrySelect";
import AddressPickerModal from "@/components/maps/AddressPickerModal";

export default function RegisterContent() {
  const t = useTranslations("register");
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  // Upload Files State
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [rccmFile, setRccmFile] = useState<File | null>(null);
  const [idFile, setIdFile] = useState<File | null>(null);

  // Form State
  const [mapPickerOpen, setMapPickerOpen] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    passwordConfirm: "",
    restaurantName: "",
    cuisineType: "",
    address: "",
    city: "",
    country: "CI",
    registrationNumber: "",
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogoChange = (file: File | undefined) => {
    if (!file) return;
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = () => setLogoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleCoverChange = (file: File | undefined) => {
    if (!file) return;
    setCoverFile(file);
    const reader = new FileReader();
    reader.onload = () => setCoverPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const nextStep = () => {
    if (step === 1) {
      if (formData.password !== formData.passwordConfirm) {
        alert(t("errorPasswordMismatch"));
        return;
      }
      if (formData.password.length < 8) {
        alert(t("errorPasswordTooShort"));
        return;
      }
    }
    setStep((s) => Math.min(s + 1, 3));
  };

  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const register = useAuthStore((s) => s.register);

  const uploadSingleFile = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await api.upload<{ url: string }>("/upload", fd);
    return res.url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      nextStep();
      return;
    }

    setIsLoading(true);
    setStatusMessage(t("uploadingFiles"));

    let logoUrl = "";
    let coverUrl = "";
    let documentUrl = "";
    let idDocumentUrl = "";

    try {
      if (logoFile) {
        logoUrl = await uploadSingleFile(logoFile);
      }
      if (coverFile) {
        coverUrl = await uploadSingleFile(coverFile);
      }
      if (rccmFile) {
        documentUrl = await uploadSingleFile(rccmFile);
      }
      if (idFile) {
        idDocumentUrl = await uploadSingleFile(idFile);
      }
    } catch (err) {
      console.error("Erreur lors de l'upload des fichiers", err);
    }

    setStatusMessage(t("processingButton"));

    const payload = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      restaurantName: formData.restaurantName,
      city: formData.city,
      country: formData.country,
      address: formData.address,
      cuisineType: formData.cuisineType,
      registrationNumber: formData.registrationNumber,
      latitude: formData.latitude,
      longitude: formData.longitude,
      logoUrl: logoUrl || undefined,
      coverUrl: coverUrl || undefined,
      documentUrl: documentUrl || undefined,
      idDocumentUrl: idDocumentUrl || undefined,
      avatarUrl: logoUrl || undefined,
      role: "MANAGER",
    };

    const success = await register(payload);

    setIsLoading(false);
    setStatusMessage("");

    if (success) {
      router.push("/login?registered=true");
    } else {
      const err = useAuthStore.getState().authError;
      alert(err || t("errorSubmissionFailed"));
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto p-4 sm:p-8">
      {/* Header */}
      <div className="text-center mb-8">
        <Link
          href="/"
          className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-950/40 text-chopchop-red mb-4 hover:scale-105 transition-transform"
        >
          <Store size={32} />
        </Link>
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white uppercase">
          {t("heading")}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm sm:text-base">
          {t("subtitle")}
        </p>
      </div>

      {/* Partner Choice Switcher */}
      <div className="bg-gray-100 dark:bg-[#1A1A1A] p-1.5 rounded-2xl flex flex-col sm:flex-row gap-2 mb-8 border border-gray-200 dark:border-[#2D2D2D]">
        <Link href="/register" className="flex-1 py-3 text-center rounded-xl font-bold text-sm bg-white dark:bg-[#2D2D2D] text-gray-900 dark:text-white shadow-sm flex items-center justify-center gap-2">
          <Store className="w-4 h-4 text-[#E8181B]" /> Devenir Restaurant Partenaire
        </Link>
        <Link href="/register/livreur" className="flex-1 py-3 text-center rounded-xl font-bold text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all flex items-center justify-center gap-2">
          🚀 Devenir Livreur Partenaire
        </Link>
      </div>

      {/* Progress Bar */}
      <div className="flex justify-between items-center mb-8 relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 dark:bg-gray-800 rounded-full z-0"></div>
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-chopchop-red rounded-full z-0 transition-all duration-300"
          style={{ width: `${((step - 1) / 2) * 100}%` }}
        ></div>

        {[
          { num: 1, icon: User, label: t("step1Label") },
          { num: 2, icon: Store, label: t("step2Label") },
          { num: 3, icon: FileText, label: t("step3Label") },
        ].map((s) => (
          <div key={s.num} className="relative z-10 flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${
                step >= s.num
                  ? "bg-chopchop-red text-white shadow-md shadow-red-500/20"
                  : "bg-white dark:bg-gray-800 text-gray-400 border-2 border-gray-200 dark:border-gray-700"
              }`}
            >
              {step > s.num ? <CheckCircle size={20} /> : <s.icon size={18} />}
            </div>
            <span
              className={`absolute -bottom-6 text-xs font-semibold whitespace-nowrap transition-colors duration-300 ${
                step >= s.num ? "text-gray-900 dark:text-white" : "text-gray-400"
              }`}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Form Card */}
      <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.08)] border border-gray-100 dark:border-gray-800 mt-10">
        <form onSubmit={handleSubmit}>
          {/* STEP 1: Responsable */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                {t("step1Title")}
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {t("firstName")}
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {t("lastName")}
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all"
                    placeholder="Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  {t("emailLabel")}
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all"
                  placeholder="contact@restaurant.com"
                />
              </div>

              <PhoneInput
                value={formData.phone}
                onChange={(fullPhone) => setFormData({ ...formData, phone: fullPhone })}
                label={t("phoneLabel")}
                required
                defaultCountryCode={formData.country || "CI"}
              />

              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {t("passwordLabel")}
                  </label>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-[34px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {t("confirmPasswordLabel")}
                  </label>
                  <input
                    type={showPasswordConfirm ? "text" : "password"}
                    name="passwordConfirm"
                    required
                    value={formData.passwordConfirm}
                    onChange={handleChange}
                    className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                    className="absolute right-3 top-[34px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    {showPasswordConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Restaurant & Médias */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                {t("step2Title")}
              </h2>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  {t("restaurantNameLabel")}
                </label>
                <input
                  type="text"
                  name="restaurantName"
                  required
                  value={formData.restaurantName}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all"
                  placeholder="Le Maquis de Babi"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  {t("cuisineTypeLabel")}
                </label>
                <select
                  name="cuisineType"
                  required
                  value={formData.cuisineType}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all"
                >
                  <option value="">{t("selectPlaceholder")}</option>
                  <option value="africaine">{t("cuisineTypeAfrican")}</option>
                  <option value="fastfood">{t("cuisineTypeFastFood")}</option>
                  <option value="pizzeria">{t("cuisineTypePizzeria")}</option>
                  <option value="grillades">{t("cuisineTypeGrill")}</option>
                  <option value="autre">{t("cuisineTypeOther")}</option>
                </select>
              </div>

              {/* Upload Logo du restaurant */}
              <div className="pt-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  {t("logoLabel")}
                </label>
                <div className="flex items-center gap-4">
                  {logoPreview ? (
                    <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-chopchop-red shadow-sm group">
                      <Image
                        src={logoPreview}
                        alt="Logo Preview"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setLogoFile(null);
                          setLogoPreview(null);
                        }}
                        className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity"
                        title={t("changeFile")}
                      >
                        <X size={20} />
                      </button>
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center text-gray-400 bg-gray-50 dark:bg-gray-900">
                      <ImageIcon size={28} />
                    </div>
                  )}

                  <label className="flex-1 border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-chopchop-red rounded-xl p-4 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => handleLogoChange(e.target.files?.[0])}
                    />
                    <UploadCloud className="mx-auto mb-1 text-chopchop-red" size={22} />
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">
                      {logoFile ? (
                        <span className="text-chopchop-red font-semibold">{logoFile.name}</span>
                      ) : (
                        t("logoUploadPlaceholder")
                      )}
                    </p>
                    <span className="text-[10px] text-gray-400">PNG, JPG ou WebP (max 10MB)</span>
                  </label>
                </div>
              </div>

              {/* Upload Photo de couverture (optionnel) */}
              <div className="pt-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  {t("coverLabel")}
                </label>
                {coverPreview ? (
                  <div className="relative w-full h-32 rounded-xl overflow-hidden border-2 border-gray-200 dark:border-gray-700 group">
                    <Image
                      src={coverPreview}
                      alt="Cover Preview"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setCoverFile(null);
                        setCoverPreview(null);
                      }}
                      className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black text-white rounded-full transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <label className="block border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-chopchop-red rounded-xl p-4 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => handleCoverChange(e.target.files?.[0])}
                    />
                    <ImageIcon className="mx-auto mb-1 text-gray-400" size={22} />
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">
                      {t("coverUploadPlaceholder")}
                    </p>
                    <span className="text-[10px] text-gray-400">Bannière 16:9 recommandée</span>
                  </label>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                    {t("addressLabel")}
                  </label>
                  <button
                    type="button"
                    onClick={() => setMapPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-chopchop-red hover:underline cursor-pointer"
                  >
                    <MapPin size={14} />
                    Pointer sur la carte
                  </button>
                </div>
                <input
                  type="text"
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all"
                  placeholder="Rue des Jardins, Abidjan"
                />
                {formData.latitude != null && formData.longitude != null && (
                  <p className="mt-1.5 text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                    <CheckCircle size={13} />
                    <span>Position GPS capturée :</span>
                    <span className="font-mono font-medium">
                      {formData.latitude.toFixed(5)}, {formData.longitude.toFixed(5)}
                    </span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    {t("cityLabel")}
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all"
                    placeholder="Abidjan"
                  />
                </div>
                <CountrySelect
                  value={formData.country}
                  onChange={(c) => setFormData({ ...formData, country: c.code })}
                  label={t("countryLabel")}
                  required
                />
              </div>
            </div>
          )}

          {/* STEP 3: Documents légaux & R2 */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                {t("step3Title")}
              </h2>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  {t("registrationNumberLabel")}
                </label>
                <input
                  type="text"
                  name="registrationNumber"
                  required
                  value={formData.registrationNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all"
                  placeholder="CI-ABJ-2023-B-12345"
                />
              </div>

              {/* Document RCCM */}
              <div className="pt-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  {t("rccmDocumentLabel")}
                </label>
                <label className="block border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-chopchop-red rounded-xl p-5 text-center hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => setRccmFile(e.target.files?.[0] || null)}
                  />
                  {rccmFile ? (
                    <div className="flex items-center justify-center gap-2 text-chopchop-red">
                      <FileCheck size={24} />
                      <span className="font-semibold text-sm text-gray-900 dark:text-white truncate max-w-xs">
                        {rccmFile.name}
                      </span>
                    </div>
                  ) : (
                    <>
                      <FileText className="mx-auto mb-1 text-gray-400" size={24} />
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {t("fileUploadPlaceholder")} (PDF, JPG, PNG)
                      </p>
                    </>
                  )}
                </label>
              </div>

              {/* Pièce d'identité */}
              <div className="pt-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  {t("idDocumentLabel")}
                </label>
                <label className="block border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-chopchop-red rounded-xl p-5 text-center hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => setIdFile(e.target.files?.[0] || null)}
                  />
                  {idFile ? (
                    <div className="flex items-center justify-center gap-2 text-chopchop-red">
                      <FileCheck size={24} />
                      <span className="font-semibold text-sm text-gray-900 dark:text-white truncate max-w-xs">
                        {idFile.name}
                      </span>
                    </div>
                  ) : (
                    <>
                      <FileText className="mx-auto mb-1 text-gray-400" size={24} />
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {t("fileUploadPlaceholder")} (PDF, JPG, PNG)
                      </p>
                    </>
                  )}
                </label>
              </div>

              <div className="flex items-start gap-3 pt-4">
                <input
                  type="checkbox"
                  required
                  className="mt-1 w-4 h-4 text-chopchop-red border-gray-300 rounded focus:ring-chopchop-red"
                />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {t("acceptTerms")}
                </p>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex gap-4 mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
            {step > 1 && (
              <button
                type="button"
                onClick={prevStep}
                disabled={isLoading}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <ArrowLeft size={18} /> {t("backButton")}
              </button>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl text-white font-bold transition-all shadow-button ${
                isLoading
                  ? "bg-red-400 cursor-wait"
                  : "bg-chopchop-red hover:bg-red-700 hover:-translate-y-0.5"
              }`}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  {statusMessage || t("processingButton")}
                </span>
              ) : step === 3 ? (
                t("submitButton")
              ) : (
                <>
                  {t("continueButton")} <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <p className="text-center mt-6 text-gray-500 dark:text-gray-400 text-sm">
        {t("alreadyPartner")}{" "}
        <Link href="/login" className="text-chopchop-red font-semibold hover:underline">
          {t("loginLink")}
        </Link>
      </p>

      <AddressPickerModal
        isOpen={mapPickerOpen}
        onClose={() => setMapPickerOpen(false)}
        initialLat={formData.latitude}
        initialLng={formData.longitude}
        initialAddress={formData.address}
        onSelectAddress={(loc) => {
          setFormData((prev) => ({
            ...prev,
            address: loc.address || prev.address,
            latitude: loc.lat,
            longitude: loc.lng,
          }));
        }}
      />
    </div>
  );
}
