"use client";

import { useState, useEffect } from "react";
import { Save, Settings2, Link as LinkIcon, FileText, Palette, Type, Store, CreditCard, Clock, Trash2, CalendarDays, MapPin, CheckCircle } from "lucide-react";
import { api } from "@/lib/api";
import dynamic from "next/dynamic";
import { Upload } from "lucide-react";
import CountrySelect from "@/components/ui/CountrySelect";
import AddressPickerModal from "@/components/maps/AddressPickerModal";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });
import "react-quill-new/dist/quill.snow.css";

export default function SettingsContent() {
  const [mapPickerOpen, setMapPickerOpen] = useState(false);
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
      businessHours: hours,
      paymentMethods: paymentMethods
    })
    .then(() => {
      setSaving(false);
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
                    onChange={e => setSettings({...settings, themeColor: e.target.value})}
                    className="w-12 h-12 rounded-lg cursor-pointer border-0 p-0"
                  />
                  <input 
                    type="text" 
                    value={settings.themeColor} 
                    onChange={e => setSettings({...settings, themeColor: e.target.value})}
                    className="bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl px-4 py-3 uppercase font-mono flex-1"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Police (Font Family)</label>
                <div className="relative">
                  <Type className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <select 
                    value={settings.fontFamily}
                    onChange={e => setSettings({...settings, fontFamily: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#2D2D2D] rounded-xl pl-10 pr-4 py-3"
                  >
                    <option value="Inter">Inter (Moderne)</option>
                    <option value="Roboto">Roboto (Classique)</option>
                    <option value="Outfit">Outfit (Rond & Chaleureux)</option>
                    <option value="Playfair Display">Playfair Display (Élégant & Premium)</option>
                    <option value="Montserrat">Montserrat (Dynamique)</option>
                  </select>
                </div>
              </div>
            </div>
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
