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
    <div className="w-full h-full min-h-[420px] bg-[#1E1F22] rounded-3xl flex items-center justify-center border border-white/5">
      <div className="w-8 h-8 border-3 border-[#C85A32] border-t-transparent rounded-full animate-spin" />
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

  // Terracotta bistro accent or custom theme
  const bistroAccent = themeColor && themeColor !== "#E8181B" ? themeColor : "#C85A32";

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" });
  };

  // Real restaurant data
  const businessHours = getBusinessHours(restaurant.settings);
  const openStatus = getOpenStatus(restaurant.settings);
  const activePayments = getActivePaymentMethods(restaurant.settings);
  const cleanSocial = getCleanSocialLinks(restaurant.settings?.socialLinks, socialLinks);
  const reservationConfig = getReservationConfig(restaurant);

  const rawPhone = cleanSocial.whatsapp || restaurant.phone || restaurant.owner?.phone || "";
  let cleanPhone = rawPhone.replace(/[^0-9]/g, "");
  if (cleanPhone.length === 10 && cleanPhone.startsWith("0")) cleanPhone = "225" + cleanPhone;

  const filteredProducts = searchQuery.trim()
    ? displayedProducts.filter((p: any) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : displayedProducts;

  return (
    <div className="min-h-screen bg-[#151619] text-[#ECEAE5] font-sans selection:bg-[#C85A32] selection:text-white relative">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400;1,600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');
        .font-bistro-title { font-family: 'Playfair Display', Georgia, serif; }
        .font-bistro-body { font-family: 'Plus Jakarta Sans', sans-serif; }
      `}</style>

      {/* Top Bistro Navigation */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 font-bistro-body ${
          scrolled
            ? "bg-[#151619]/95 backdrop-blur-md border-b border-white/10 py-3.5 shadow-2xl"
            : "bg-transparent py-6"
        }`}
      >
        <div className="w-full max-w-[1320px] mx-auto px-6 flex items-center justify-between">
          {/* Logo & Name */}
          <div className="flex items-center gap-3.5">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className="h-11 w-11 rounded-full object-cover border border-white/20 shadow-md"
              />
            ) : (
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bistro-title font-bold text-lg shadow-md border border-white/20"
                style={{ backgroundColor: bistroAccent }}
              >
                {restaurant.name ? restaurant.name[0] : "B"}
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-bistro-title font-bold text-xl sm:text-2xl text-white tracking-tight leading-none">
                {restaurant.name}
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#C85A32] font-semibold mt-1" style={{ color: bistroAccent }}>
                {restaurant.speciality || "Bistrot & Ardoise"}
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-gray-300">
            <button
              onClick={() => scrollTo("accueil")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Le Bistrot
            </button>
            <button
              onClick={() => scrollTo("menu")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              L'Ardoise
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
              La Maison
            </button>
            {restaurant.posts?.length > 0 && (
              <button
                onClick={() => scrollTo("blog")}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Gazette
              </button>
            )}
            <button
              onClick={() => scrollTo("contact")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Horaires & Accès
            </button>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center bg-[#202226] border border-white/10 rounded-full px-3.5 py-1.5 text-xs text-gray-300 focus-within:border-white/30 transition-all">
              <Search className="w-3.5 h-3.5 text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Rechercher à l'ardoise..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-xs text-white placeholder-gray-500 w-32 md:w-36"
              />
            </div>

            <div className="p-1 rounded-full bg-[#202226] border border-white/10">
              <ThemeToggle />
            </div>

            <Link
              href={`/${slug}/panier`}
              className="relative flex items-center justify-center p-2.5 rounded-full bg-[#202226] hover:bg-[#282B30] border border-white/10 text-white transition-transform hover:scale-105 cursor-pointer shadow-lg"
              aria-label="Voir le panier"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow"
                  style={{ backgroundColor: bistroAccent }}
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
        
        {/* HERO SECTION — Modern French/Nordic Bistro Composition */}
        <section id="accueil" className="w-full max-w-[1320px] mx-auto px-6 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            
            {/* Left Column: Typographic Bistro Presentation */}
            <div className="lg:col-span-6 pr-0 lg:pr-4">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-white/10 bg-[#202226] text-xs uppercase tracking-widest text-[#ECEAE5] mb-6">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: bistroAccent }} />
                <span>Bistrot Contemporain</span>
                <span className="text-gray-500">&bull;</span>
                <span className="text-gray-400">{restaurant.city || "Abidjan"}</span>
              </div>

              <h1 className="font-bistro-title text-4xl sm:text-6xl md:text-7xl font-bold text-white tracking-tight leading-[1.05] mb-6">
                {restaurant.name}
              </h1>

              <div className="text-gray-300 font-bistro-body text-base md:text-lg leading-relaxed mb-8 max-w-lg font-light">
                {hasTextContent(restaurant.description) ? (
                  <SafeHtml html={restaurant.description} />
                ) : (
                  <p>
                    Une cuisine de saison sincère et vivante, pensée pour le partage. Chaque jour, découvrez nos suggestions préparées à la minute avec des produits frais.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => scrollTo("menu")}
                  className="px-8 py-4 rounded-2xl text-white font-bold text-xs uppercase tracking-[0.15em] shadow-xl hover:brightness-110 transition-all hover:-translate-y-0.5 cursor-pointer flex items-center gap-2"
                  style={{ backgroundColor: bistroAccent }}
                >
                  <Utensils className="w-4 h-4" /> Consulter L'Ardoise
                </button>

                {reservationConfig.enabled && (
                  <Link
                    href={`/${slug}/reserver`}
                    className="px-6 py-4 rounded-2xl bg-[#202226] hover:bg-[#282B30] border border-white/10 text-white font-semibold text-xs uppercase tracking-[0.15em] transition-all hover:scale-105 cursor-pointer shadow-lg flex items-center gap-2"
                  >
                    <CalendarDays className="w-4 h-4 text-gray-300" />
                    <span>Réserver Une Table</span>
                  </Link>
                )}
              </div>

              {/* Status and Opening pill */}
              <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-6 text-xs text-gray-400">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" style={{ color: bistroAccent }} />
                  <span className="text-white font-medium">
                    {openStatus.isOpen ? (openStatus.todayHours ? `Ouvert aujourd'hui (${openStatus.todayHours})` : "Ouvert") : "Fermé actuellement"}
                  </span>
                </div>
                {restaurant.averageRating > 0 && (
                  <div className="flex items-center gap-1.5">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="text-white font-bold">{Number(restaurant.averageRating).toFixed(1)}</span>
                    <span>/ 5</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: High-Craft Framed Bistro Cover Photography */}
            <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
              <div className="w-full max-w-lg">
                <div className="p-3 sm:p-4 rounded-[2.5rem] bg-[#1E2024] border border-white/10 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.6)] group">
                  <div className="relative aspect-[4/5] w-full rounded-[2rem] overflow-hidden bg-[#151619] border border-white/5">
                    {restaurant.coverUrl ? (
                      <img
                        src={restaurant.coverUrl}
                        alt={restaurant.name}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#24272D] to-[#151619] text-center">
                        <Utensils className="w-16 h-16 text-gray-600 mb-4" />
                        <h3 className="font-bistro-title text-2xl font-bold text-white mb-2">{restaurant.name}</h3>
                        <p className="text-xs uppercase tracking-widest text-gray-400 font-mono">
                          {restaurant.speciality || "Bistrot Moderne"} &bull; {restaurant.city || "Abidjan"}
                        </p>
                      </div>
                    )}

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                    {/* Floating Bottom Info Strip */}
                    <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between backdrop-blur-md bg-black/50 border border-white/15 px-4 py-3 rounded-2xl shadow-xl">
                      <div>
                        <div className="text-[10px] uppercase font-bold tracking-wider text-gray-400">
                          {restaurant.city || "Abidjan"}
                        </div>
                        <div className="text-xs font-bold text-white truncate max-w-[180px] sm:max-w-none">
                          {restaurant.address || "Salle & Terrasse"}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          openStatus.isOpen ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-black/50 text-gray-400 border border-white/10"
                        }`}
                      >
                        {openStatus.isOpen ? "● Ouvert" : "○ Fermé"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* BISTRO ESSENTIALS STRIP (Opening Hours, Real Payments, Service) */}
        <section className="border-y border-white/10 py-10 bg-[#1A1C1F]">
          <div className="w-full max-w-[1320px] mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-white/10">
              
              <div className="flex items-center gap-4 px-3 pt-4 md:pt-0">
                <div
                  className="w-12 h-12 rounded-2xl bg-[#23262B] flex items-center justify-center shrink-0 border border-white/5"
                  style={{ color: bistroAccent }}
                >
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bistro-title text-base font-bold text-white">Horaires de Service</h4>
                  <p className="text-xs text-gray-400 mt-0.5">{openStatus.message}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 px-3 pt-4 md:pt-0">
                <div
                  className="w-12 h-12 rounded-2xl bg-[#23262B] flex items-center justify-center shrink-0 border border-white/5"
                  style={{ color: bistroAccent }}
                >
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bistro-title text-base font-bold text-white">Règlement au Choix</h4>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {activePayments.length > 0 ? activePayments.slice(0, 3).join(", ") : "Mobile Money & Espèces"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 px-3 pt-4 md:pt-0">
                <div
                  className="w-12 h-12 rounded-2xl bg-[#23262B] flex items-center justify-center shrink-0 border border-white/5"
                  style={{ color: bistroAccent }}
                >
                  {reservationConfig.enabled ? <CalendarDays className="w-6 h-6" /> : <ShoppingCart className="w-6 h-6" />}
                </div>
                <div>
                  <h4 className="font-bistro-title text-base font-bold text-white">
                    {reservationConfig.enabled ? "Réservations de Table" : "Commande en Ligne"}
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {reservationConfig.enabled ? "Accueil sur place garanti" : "Livraison & À emporter"}
                  </p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* L'ARDOISE DU JOUR (Menu Section) */}
        <section id="menu" className="py-24">
          <div className="w-full max-w-[1320px] mx-auto px-6">
            <div className="text-center mb-14">
              <span className="text-xs uppercase font-bold tracking-[0.25em] block mb-2" style={{ color: bistroAccent }}>
                Carte & Suggestions
              </span>
              <h2 className="font-bistro-title text-3xl sm:text-5xl font-bold text-white">
                L'Ardoise de la Semaine
              </h2>
              <div className="w-12 h-0.5 bg-white/20 mx-auto mt-4" />
            </div>

            {/* Category Filter Tabs */}
            <div className="flex justify-center items-center gap-2.5 flex-wrap mb-14">
              <button
                onClick={() => setActiveCategory("all")}
                className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  activeCategory === "all"
                    ? "text-white shadow-lg"
                    : "bg-[#202226] text-gray-400 hover:text-white border border-white/10"
                }`}
                style={activeCategory === "all" ? { backgroundColor: bistroAccent } : {}}
              >
                Toute L'Ardoise ({allProducts.length})
              </button>
              {restaurant.categories?.map((cat: any) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    activeCategory === cat.id
                      ? "text-white shadow-lg"
                      : "bg-[#202226] text-gray-400 hover:text-white border border-white/10"
                  }`}
                  style={activeCategory === cat.id ? { backgroundColor: bistroAccent } : {}}
                >
                  {cat.name} ({cat.products.length})
                </button>
              ))}
            </div>

            {/* Menu Items Cards */}
            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center border border-white/10 rounded-3xl bg-[#1C1E22] max-w-lg mx-auto">
                <Utensils className="w-10 h-10 text-gray-500 mx-auto mb-3" />
                <p className="font-bistro-title text-xl text-white font-bold">Aucun plat à cette ardoise</p>
                <p className="text-gray-400 text-xs mt-1">Veuillez choisir une autre catégorie.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredProducts.map((product: any) => {
                  const cartItem = cartStore.items.find((i: any) => i.id === product.id);

                  return (
                    <div
                      key={product.id}
                      className="bg-[#1C1E22] border border-white/5 hover:border-white/20 rounded-2xl p-5 transition-all flex items-start gap-5 group hover:bg-[#22252A]"
                    >
                      {/* Dish Thumbnail */}
                      <div
                        onClick={() => setSelectedProduct(product)}
                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-[#151619] shrink-0 relative cursor-pointer border border-white/10"
                      >
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-gray-500 font-mono">
                            Plat
                          </div>
                        )}
                      </div>

                      {/* Dish Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-3 mb-1.5">
                          <h3
                            onClick={() => setSelectedProduct(product)}
                            className="font-bistro-title text-lg sm:text-xl font-bold text-white group-hover:text-[#ECEAE5] transition-colors truncate cursor-pointer"
                          >
                            {product.name}
                          </h3>
                          <span className="font-bold text-sm tracking-wide shrink-0" style={{ color: bistroAccent }}>
                            {product.basePrice} FCFA
                          </span>
                        </div>

                        <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed mb-4 font-light">
                          {product.description || "Ingrédients frais préparés à la commande."}
                        </p>

                        <div className="flex items-center justify-between pt-1 border-t border-white/5">
                          <button
                            onClick={() => setSelectedProduct(product)}
                            className="text-[11px] uppercase tracking-wider text-gray-400 hover:text-white cursor-pointer font-semibold"
                          >
                            Détails & Recette
                          </button>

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
                              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#282B30] hover:bg-white text-white hover:text-black transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                            >
                              <Plus className="w-3.5 h-3.5" /> Choisir
                            </button>
                          ) : (
                            <div
                              className="flex items-center gap-2 text-white px-2.5 py-1 rounded-xl text-xs font-bold shadow-md"
                              style={{ backgroundColor: bistroAccent }}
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

        {/* RESERVATION SECTION — ONLY IF ENABLED */}
        {reservationConfig.enabled && (
          <section className="py-20 bg-[#181A1D] border-y border-white/10">
            <div className="w-full max-w-[1100px] mx-auto px-6">
              <div className="text-center mb-10">
                <span className="text-xs uppercase font-bold tracking-[0.25em] block mb-2" style={{ color: bistroAccent }}>
                  Accueil en Salle
                </span>
                <h2 className="font-bistro-title text-3xl sm:text-4xl font-bold text-white">
                  Réservez Votre Table
                </h2>
              </div>

              <div className="p-6 sm:p-8 rounded-3xl bg-[#212429] border border-white/10 shadow-2xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
                  <div className="bg-[#181A1D] rounded-2xl px-4 py-3 border border-white/10">
                    <label className="text-[10px] font-bold uppercase tracking-wider block text-gray-400 mb-1">
                      Convives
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

                  <div className="bg-[#181A1D] rounded-2xl px-4 py-3 border border-white/10">
                    <label className="text-[10px] font-bold uppercase tracking-wider block text-gray-400 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full bg-transparent text-white font-bold text-sm outline-none cursor-pointer"
                    />
                  </div>

                  <div className="bg-[#181A1D] rounded-2xl px-4 py-3 border border-white/10">
                    <label className="text-[10px] font-bold uppercase tracking-wider block text-gray-400 mb-1">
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

                  <div>
                    <Link
                      href={`/${slug}/reserver?date=${bookingDate}&time=${bookingTime}&guests=${encodeURIComponent(bookingGuests)}`}
                      className="w-full py-4 text-white font-bold text-xs uppercase tracking-wider rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer hover:brightness-110"
                      style={{ backgroundColor: bistroAccent }}
                    >
                      <CalendarDays className="w-4 h-4" />
                      Confirmer La Table
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* RESTAURANT ABOUT & STORY SECTION */}
        <section id="apropos" className="py-20">
          <div className="w-full max-w-[1320px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              <div className="lg:col-span-5">
                <div className="aspect-square rounded-3xl overflow-hidden bg-[#1E2024] border border-white/10 shadow-xl flex items-center justify-center">
                  {restaurant.logoUrl ? (
                    <img
                      src={restaurant.logoUrl}
                      alt={restaurant.name}
                      className="w-44 h-44 object-contain rounded-2xl"
                    />
                  ) : (
                    <div className="text-center p-6">
                      <div
                        className="w-20 h-20 rounded-full flex items-center justify-center text-white font-bistro-title text-3xl font-bold mx-auto mb-4"
                        style={{ backgroundColor: bistroAccent }}
                      >
                        {restaurant.name ? restaurant.name[0] : "B"}
                      </div>
                      <h4 className="font-bistro-title text-xl text-white font-bold">{restaurant.name}</h4>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7">
                <span className="text-xs uppercase font-bold tracking-[0.25em] block mb-2" style={{ color: bistroAccent }}>
                  La Maison
                </span>
                <h2 className="font-bistro-title text-3xl sm:text-5xl font-bold text-white mb-6">
                  {restaurant.name}
                </h2>
                <div className="text-gray-300 font-light text-base leading-relaxed mb-8">
                  {hasTextContent(restaurant.description) ? (
                    <SafeHtml html={restaurant.description} />
                  ) : (
                    <p>
                      {restaurant.name} vous accueille à {restaurant.city || "Abidjan"}. Nous cultivons l'amour des bonnes choses et des recettes généreuses.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#1C1E22] border border-white/5">
                    <div className="flex items-center gap-2.5 mb-1">
                      <MapPin className="w-4 h-4" style={{ color: bistroAccent }} />
                      <span className="text-xs font-bold uppercase text-white">Localisation</span>
                    </div>
                    <p className="text-xs text-gray-400">{restaurant.address || "Adresse renseignée sur la carte"}, {restaurant.city}</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#1C1E22] border border-white/5">
                    <div className="flex items-center gap-2.5 mb-1">
                      <Phone className="w-4 h-4" style={{ color: bistroAccent }} />
                      <span className="text-xs font-bold uppercase text-white">Contact Direct</span>
                    </div>
                    <p className="text-xs text-gray-400">{rawPhone || "Non renseigné"}</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ARTICLES & POSTS (Only if existing) */}
        {restaurant.posts && restaurant.posts.length > 0 && (
          <section id="blog" className="py-20 border-t border-white/10 bg-[#17181C]">
            <div className="w-full max-w-[1320px] mx-auto px-6">
              <div className="text-center mb-12">
                <span className="text-xs uppercase font-bold tracking-[0.25em] block mb-2" style={{ color: bistroAccent }}>
                  La Gazette
                </span>
                <h2 className="font-bistro-title text-3xl sm:text-4xl font-bold text-white">
                  Les Nouvelles du Bistrot
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {restaurant.posts.map((post: any) => (
                  <div key={post.id} className="bg-[#202226] border border-white/5 rounded-2xl overflow-hidden flex flex-col">
                    {post.coverUrl && (
                      <div className="h-44 overflow-hidden">
                        <img src={post.coverUrl} alt={post.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bistro-title font-bold text-white text-lg mb-2">{post.title}</h3>
                        <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed mb-4">{post.summary || post.content}</p>
                      </div>
                      <Link
                        href={`/${slug}/posts/${post.slug || post.id}`}
                        className="text-xs font-bold uppercase tracking-wider flex items-center gap-1"
                        style={{ color: bistroAccent }}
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

        {/* LOCATION & HORAIRES DE LA SEMAINE */}
        <section id="contact" className="py-20 bg-[#151619] border-t border-white/10">
          <div className="w-full max-w-[1320px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              <div>
                <span className="text-xs uppercase font-bold tracking-[0.25em] block mb-2" style={{ color: bistroAccent }}>
                  Informations Pratiques
                </span>
                <h2 className="font-bistro-title text-3xl sm:text-5xl font-bold text-white mb-8">
                  Passez Nous Voir
                </h2>

                <div className="space-y-6">
                  {/* Address */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#202226] flex items-center justify-center shrink-0 border border-white/10">
                      <MapPin className="w-5 h-5" style={{ color: bistroAccent }} />
                    </div>
                    <div>
                      <h4 className="font-bistro-title text-base font-bold text-white mb-1">Adresse</h4>
                      <p className="text-gray-300 text-sm">{restaurant.address || "Adresse en cours de saisie"}</p>
                      <p className="text-gray-500 text-xs">{restaurant.city}, {restaurant.country}</p>
                    </div>
                  </div>

                  {/* Real Weekly Schedule */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#202226] flex items-center justify-center shrink-0 border border-white/10">
                      <Clock className="w-5 h-5" style={{ color: bistroAccent }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-bistro-title text-base font-bold text-white">Horaires de la Semaine</h4>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                            openStatus.isOpen ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-black/40 text-gray-400"
                          }`}
                        >
                          {openStatus.isOpen ? "Ouvert" : "Fermé"}
                        </span>
                      </div>

                      {businessHours.length > 0 ? (
                        <div className="bg-[#1C1E22] rounded-xl p-3 border border-white/5 space-y-1.5 text-xs">
                          {businessHours.map((bh, idx) => (
                            <div key={idx} className="flex justify-between items-center py-0.5 border-b border-white/5 last:border-none">
                              <span className="font-medium text-gray-300">{bh.day}</span>
                              <span className={bh.active ? "text-gray-200" : "text-gray-500 italic"}>
                                {bh.active ? `${bh.open} - ${bh.close}` : "Fermé"}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-300 text-sm">Service continu selon les jours d'ouverture.</p>
                      )}
                    </div>
                  </div>

                  {/* Real Payment Methods */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#202226] flex items-center justify-center shrink-0 border border-white/10">
                      <CreditCard className="w-5 h-5" style={{ color: bistroAccent }} />
                    </div>
                    <div>
                      <h4 className="font-bistro-title text-base font-bold text-white mb-2">Paiements Acceptés</h4>
                      <div className="flex flex-wrap gap-2">
                        {activePayments.length > 0 ? (
                          activePayments.map((method, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 rounded-lg bg-[#202226] border border-white/10 text-xs font-semibold text-gray-200"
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

                  {/* Contact */}
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#202226] flex items-center justify-center shrink-0 border border-white/10">
                      <Phone className="w-5 h-5" style={{ color: bistroAccent }} />
                    </div>
                    <div>
                      <h4 className="font-bistro-title text-base font-bold text-white mb-1">Contact & Réservations</h4>
                      <p className="text-gray-300 text-sm">{rawPhone || "Non renseigné"}</p>
                      {restaurant.email && (
                        <p className="text-gray-500 text-xs mt-0.5 flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {restaurant.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Social Links */}
                  {(cleanSocial.facebook || cleanSocial.instagram || cleanSocial.twitter || cleanSocial.tiktok) && (
                    <div className="pt-2 flex items-center gap-3">
                      <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Suivez-nous :</span>
                      {cleanSocial.facebook && (
                        <a
                          href={cleanSocial.facebook.startsWith("http") ? cleanSocial.facebook : `https://${cleanSocial.facebook}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full bg-[#202226] hover:bg-[#282B30] border border-white/10 flex items-center justify-center text-white transition-all hover:scale-110"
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
                          className="w-9 h-9 rounded-full bg-[#202226] hover:bg-[#282B30] border border-white/10 flex items-center justify-center text-white transition-all hover:scale-110"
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
                          className="w-9 h-9 rounded-full bg-[#202226] hover:bg-[#282B30] border border-white/10 flex items-center justify-center text-white transition-all hover:scale-110"
                          title="Twitter / X"
                        >
                          <TwitterIcon className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Map */}
              <div className="min-h-[420px] rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative">
                <RestaurantLocationMap
                  name={restaurant.name}
                  address={restaurant.address}
                  city={restaurant.city}
                  latitude={restaurant.latitude}
                  longitude={restaurant.longitude}
                  themeColor={bistroAccent}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 bg-black text-center border-t border-white/5 text-gray-400 text-xs font-bistro-body">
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

      {/* WhatsApp Quick Action */}
      {cleanPhone && (
        <a
          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
            `Bonjour *${restaurant.name}*, je consulte votre ardoise sur ChopChop et j'aimerais avoir des informations.`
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
