"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ShoppingCart, MapPin, Star, Phone, Clock,
  Plus, Minus, Search, Utensils, Award, Users,
  CheckCircle, ArrowUpRight, CalendarDays, MessageCircle,
  CreditCard, Globe, Mail
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import SafeHtml from "@/components/ui/SafeHtml";
import { TemplateProps } from "./types";
import {
  getBusinessHours,
  getOpenStatus,
  getActivePaymentMethods,
  getCleanSocialLinks,
  getReservationConfig,
  hasTextContent,
  DAYS_ORDER,
  FacebookIcon,
  InstagramIcon,
  TwitterIcon
} from "./templateHelpers";

const RestaurantLocationMap = dynamic(() => import("@/components/maps/RestaurantLocationMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[420px] bg-[#1A1B1E] rounded-3xl flex items-center justify-center border border-white/5">
      <div className="w-8 h-8 border-3 border-[#EE5D36] border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

export default function TemplateModernBistro({
  restaurant,
  slug,
  activeCategory,
  setActiveCategory,
  displayedProducts,
  allProducts,
  selectedProduct,
  setSelectedProduct,
  openFaq,
  setOpenFaq,
  scrolled,
  themeColor,
  socialLinks,
  cartStore,
  cartCount,
}: TemplateProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [bookingGuests, setBookingGuests] = useState("2");
  const [bookingDate, setBookingDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [bookingTime, setBookingTime] = useState("19:30");

  const accentColor = themeColor && themeColor !== "#E8181B" ? themeColor : "#EE5D36";

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" });
  };

  // Extract restaurant actual configurations
  const businessHours = getBusinessHours(restaurant.settings);
  const openStatus = getOpenStatus(restaurant.settings);
  const activePayments = getActivePaymentMethods(restaurant.settings);
  const cleanSocial = getCleanSocialLinks(restaurant.settings?.socialLinks, socialLinks);
  const reservationConfig = getReservationConfig(restaurant);

  const rawPhone = cleanSocial.whatsapp || restaurant.phone || restaurant.owner?.phone || "";
  let cleanPhone = rawPhone.replace(/[^0-9]/g, "");
  if (cleanPhone.length === 10 && cleanPhone.startsWith("0")) cleanPhone = "225" + cleanPhone;

  // Filter products by search if query typed
  const filteredProducts = searchQuery.trim()
    ? displayedProducts.filter((p: any) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : displayedProducts;

  // Hero image: restaurant coverUrl or logoUrl
  const heroImage = restaurant.coverUrl || restaurant.logoUrl || null;

  return (
    <div className="min-h-screen bg-[#141518] text-[#F3F3F5] font-sans selection:bg-[#EE5D36] selection:text-white relative">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap');
        .font-brand { font-family: 'Plus Jakarta Sans', sans-serif; }
        .font-serif-title { font-family: 'Playfair Display', Georgia, serif; }
        
        .bg-grid-lines {
          background-image: linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
          background-size: 25% 100%;
        }
      `}</style>

      {/* Background architectural grid lines */}
      <div className="fixed inset-0 pointer-events-none bg-grid-lines z-0 opacity-60" />

      {/* Top Navigation Bar */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 font-brand ${
          scrolled
            ? "bg-[#141518]/95 backdrop-blur-md border-b border-white/5 py-3.5 shadow-2xl"
            : "bg-transparent py-6"
        }`}
      >
        <div className="w-full max-w-[1360px] mx-auto px-6 flex items-center justify-between">
          {/* Logo & Name */}
          <div className="flex items-center gap-3">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className="h-10 w-10 rounded-full object-cover border border-white/20 shadow-sm"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-extrabold text-lg shadow-md"
                style={{ backgroundColor: accentColor }}
              >
                {restaurant.name ? restaurant.name[0] : "C"}
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-white leading-tight">
                {restaurant.name}
              </span>
              {restaurant.speciality && (
                <span className="text-[10px] font-semibold tracking-wider uppercase text-gray-400">
                  {restaurant.speciality}
                </span>
              )}
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-gray-300">
            <button
              onClick={() => scrollTo("accueil")}
              className="hover:text-white transition-colors cursor-pointer"
              style={{ color: accentColor }}
            >
              Accueil
            </button>
            <button
              onClick={() => scrollTo("menu")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Menu
            </button>
            {reservationConfig.enabled && (
              <Link
                href={`/${slug}/reserver`}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Réservation
              </Link>
            )}
            <button
              onClick={() => scrollTo("apropos")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              À Propos
            </button>
            {restaurant.posts?.length > 0 && (
              <button
                onClick={() => scrollTo("blog")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Actualités
              </button>
            )}
            <button
              onClick={() => scrollTo("contact")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Horaires & Contact
            </button>
          </nav>

          {/* Right Controls: Search bar + Theme toggle + Cart */}
          <div className="flex items-center gap-3.5">
            <div className="hidden sm:flex items-center bg-[#1F2126] border border-white/10 rounded-full px-3.5 py-1.5 text-xs text-gray-300 focus-within:border-white/30 transition-all">
              <Search className="w-3.5 h-3.5 text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Rechercher un plat..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-xs text-white placeholder-gray-500 w-32 md:w-40"
              />
            </div>

            <div className="p-1 rounded-full bg-[#1F2126] border border-white/5">
              <ThemeToggle />
            </div>

            <Link
              href={`/${slug}/panier`}
              className="relative flex items-center justify-center p-2.5 rounded-full bg-[#1F2126] hover:bg-[#282A30] border border-white/10 text-white transition-transform hover:scale-105 cursor-pointer shadow-lg"
              aria-label="Voir le panier de commande"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow"
                  style={{ backgroundColor: accentColor }}
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 pt-28 md:pt-36">
        {/* HERO SECTION — Fully dynamic with restaurant's real parameters */}
        <section id="accueil" className="w-full max-w-[1360px] mx-auto px-6 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Restaurant Name, Speciality, Description, CTAs */}
            <div className="lg:col-span-6 pr-0 lg:pr-6">
              {restaurant.speciality && (
                <div
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-white mb-4 shadow-sm"
                  style={{ backgroundColor: accentColor }}
                >
                  <Utensils className="w-3.5 h-3.5" /> {restaurant.speciality}
                </div>
              )}

              <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-white tracking-tight leading-[1.08] mb-6">
                {restaurant.name}
              </h1>

              <div className="text-gray-300 text-base md:text-lg leading-relaxed mb-8 max-w-lg font-normal">
                {hasTextContent(restaurant.description) ? (
                  <SafeHtml html={restaurant.description} />
                ) : (
                  <p>
                    Bienvenue chez {restaurant.name}. Découvrez notre sélection de mets préparés avec soin et commandez directement en ligne.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => scrollTo("menu")}
                  className="text-white px-8 py-4 rounded-xl font-bold text-sm tracking-wide shadow-xl transition-all hover:brightness-110 hover:-translate-y-0.5 cursor-pointer uppercase flex items-center gap-2"
                  style={{ backgroundColor: accentColor }}
                >
                  Découvrir Le Menu
                </button>

                {reservationConfig.enabled && (
                  <Link
                    href={`/${slug}/reserver`}
                    className="px-6 py-4 rounded-xl bg-[#1F2126] hover:bg-[#282B32] border border-white/10 flex items-center gap-2 text-white font-bold text-sm uppercase tracking-wider transition-all hover:scale-105 cursor-pointer shadow-lg"
                    title="Réserver une table"
                  >
                    <CalendarDays className="w-4 h-4 text-gray-200" />
                    <span>Réserver Une Table</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Right Column: Real Cover Image + Real Info Card */}
            <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md sm:max-w-lg">
                
                {/* Restaurant Cover Banner / Visual */}
                <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-[#1F2126] shadow-2xl relative border border-white/10">
                  {heroImage ? (
                    <img
                      src={heroImage}
                      alt={restaurant.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#1F2126] to-[#121316]">
                      <Utensils className="w-16 h-16 text-gray-600 mb-4" />
                      <span className="text-2xl font-bold text-white mb-2">{restaurant.name}</span>
                      <span className="text-sm text-gray-400">{restaurant.city || "Abidjan"}, {restaurant.country || "Côte d'Ivoire"}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Overlapping Floating Real Status Card */}
                <div
                  className="absolute -bottom-6 -right-4 sm:-right-6 rounded-3xl p-5 text-white shadow-2xl w-64 border border-white/20 flex flex-col justify-between"
                  style={{ backgroundColor: accentColor }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] uppercase font-extrabold tracking-wider opacity-90">
                      Statut en direct
                    </span>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black ${
                        openStatus.isOpen ? "bg-emerald-500 text-white" : "bg-black/40 text-white/90"
                      }`}
                    >
                      {openStatus.isOpen ? "● Ouvert" : "○ Fermé"}
                    </span>
                  </div>

                  {openStatus.todayHours && (
                    <div className="text-xs font-semibold mb-2 opacity-95">
                      Aujourd'hui : {openStatus.todayHours}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-white/20 text-xs">
                    <span className="opacity-90">{restaurant.city || "Emplacement"}</span>
                    {restaurant.averageRating > 0 && (
                      <span className="flex items-center gap-1 font-bold">
                        <Star className="w-3.5 h-3.5 fill-yellow-300 text-yellow-300" />
                        {Number(restaurant.averageRating).toFixed(1)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* 3 REAL RESTAURANT PARAMETER HIGHLIGHTS (Opening, Payment, Order Mode) */}
        <section className="border-y border-white/5 py-12 bg-[#111214]/80">
          <div className="w-full max-w-[1360px] mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-white/5">
              
              {/* Highlight 1: Real Opening Hours */}
              <div className="flex flex-col items-center text-center px-4 pt-4 md:pt-0">
                <div
                  className="w-14 h-14 rounded-2xl bg-[#1C1E22] flex items-center justify-center mb-4 text-[#EE5D36]"
                  style={{ color: accentColor }}
                >
                  <Clock className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">Horaires de Service</h3>
                <p className="text-xs text-gray-400 max-w-xs leading-relaxed mb-3">
                  {openStatus.message}
                </p>
                <button
                  onClick={() => scrollTo("contact")}
                  className="text-xs uppercase font-extrabold tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                  style={{ color: accentColor }}
                >
                  Consulter le planning <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Highlight 2: Real Payment Methods Configured */}
              <div className="flex flex-col items-center text-center px-4 pt-4 md:pt-0">
                <div
                  className="w-14 h-14 rounded-2xl bg-[#1C1E22] flex items-center justify-center mb-4 text-[#EE5D36]"
                  style={{ color: accentColor }}
                >
                  <CreditCard className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">Paiements Acceptés</h3>
                <div className="flex flex-wrap justify-center gap-1.5 mb-3 max-w-xs">
                  {activePayments.length > 0 ? (
                    activePayments.slice(0, 4).map((m, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded-full bg-[#1C1E22] border border-white/10 text-[11px] text-gray-300">
                        {m}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-400">Paiement sécurisé en ligne & à la livraison</span>
                  )}
                </div>
                <button
                  onClick={() => scrollTo("contact")}
                  className="text-xs uppercase font-extrabold tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                  style={{ color: accentColor }}
                >
                  Voir les modalités <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Highlight 3: Real Reservation or Order Access */}
              <div className="flex flex-col items-center text-center px-4 pt-4 md:pt-0">
                <div
                  className="w-14 h-14 rounded-2xl bg-[#1C1E22] flex items-center justify-center mb-4 text-[#EE5D36]"
                  style={{ color: accentColor }}
                >
                  {reservationConfig.enabled ? <CalendarDays className="w-7 h-7" /> : <ShoppingCart className="w-7 h-7" />}
                </div>
                <h3 className="text-lg font-bold text-white mb-1">
                  {reservationConfig.enabled ? "Accueil & Réservation" : "Commande & Livraison"}
                </h3>
                <p className="text-xs text-gray-400 max-w-xs leading-relaxed mb-3">
                  {reservationConfig.enabled
                    ? "Réservation de table en ligne avec confirmation directe."
                    : "Commandez en ligne et faites-vous livrer ou emportez votre repas."}
                </p>
                {reservationConfig.enabled ? (
                  <Link
                    href={`/${slug}/reserver`}
                    className="text-xs uppercase font-extrabold tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                    style={{ color: accentColor }}
                  >
                    Réserver maintenant <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <button
                    onClick={() => scrollTo("menu")}
                    className="text-xs uppercase font-extrabold tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                    style={{ color: accentColor }}
                  >
                    Passer commande <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

            </div>
          </div>
        </section>

        {/* INLINE "BOOK A TABLE" STRIP — ONLY RENDERED IF RESERVATIONS ARE ENABLED IN SETTINGS */}
        {reservationConfig.enabled && (
          <section className="py-16">
            <div className="w-full max-w-[1360px] mx-auto px-6">
              <div className="text-center mb-8">
                <span className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1">
                  Accueil En Salle
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                  Réservez Votre Table
                </h2>
              </div>

              {/* The Booking Bar */}
              <div
                className="rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden"
                style={{ backgroundColor: accentColor }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
                  
                  {/* Person Select based on maxPartySize */}
                  <div className="bg-black/20 rounded-2xl px-4 py-3 border border-white/10">
                    <label className="text-[10px] font-extrabold uppercase tracking-wider block opacity-75 mb-1">
                      Nombre d'invités
                    </label>
                    <select
                      value={bookingGuests}
                      onChange={(e) => setBookingGuests(e.target.value)}
                      className="w-full bg-transparent text-white font-bold text-sm outline-none cursor-pointer"
                    >
                      {Array.from(
                        { length: Math.min(reservationConfig.maxPartySize || 10, 20) },
                        (_, i) => i + 1
                      ).map((n) => (
                        <option key={n} value={String(n)} className="text-black">
                          {n} {n === 1 ? "personne" : "personnes"}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date Select */}
                  <div className="bg-black/20 rounded-2xl px-4 py-3 border border-white/10">
                    <label className="text-[10px] font-extrabold uppercase tracking-wider block opacity-75 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full bg-transparent text-white font-bold text-sm outline-none cursor-pointer"
                    />
                  </div>

                  {/* Time Select */}
                  <div className="bg-black/20 rounded-2xl px-4 py-3 border border-white/10">
                    <label className="text-[10px] font-extrabold uppercase tracking-wider block opacity-75 mb-1">
                      Heure
                    </label>
                    <select
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full bg-transparent text-white font-bold text-sm outline-none cursor-pointer"
                    >
                      <option value="12:00" className="text-black">12:00</option>
                      <option value="12:30" className="text-black">12:30</option>
                      <option value="13:00" className="text-black">13:00</option>
                      <option value="19:00" className="text-black">19:00</option>
                      <option value="19:30" className="text-black">19:30</option>
                      <option value="20:00" className="text-black">20:00</option>
                      <option value="20:30" className="text-black">20:30</option>
                      <option value="21:00" className="text-black">21:00</option>
                    </select>
                  </div>

                  {/* Submit Action */}
                  <div>
                    <Link
                      href={`/${slug}/reserver?date=${bookingDate}&time=${bookingTime}&guests=${encodeURIComponent(bookingGuests)}`}
                      className="w-full py-4 bg-white text-black font-extrabold text-sm uppercase tracking-wider rounded-2xl hover:bg-gray-100 transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CalendarDays className="w-4 h-4 text-[#EE5D36]" style={{ color: accentColor }} />
                      Confirmer Ma Table
                    </Link>
                  </div>

                </div>
              </div>
            </div>
          </section>
        )}

        {/* RESTAURANT ABOUT SECTION (Only real description & branding) */}
        <section id="apropos" className="py-20 border-t border-white/5 bg-[#101113]">
          <div className="w-full max-w-[1360px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              {/* Left: Real Logo & Cover Presentation */}
              <div className="lg:col-span-5 flex flex-col items-center sm:items-start">
                <div className="relative w-full max-w-md aspect-video sm:aspect-square rounded-3xl overflow-hidden bg-[#1F2126] border border-white/10 shadow-2xl flex items-center justify-center">
                  {restaurant.coverUrl ? (
                    <img
                      src={restaurant.coverUrl}
                      alt={restaurant.name}
                      className="w-full h-full object-cover"
                    />
                  ) : restaurant.logoUrl ? (
                    <img
                      src={restaurant.logoUrl}
                      alt={restaurant.name}
                      className="w-40 h-40 object-contain rounded-2xl"
                    />
                  ) : (
                    <div className="text-center p-8">
                      <Utensils className="w-16 h-16 text-gray-500 mx-auto mb-3" />
                      <p className="text-lg font-bold text-white">{restaurant.name}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Story Details & Parameters */}
              <div className="lg:col-span-7 pl-0 lg:pl-6">
                <span className="text-xs font-bold uppercase tracking-widest block mb-2" style={{ color: accentColor }}>
                  À Propos de Nous
                </span>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight mb-6">
                  {restaurant.name}
                </h2>
                <div className="text-gray-300 text-base leading-relaxed mb-8">
                  {hasTextContent(restaurant.description) ? (
                    <SafeHtml html={restaurant.description} />
                  ) : (
                    <p>
                      {restaurant.name} vous accueille à {restaurant.city || "Abidjan"}. Nous mettons tout notre savoir-faire au service de vos envies gourmandes.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                  <div className="p-4 rounded-2xl bg-[#17181C] border border-white/5">
                    <div className="flex items-center gap-3 mb-1">
                      <MapPin className="w-4 h-4 text-[#EE5D36]" style={{ color: accentColor }} />
                      <h4 className="font-bold text-white text-sm">Adresse</h4>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      {restaurant.address || "Adresse en cours de mise à jour"}, {restaurant.city}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#17181C] border border-white/5">
                    <div className="flex items-center gap-3 mb-1">
                      <Phone className="w-4 h-4 text-[#EE5D36]" style={{ color: accentColor }} />
                      <h4 className="font-bold text-white text-sm">Contact Direct</h4>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      {rawPhone || "Non renseigné"}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => scrollTo("menu")}
                  className="px-8 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white transition-all hover:brightness-110 cursor-pointer shadow-lg"
                  style={{ backgroundColor: accentColor }}
                >
                  Consulter La Carte
                </button>
              </div>

            </div>
          </div>
        </section>

        {/* POSTS / ARTICLES SECTION — ONLY SHOWN IF RESTAURANT HAS POSTS */}
        {restaurant.posts && restaurant.posts.length > 0 && (
          <section id="blog" className="py-20 border-t border-white/5 bg-[#141518]">
            <div className="w-full max-w-[1360px] mx-auto px-6">
              <div className="text-center mb-12">
                <span className="text-xs font-bold uppercase tracking-widest block mb-2" style={{ color: accentColor }}>
                  Actualités
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                  Les Nouvelles de la Maison
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {restaurant.posts.map((post: any) => (
                  <div key={post.id} className="bg-[#18191D] border border-white/5 rounded-2xl overflow-hidden flex flex-col">
                    {post.coverUrl && (
                      <div className="h-44 overflow-hidden">
                        <img src={post.coverUrl} alt={post.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-white text-base mb-2">{post.title}</h3>
                        <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed mb-4">{post.summary || post.content}</p>
                      </div>
                      <Link
                        href={`/${slug}/posts/${post.slug || post.id}`}
                        className="text-xs font-bold uppercase tracking-wider flex items-center gap-1"
                        style={{ color: accentColor }}
                      >
                        Lire l'article <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* THE MENU SECTION */}
        <section id="menu" className="py-24">
          <div className="w-full max-w-[1360px] mx-auto px-6">
            <div className="text-center mb-12">
              <span className="text-xs font-bold uppercase tracking-widest block mb-2" style={{ color: accentColor }}>
                Notre Carte
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white">
                Nos Plats & Spécialités
              </h2>
            </div>

            {/* Circular Category Filter Pills */}
            <div className="flex justify-center items-center gap-3 flex-wrap mb-14">
              <button
                onClick={() => setActiveCategory("all")}
                className={`px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  activeCategory === "all"
                    ? "text-white shadow-lg"
                    : "bg-[#1C1E22] text-gray-400 hover:text-white border border-white/5"
                }`}
                style={activeCategory === "all" ? { backgroundColor: accentColor } : {}}
              >
                Tous ({allProducts.length})
              </button>
              {restaurant.categories?.map((cat: any) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                    activeCategory === cat.id
                      ? "text-white shadow-lg"
                      : "bg-[#1C1E22] text-gray-400 hover:text-white border border-white/5"
                  }`}
                  style={activeCategory === cat.id ? { backgroundColor: accentColor } : {}}
                >
                  {cat.name} ({cat.products.length})
                </button>
              ))}
            </div>

            {/* 2-Column Menu Items Grid */}
            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center border border-white/5 rounded-3xl bg-[#17181C] max-w-lg mx-auto">
                <Utensils className="w-10 h-10 text-gray-500 mx-auto mb-3" />
                <p className="text-white font-bold text-lg">Aucun plat disponible</p>
                <p className="text-gray-400 text-xs mt-1">La carte est en cours de mise à jour.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredProducts.map((product: any) => {
                  const cartItem = cartStore.items.find((i: any) => i.id === product.id);

                  return (
                    <div
                      key={product.id}
                      className="bg-[#18191D] border border-white/5 hover:border-white/15 rounded-2xl p-4 sm:p-5 transition-all flex items-center gap-4 sm:gap-5 group hover:bg-[#1E1F24]"
                    >
                      {/* Dish Thumbnail */}
                      <div
                        onClick={() => setSelectedProduct(product)}
                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-black shrink-0 relative cursor-pointer border border-white/10"
                      >
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                            Plat
                          </div>
                        )}
                      </div>

                      {/* Dish Info */}
                      <div className="flex-1 min-w-0">
                        <h3
                          onClick={() => setSelectedProduct(product)}
                          className="font-extrabold text-base sm:text-lg text-white group-hover:text-[#EE5D36] transition-colors truncate cursor-pointer mb-1"
                          style={{ color: undefined }}
                        >
                          {product.name}
                        </h3>

                        <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-2 font-normal">
                          {product.description || "Ingrédients frais préparés à la commande."}
                        </p>

                        <div className="flex items-center justify-between pt-1">
                          <span className="font-extrabold text-base sm:text-lg text-[#EE5D36]" style={{ color: accentColor }}>
                            {product.basePrice} FCFA
                          </span>

                          {/* Quick Add or Stepper */}
                          {!cartItem ? (
                            <button
                              onClick={() =>
                                cartStore.addItem({
                                  id: product.id,
                                  name: product.name,
                                  price: Number(product.basePrice),
                                  image: product.imageUrl,
                                  restaurantId: restaurant.id,
                                  restaurantName: restaurant.name,
                                  qty: 1,
                                })
                              }
                              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#26282E] hover:bg-white text-white hover:text-black transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                            >
                              <Plus className="w-3.5 h-3.5" /> Ajouter
                            </button>
                          ) : (
                            <div
                              className="flex items-center gap-2 text-white px-2.5 py-1 rounded-xl text-xs font-bold shadow-md"
                              style={{ backgroundColor: accentColor }}
                            >
                              <button
                                onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)}
                                className="w-5 h-5 flex items-center justify-center hover:bg-black/20 rounded-md cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-black">{cartItem.qty}</span>
                              <button
                                onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
                                className="w-5 h-5 flex items-center justify-center hover:bg-black/20 rounded-md cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* REAL METRICS (Dishes Count, Categories Count, City, Rating if exists) */}
        <section className="border-y border-white/5 py-12 bg-[#111214]">
          <div className="w-full max-w-[1360px] mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-white/5">
              
              <div className="flex flex-col items-center text-center px-4">
                <Utensils className="w-7 h-7 mb-2" style={{ color: accentColor }} />
                <div className="text-2xl sm:text-3xl font-extrabold text-white mb-0.5">{allProducts.length}</div>
                <div className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Plats à la carte</div>
              </div>

              <div className="flex flex-col items-center text-center px-4">
                <Users className="w-7 h-7 mb-2" style={{ color: accentColor }} />
                <div className="text-2xl sm:text-3xl font-extrabold text-white mb-0.5">{restaurant.categories?.length || 0}</div>
                <div className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Catégories</div>
              </div>

              <div className="flex flex-col items-center text-center px-4">
                <MapPin className="w-7 h-7 mb-2" style={{ color: accentColor }} />
                <div className="text-2xl sm:text-3xl font-extrabold text-white mb-0.5">{restaurant.city || "Abidjan"}</div>
                <div className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Emplacement</div>
              </div>

              <div className="flex flex-col items-center text-center px-4">
                <Award className="w-7 h-7 mb-2" style={{ color: accentColor }} />
                <div className="text-2xl sm:text-3xl font-extrabold text-white mb-0.5">
                  {restaurant.averageRating > 0 ? `★ ${Number(restaurant.averageRating).toFixed(1)}` : "100%"}
                </div>
                <div className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
                  {restaurant.averageRating > 0 ? "Avis clients" : "Authenticité"}
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* REAL LOCATION, OPENING HOURS TABLE & PAYMENT METHODS SECTION */}
        <section id="contact" className="py-20 bg-[#141518]">
          <div className="w-full max-w-[1360px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest block mb-2" style={{ color: accentColor }}>
                  Informations Pratiques
                </span>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-8">
                  Coordonnées & Horaires
                </h2>

                <div className="space-y-6">
                  {/* Address */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#1F2126] flex items-center justify-center shrink-0 border border-white/5">
                      <MapPin className="w-5 h-5" style={{ color: accentColor }} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white mb-1">Adresse</h4>
                      <p className="text-gray-300 text-sm">{restaurant.address || "Adresse non spécifiée"}</p>
                      <p className="text-gray-500 text-xs">{restaurant.city}, {restaurant.country}</p>
                    </div>
                  </div>

                  {/* Real Weekly Schedule Table */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#1F2126] flex items-center justify-center shrink-0 border border-white/5">
                      <Clock className="w-5 h-5" style={{ color: accentColor }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-base font-bold text-white">Horaires de la semaine</h4>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                            openStatus.isOpen ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-red-500/20 text-red-400 border border-red-500/30"
                          }`}
                        >
                          {openStatus.isOpen ? "Ouvert" : "Fermé"}
                        </span>
                      </div>

                      {businessHours.length > 0 ? (
                        <div className="bg-[#191A1E] rounded-xl p-3 border border-white/5 space-y-1.5 text-xs">
                          {businessHours.map((bh, idx) => (
                            <div key={idx} className="flex justify-between items-center py-0.5 border-b border-white/5 last:border-none">
                              <span className="font-semibold text-gray-300">{bh.day}</span>
                              <span className={bh.active ? "text-gray-200" : "text-gray-500 italic"}>
                                {bh.active ? `${bh.open} - ${bh.close}` : "Fermé"}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-300 text-sm">Ouvert tous les jours aux heures de service habituelles.</p>
                      )}
                    </div>
                  </div>

                  {/* Real Active Payment Methods */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#1F2126] flex items-center justify-center shrink-0 border border-white/5">
                      <CreditCard className="w-5 h-5" style={{ color: accentColor }} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white mb-2">Paiements acceptés</h4>
                      <div className="flex flex-wrap gap-2">
                        {activePayments.length > 0 ? (
                          activePayments.map((method, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 rounded-lg bg-[#1F2126] border border-white/10 text-xs font-semibold text-gray-200"
                            >
                              {method}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-400 text-xs">Mobile Money & Espèces</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Phone & Direct Contact */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#1F2126] flex items-center justify-center shrink-0 border border-white/5">
                      <Phone className="w-5 h-5" style={{ color: accentColor }} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white mb-1">Téléphone & Commandes</h4>
                      <p className="text-gray-300 text-sm">{rawPhone || "Non renseigné"}</p>
                      {restaurant.email && (
                        <p className="text-gray-500 text-xs mt-0.5 flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {restaurant.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Real Social Links */}
                  {(cleanSocial.facebook || cleanSocial.instagram || cleanSocial.twitter || cleanSocial.tiktok) && (
                    <div className="pt-2 flex items-center gap-3">
                      <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Suivez-nous :</span>
                      {cleanSocial.facebook && (
                        <a
                          href={cleanSocial.facebook.startsWith("http") ? cleanSocial.facebook : `https://${cleanSocial.facebook}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full bg-[#1F2126] hover:bg-[#282B32] border border-white/10 flex items-center justify-center text-white transition-all hover:scale-110"
                          title="Facebook"
                        >
                          <FacebookIcon className="w-4 h-4" />
                        </a>
                      )}
                      {cleanSocial.instagram && (
                        <a
                          href={cleanSocial.instagram.startsWith("http") ? cleanSocial.instagram : `https://instagram.com/${cleanSocial.instagram.replace('@', '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full bg-[#1F2126] hover:bg-[#282B32] border border-white/10 flex items-center justify-center text-white transition-all hover:scale-110"
                          title="Instagram"
                        >
                          <InstagramIcon className="w-4 h-4" />
                        </a>
                      )}
                      {cleanSocial.twitter && (
                        <a
                          href={cleanSocial.twitter.startsWith("http") ? cleanSocial.twitter : `https://twitter.com/${cleanSocial.twitter.replace('@', '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full bg-[#1F2126] hover:bg-[#282B32] border border-white/10 flex items-center justify-center text-white transition-all hover:scale-110"
                          title="Twitter / X"
                        >
                          <TwitterIcon className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  )}

                </div>
              </div>

              {/* Real Map Coordinates */}
              <div className="min-h-[420px] rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative">
                <RestaurantLocationMap
                  name={restaurant.name}
                  address={restaurant.address}
                  city={restaurant.city}
                  latitude={restaurant.latitude}
                  longitude={restaurant.longitude}
                  themeColor={accentColor}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 bg-black text-center border-t border-white/5 text-gray-400 text-xs font-brand">
          <p className="mb-4">
            &copy; {new Date().getFullYear()} <strong className="text-white">{restaurant.name}</strong> &bull; Propulsé par{" "}
            <Link href="/" className="text-white hover:underline font-bold">
              ChopChop
            </Link>
          </p>
          <div className="max-w-md mx-auto px-5 pt-4 border-t border-white/5 flex items-center justify-center gap-6">
            <Link
              href={`/${slug}/legal/mentions`}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Mentions Légales
            </Link>
            <span className="text-gray-700">&bull;</span>
            <Link
              href={`/${slug}/legal/privacy`}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Politique de Confidentialité
            </Link>
          </div>
        </footer>
      </main>

      {/* Floating WhatsApp Quick Action if phone exists */}
      {cleanPhone && (
        <a
          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
            `Bonjour *${restaurant.name}*, je consulte votre carte sur ChopChop et j'aimerais avoir des informations.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 text-white px-4 py-3 rounded-full shadow-2xl hover:scale-105 transition-all cursor-pointer font-bold text-xs"
          style={{ backgroundColor: "#25D366" }}
          title="Discuter sur WhatsApp"
        >
          <MessageCircle size={18} className="fill-white" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </div>
  );
}
