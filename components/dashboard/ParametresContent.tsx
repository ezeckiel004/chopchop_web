"use client";

import { useState, useEffect } from "react";
import { Save, Store, Clock, CreditCard, MapPin, CheckCircle } from "lucide-react";
import { api } from "@/lib/api";
import PhoneInput from "@/components/ui/PhoneInput";
import AddressPickerModal from "@/components/maps/AddressPickerModal";

export default function ParametresContent() {
  const [restaurantName, setRestaurantName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  const [mapPickerOpen, setMapPickerOpen] = useState(false);
  const [saved, setSaved] = useState(false);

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

  useEffect(() => {
    api.get<any>('/manager/settings')
      .then(data => {
        if (data.restaurant) {
          setRestaurantName(data.restaurant.name || "");
          setAddress(data.restaurant.address || "");
          setLatitude(data.restaurant.latitude != null ? Number(data.restaurant.latitude) : undefined);
          setLongitude(data.restaurant.longitude != null ? Number(data.restaurant.longitude) : undefined);
        }
        if (data.businessHours) {
          setHours(data.businessHours);
        }
        if (data.paymentMethods) {
          setPaymentMethods(data.paymentMethods);
        }
      })
      .catch(err => console.error("Error fetching settings", err));
  }, []);

  const handleSave = async () => {
    try {
      await api.put('/manager/settings', {
        name: restaurantName,
        address,
        latitude,
        longitude,
        businessHours: hours,
        paymentMethods
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error("Error saving settings", error);
    }
  };

  return (
    <div className="p-4 md:p-8 overflow-auto h-screen bg-gray-50 dark:bg-[#111111]">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <h1 className="font-['Barlow_Condensed'] font-black text-3xl md:text-4xl uppercase text-gray-900 dark:text-white tracking-tight">
          Paramètres
        </h1>
        <button
          id="params-save-btn"
          onClick={handleSave}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl font-['Inter'] font-bold text-sm text-white transition-all duration-300 shadow-[0_4px_14px_rgba(232,24,27,0.35)] hover:shadow-[0_6px_20px_rgba(232,24,27,0.4)] transform hover:-translate-y-0.5 ${
            saved ? "bg-emerald-500 shadow-emerald-500/30" : "bg-gradient-to-br from-[#E8181B] to-[#FF6B35]"
          }`}
        >
          <Save size={18} />
          {saved ? "Sauvegardé ✓" : "Sauvegarder"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 pb-12">
        <div className="flex flex-col gap-6 md:gap-8">
          {/* Restaurant info */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D] hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-red-50 rounded-xl">
                <Store size={22} className="text-[#E8181B]" />
              </div>
              <h2 className="font-['Inter'] font-bold text-lg text-gray-900 dark:text-white">
                Informations du restaurant
              </h2>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2 font-['Inter']">
                  Nom du restaurant
                </label>
                <input
                  id="params-name"
                  type="text"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm outline-none transition-colors focus:border-[#E8181B] bg-gray-50 dark:bg-[#111111] focus:bg-white text-gray-900 dark:text-white"
                />
              </div>

              <PhoneInput
                id="params-phone"
                value={phone}
                onChange={(fullPhone) => setPhone(fullPhone)}
                label="Téléphone"
              />

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-gray-600 dark:text-gray-400 font-['Inter']">
                    Adresse
                  </label>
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
                  id="params-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm outline-none transition-colors focus:border-[#E8181B] bg-gray-50 dark:bg-[#111111] focus:bg-white text-gray-900 dark:text-white"
                  placeholder="Ex: Rue des Jardins, Abidjan"
                />
                {latitude != null && longitude != null && (
                  <p className="mt-1.5 text-xs text-green-600 dark:text-green-400 flex items-center gap-1 font-['Inter']">
                    <CheckCircle size={13} />
                    <span>Position GPS :</span>
                    <span className="font-mono font-medium">
                      {Number(latitude).toFixed(5)}, {Number(longitude).toFixed(5)}
                    </span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D] hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-red-50 rounded-xl">
                <CreditCard size={22} className="text-[#E8181B]" />
              </div>
              <h2 className="font-['Inter'] font-bold text-lg text-gray-900 dark:text-white">
                Moyens de paiement
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {paymentMethods.map((method, idx) => (
                <label
                  key={method.name}
                  id={`payment-${idx}`}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer font-['Inter'] text-sm font-medium transition-all ${
                    method.active ? "border-[#E8181B] bg-red-50/50 text-[#E8181B]" : "border-gray-100 dark:border-[#2D2D2D] text-gray-700 dark:text-gray-300 hover:border-gray-200 dark:border-[#2D2D2D] hover:bg-gray-50 dark:bg-[#111111]"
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
                    className="w-4 h-4 accent-[#E8181B] rounded border-gray-300 dark:border-[#2D2D2D]"
                  />
                  {method.name}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Hours */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#2D2D2D] hover:shadow-md transition-shadow h-fit">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-red-50 rounded-xl">
              <Clock size={22} className="text-[#E8181B]" />
            </div>
            <h2 className="font-['Inter'] font-bold text-lg text-gray-900 dark:text-white">
              Horaires d'ouverture
            </h2>
          </div>
          <div className="flex flex-col gap-4">
            {hours.map((h, idx) => (
              <div key={h.day} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3 rounded-xl hover:bg-gray-50 dark:bg-[#111111] transition-colors">
                <div className="flex items-center gap-3 min-w-[120px]">
                  <input
                    type="checkbox"
                    id={`hours-active-${idx}`}
                    checked={h.active}
                    onChange={(e) => {
                      const updated = [...hours];
                      updated[idx] = { ...updated[idx], active: e.target.checked };
                      setHours(updated);
                    }}
                    className="w-5 h-5 accent-[#E8181B] cursor-pointer rounded border-gray-300 dark:border-[#2D2D2D]"
                  />
                  <span className={`font-medium text-sm font-['Inter'] ${h.active ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>
                    {h.day}
                  </span>
                </div>
                {h.active ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input 
                      type="time" 
                      id={`hours-open-${idx}`} 
                      value={h.open} 
                      onChange={(e) => { const u = [...hours]; u[idx] = { ...u[idx], open: e.target.value }; setHours(u); }} 
                      className="px-3 py-2 rounded-lg border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm outline-none focus:border-[#E8181B] text-gray-700 dark:text-gray-300 w-full"
                    />
                    <span className="text-gray-400 font-medium">à</span>
                    <input 
                      type="time" 
                      id={`hours-close-${idx}`} 
                      value={h.close} 
                      onChange={(e) => { const u = [...hours]; u[idx] = { ...u[idx], close: e.target.value }; setHours(u); }} 
                      className="px-3 py-2 rounded-lg border-2 border-gray-100 dark:border-[#2D2D2D] font-['Inter'] text-sm outline-none focus:border-[#E8181B] text-gray-700 dark:text-gray-300 w-full"
                    />
                  </div>
                ) : (
                  <div className="flex-1 px-3 py-2 bg-gray-50 dark:bg-[#111111] rounded-lg border-2 border-transparent">
                    <span className="text-sm text-gray-400 font-medium italic font-['Inter']">Fermé</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <AddressPickerModal
        isOpen={mapPickerOpen}
        onClose={() => setMapPickerOpen(false)}
        initialLat={latitude}
        initialLng={longitude}
        initialAddress={address}
        onSelectAddress={(loc) => {
          setAddress(loc.address || address);
          setLatitude(loc.lat);
          setLongitude(loc.lng);
        }}
      />
    </div>
  );
}
