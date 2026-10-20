"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ShoppingCart, MapPin, Star, Phone, Clock,
  Plus, Minus, ChevronRight, MessageSquare, CalendarDays,
  MessageCircle, Search, Play, Utensils, Award, Users, HeartHandshake,
  CheckCircle, ArrowUpRight, Flame
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import SafeHtml from "@/components/ui/SafeHtml";
import { TemplateProps } from "./types";

const RestaurantLocationMap = dynamic(() => import("@/components/maps/RestaurantLocationMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[420px] bg-[#1A1B1E] rounded-3xl flex items-center justify-center border border-white/5">
      <div className="w-8 h-8 border-3 border-[#EE5D36] border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

function hasTextContent(html?: string): boolean {
  if (!html) return false;
  return html.replace(/<[^>]*>/g, "").trim().length > 0;
}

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
  const [bookingGuests, setBookingGuests] = useState("2 personnes");
  const [bookingDate, setBookingDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [bookingTime, setBookingTime] = useState("19:30");

  const accentColor = themeColor && themeColor !== "#E8181B" ? themeColor : "#EE5D36";

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" });
  };

  const rawPhone = socialLinks?.whatsapp || restaurant.phone || restaurant.owner?.phone || "";
  let cleanPhone = rawPhone.replace(/[^0-9]/g, "");
  if (cleanPhone.length === 10 && cleanPhone.startsWith("0")) cleanPhone = "225" + cleanPhone;

  // Filter products by search if query typed
  const filteredProducts = searchQuery.trim()
    ? displayedProducts.filter((p: any) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : displayedProducts;

  // Default chef photo if restaurant has no cover
  const heroImage = restaurant.coverUrl || "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1000&q=80";

  return (
    <div className="min-h-screen bg-[#141518] text-[#F3F3F5] font-sans selection:bg-[#EE5D36] selection:text-white relative">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap');
        .font-brand { font-family: 'Plus Jakarta Sans', sans-serif; }
        .font-serif-title { font-family: 'Playfair Display', Georgia, serif; }
        
        /* Subtle architectural vertical grid lines like t1.png */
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
          {/* Logo */}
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
                {restaurant.name[0]}
              </div>
            )}
            <span className="font-extrabold text-2xl tracking-tight text-white">
              {restaurant.name}
            </span>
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
            <Link
              href={`/${slug}/reserver`}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Réservation
            </Link>
            <button
              onClick={() => scrollTo("menu")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Menu
            </button>
            <button
              onClick={() => scrollTo("histoire")}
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
              Contact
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
        {/* HERO SECTION — Mirroring t1.png layout */}
        <section id="accueil" className="w-full max-w-[1360px] mx-auto px-6 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Headline, subtext, CTA buttons */}
            <div className="lg:col-span-6 pr-0 lg:pr-6">
              <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-white tracking-tight leading-[1.08] mb-6">
                Saveurs, Partage & Plaisir En Famille.
              </h1>
              <div className="text-gray-400 text-base md:text-lg leading-relaxed mb-8 max-w-lg font-normal">
                {hasTextContent(restaurant.description) ? (
                  <SafeHtml html={restaurant.description} />
                ) : (
                  <p>
                    Une passion authentique pour les arts culinaires. L'amour du goût est le secret qui rend chacun de nos mets magique et inoubliable.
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
                <Link
                  href={`/${slug}/reserver`}
                  className="w-12 h-12 rounded-full bg-[#1F2126] hover:bg-[#282B32] border border-white/10 flex items-center justify-center text-white transition-all hover:scale-105 cursor-pointer shadow-lg"
                  title="Réserver une table"
                >
                  <CalendarDays className="w-5 h-5 text-gray-200" />
                </Link>
              </div>
            </div>

            {/* Right Column: Hero Visual composition + Floating Rating Card */}
            <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md sm:max-w-lg">
                
                {/* Main Chef / Dish Portrait Image */}
                <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-[#1F2126] shadow-2xl relative border border-white/10">
                  <img
                    src={heroImage}
                    alt={restaurant.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Overlapping Floating Orange Rating Card (as in t1.png) */}
                <div
                  className="absolute -bottom-6 -right-4 sm:-right-6 rounded-3xl p-6 text-white shadow-2xl w-64 border border-white/20 flex flex-col justify-between"
                  style={{ backgroundColor: accentColor }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase font-extrabold tracking-wider opacity-90">
                      Avis Clients
                    </span>
                    <div className="flex items-center gap-1 bg-black/20 px-2 py-0.5 rounded-full text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-yellow-300 text-yellow-300" />
                      <span>{restaurant.averageRating > 0 ? Number(restaurant.averageRating).toFixed(1) : "4.8"}</span>
                    </div>
                  </div>

                  <div className="flex items-center -space-x-2 mb-3">
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-neutral-200 overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" alt="avatar" className="w-full h-full object-cover" />
                    </div>
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-neutral-300 overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80" alt="avatar" className="w-full h-full object-cover" />
                    </div>
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-neutral-400 overflow-hidden">
                      <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80" alt="avatar" className="w-full h-full object-cover" />
                    </div>
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-black/40 flex items-center justify-center text-[10px] font-black">
                      30+
                    </div>
                  </div>

                  <p className="text-[11px] leading-tight opacity-90 font-medium">
                    Approuvé par des centaines de gourmets à {restaurant.city || "Abidjan"}.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* 3 FEATURE HIGHLIGHTS (Fish / Burger / Pasta columns as in t1.png) */}
        <section className="border-y border-white/5 py-14 bg-[#111214]/60">
          <div className="w-full max-w-[1360px] mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 divide-y md:divide-y-0 md:divide-x divide-white/5">
              
              {/* Feature 1 */}
              <div className="flex flex-col items-center text-center px-4 pt-6 md:pt-0">
                <div className="w-16 h-16 rounded-2xl bg-[#1C1E22] flex items-center justify-center mb-5 text-[#EE5D36]" style={{ color: accentColor }}>
                  <Utensils className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Spécialités de la Maison</h3>
                <p className="text-sm text-gray-400 max-w-xs leading-relaxed mb-4">
                  Des recettes exclusives élaborées avec passion et minutie par nos chefs.
                </p>
                <button
                  onClick={() => scrollTo("menu")}
                  className="text-xs uppercase font-extrabold tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                  style={{ color: accentColor }}
                >
                  Découvrir <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Feature 2 */}
              <div className="flex flex-col items-center text-center px-4 pt-6 md:pt-0">
                <div className="w-16 h-16 rounded-2xl bg-[#1C1E22] flex items-center justify-center mb-5 text-[#EE5D36]" style={{ color: accentColor }}>
                  <Flame className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Fraîcheur & Fait-Maison</h3>
                <p className="text-sm text-gray-400 max-w-xs leading-relaxed mb-4">
                  Ingrédients rigoureusement sélectionnés auprès des meilleurs producteurs.
                </p>
                <button
                  onClick={() => scrollTo("menu")}
                  className="text-xs uppercase font-extrabold tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                  style={{ color: accentColor }}
                >
                  Voir La Carte <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Feature 3 */}
              <div className="flex flex-col items-center text-center px-4 pt-6 md:pt-0">
                <div className="w-16 h-16 rounded-2xl bg-[#1C1E22] flex items-center justify-center mb-5 text-[#EE5D36]" style={{ color: accentColor }}>
                  <Award className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Expérience Conviviale</h3>
                <p className="text-sm text-gray-400 max-w-xs leading-relaxed mb-4">
                  Un cadre chaleureux pour célébrer vos déjeuners, dîners et moments d'exception.
                </p>
                <Link
                  href={`/${slug}/reserver`}
                  className="text-xs uppercase font-extrabold tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                  style={{ color: accentColor }}
                >
                  Réserver <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

            </div>
          </div>
        </section>

        {/* INLINE "BOOK A TABLE" STRIP (Exact Banner from t1.png) */}
        <section className="py-20">
          <div className="w-full max-w-[1360px] mx-auto px-6">
            <div className="text-center mb-10">
              <span className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1">
                Accueil Privilégié
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white">
                Réservez Votre Table
              </h2>
            </div>

            {/* The Vibrant Booking Bar */}
            <div
              className="rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden"
              style={{ backgroundColor: accentColor }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
                
                {/* Person Select */}
                <div className="bg-black/20 rounded-2xl px-4 py-3 border border-white/10">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider block opacity-75 mb-1">
                    Nombre d'invités
                  </label>
                  <select
                    value={bookingGuests}
                    onChange={(e) => setBookingGuests(e.target.value)}
                    className="w-full bg-transparent text-white font-bold text-sm outline-none cursor-pointer"
                  >
                    <option value="1 personne" className="text-black">1 personne</option>
                    <option value="2 personnes" className="text-black">2 personnes</option>
                    <option value="3 personnes" className="text-black">3 personnes</option>
                    <option value="4 personnes" className="text-black">4 personnes</option>
                    <option value="6 personnes" className="text-black">6 personnes</option>
                    <option value="8+ personnes" className="text-black">8+ personnes</option>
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

        {/* CHEF'S SECRETS / STORY SECTION (t1.png Right Top) */}
        <section id="histoire" className="py-20 border-t border-white/5 bg-[#101113]">
          <div className="w-full max-w-[1360px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              {/* Left: Chef / Moments Mosaic Photos */}
              <div className="lg:col-span-6 grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-[#1F2126] border border-white/10">
                    <img
                      src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80"
                      alt="Ambiance restaurant"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="aspect-square rounded-2xl overflow-hidden bg-[#1F2126] border border-white/10">
                    <img
                      src="https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80"
                      alt="Plat burger gourmet"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="aspect-square rounded-2xl overflow-hidden bg-[#1F2126] border border-white/10">
                    <img
                      src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80"
                      alt="Plat grillade"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-[#1F2126] border border-white/10">
                    <img
                      src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=600&q=80"
                      alt="Service chaleureux"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Right: Story Details & Badges */}
              <div className="lg:col-span-6 pl-0 lg:pl-6">
                <span className="text-xs font-bold uppercase tracking-widest block mb-2" style={{ color: accentColor }}>
                  Secret Du Chef
                </span>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight mb-6">
                  Une Cuisine Authentique Pour Vos Moments Précieux.
                </h2>
                <p className="text-gray-400 text-base leading-relaxed mb-8">
                  Chaque recette est pensée pour éveiller vos sens. Nous combinons tradition et modernité pour offrir des assiettes vibrantes et savoureuses.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                  <div className="p-4 rounded-2xl bg-[#17181C] border border-white/5">
                    <div className="flex items-center gap-3 mb-2">
                      <CheckCircle className="w-5 h-5 text-[#EE5D36]" style={{ color: accentColor }} />
                      <h4 className="font-bold text-white text-sm">Qualité Premium</h4>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Produits frais sélectionnés au quotidien chez nos artisans de confiance.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#17181C] border border-white/5">
                    <div className="flex items-center gap-3 mb-2">
                      <CheckCircle className="w-5 h-5 text-[#EE5D36]" style={{ color: accentColor }} />
                      <h4 className="font-bold text-white text-sm">Préparation Minute</h4>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Chaque commande est préparée à la demande pour préserver tout son croustillant.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => scrollTo("menu")}
                  className="px-8 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white transition-all hover:brightness-110 cursor-pointer shadow-lg"
                  style={{ backgroundColor: accentColor }}
                >
                  Explorer La Carte
                </button>
              </div>

            </div>
          </div>
        </section>

        {/* "TASTY TREATS AT A GOOD PRICE" — THE 2-COLUMN MENU (as in t1.png) */}
        <section id="menu" className="py-24">
          <div className="w-full max-w-[1360px] mx-auto px-6">
            <div className="text-center mb-12">
              <span className="text-xs font-bold uppercase tracking-widest block mb-2" style={{ color: accentColor }}>
                Notre Carte
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white">
                Nos Délices Au Meilleur Prix
              </h2>
            </div>

            {/* Circular Category Filter Pills (Mirroring t1.png) */}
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

            {/* 2-Column Menu Items Grid (Mirroring t1.png layout) */}
            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center border border-white/5 rounded-3xl bg-[#17181C] max-w-lg mx-auto">
                <Utensils className="w-10 h-10 text-gray-500 mx-auto mb-3" />
                <p className="text-white font-bold text-lg">Aucun plat trouvé</p>
                <p className="text-gray-400 text-xs mt-1">Essayez une autre recherche ou catégorie.</p>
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
                        {/* Rating Stars (like in t1.png) */}
                        <div className="flex items-center gap-1 mb-1">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-[#EE5D36] text-[#EE5D36]" style={{ fill: accentColor, color: accentColor }} />
                          ))}
                        </div>

                        <h3
                          onClick={() => setSelectedProduct(product)}
                          className="font-extrabold text-base sm:text-lg text-white group-hover:text-[#EE5D36] transition-colors truncate cursor-pointer mb-1"
                          style={{ color: undefined }}
                        >
                          {product.name}
                        </h3>

                        <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-2 font-normal">
                          {product.description || "Ingrédients frais cuisinés avec amour et assaisonnés selon la recette du chef."}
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
                                <Plus className="w-3 h-3" />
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

        {/* MILESTONE COUNTERS (8.5K Happy Customers / 100+ Passionate Chef as in t1.png) */}
        <section className="border-y border-white/5 py-16 bg-[#111214]">
          <div className="w-full max-w-[1360px] mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-y sm:divide-y-0 sm:divide-x divide-white/5">
              
              <div className="flex flex-col items-center text-center px-4">
                <Users className="w-8 h-8 text-[#EE5D36] mb-3" style={{ color: accentColor }} />
                <div className="text-3xl sm:text-4xl font-extrabold text-white mb-1">8.5K+</div>
                <div className="text-xs font-medium text-gray-400 uppercase tracking-wider">Clients Heureux</div>
              </div>

              <div className="flex flex-col items-center text-center px-4">
                <Utensils className="w-8 h-8 text-[#EE5D36] mb-3" style={{ color: accentColor }} />
                <div className="text-3xl sm:text-4xl font-extrabold text-white mb-1">100%</div>
                <div className="text-xs font-medium text-gray-400 uppercase tracking-wider">Passion Culinaire</div>
              </div>

              <div className="flex flex-col items-center text-center px-4">
                <Clock className="w-8 h-8 text-[#EE5D36] mb-3" style={{ color: accentColor }} />
                <div className="text-3xl sm:text-4xl font-extrabold text-white mb-1">15 min</div>
                <div className="text-xs font-medium text-gray-400 uppercase tracking-wider">Préparation Moyenne</div>
              </div>

              <div className="flex flex-col items-center text-center px-4">
                <Award className="w-8 h-8 text-[#EE5D36] mb-3" style={{ color: accentColor }} />
                <div className="text-3xl sm:text-4xl font-extrabold text-white mb-1">★ 4.9</div>
                <div className="text-xs font-medium text-gray-400 uppercase tracking-wider">Note de Satisfaction</div>
              </div>

            </div>
          </div>
        </section>

        {/* LOCATION & CONTACT SECTION */}
        <section id="contact" className="py-20 bg-[#141518]">
          <div className="w-full max-w-[1360px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest block mb-2" style={{ color: accentColor }}>
                  Emplacement
                </span>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-8">
                  Passez Nous Voir
                </h2>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#1F2126] flex items-center justify-center shrink-0 border border-white/5">
                      <MapPin className="w-5 h-5" style={{ color: accentColor }} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white mb-1">Adresse</h4>
                      <p className="text-gray-300 text-sm">{restaurant.address}</p>
                      <p className="text-gray-500 text-xs">{restaurant.city}, {restaurant.country}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#1F2126] flex items-center justify-center shrink-0 border border-white/5">
                      <Clock className="w-5 h-5" style={{ color: accentColor }} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white mb-1">Horaires</h4>
                      <p className="text-gray-300 text-sm">Lundi - Dimanche : 10h00 - 23h30</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#1F2126] flex items-center justify-center shrink-0 border border-white/5">
                      <Phone className="w-5 h-5" style={{ color: accentColor }} />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white mb-1">Contact</h4>
                      <p className="text-gray-300 text-sm">{rawPhone || "+225 00 00 00 00 00"}</p>
                    </div>
                  </div>
                </div>
              </div>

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

      {/* Floating WhatsApp Quick Action */}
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
