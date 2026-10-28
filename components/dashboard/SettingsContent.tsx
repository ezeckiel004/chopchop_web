"use client";

import { useState, useEffect } from "react";
import { Save, Settings2, Link as LinkIcon, FileText, Palette, Type, Store, CreditCard, Clock, Trash2, CalendarDays, MapPin, CheckCircle, LayoutTemplate, ExternalLink, Sparkles, Check, Globe } from "lucide-react";
import { api } from "@/lib/api";
import dynamic from "next/dynamic";
import { Upload } from "lucide-react";
import CountrySelect from "@/components/ui/CountrySelect";
import AddressPickerModal from "@/components/maps/AddressPickerModal";
import { AVAILABLE_FONTS, getFontById } from "@/lib/fontRegistry";
import { useRestaurantStore } from "@/store/restaurant";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });
import "react-quill-new/dist/quill.snow.css";

export default function SettingsContent() {
  const [mapPickerOpen, setMapPickerOpen] = useState(false);
  const [selectedFontCategory, setSelectedFontCategory] = useState<string>("all");
  const [settings, setSettings] = useState<any>({
    name: "",
    description: "",
    address: "",
    city: "",
    country: "",
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
    logoUrl: "",
    coverUrl: "",
    themeColor: "#E8181B",
    fontFamily: "Inter",
    template: "modern-bistro",
    language: "fr",
    restaurantSlug: "",
    socialLinks: { facebook: "", instagram: "", twitter: "", tiktok: "" },
    legalMentions: "",
    privacyPolicy: "",
    speciality: "",
    registrationNumber: "",
    documentUrl: "",
    reservationsEnabled: false,
    tablesCount: 0,
    reservationSlotMinutes: 30,
    maxPartySize: 20,
  });
  
  const days = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  const [hours, setHours] = useState(
    days.map((day, i) => ({
      day,
      open: i < 5 ? "08:00" : "10:00",
      close: i < 5 ? "22:00" : "18:00",
      active: true,
    }))
  );

  const [paymentMethods, setPaymentMethods] = useState([
    { name: "Orange Money", active: true },
    { name: "MTN Mobile Money", active: true },
    { name: "Wave", active: true },
    { name: "Carte bancaire", active: false },
    { name: "Espèces", active: false },
    { name: "Moov Money", active: false },
  ]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);


  useEffect(() => {
    api.get<any>('/manager/settings')
    .then(data => {
      setSettings({
        name: data.restaurant?.name || "",
        description: data.restaurant?.description || "",
        address: data.restaurant?.address || "",
        city: data.restaurant?.city || "",
        country: data.restaurant?.country || "",
        latitude: data.restaurant?.latitude != null ? Number(data.restaurant.latitude) : undefined,
        longitude: data.restaurant?.longitude != null ? Number(data.restaurant.longitude) : undefined,
        logoUrl: data.restaurant?.logoUrl || "",
        coverUrl: data.restaurant?.coverUrl || "",
        speciality: data.restaurant?.speciality || "",
        registrationNumber: data.restaurant?.registrationNumber || "",
        documentUrl: data.restaurant?.documentUrl || "",
        themeColor: data.themeColor || "#E8181B",
        fontFamily: data.fontFamily || "Inter",
        template: data.template || data.socialLinks?.template || "modern-bistro",
        language: data.language || data.socialLinks?.language || "fr",
        restaurantSlug: data.restaurant?.slug || "",
        socialLinks: data.socialLinks || { facebook: "", instagram: "", twitter: "", tiktok: "" },
        legalMentions: data.legalMentions || "",
        privacyPolicy: data.privacyPolicy || "",
        reservationsEnabled: data.reservationsEnabled ?? false,
        tablesCount: data.tablesCount ?? 0,
        reservationSlotMinutes: data.reservationSlotMinutes ?? 30,
        maxPartySize: data.maxPartySize ?? 20,
      });
      if (data.businessHours) setHours(data.businessHours);
      if (data.paymentMethods) setPaymentMethods(data.paymentMethods);
      setLoading(false);
    });
  }, []);

  const handleSave = () => {
    setSaving(true);
    api.put('/manager/settings', {
      ...settings,
      template: settings.template || "modern-bistro",
      language: settings.language || "fr",
      businessHours: hours,
      paymentMethods: paymentMethods
    })
    .then(() => {
      setSaving(false);
      useRestaurantStore.getState().updateCurrentRestaurantSettings({
        themeColor: settings.themeColor,
        fontFamily: settings.fontFamily,
        template: settings.template,
        language: settings.language,
      });
      alert("Paramètres enregistrés avec succès !");
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'logoUrl' | 'coverUrl' | 'documentUrl') => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      const data = await api.upload<{ url: string }>('/upload', formData);
      if (data.url) {
        setSettings({ ...settings, [field]: data.url });
      }
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l'upload");
    }
  };

  if (loading) return <div className="p-8">Chargement...</div>;

  return (
    <div className="p-4 sm:p-8 max-w-5xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Settings2 className="text-[#E8181B]" /> Paramètres du Site
          </h1>
          <p className="text-gray-500">Personnalisez l'apparence et le contenu de votre page publique.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="btn-primary"
        >
          <Save className="w-5 h-5 mr-2" /> {saving ? "Enregistrement..." : "Enregistrer"}
        </button>
      </div>

      <div className="space-y-8">
        {/* Basic Info Section */}
        <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-[#2D2D2D]">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Store className="w-5 h-5 text-[#E8181B]" /> Informations Générales
          </h2>
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Nom du Restaurant</label>
                <input 
                  type="text" 
                  value={settings.name} 
                  onChange={e => setSettings({...settings, name: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea 
                  rows={4}
                  value={settings.description} 
                  onChange={e => setSettings({...settings, description: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3"
                  placeholder="Décrivez votre restaurant..."
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Spécialité (ex: Fast-food)</label>
                <input 
                  type="text" 
                  value={settings.speciality} 
                  onChange={e => setSettings({...settings, speciality: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Numéro d'immatriculation</label>
                <input 
                  type="text" 
                  value={settings.registrationNumber} 
                  onChange={e => setSettings({...settings, registrationNumber: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium">Adresse</label>
                  <button
                    type="button"
                    onClick={() => setMapPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8181B] hover:underline cursor-pointer"
                  >
                    <MapPin size={13} />
                    Pointer sur la carte
                  </button>
                </div>
                <input 
                  type="text" 
                  value={settings.address} 
                  onChange={e => setSettings({...settings, address: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3"
                  placeholder="Ex: Rue des Jardins, Abidjan"
                />
                {settings.latitude != null && settings.longitude != null && (
                  <p className="mt-1.5 text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                    <CheckCircle size={13} />
                    <span>Position GPS :</span>
                    <span className="font-mono font-medium">
                      {Number(settings.latitude).toFixed(5)}, {Number(settings.longitude).toFixed(5)}
                    </span>
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Ville</label>
                <input 
                  type="text" 
                  value={settings.city} 
                  onChange={e => setSettings({...settings, city: e.target.value})}
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3"
                />
              </div>
                <CountrySelect
                  value={settings.country}
                  onChange={(c) => setSettings({ ...settings, country: c.code })}
                  label="Pays"
                />
            </div>
          </div>
        </div>

        {/* Langue du Restaurant / Internationalisation */}
        <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-[#2D2D2D]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#E8181B]" /> Langue d'Affichage du Restaurant (Internationalisation)
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                Choisissez la langue de votre restaurant. Tous les contenus de vos templates (navigation, boutons, filtres, panier, horaires, avis) s'adapteront automatiquement.
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-red-50 dark:bg-red-950/40 text-[#E8181B] border border-red-200 dark:border-red-900 shrink-0">
              Actif : {settings.language === "en" ? "🇬🇧 English" : "🇫🇷 Français"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                id: "fr",
                flag: "🇫🇷",
                name: "Français",
                nativeName: "French",
                desc: "Tous les éléments fixes du template, le panier, les horaires et les boutons s'affichent en français (Recommandé pour Bénin, Côte d'Ivoire, Sénégal...).",
                badge: "Francophone",
              },
              {
                id: "en",
                flag: "🇬🇧",
                name: "English",
                nativeName: "Anglais",
                desc: "All static template elements, cart, opening hours, buttons and reservation forms will display in English (Recommended for Ghana, Nigeria, international guests...).",
                badge: "International / Anglophone",
              },
            ].map((lang) => {
              const isSelected = (settings.language || "fr") === lang.id;
              return (
                <div
                  key={lang.id}
                  onClick={() => setSettings({ ...settings, language: lang.id })}
                  className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "border-[#E8181B] bg-red-50/40 dark:bg-red-950/20 shadow-sm ring-2 ring-[#E8181B]/20"
                      : "border-gray-200 dark:border-[#2D2D2D] hover:border-gray-300 dark:hover:border-gray-700 bg-gray-50/50 dark:bg-black/30"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl">{lang.flag}</span>
                        <div>
                          <div className="font-extrabold text-base text-gray-900 dark:text-white">
                            {lang.name}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {lang.nativeName}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "border-[#E8181B] bg-[#E8181B] text-white"
                            : "border-gray-300 dark:border-gray-600"
                        }`}
                      >
                        {isSelected && <Check size={12} strokeWidth={3} />}
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">
                      {lang.desc}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-gray-200/60 dark:border-gray-800 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-gray-400 dark:text-gray-500">
                      {lang.badge}
                    </span>
                    {isSelected && (
                      <span className="text-xs font-bold text-[#E8181B] flex items-center gap-1">
                        <Check size={14} /> Sélectionné
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment & Hours Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Payment */}
          <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-[#2D2D2D]">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#E8181B]" /> Moyens de paiement
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {paymentMethods.map((method, idx) => (
                <label
                  key={method.name}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer text-sm font-medium transition-all ${
                    method.active ? "border-[#E8181B] bg-red-50 dark:bg-red-950/20 text-[#E8181B]" : "border-gray-100 dark:border-[#2D2D2D] text-gray-700 dark:text-gray-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={method.active}
                    onChange={(e) => {
                      const newMethods = [...paymentMethods];
                      newMethods[idx].active = e.target.checked;
                      setPaymentMethods(newMethods);
                    }}
                    className="w-4 h-4 accent-[#E8181B] rounded"
                  />
                  {method.name}
                </label>
              ))}
            </div>
          </div>

          {/* Hours */}
          <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-[#2D2D2D]">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#E8181B]" /> Horaires d'ouverture
            </h2>
            <div className="flex flex-col gap-4">
              {hours.map((h, idx) => (
                <div key={h.day} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  <div className="flex items-center gap-3 min-w-[120px]">
                    <input
                      type="checkbox"
                      checked={h.active}
                      onChange={(e) => {
                        const updated = [...hours];
                        updated[idx].active = e.target.checked;
                        setHours(updated);
                      }}
                      className="w-5 h-5 accent-[#E8181B] rounded"
                    />
                    <span className={`font-medium text-sm ${h.active ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>
                      {h.day}
                    </span>
                  </div>
                  {h.active ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input 
                        type="time" 
                        value={h.open} 
                        onChange={(e) => { const u = [...hours]; u[idx].open = e.target.value; setHours(u); }} 
                        className="px-3 py-2 rounded-lg border-2 border-gray-100 dark:border-[#2D2D2D] text-sm outline-none focus:border-[#E8181B] bg-transparent w-full"
                      />
                      <span className="text-gray-400">à</span>
                      <input 
                        type="time" 
                        value={h.close} 
                        onChange={(e) => { const u = [...hours]; u[idx].close = e.target.value; setHours(u); }} 
                        className="px-3 py-2 rounded-lg border-2 border-gray-100 dark:border-[#2D2D2D] text-sm outline-none focus:border-[#E8181B] bg-transparent w-full"
                      />
                    </div>
                  ) : (
                    <div className="flex-1 px-3 py-2 bg-gray-50 dark:bg-[#111111] rounded-lg border-2 border-transparent">
                      <span className="text-sm text-gray-400 italic">Fermé</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        
        {/* Templates Selection Section */}
        <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-[#2D2D2D] shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-[#2D2D2D]">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-white">
                <LayoutTemplate className="w-5 h-5 text-[#E8181B]" /> Template de votre Page Publique
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                Choisissez le design et l'atmosphère qui valorisent au mieux votre établissement et vos plats.
              </p>
            </div>
            {settings.restaurantSlug && (
              <a
                href={`/${settings.restaurantSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gray-100 dark:bg-[#252525] hover:bg-red-50 hover:text-[#E8181B] text-gray-700 dark:text-gray-300 transition-all cursor-pointer border border-transparent hover:border-[#E8181B]/30"
              >
                <span>Voir ma page en direct</span>
                <ExternalLink size={14} />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                id: "modern-bistro",
                name: "Immersif Noir & Moderne",
                tagline: "Hero plein écran immersif, typographie forte & grille épurée",
                badge: "Coup de Cœur",
                badgeStyle: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20",
                description: "Design immersif et contemporain avec couverture plein écran, navigation flottante en verre dépoli, filtrage par catégories sticky, et intégration complète des paramètres réels.",
                recommended: "Restaurants modernes, bistrots, lounges et tables tendances.",
                colors: ["#0C0F12", "#0E7C86", "#F5F7F8"],
                font: "Bricolage Grotesque / DM Sans",
                accent: "#0E7C86",
              },
              {
                id: "gourmet-luxe",
                name: "Pop Gourmand & Dynamique",
                tagline: "Stickers punchy, typographie Unbounded & jaune soleil",
                badge: "Pop & Vibrant",
                badgeStyle: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
                description: "Design néo-brutaliste chaleureux, ombres franches, badges stickers jaunes et mise en avant ultra-dynamique des plats et réservations.",
                recommended: "Bistrots branchés, pizzerias modernes, cantines gourmandes, cafés & brunchs.",
                colors: ["#F7F7F2", "#FFD84D", "#15803D"],
                font: "Unbounded / Figtree",
                accent: "#FFD84D",
              },
              {
                id: "street-bold",
                name: "Carte Bistrot & Brasserie",
                tagline: "Bordeaux noble, typographie Gloock & esprit carte imprimée",
                badge: "Bistrot Authentique",
                badgeStyle: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
                description: "Mise en page éditoriale raffinée en 2 colonnes avec panneau identité immersif, points de conduite traditionnels et lecture fluide de la carte.",
                recommended: "Bistrots parisiens, brasseries traditionnelles, bars à vins, rôtisseries, restaurants de terroir.",
                colors: ["#9F1D3F", "#FBF7F8", "#1C1A1B"],
                font: "Gloock / Instrument Sans",
                accent: "#9F1D3F",
              },
              {
                id: "zen-minimal",
                name: "Minimaliste & Artisanal",
                tagline: "Épuré, serein & naturel",
                badge: "Épuré",
                badgeStyle: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
                description: "Teintes minérales douces, mise en valeur des ingrédients frais du jour, aération élégante et lecture apaisante.",
                recommended: "Salad bars, cafés de spécialité, sushis & japonais, cantines saines et bio.",
                colors: ["#FDFBF7", "#5E7153", "#2D2A26"],
                font: "Outfit / Humanist",
                accent: "#5E7153",
              },
            ].map((tmpl) => {
              const isSelected = (settings.template || "modern-bistro") === tmpl.id;
              return (
                <div
                  key={tmpl.id}
                  onClick={() => setSettings({ ...settings, template: tmpl.id })}
                  className={`relative rounded-2xl p-5 border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "border-[#E8181B] bg-red-50/40 dark:bg-red-950/20 shadow-md ring-2 ring-[#E8181B]/20"
                      : "border-gray-200 dark:border-[#2D2D2D] hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-[#1A1A1A]"
                  }`}
                >
                  <div>
                    {/* Header: Title + Badge + Radio */}
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-base text-gray-900 dark:text-white">
                          {tmpl.name}
                        </span>
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${tmpl.badgeStyle}`}>
                          {tmpl.badge}
                        </span>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "border-[#E8181B] bg-[#E8181B] text-white"
                            : "border-gray-300 dark:border-gray-600"
                        }`}
                      >
                        {isSelected && <Check size={12} strokeWidth={3} />}
                      </div>
                    </div>

                    <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2">
                      {tmpl.tagline}
                    </p>

                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-4">
                      {tmpl.description}
                    </p>

                    {/* Miniature Preview Wireframe Box */}
                    <div
                      className="rounded-xl p-3 mb-3 border text-[10px] overflow-hidden"
                      style={{
                        backgroundColor: tmpl.colors[0],
                        borderColor: tmpl.accent + "40",
                        color: tmpl.id === "zen-minimal" ? "#2D2A26" : "#FFFFFF",
                      }}
                    >
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 opacity-80">
                        <span className="font-bold tracking-wider uppercase text-[9px] truncate max-w-[150px]">
                          {settings.name || "Votre Restaurant"}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/20">Menu</span>
                      </div>
                      <div className="py-2 text-center opacity-90">
                        <div className="font-bold text-xs truncate">{tmpl.name}</div>
                        <div className="text-[9px] opacity-75">{tmpl.tagline}</div>
                      </div>
                      <div className="flex gap-1.5 pt-2 border-t border-white/10">
                        <div className="flex-1 h-3 rounded bg-white/15" />
                        <div className="w-8 h-3 rounded" style={{ backgroundColor: tmpl.accent }} />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-100 dark:border-[#2D2D2D] flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
                    <span className="truncate mr-2 font-medium">
                      🎯 <strong className="text-gray-700 dark:text-gray-300">Recommandé :</strong> {tmpl.recommended}
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-gray-100 dark:bg-black shrink-0">
                      {tmpl.font}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Documents & Design Section */}
        <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-[#2D2D2D]">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#E8181B]" /> Documents & Identité Visuelle
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Document Légal (PDF/Image)</label>
                <div className="flex items-center gap-4">
                  {settings.documentUrl ? (
                    <div className="flex items-center gap-3">
                      <a href={settings.documentUrl} target="_blank" rel="noopener noreferrer" className="text-[#E8181B] font-medium hover:underline text-sm border border-gray-200 dark:border-[#2D2D2D] p-2 rounded-lg bg-gray-50 dark:bg-[#111111]">
                        Voir le document
                      </a>
                      <button onClick={() => setSettings({...settings, documentUrl: ""})} className="bg-red-50 text-red-500 p-2 rounded-lg hover:bg-red-100 transition-colors" title="Supprimer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-24 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-400">Aucun</div>
                  )}
                  <div className="flex-1">
                    <label className="cursor-pointer bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] hover:bg-gray-100 dark:hover:bg-[#2D2D2D] text-sm px-4 py-2 rounded-xl flex items-center justify-center gap-2 transition-colors">
                      <Upload className="w-4 h-4" /> Importer
                      <input type="file" accept="image/*,.pdf" className="hidden" onClick={(e) => (e.target as any).value = null} onChange={e => handleFileUpload(e, 'documentUrl')} />
                    </label>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Logo du Restaurant</label>
                <div className="flex items-center gap-4">
                  {settings.logoUrl ? (
                    <div className="relative group">
                      <img src={settings.logoUrl} alt="Logo" className="w-16 h-16 rounded-xl object-cover border border-gray-200" />
                      <button onClick={() => setSettings({...settings, logoUrl: ""})} className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" title="Supprimer">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center text-xs text-gray-400">Aucun</div>
                  )}
                  <div className="flex-1">
                    <label className="cursor-pointer bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] hover:bg-gray-100 dark:hover:bg-[#2D2D2D] text-sm px-4 py-2 rounded-xl flex items-center justify-center gap-2 transition-colors">
                      <Upload className="w-4 h-4" /> Changer le logo
                      <input type="file" accept="image/*" className="hidden" onClick={(e) => (e.target as any).value = null} onChange={e => handleFileUpload(e, 'logoUrl')} />
                    </label>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Image de Couverture (Bannière)</label>
                <div className="flex flex-col gap-3">
                  {settings.coverUrl ? (
                    <div className="relative group">
                      <img src={settings.coverUrl} alt="Cover" className="w-full h-32 rounded-xl object-cover border border-gray-200" />
                      <button onClick={() => setSettings({...settings, coverUrl: ""})} className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg" title="Supprimer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-full h-32 rounded-xl bg-gray-100 flex items-center justify-center text-xs text-gray-400">Aucune couverture</div>
                  )}
                  <label className="cursor-pointer bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] hover:bg-gray-100 dark:hover:bg-[#2D2D2D] text-sm px-4 py-2 rounded-xl flex items-center justify-center gap-2 transition-colors">
                    <Upload className="w-4 h-4" /> Changer l'image de couverture
                    <input type="file" accept="image/*" className="hidden" onClick={(e) => (e.target as any).value = null} onChange={e => handleFileUpload(e, 'coverUrl')} />
                  </label>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Couleur Principale du Thème</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="color" 
                    value={settings.themeColor} 
                    onChange={e => {
                      const color = e.target.value;
                      setSettings({...settings, themeColor: color});
                      useRestaurantStore.getState().setThemeColor(color);
                    }}
                    className="w-12 h-12 rounded-xl cursor-pointer border-0 p-0 shadow-sm"
                  />
                  <input 
                    type="text" 
                    value={settings.themeColor} 
                    onChange={e => {
                      const color = e.target.value;
                      setSettings({...settings, themeColor: color});
                      if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
                        useRestaurantStore.getState().setThemeColor(color);
                      }
                    }}
                    className="bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3 uppercase font-mono flex-1 text-sm font-bold"
                  />
                </div>

                {/* Quick preset colors */}
                <div className="mt-3">
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">Nuances recommandées :</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { name: "Rouge ChopChop", hex: "#E8181B" },
                      { name: "Orange Braise", hex: "#FF6B35" },
                      { name: "Ambre & Or", hex: "#F59E0B" },
                      { name: "Vert Basilic", hex: "#10B981" },
                      { name: "Bleu Bistro", hex: "#2563EB" },
                      { name: "Violet Royal", hex: "#7C3AED" },
                      { name: "Rose Gourmand", hex: "#EC4899" },
                      { name: "Noir Chic", hex: "#1A1A1A" },
                    ].map((c) => {
                      const isSelected = settings.themeColor?.toLowerCase() === c.hex.toLowerCase();
                      return (
                        <button
                          key={c.hex}
                          type="button"
                          onClick={() => {
                            setSettings({ ...settings, themeColor: c.hex });
                            useRestaurantStore.getState().setThemeColor(c.hex);
                          }}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                            isSelected
                              ? "border-current shadow-sm scale-105"
                              : "border-gray-200 dark:border-[#2D2D2D] opacity-80 hover:opacity-100 hover:scale-102"
                          }`}
                          style={{ color: isSelected ? c.hex : undefined }}
                        >
                          <span className="w-3.5 h-3.5 rounded-full shrink-0 shadow-xs" style={{ backgroundColor: c.hex }} />
                          <span>{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Police Sélectionnée</label>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D]">
                  <Type className="w-5 h-5 text-[#E8181B] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-gray-900 dark:text-white truncate" style={{ fontFamily: getFontById(settings.fontFamily).family }}>
                      {getFontById(settings.fontFamily).name}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {getFontById(settings.fontFamily).tagline}
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-red-50 dark:bg-red-950/40 text-[#E8181B]">
                    {getFontById(settings.fontFamily).category}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Typography & Fonts Section */}
        <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-[#2D2D2D]">
          {/* Preload Google Fonts for live preview */}
          <style>{`
            ${AVAILABLE_FONTS.map(f => `@import url('${f.googleFontUrl}');`).join('\n')}
          `}</style>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Type className="w-5 h-5 text-[#E8181B]" /> Typographie & Polices ({AVAILABLE_FONTS.length} polices disponibles)
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                La police choisie habillera automatiquement les titres, menus et cartes de votre restaurant sur le template sélectionné.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-red-50 dark:bg-red-950/40 text-[#E8181B] border border-red-200 dark:border-red-900">
                Active : {getFontById(settings.fontFamily).name}
              </span>
            </div>
          </div>

          {/* Live Preview Card */}
          {(() => {
            const currentFont = getFontById(settings.fontFamily);
            return (
              <div className="rounded-2xl p-6 sm:p-8 mb-8 border-2 border-red-200/70 dark:border-red-950/60 bg-gradient-to-br from-red-50/30 via-white to-gray-50 dark:from-red-950/10 dark:via-[#161616] dark:to-[#111] shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#E8181B]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#E8181B]">
                      Aperçu en temps réel
                    </span>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white dark:bg-black border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300">
                    {currentFont.name} • {currentFont.category}
                  </span>
                </div>

                <div style={{ fontFamily: currentFont.family }}>
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 dark:text-white leading-[1.08] break-words mb-2">
                    {settings.name || "Le Nom de Votre Établissement"}
                  </div>
                  <div className="text-sm sm:text-base text-gray-600 dark:text-gray-300 italic mb-4">
                    « {settings.speciality ? `${settings.speciality} — ` : ""}Produits frais du jour, savoir-faire artisanal & carte d'exception »
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-700 dark:text-gray-300 pt-3 border-t border-gray-200 dark:border-gray-800 font-medium">
                    <span className="text-xs uppercase tracking-wider text-gray-400 font-bold">Exemples sur la carte :</span>
                    <span>Poulet braisé aux épices douces • 8 500 FCFA</span>
                    <span className="text-gray-300 dark:text-gray-700">•</span>
                    <span>Alloco croustillant & Dips • 3 000 FCFA</span>
                    <span className="text-gray-300 dark:text-gray-700">•</span>
                    <span>Bissap maison glacé • 1 500 FCFA</span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar text-xs font-semibold">
            {[
              { id: "all", label: "Toutes", count: AVAILABLE_FONTS.length },
              { id: "Sans-Serif", label: "Sans-Serif", count: AVAILABLE_FONTS.filter(f => f.category === "Sans-Serif").length },
              { id: "Serif", label: "Serif & Prestige", count: AVAILABLE_FONTS.filter(f => f.category === "Serif").length },
              { id: "Display / Titrage", label: "Display & Pop", count: AVAILABLE_FONTS.filter(f => f.category === "Display / Titrage").length },
              { id: "Condensed", label: "Condensed & Impact", count: AVAILABLE_FONTS.filter(f => f.category === "Condensed").length },
              { id: "Manuscrit", label: "Manuscrit & Fait-Maison", count: AVAILABLE_FONTS.filter(f => f.category === "Manuscrit").length },
            ].map(tab => {
              const active = selectedFontCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedFontCategory(tab.id)}
                  className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? "bg-[#E8181B] text-white shadow-sm"
                      : "bg-gray-100 dark:bg-black text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-neutral-800"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? "bg-white/20 text-white" : "bg-gray-200 dark:bg-neutral-800 text-gray-500"}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Fonts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {AVAILABLE_FONTS
              .filter(font => selectedFontCategory === "all" || font.category === selectedFontCategory)
              .map(font => {
                const isSelected = (settings.fontFamily || "Inter").toLowerCase() === font.id.toLowerCase();
                return (
                  <div
                    key={font.id}
                    onClick={() => setSettings({ ...settings, fontFamily: font.id })}
                    className={`relative rounded-2xl p-4 sm:p-5 border-2 transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "border-[#E8181B] bg-red-50/40 dark:bg-red-950/20 shadow-md ring-2 ring-[#E8181B]/20"
                        : "border-gray-200 dark:border-[#2D2D2D] hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-[#161616]"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <div className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                            <span>{font.name}</span>
                            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-gray-100 dark:bg-black text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-800">
                              {font.category}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{font.tagline}</div>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? "border-[#E8181B] bg-[#E8181B] text-white"
                              : "border-gray-300 dark:border-gray-600"
                          }`}
                        >
                          {isSelected && <Check size={12} strokeWidth={3} />}
                        </div>
                      </div>

                      {/* Font Specimen Box */}
                      <div
                        className="my-3 p-3.5 rounded-xl bg-gray-50 dark:bg-black border border-gray-100 dark:border-[#222]"
                        style={{ fontFamily: font.family }}
                      >
                        <div className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white truncate">
                          {settings.name || font.name}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-300 mt-1 truncate">
                          Carte du Jour & Spécialités
                        </div>
                        <div className="text-[11px] text-gray-400 dark:text-gray-500 mt-1 font-mono">
                          12 500 FCFA • À emporter
                        </div>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-gray-100 dark:border-[#262626] text-[11px] text-gray-500 dark:text-gray-400 truncate">
                      🎯 <strong className="text-gray-700 dark:text-gray-300">Idéal :</strong> {font.recommendedFor}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Reservations Section */}
        <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-[#2D2D2D]">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-[#E8181B]" /> Réservations
          </h2>
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.reservationsEnabled}
                onChange={(e) => setSettings({ ...settings, reservationsEnabled: e.target.checked })}
                className="w-5 h-5 rounded border-gray-300 text-[#E8181B] focus:ring-[#E8181B]"
              />
              <span className="font-medium text-gray-900 dark:text-white">Activer les réservations en ligne</span>
            </label>
            {settings.reservationsEnabled && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 pl-8">
                <div>
                  <label className="block text-sm font-medium mb-1">Nombre de tables</label>
                  <input
                    type="number"
                    min={1}
                    value={settings.tablesCount}
                    onChange={(e) => setSettings({ ...settings, tablesCount: Number(e.target.value) })}
                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Créneau (min)</label>
                  <input
                    type="number"
                    min={15}
                    step={15}
                    value={settings.reservationSlotMinutes}
                    onChange={(e) => setSettings({ ...settings, reservationSlotMinutes: Number(e.target.value) })}
                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Max convives/résa</label>
                  <input
                    type="number"
                    min={1}
                    value={settings.maxPartySize}
                    onChange={(e) => setSettings({ ...settings, maxPartySize: Number(e.target.value) })}
                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3 text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Social Links Section */}
        <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-[#2D2D2D]">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <LinkIcon className="w-5 h-5 text-[#E8181B]" /> Réseaux Sociaux
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {["facebook", "instagram", "twitter", "tiktok"].map((network) => (
              <div key={network}>
                <label className="block text-sm font-medium mb-1 capitalize">{network}</label>
                <input 
                  type="url" 
                  placeholder={`https://${network}.com/votre_page`}
                  value={settings.socialLinks[network] || ""} 
                  onChange={e => setSettings({
                    ...settings, 
                    socialLinks: { ...settings.socialLinks, [network]: e.target.value }
                  })}
                  className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Legal Mentions Section */}
        <div className="bg-white dark:bg-[#1A1A1A] p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-[#2D2D2D]">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#E8181B]" /> Pages Légales
          </h2>
          <div className="space-y-8">
            <div>
              <label className="block text-sm font-medium mb-2">Mentions Légales</label>
              <div className="bg-white dark:bg-[#1A1A1A] rounded-xl overflow-hidden border border-gray-200 dark:border-[#2D2D2D]">
                <ReactQuill 
                  theme="snow"
                  value={settings.legalMentions} 
                  onChange={val => setSettings({...settings, legalMentions: val})}
                  className="h-40 mb-12"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Politique de Confidentialité</label>
              <div className="bg-white dark:bg-[#1A1A1A] rounded-xl overflow-hidden border border-gray-200 dark:border-[#2D2D2D]">
                <ReactQuill 
                  theme="snow"
                  value={settings.privacyPolicy} 
                  onChange={val => setSettings({...settings, privacyPolicy: val})}
                  className="h-40 mb-12"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <AddressPickerModal
        isOpen={mapPickerOpen}
        onClose={() => setMapPickerOpen(false)}
        initialLat={settings.latitude ? Number(settings.latitude) : undefined}
        initialLng={settings.longitude ? Number(settings.longitude) : undefined}
        initialAddress={settings.address}
        onSelectAddress={(loc) => {
          setSettings((prev: any) => ({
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
