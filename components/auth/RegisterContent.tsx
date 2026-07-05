"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Store, User, FileText, CheckCircle, ArrowRight, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useAuthStore, API_URL } from "@/store/auth";
import Image from "next/image";

const AVATAR_OPTIONS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Oliver",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Sophia",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Leo"
];

export default function RegisterContent() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  // Form State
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
    country: "CI", // default
    registrationNumber: "",
    avatarUrl: AVATAR_OPTIONS[0],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const nextStep = () => {
    if (step === 1) {
      if (formData.password !== formData.passwordConfirm) {
        alert("Les mots de passe ne correspondent pas !");
        return;
      }
      if (formData.password.length < 8) {
        alert("Le mot de passe doit contenir au moins 8 caractères.");
        return;
      }
    }
    setStep((s) => Math.min(s + 1, 3));
  };
  
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const register = useAuthStore((s) => s.register);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      nextStep();
      return;
    }
    setIsLoading(true);
    let idDocumentUrl = "";

    // Upload the document if a file was selected
    if (selectedFile) {
      try {
        const formData = new FormData();
        formData.append('file', selectedFile);

        const uploadRes = await fetch(`${API_URL}/upload`, {
          method: 'POST',
          body: formData,
        });

        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          idDocumentUrl = uploadData.url;
        } else {
          console.error("Erreur lors de l'upload du fichier");
        }
      } catch (err) {
        console.error("Failed to upload file", err);
      }
    }
    
    // Appel à l'API via le store avec le rôle MANAGER forcé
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
      avatarUrl: formData.avatarUrl,
      idDocumentUrl,
      role: "MANAGER"
    };

    const success = await register(payload);
    
    setIsLoading(false);
    if (success) {
      router.push("/login?registered=true");
    } else {
      alert("Une erreur est survenue lors de l'inscription. Vérifiez vos données.");
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto p-4 sm:p-8">
      {/* Header */}
      <div className="text-center mb-8">
        <Link href="/" className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-chopchop-red mb-4 hover:scale-105 transition-transform">
          <Store size={32} />
        </Link>
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white uppercase">
          Devenez Partenaire
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm sm:text-base">
          Rejoignez la révolution ChopChop et développez votre activité.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="flex justify-between items-center mb-8 relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 dark:bg-gray-800 rounded-full z-0"></div>
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-chopchop-red rounded-full z-0 transition-all duration-300"
          style={{ width: `${((step - 1) / 2) * 100}%` }}
        ></div>
        
        {[
          { num: 1, icon: User, label: "Responsable" },
          { num: 2, icon: Store, label: "Restaurant" },
          { num: 3, icon: FileText, label: "Documents" }
        ].map((s) => (
          <div key={s.num} className="relative z-10 flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${
              step >= s.num 
                ? "bg-chopchop-red text-white shadow-md shadow-red-500/20" 
                : "bg-white dark:bg-gray-800 text-gray-400 border-2 border-gray-200 dark:border-gray-700"
            }`}>
              {step > s.num ? <CheckCircle size={20} /> : <s.icon size={18} />}
            </div>
            <span className={`absolute -bottom-6 text-xs font-semibold whitespace-nowrap transition-colors duration-300 ${
              step >= s.num ? "text-gray-900 dark:text-white" : "text-gray-400"
            }`}>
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
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Informations du gérant</h2>
              
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Choisissez un avatar</label>
                <div className="flex gap-4 overflow-x-auto pb-2">
                  {AVATAR_OPTIONS.map((url, idx) => (
                    <div 
                      key={idx}
                      onClick={() => setFormData({ ...formData, avatarUrl: url })}
                      className={`relative w-16 h-16 rounded-full cursor-pointer overflow-hidden border-4 transition-all ${formData.avatarUrl === url ? 'border-chopchop-red scale-110 shadow-lg' : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600 scale-100'}`}
                    >
                      <Image src={url} alt={`Avatar ${idx + 1}`} fill className="object-cover" unoptimized />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Prénom</label>
                  <input type="text" name="firstName" required value={formData.firstName} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all" placeholder="John" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Nom</label>
                  <input type="text" name="lastName" required value={formData.lastName} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all" placeholder="Doe" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Email pro</label>
                <input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all" placeholder="contact@restaurant.com" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Téléphone</label>
                <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all" placeholder="+225 00 00 00 00 00" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Mot de passe</label>
                  <input type={showPassword ? "text" : "password"} name="password" required value={formData.password} onChange={handleChange} className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all" placeholder="••••••••" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-[34px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Confirmer mot de passe</label>
                  <input type={showPasswordConfirm ? "text" : "password"} name="passwordConfirm" required value={formData.passwordConfirm} onChange={handleChange} className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all" placeholder="••••••••" />
                  <button type="button" onClick={() => setShowPasswordConfirm(!showPasswordConfirm)} className="absolute right-3 top-[34px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                    {showPasswordConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Restaurant */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Détails de l'établissement</h2>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Nom du restaurant</label>
                <input type="text" name="restaurantName" required value={formData.restaurantName} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all" placeholder="Le Maquis de Babi" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Spécialité / Type de cuisine</label>
                <select name="cuisineType" required value={formData.cuisineType} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all">
                  <option value="">Sélectionnez...</option>
                  <option value="africaine">Cuisine Africaine</option>
                  <option value="fastfood">Fast-Food / Snack</option>
                  <option value="pizzeria">Pizzeria</option>
                  <option value="grillades">Grillades</option>
                  <option value="autre">Autre</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Adresse complète</label>
                <input type="text" name="address" required value={formData.address} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all" placeholder="Rue des Jardins, Abidjan" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Ville</label>
                  <input type="text" name="city" required value={formData.city} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all" placeholder="Abidjan" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Pays</label>
                  <select name="country" required value={formData.country} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all">
                    <option value="CI">Côte d'Ivoire (CI)</option>
                    <option value="SN">Sénégal (SN)</option>
                    <option value="BJ">Bénin (BJ)</option>
                    <option value="TG">Togo (TG)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Documents */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Vérification & Légal</h2>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Numéro d'immatriculation (RCCM, SIRET...)</label>
                <input type="text" name="registrationNumber" required value={formData.registrationNumber} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-chopchop-red/20 focus:border-chopchop-red transition-all" placeholder="CI-ABJ-2023-B-12345" />
              </div>
              
              <div className="pt-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Pièce d'identité du gérant (PDF, JPG)</label>
                <label className="block border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 text-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                  <input 
                    type="file" 
                    accept=".pdf,.jpg,.jpeg,.png" 
                    className="hidden" 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setFileName(file.name);
                        setSelectedFile(file);
                      }
                    }}
                  />
                  <FileText className={`mx-auto mb-2 ${fileName ? 'text-chopchop-red' : 'text-gray-400'}`} size={24} />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {fileName ? (
                      <span className="font-semibold text-gray-900 dark:text-white">{fileName}</span>
                    ) : (
                      "Cliquez pour importer un fichier"
                    )}
                  </p>
                </label>
              </div>

              <div className="flex items-start gap-3 pt-4">
                <input type="checkbox" required className="mt-1 w-4 h-4 text-chopchop-red border-gray-300 rounded focus:ring-chopchop-red" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  J'accepte les <a href="#" className="text-chopchop-red hover:underline font-medium">Conditions Générales d'Utilisation</a> et la politique de confidentialité de ChopChop.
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
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <ArrowLeft size={18} /> Retour
              </button>
            )}
            
            <button 
              type="submit"
              disabled={isLoading}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl text-white font-bold transition-all shadow-button ${
                isLoading ? "bg-red-400 cursor-wait" : "bg-chopchop-red hover:bg-red-700 hover:-translate-y-0.5"
              }`}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Traitement...
                </span>
              ) : step === 3 ? (
                "Soumettre mon inscription"
              ) : (
                <>Continuer <ArrowRight size={18} /></>
              )}
            </button>
          </div>
        </form>
      </div>

      <p className="text-center mt-6 text-gray-500 dark:text-gray-400 text-sm">
        Déjà partenaire ? <Link href="/login" className="text-chopchop-red font-semibold hover:underline">Connectez-vous</Link>
      </p>
    </div>
  );
}
