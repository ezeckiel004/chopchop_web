"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ShoppingCart, MapPin, Star, Phone, Clock,
  Plus, Minus, ChevronDown, CalendarDays, MessageCircle, UtensilsCrossed, Sparkles, Award,
  CreditCard, Mail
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
  FacebookIcon,
  InstagramIcon,
  TwitterIcon
} from "./templateHelpers";

const RestaurantLocationMap = dynamic(() => import("@/components/maps/RestaurantLocationMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[450px] bg-black rounded-2xl flex items-center justify-center border border-[#C5A059]/20">
      <div className="w-8 h-8 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

export default function TemplateGourmetLuxe({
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
  // Champagne gold or custom luxury theme
  const luxuryGold = themeColor && themeColor !== "#E8181B" ? themeColor : "#C5A059";
  const goldLight = "#E5C07B";

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" });
  };

  // Extract restaurant actual parameters
  const businessHours = getBusinessHours(restaurant.settings);
  const openStatus = getOpenStatus(restaurant.settings);
  const activePayments = getActivePaymentMethods(restaurant.settings);
  const cleanSocial = getCleanSocialLinks(restaurant.settings?.socialLinks, socialLinks);
  const reservationConfig = getReservationConfig(restaurant);

  const rawPhone = cleanSocial.whatsapp || restaurant.phone || restaurant.owner?.phone || "";
  let cleanPhone = rawPhone.replace(/[^0-9]/g, "");
  if (cleanPhone.length === 10 && cleanPhone.startsWith("0")) cleanPhone = "225" + cleanPhone;

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-[#E8E6E3] font-serif selection:bg-[#C5A059]/30">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
        .font-luxury-title { font-family: 'Playfair Display', Georgia, serif; }
        .font-luxury-sans { font-family: 'Plus Jakarta Sans', sans-serif; }
      `}</style>

      {/* Luxury Minimal Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
          scrolled
            ? "bg-[#0A0B0E]/95 backdrop-blur-md border-b border-[#C5A059]/20 py-3.5 shadow-2xl"
            : "bg-transparent py-6"
        }`}
      >
        <div className="w-full max-w-[1320px] mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className="h-11 w-11 rounded-full object-cover border border-[#C5A059]/50 shadow-md shadow-[#C5A059]/10"
              />
            ) : (
              <div
                className="w-11 h-11 rounded-full bg-gradient-to-br from-[#C5A059] to-[#8C6D2B] flex items-center justify-center text-black font-luxury-title font-bold text-lg border border-[#E5C07B]"
              >
                {restaurant.name ? restaurant.name[0] : "G"}
              </div>
            )}
            <div>
              <span className="font-luxury-title tracking-wider text-xl font-bold text-white block leading-tight">
                {restaurant.name}
              </span>
              <span className="text-[10px] tracking-[0.25em] uppercase text-[#C5A059] font-luxury-sans font-medium" style={{ color: luxuryGold }}>
                {restaurant.speciality || "Haute Gastronomie"}
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-9 font-luxury-sans text-xs uppercase tracking-[0.2em]">
            <button
              onClick={() => scrollTo("accueil")}
              className="text-gray-300 hover:text-[#C5A059] transition-colors cursor-pointer"
            >
              L'Atelier
            </button>
            <button
              onClick={() => scrollTo("menu")}
              className="text-gray-300 hover:text-[#C5A059] transition-colors cursor-pointer"
            >
              Collection
            </button>
            {reservationConfig.enabled && (
              <Link
                href={`/${slug}/reserver`}
                className="text-gray-300 hover:text-[#C5A059] transition-colors cursor-pointer"
              >
                Réservation
              </Link>
            )}
            <button
              onClick={() => scrollTo("contact")}
              className="text-gray-300 hover:text-[#C5A059] transition-colors cursor-pointer"
            >
              Accès & Horaires
            </button>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="p-1 rounded-full bg-white/5 border border-[#C5A059]/20">
              <ThemeToggle />
            </div>
            <Link
              href={`/${slug}/panier`}
              className="relative flex items-center p-3 rounded-full bg-[#14151B] hover:bg-[#1C1E26] border border-[#C5A059]/40 text-[#E5C07B] transition-transform hover:scale-105 cursor-pointer shadow-lg"
              aria-label="Voir le panier"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-black text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-black shadow"
                  style={{ backgroundColor: luxuryGold }}
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section — Haute Gastronomie Atelier */}
      <section
        id="accueil"
        className="relative pt-32 pb-20 md:pt-44 md:pb-28 overflow-hidden"
      >
        <div className="w-full max-w-[1200px] mx-auto px-6 text-center">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#C5A059]/40 bg-[#C5A059]/10 text-[#E5C07B] text-xs uppercase tracking-[0.25em] mb-6 font-luxury-sans">
            <Sparkles className="w-3.5 h-3.5" style={{ color: luxuryGold }} />
            <span>{restaurant.speciality || "Table d'Exception"}</span>
          </div>

          <h1 className="font-luxury-title text-4xl sm:text-6xl md:text-7xl font-normal text-white tracking-wide mb-6 leading-tight">
            {restaurant.name}
          </h1>

          <div className="flex items-center justify-center gap-6 text-xs uppercase tracking-[0.2em] text-[#C5A059] mb-8 font-luxury-sans">
            <span className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5" /> {restaurant.city || "Abidjan"}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]" />
            <span className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" /> {openStatus.isOpen ? (openStatus.todayHours ? `Ouvert · ${openStatus.todayHours}` : "Ouvert") : "Fermé actuellement"}
            </span>
            {restaurant.averageRating > 0 && (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]" />
                <span className="flex items-center gap-2">
                  <Award className="w-3.5 h-3.5" /> Note {Number(restaurant.averageRating).toFixed(1)} / 5
                </span>
              </>
            )}
          </div>

          <div className="max-w-2xl mx-auto mb-10 text-gray-300 font-luxury-sans font-light text-base md:text-lg leading-relaxed">
            {hasTextContent(restaurant.description) ? (
              <SafeHtml html={restaurant.description} />
            ) : (
              <p>
                L'art de recevoir et la passion du goût. Découvrez notre sélection raffinée de créations culinaires et commandez en toute sérénité.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 font-luxury-sans mb-16">
            <button
              onClick={() => scrollTo("menu")}
              className="border border-[#C5A059]/60 hover:border-[#C5A059] text-[#E5C07B] hover:bg-[#C5A059]/10 px-8 py-4 rounded-full font-bold text-xs uppercase tracking-[0.2em] transition-all cursor-pointer shadow-md"
            >
              Découvrir La Collection
            </button>
            {reservationConfig.enabled && (
              <Link
                href={`/${slug}/reserver`}
                className="bg-gradient-to-r from-[#C5A059] via-[#E5C07B] to-[#C5A059] text-black px-8 py-4 rounded-full font-bold text-xs uppercase tracking-[0.2em] shadow-xl shadow-[#C5A059]/20 hover:brightness-110 transition-all hover:-translate-y-0.5 cursor-pointer flex items-center gap-2.5"
              >
                <CalendarDays className="w-4 h-4" /> Réserver Une Table
              </Link>
            )}
          </div>

          {/* Elevated Architectural Gallery Cover Banner */}
          <div className="max-w-5xl mx-auto">
            <div className="p-3 sm:p-5 rounded-[2.5rem] bg-[#12141A] border border-[#C5A059]/20 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] group">
              <div className="relative aspect-[16/10] sm:aspect-[21/10] w-full rounded-[2rem] overflow-hidden bg-black border border-white/5">
                {restaurant.coverUrl ? (
                  <img
                    src={restaurant.coverUrl}
                    alt={restaurant.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-b from-[#181A22] to-[#0D0E13] text-center">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center text-black font-luxury-title text-2xl font-bold mb-3 shadow-md"
                      style={{ backgroundColor: luxuryGold }}
                    >
                      {restaurant.name ? restaurant.name[0] : "G"}
                    </div>
                    <span className="font-luxury-title text-2xl font-normal text-white">{restaurant.name}</span>
                    <span className="text-xs text-[#C5A059] font-luxury-sans uppercase tracking-[0.25em] mt-1">
                      {restaurant.speciality || "Table d'Exception"} &bull; {restaurant.city || "Abidjan"}
                    </span>
                  </div>
                )}

                {/* Subtle Cinematic Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                {/* Left Floating Archival Plaque */}
                <div className="absolute bottom-5 left-5 sm:bottom-6 sm:left-6 flex items-center gap-2.5 backdrop-blur-md bg-black/60 text-[#E8E6E3] border border-[#C5A059]/30 px-4 py-2 rounded-2xl shadow-xl">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span className="font-luxury-sans text-xs tracking-wider">
                    {restaurant.city || "Abidjan"}{restaurant.country ? `, ${restaurant.country}` : ""}
                  </span>
                </div>

                {/* Right Floating Live Service Capsule */}
                <div className="absolute bottom-5 right-5 sm:bottom-6 sm:right-6 backdrop-blur-md bg-black/60 text-white border border-[#C5A059]/30 px-4 py-2 rounded-2xl shadow-xl flex items-center gap-2 font-luxury-sans text-xs">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      openStatus.isOpen ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-neutral-500"
                    }`}
                  />
                  <span className="tracking-wider">
                    {openStatus.isOpen ? "Service en cours" : "Fermé"}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Menu / Collection Gastronomique */}
      <section id="menu" className="py-24 bg-[#0A0B0E] relative border-t border-[#C5A059]/20">
        <div className="w-full max-w-[1250px] mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.3em] text-[#C5A059] block mb-2 font-luxury-sans">
              Collection Culinaire
            </span>
            <h2 className="font-luxury-title text-3xl sm:text-5xl text-white font-normal tracking-wide">
              La Carte de Saison
            </h2>
            <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-[#C5A059] to-transparent mx-auto mt-6" />
          </div>

          {/* Category Tabs */}
          <div className="flex justify-center items-center gap-3 flex-wrap mb-14 font-luxury-sans">
            <button
              onClick={() => setActiveCategory("all")}
              className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] transition-all cursor-pointer ${
                activeCategory === "all"
                  ? "bg-[#C5A059] text-black font-bold shadow-md shadow-[#C5A059]/20"
                  : "text-gray-400 hover:text-white border border-[#C5A059]/20 hover:border-[#C5A059]/50"
              }`}
            >
              Tous ({allProducts.length})
            </button>
            {restaurant.categories?.map((cat: any) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? "bg-[#C5A059] text-black font-bold shadow-md shadow-[#C5A059]/20"
                    : "text-gray-400 hover:text-white border border-[#C5A059]/20 hover:border-[#C5A059]/50"
                }`}
              >
                {cat.name} ({cat.products.length})
              </button>
            ))}
          </div>

          {/* Products Grid */}
          {displayedProducts.length === 0 ? (
            <div className="py-20 text-center border border-[#C5A059]/20 rounded-2xl bg-[#121318]/50 max-w-xl mx-auto">
              <UtensilsCrossed className="w-10 h-10 text-[#C5A059] mx-auto mb-3 opacity-60" />
              <p className="font-luxury-title text-xl text-white">Cette sélection est en cours de renouvellement.</p>
              <p className="text-gray-400 text-xs mt-1 font-luxury-sans">Veuillez explorer nos autres créations culinaires.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {displayedProducts.map((product: any) => {
                const cartItem = cartStore.items.find((i: any) => i.id === product.id);

                return (
                  <div
                    key={product.id}
                    className="bg-[#121318] border border-[#C5A059]/20 hover:border-[#C5A059]/60 rounded-2xl p-6 transition-all duration-300 flex flex-col sm:flex-row gap-6 group hover:shadow-2xl hover:shadow-[#C5A059]/5"
                  >
                    {/* Image */}
                    <div
                      onClick={() => setSelectedProduct(product)}
                      className="w-full sm:w-40 h-40 rounded-xl overflow-hidden shrink-0 bg-black relative border border-white/5 cursor-pointer"
                    >
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-90 group-hover:brightness-100"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-gray-500 font-luxury-sans">
                          Création
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-baseline justify-between gap-3 mb-2">
                          <h3
                            onClick={() => setSelectedProduct(product)}
                            className="font-luxury-title text-xl text-white group-hover:text-[#E5C07B] transition-colors cursor-pointer"
                          >
                            {product.name}
                          </h3>
                          <span className="font-luxury-sans font-bold text-sm text-[#E5C07B] tracking-wide shrink-0">
                            {product.basePrice} FCFA
                          </span>
                        </div>
                        <p className="font-luxury-sans text-xs text-gray-400 line-clamp-2 leading-relaxed mb-4 font-light">
                          {product.description || "Élaboré avec des produits rigoureusement sélectionnés."}
                        </p>
                      </div>

                      {/* Action */}
                      <div className="font-luxury-sans pt-3 border-t border-white/5 flex items-center justify-between">
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="text-[11px] uppercase tracking-[0.18em] text-[#C5A059] hover:underline cursor-pointer"
                        >
                          Détails du plat
                        </button>

                        <div>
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
                              className="px-4 py-2 bg-[#1C1F28] hover:bg-[#C5A059] text-[#E5C07B] hover:text-black border border-[#C5A059]/40 hover:border-transparent rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" /> Commander
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 bg-[#C5A059] text-black px-2 py-1 rounded-full text-xs font-bold">
                              <button
                                onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)}
                                className="w-6 h-6 flex items-center justify-center hover:bg-black/10 rounded-full"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span>{cartItem.qty}</span>
                              <button
                                onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
                                className="w-6 h-6 flex items-center justify-center hover:bg-black/10 rounded-full"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Prestige Reservation Banner — ONLY IF RESERVATIONS ENABLED */}
      {reservationConfig.enabled && (
        <section className="py-24 bg-gradient-to-b from-[#0A0B0E] via-[#12141C] to-[#0A0B0E] border-y border-[#C5A059]/20 text-center relative overflow-hidden">
          <div className="w-full max-w-3xl mx-auto px-6 relative z-10">
            <CalendarDays className="w-12 h-12 text-[#C5A059] mx-auto mb-6 opacity-80" />
            <h2 className="font-luxury-title text-3xl sm:text-5xl text-white font-normal mb-4">
              L'Art de Vous Recevoir
            </h2>
            <p className="font-luxury-sans text-gray-300 text-sm md:text-base leading-relaxed mb-8 max-w-xl mx-auto font-light">
              Réservez votre table en ligne pour vos déjeuners et dîners d'exception.
            </p>
            <Link
              href={`/${slug}/reserver`}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C5A059] to-[#E5C07B] text-black px-10 py-4 rounded-full font-luxury-sans font-bold text-xs uppercase tracking-[0.25em] shadow-2xl shadow-[#C5A059]/30 hover:scale-105 transition-all cursor-pointer"
            >
              <CalendarDays className="w-4 h-4" /> Réserver Ma Table
            </Link>
          </div>
        </section>
      )}

      {/* Prestige Testimonials (Only if existing) */}
      {restaurant.testimonials && restaurant.testimonials.length > 0 && (
        <section className="py-24 bg-[#0A0B0E]">
          <div className="w-full max-w-[1250px] mx-auto px-6">
            <div className="text-center mb-16">
              <span className="text-xs uppercase tracking-[0.3em] text-[#C5A059] block mb-2 font-luxury-sans">
                Témoignages & Distinctions
              </span>
              <h2 className="font-luxury-title text-3xl sm:text-4xl text-white font-normal">
                Ce Que Disent Nos Invités
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {restaurant.testimonials.map((t: any) => (
                <div
                  key={t.id}
                  className="bg-[#121318] p-8 rounded-2xl border border-[#C5A059]/20 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex gap-1 mb-4 text-[#C5A059]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#C5A059]" />
                      ))}
                    </div>
                    <p className="font-luxury-title italic text-gray-300 text-sm leading-relaxed mb-6">
                      "{t.comment}"
                    </p>
                  </div>
                  <div className="font-luxury-sans text-xs uppercase tracking-[0.18em] text-[#E5C07B] pt-4 border-t border-white/5">
                    — {t.customerName}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Access, Business Hours & Real Contact Section */}
      <section id="contact" className="py-24 bg-[#0D0E14] border-t border-[#C5A059]/20">
        <div className="w-full max-w-[1250px] mx-auto px-6 font-luxury-sans">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <div>
              <span className="text-xs uppercase tracking-[0.3em] text-[#C5A059] block mb-2">
                Emplacement & Horaires
              </span>
              <h2 className="font-luxury-title text-3xl sm:text-5xl text-white font-normal mb-8">
                Nous Rendre Visite
              </h2>

              <div className="space-y-6">
                {/* Real Address */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full border border-[#C5A059]/40 bg-[#C5A059]/10 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-[#C5A059]" />
                  </div>
                  <div>
                    <h4 className="text-sm uppercase tracking-wider text-[#E5C07B] mb-1">Adresse</h4>
                    <p className="text-gray-300 text-sm">{restaurant.address || "Adresse non spécifiée"}</p>
                    <p className="text-gray-500 text-xs">{restaurant.city}, {restaurant.country}</p>
                  </div>
                </div>

                {/* Real Weekly Schedule */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full border border-[#C5A059]/40 bg-[#C5A059]/10 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-[#C5A059]" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm uppercase tracking-wider text-[#E5C07B]">Horaires du service</h4>
                      <span className="text-xs px-2 py-0.5 rounded-full border border-[#C5A059]/40 text-[#E5C07B]">
                        {openStatus.isOpen ? "Ouvert" : "Fermé"}
                      </span>
                    </div>

                    {businessHours.length > 0 ? (
                      <div className="bg-[#121318] rounded-xl p-3 border border-white/5 space-y-1 text-xs">
                        {businessHours.map((bh, idx) => (
                          <div key={idx} className="flex justify-between items-center py-0.5 border-b border-white/5 last:border-none">
                            <span className="font-medium text-gray-300">{bh.day}</span>
                            <span className={bh.active ? "text-[#E5C07B]" : "text-gray-500 italic"}>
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
                  <div className="w-10 h-10 rounded-full border border-[#C5A059]/40 bg-[#C5A059]/10 flex items-center justify-center shrink-0">
                    <CreditCard className="w-4 h-4 text-[#C5A059]" />
                  </div>
                  <div>
                    <h4 className="text-sm uppercase tracking-wider text-[#E5C07B] mb-2">Règlements acceptés</h4>
                    <div className="flex flex-wrap gap-2">
                      {activePayments.length > 0 ? (
                        activePayments.map((method, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 rounded-full bg-[#16181E] border border-[#C5A059]/30 text-xs text-[#E5C07B]"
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

                {/* Real Contact & Conciergerie */}
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full border border-[#C5A059]/40 bg-[#C5A059]/10 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-[#C5A059]" />
                  </div>
                  <div>
                    <h4 className="text-sm uppercase tracking-wider text-[#E5C07B] mb-1">Conciergerie & Contact</h4>
                    <p className="text-gray-300 text-sm">{rawPhone || "Non renseigné"}</p>
                    {restaurant.email && (
                      <p className="text-gray-400 text-xs mt-1 flex items-center gap-1">
                        <Mail className="w-3 h-3 text-[#C5A059]" /> {restaurant.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Real Social Links */}
                {(cleanSocial.facebook || cleanSocial.instagram || cleanSocial.twitter || cleanSocial.tiktok) && (
                  <div className="pt-2 flex items-center gap-3">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Réseaux :</span>
                    {cleanSocial.facebook && (
                      <a
                        href={cleanSocial.facebook.startsWith("http") ? cleanSocial.facebook : `https://${cleanSocial.facebook}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-9 h-9 rounded-full bg-[#16181E] border border-[#C5A059]/30 flex items-center justify-center text-[#E5C07B] hover:scale-110 transition-transform"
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
                        className="w-9 h-9 rounded-full bg-[#16181E] border border-[#C5A059]/30 flex items-center justify-center text-[#E5C07B] hover:scale-110 transition-transform"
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
                        className="w-9 h-9 rounded-full bg-[#16181E] border border-[#C5A059]/30 flex items-center justify-center text-[#E5C07B] hover:scale-110 transition-transform"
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
            <div className="min-h-[440px] rounded-2xl overflow-hidden border border-[#C5A059]/30 shadow-2xl relative">
              <RestaurantLocationMap
                name={restaurant.name}
                address={restaurant.address}
                city={restaurant.city}
                latitude={restaurant.latitude}
                longitude={restaurant.longitude}
                themeColor={luxuryGold}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-black text-center border-t border-[#C5A059]/10 font-luxury-sans text-xs text-gray-500">
        <p className="mb-4">
          &copy; {new Date().getFullYear()} <strong className="text-gray-300">{restaurant.name}</strong>. Expérience orchestrée par{" "}
          <Link href="/" className="text-[#C5A059] hover:underline">
            ChopChop
          </Link>
        </p>
        <div className="max-w-md mx-auto px-5 pt-4 border-t border-white/5 flex items-center justify-center gap-6">
          <Link
            href={`/${slug}/legal/mentions`}
            className="hover:text-[#C5A059] transition-colors cursor-pointer"
          >
            Mentions Légales
          </Link>
          <span className="text-gray-700">&bull;</span>
          <Link
            href={`/${slug}/legal/privacy`}
            className="hover:text-[#C5A059] transition-colors cursor-pointer"
          >
            Politique de Confidentialité
          </Link>
        </div>
      </footer>

      {/* Fixed WhatsApp Concierge */}
      {cleanPhone && (
        <a
          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
            `Bonjour *${restaurant.name}*, je souhaite me renseigner pour une réservation ou une commande.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-[#C5A059] hover:bg-[#E5C07B] text-black px-4 py-3 rounded-full shadow-2xl hover:scale-105 transition-all cursor-pointer font-luxury-sans text-xs font-bold uppercase tracking-wider"
          title="Conciergerie WhatsApp"
        >
          <MessageCircle size={18} className="fill-black text-[#C5A059]" />
          <span>Conciergerie</span>
        </a>
      )}
    </div>
  );
}
