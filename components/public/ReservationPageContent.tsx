"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Calendar, Clock, Users, Phone, Mail, Check, Loader2, CalendarDays } from "lucide-react";
import { api } from "@/lib/api";

interface RestaurantData {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  settings?: { themeColor?: string; fontFamily?: string; reservationsEnabled?: boolean; tablesCount?: number; maxPartySize?: number };
}

interface TimeSlot {
  time: string;
  available: boolean;
}

export default function ReservationPageContent({ slug }: { slug: string }) {
  const [restaurant, setRestaurant] = useState<RestaurantData | null>(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState("");
  const [partySize, setPartySize] = useState(2);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(120);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const themeColor = restaurant?.settings?.themeColor || "#E8181B";
  const maxParty = restaurant?.settings?.maxPartySize || 20;

  useEffect(() => {
    api.get<any>(`/restaurants/${slug}`).then((data) => {
      setRestaurant(data);
      setLoading(false);
    });
  }, [slug]);

  useEffect(() => {
    if (!date) return;
    setLoadingSlots(true);
    setSelectedSlot("");
    api.get<any>(`/restaurants/${slug}/reservations/availability?date=${date}&partySize=${partySize}`)
      .then((data) => {
        setSlots(data.slots || []);
        setLoadingSlots(false);
      })
      .catch(() => {
        setSlots([]);
        setLoadingSlots(false);
      });
  }, [date, partySize, slug]);

  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = () => {
    if (!customerName || !customerPhone || !date || !selectedSlot) {
      setError("Veuillez remplir tous les champs obligatoires");
      return;
    }
    setError("");
    setIsSubmitting(true);

    api.post(`/restaurants/${slug}/reservations`, {
      customerName,
      customerPhone,
      customerEmail: customerEmail || undefined,
      partySize,
      reservationDate: date,
      reservationTime: selectedSlot,
      durationMinutes,
      specialRequests: specialRequests || undefined,
    }).then(() => {
      setIsSubmitting(false);
      setSuccess(true);
    }).catch((err: any) => {
      setIsSubmitting(false);
      setError(err?.message || "Erreur lors de la réservation");
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black">
        <p className="text-gray-500">Restaurant introuvable</p>
      </div>
    );
  }

  if (!restaurant.settings?.reservationsEnabled) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black px-4">
        <div className="text-center">
          <CalendarDays className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{restaurant.name}</h1>
          <p className="text-gray-500">Ce restaurant n&apos;accepte pas les réservations en ligne pour le moment.</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black px-4">
        <div className="bg-white dark:bg-[#1A1A1A] p-8 rounded-3xl border border-gray-200 dark:border-[#2D2D2D] max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: `${themeColor}20` }}>
            <Check className="w-8 h-8" style={{ color: themeColor }} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Réservation envoyée !</h2>
          <p className="text-gray-500 mb-6">
            Votre demande de réservation pour <strong>{partySize} convive{partySize > 1 ? "s" : ""}</strong> le{" "}
            <strong>{new Date(date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</strong> à{" "}
            <strong>{selectedSlot}</strong> a bien été enregistrée.
          </p>
          <p className="text-sm text-gray-400 mb-6">Vous recevrez une confirmation par téléphone sous peu.</p>
          <button
            onClick={() => { setSuccess(false); setCustomerName(""); setCustomerPhone(""); setCustomerEmail(""); setSpecialRequests(""); setDate(""); setSelectedSlot(""); }}
            className="w-full py-3 rounded-xl text-white font-semibold transition-colors"
            style={{ backgroundColor: themeColor }}
          >
            Nouvelle réservation
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black py-8 px-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-8">
          {restaurant.logoUrl && (
            <Image src={restaurant.logoUrl} alt={restaurant.name} width={48} height={48} className="rounded-xl object-cover" />
          )}
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{restaurant.name}</h1>
            <p className="text-sm text-gray-500">Réservation en ligne</p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl border border-gray-200 dark:border-[#2D2D2D] space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                <Calendar className="inline w-4 h-4 mr-1" /> Date *
              </label>
              <input
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-black text-gray-900 dark:text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                <Users className="inline w-4 h-4 mr-1" /> Convives *
              </label>
              <select
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-black text-gray-900 dark:text-white text-sm"
              >
                {Array.from({ length: maxParty }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n} convive{n > 1 ? "s" : ""}</option>
                ))}
              </select>
            </div>
          </div>

          {date && (
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                <Clock className="inline w-4 h-4 mr-1" /> Créneau horaire *
              </label>
              {loadingSlots ? (
                <div className="text-center py-4 text-gray-400 text-sm">Chargement des créneaux...</div>
              ) : slots.length === 0 ? (
                <p className="text-sm text-gray-400">Aucun créneau disponible pour cette date.</p>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {slots.map((slot) => (
                    <button
                      key={slot.time}
                      disabled={!slot.available}
                      onClick={() => setSelectedSlot(slot.time)}
                      className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                        !slot.available
                          ? "bg-gray-100 dark:bg-black/30 text-gray-300 cursor-not-allowed line-through"
                          : selectedSlot === slot.time
                          ? "text-white shadow-md"
                          : "bg-gray-100 dark:bg-black/50 text-gray-700 dark:text-gray-300 hover:ring-2"
                      }`}
                      style={selectedSlot === slot.time ? { backgroundColor: themeColor } : slot.available ? { ["--tw-ring-color" as string]: themeColor } : {}}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {selectedSlot && (
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Durée (minutes)</label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-black text-gray-900 dark:text-white text-sm"
              >
                <option value={60}>1 heure</option>
                <option value={90}>1h30</option>
                <option value={120}>2 heures</option>
                <option value={180}>3 heures</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Nom complet *</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Jean Dupont"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-black text-gray-900 dark:text-white text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                <Phone className="inline w-4 h-4 mr-1" /> Téléphone *
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+225 01 02 03 04"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-black text-gray-900 dark:text-white text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                <Mail className="inline w-4 h-4 mr-1" /> Email
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="jean@email.com"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-black text-gray-900 dark:text-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Demandes spéciales</label>
            <textarea
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="Allergies, anniversaire, chaise haute..."
              rows={2}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-black text-gray-900 dark:text-white text-sm resize-none"
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !selectedSlot || !customerName || !customerPhone}
            className="w-full py-3 rounded-xl text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{ backgroundColor: themeColor }}
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
            {isSubmitting ? "Réservation en cours..." : "Réserver"}
          </button>
        </div>
      </div>
    </div>
  );
}
