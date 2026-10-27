"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ShoppingCart, MapPin, Star, Phone, Clock,
  Plus, Minus, CalendarDays, MessageCircle, Zap, Flame,
  CreditCard, Mail, Utensils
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
    <div className="w-full h-full min-h-[420px] bg-neutral-900 rounded-3xl flex items-center justify-center border-2 border-black dark:border-white/10">
      <div className="w-8 h-8 border-4 border-[#FF4500] border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

export default function TemplateStreetBold({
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
  const primaryColor = themeColor && themeColor !== "#E8181B" ? themeColor : "#FF4500";

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 70, behavior: "smooth" });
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
    <div className="min-h-screen bg-[#F6F5F2] dark:bg-[#101114] text-neutral-900 dark:text-neutral-100 font-sans selection:bg-[#FF4500] selection:text-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .font-street { font-family: 'Syne', sans-serif; }
        .font-street-body { font-family: 'Plus Jakarta Sans', sans-serif; }
      `}</style>

      {/* Modern Street Cantine Header */}
      <nav
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-200 ${
          scrolled
            ? "bg-white/95 dark:bg-[#16171B]/95 backdrop-blur-md shadow-md py-3 border-b-2 border-black dark:border-white/10"
            : "bg-transparent py-5"
        }`}
      >
        <div className="w-full max-w-[1300px] mx-auto px-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className="h-11 w-11 rounded-2xl object-cover border-2 border-black dark:border-white/20 shadow-[2px_2px_0px_#000]"
              />
            ) : (
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-street font-black text-xl border-2 border-black shadow-[2px_2px_0px_#000]"
                style={{ backgroundColor: primaryColor }}
              >
                {restaurant.name ? restaurant.name[0] : "S"}
              </div>
            )}
            <div>
              <span className="font-street font-black text-xl tracking-tight uppercase text-black dark:text-white block leading-none">
                {restaurant.name}
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider" style={{ color: primaryColor }}>
                {restaurant.speciality || "Street Cantine"}
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-7 font-street font-bold text-xs uppercase tracking-wider">
            <button
              onClick={() => scrollTo("menu")}
              className="hover:opacity-75 transition-opacity cursor-pointer"
            >
              La Carte
            </button>
            {reservationConfig.enabled && (
              <Link
                href={`/${slug}/reserver`}
                className="hover:opacity-75 transition-opacity cursor-pointer"
              >
                Table & Salle
              </Link>
            )}
            <button
              onClick={() => scrollTo("contact")}
              className="hover:opacity-75 transition-opacity cursor-pointer"
            >
              Comptoir & Horaires
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-1 rounded-xl bg-black/5 dark:bg-white/10">
              <ThemeToggle />
            </div>
            <Link
              href={`/${slug}/panier`}
              className="relative flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black font-street font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_#000] dark:shadow-[3px_3px_0px_rgba(255,255,255,0.2)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer"
              aria-label="Voir mon panier"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Panier</span>
              {cartCount > 0 && (
                <span
                  className="text-white px-2 py-0.5 rounded-md text-[11px] font-black"
                  style={{ backgroundColor: primaryColor }}
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Bold Cantine Hero */}
      <section
        id="accueil"
        className="relative pt-32 pb-20 md:pt-40 md:pb-24 overflow-hidden"
      >
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="text-center max-w-3xl mx-auto mb-12">
            
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border-2 border-black dark:border-white/20 bg-white dark:bg-[#1A1B20] text-xs font-street font-black uppercase tracking-wider mb-5 shadow-[2px_2px_0px_#000]"
              style={{ color: primaryColor }}
            >
              <Flame className="w-4 h-4" /> {restaurant.speciality || "Artisan Street Food"}
            </div>

            <h1 className="font-street font-black text-4xl sm:text-6xl md:text-7xl uppercase tracking-tight text-black dark:text-white leading-[0.98] mb-6">
              {restaurant.name}
            </h1>

            <div className="text-neutral-600 dark:text-neutral-400 font-street-body text-base md:text-lg font-medium leading-relaxed mb-8 max-w-2xl mx-auto">
              {hasTextContent(restaurant.description) ? (
                <SafeHtml html={restaurant.description} />
              ) : (
                <p>
                  Recettes street food artisanales, portions généreuses et assaisonnements authentiques. Commandez en direct au comptoir ou en livraison.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={() => scrollTo("menu")}
                className="px-8 py-4 text-white font-street font-black text-xs uppercase tracking-wider rounded-2xl shadow-[4px_4px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                <Zap className="w-4 h-4 fill-white" /> Commander Tout de Suite
              </button>
              {reservationConfig.enabled && (
                <Link
                  href={`/${slug}/reserver`}
                  className="px-6 py-4 bg-white dark:bg-[#1E2026] border-2 border-black dark:border-white/30 text-black dark:text-white font-street font-black text-xs uppercase tracking-wider rounded-2xl shadow-[4px_4px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <CalendarDays className="w-4 h-4" /> Réserver Une Table
                </Link>
              )}
            </div>

            <div className="mt-8 flex items-center justify-center gap-6 text-xs font-bold text-neutral-600 dark:text-neutral-400 font-street-body">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" style={{ color: primaryColor }} />
                {openStatus.isOpen ? (openStatus.todayHours ? `Ouvert aujourd'hui (${openStatus.todayHours})` : "Ouvert") : "Fermé actuellement"}
              </span>
              {restaurant.averageRating > 0 && (
                <span className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />{" "}
                  {Number(restaurant.averageRating).toFixed(1)} / 5
                </span>
              )}
            </div>
          </div>

          {/* Elevated Architectural Gallery Cover Banner */}
          <div className="max-w-5xl mx-auto">
            <div className="p-3 sm:p-5 rounded-[2.5rem] bg-white dark:bg-[#16171B] border-3 border-black dark:border-white/20 shadow-[8px_8px_0px_#000] dark:shadow-[8px_8px_0px_rgba(255,255,255,0.08)] group">
              <div className="relative aspect-[16/10] sm:aspect-[21/10] w-full rounded-[2rem] overflow-hidden bg-neutral-900 border-2 border-black dark:border-white/10">
                {restaurant.coverUrl ? (
                  <img
                    src={restaurant.coverUrl}
                    alt={restaurant.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#24262E] to-[#121316] text-center">
                    <Utensils className="w-16 h-16 text-neutral-500 mb-3" />
                    <span className="font-street font-black text-3xl uppercase text-white">{restaurant.name}</span>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#FF4500] mt-1" style={{ color: primaryColor }}>
                      {restaurant.speciality || "Street Food"} &bull; {restaurant.city || "Abidjan"}
                    </span>
                  </div>
                )}

                {/* Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                {/* Floating Tactile Badges */}
                <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 flex items-center gap-2 bg-black text-white px-4 py-2 rounded-xl border border-white/20 font-street font-bold text-xs uppercase shadow-md">
                  <MapPin className="w-3.5 h-3.5 text-yellow-400" />
                  <span>{restaurant.city || "Abidjan"}{restaurant.country ? `, ${restaurant.country}` : ""}</span>
                </div>

                <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 bg-yellow-400 text-black px-4 py-2 rounded-xl border-2 border-black font-street font-black text-xs uppercase shadow-[2px_2px_0px_#000]">
                  {openStatus.isOpen ? "⚡ Comptoir Ouvert" : "○ Comptoir Fermé"}
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* The Fast-Order Menu */}
      <section id="menu" className="py-20 border-t-3 border-black dark:border-white/10 bg-white dark:bg-[#141519]">
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-black uppercase tracking-wider block mb-1" style={{ color: primaryColor }}>
                Sélection du Moment
              </span>
              <h2 className="font-street font-black text-3xl sm:text-5xl uppercase tracking-tight text-black dark:text-white">
                La Carte du Comptoir
              </h2>
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex gap-2.5 overflow-x-auto pb-4 mb-10 hide-scrollbar">
            <button
              onClick={() => setActiveCategory("all")}
              className={`px-5 py-3 rounded-2xl font-street font-black text-xs uppercase tracking-wider shrink-0 border-2 transition-all cursor-pointer ${
                activeCategory === "all"
                  ? "text-white border-black shadow-[3px_3px_0px_#000]"
                  : "bg-[#F6F5F2] dark:bg-[#1E2026] text-black dark:text-white border-black/20 hover:border-black"
              }`}
              style={activeCategory === "all" ? { backgroundColor: primaryColor } : {}}
            >
              Tous ({allProducts.length})
            </button>
            {restaurant.categories?.map((cat: any) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-5 py-3 rounded-2xl font-street font-black text-xs uppercase tracking-wider shrink-0 border-2 transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? "text-white border-black shadow-[3px_3px_0px_#000]"
                    : "bg-[#F6F5F2] dark:bg-[#1E2026] text-black dark:text-white border-black/20 hover:border-black"
                }`}
                style={activeCategory === cat.id ? { backgroundColor: primaryColor } : {}}
              >
                {cat.name} ({cat.products.length})
              </button>
            ))}
          </div>

          {/* Product Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayedProducts.map((product: any) => {
              const cartItem = cartStore.items.find((i: any) => i.id === product.id);

              return (
                <div
                  key={product.id}
                  className="bg-[#F6F5F2] dark:bg-[#1A1B20] rounded-2xl border-2 border-black dark:border-white/10 overflow-hidden shadow-[4px_4px_0px_#000] dark:shadow-[4px_4px_0px_rgba(255,255,255,0.1)] hover:-translate-y-1 transition-all flex flex-col group"
                >
                  <div
                    onClick={() => setSelectedProduct(product)}
                    className="h-44 bg-neutral-200 dark:bg-black relative overflow-hidden cursor-pointer"
                  >
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-400">
                        Plat
                      </div>
                    )}
                    <div className="absolute top-2.5 right-2.5 bg-black text-white px-3 py-1 rounded-xl font-street font-black text-xs uppercase tracking-wider border border-white/20 shadow">
                      {product.basePrice} F
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3
                        onClick={() => setSelectedProduct(product)}
                        className="font-street font-bold text-base text-black dark:text-white uppercase leading-snug hover:opacity-80 transition-opacity cursor-pointer mb-1 line-clamp-1"
                      >
                        {product.name}
                      </h3>
                      <p className="font-street-body text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed mb-3 font-normal">
                        {product.description || "Ingrédients frais cuisinés à la commande."}
                      </p>
                    </div>

                    <div className="pt-2">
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
                          className="w-full py-2.5 bg-black dark:bg-white text-white dark:text-black hover:bg-[#FF4500] dark:hover:bg-[#FF4500] hover:text-white font-street font-black text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                        >
                          <Plus className="w-4 h-4" /> Ajouter
                        </button>
                      ) : (
                        <div
                          className="flex items-center justify-between text-white p-1 rounded-xl"
                          style={{ backgroundColor: primaryColor }}
                        >
                          <button
                            onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-black/20 rounded-lg cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-street font-black text-sm">{cartItem.qty}</span>
                          <button
                            onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-black/20 rounded-lg cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Map, Real Business Hours & Comptoir */}
      <section id="contact" className="py-20 border-t-3 border-black dark:border-white/10 bg-[#F6F5F2] dark:bg-[#101114]">
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            <div>
              <span className="text-xs font-black uppercase tracking-wider block mb-1" style={{ color: primaryColor }}>
                Comptoir & Infos
              </span>
              <h2 className="font-street font-black text-3xl sm:text-5xl uppercase text-black dark:text-white mb-6">
                Passez Nous Voir
              </h2>

              <div className="space-y-4 font-bold text-sm">
                {/* Real Address */}
                <div className="p-4 rounded-2xl bg-white dark:bg-[#18191E] border-2 border-black dark:border-white/10 flex items-center gap-4 shadow-[2px_2px_0px_#000]">
                  <MapPin className="w-6 h-6 shrink-0" style={{ color: primaryColor }} />
                  <div>
                    <div className="text-black dark:text-white font-street text-base uppercase">{restaurant.address || "Adresse au comptoir"}</div>
                    <div className="text-xs text-neutral-500 font-street-body">{restaurant.city}, {restaurant.country}</div>
                  </div>
                </div>

                {/* Real Weekly Schedule */}
                <div className="p-4 rounded-2xl bg-white dark:bg-[#18191E] border-2 border-black dark:border-white/10 shadow-[2px_2px_0px_#000]">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5" style={{ color: primaryColor }} />
                      <span className="text-black dark:text-white uppercase font-street text-xs">Horaires du Comptoir</span>
                    </div>
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-md font-black uppercase ${
                        openStatus.isOpen ? "bg-emerald-500 text-white" : "bg-neutral-300 dark:bg-neutral-700 text-black dark:text-white"
                      }`}
                    >
                      {openStatus.isOpen ? "Ouvert" : "Fermé"}
                    </span>
                  </div>

                  {businessHours.length > 0 ? (
                    <div className="space-y-1 text-xs font-semibold font-street-body">
                      {businessHours.map((bh, idx) => (
                        <div key={idx} className="flex justify-between py-0.5 border-b border-black/5 dark:border-white/5 last:border-none">
                          <span className="text-neutral-700 dark:text-neutral-300">{bh.day}</span>
                          <span className={bh.active ? "text-black dark:text-white" : "text-neutral-400 italic"}>
                            {bh.active ? `${bh.open} - ${bh.close}` : "Fermé"}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-neutral-500">Ouvert aux heures habituelles</div>
                  )}
                </div>

                {/* Real Payment Methods */}
                <div className="p-4 rounded-2xl bg-white dark:bg-[#18191E] border-2 border-black dark:border-white/10 shadow-[2px_2px_0px_#000]">
                  <div className="flex items-center gap-2 mb-2">
                    <CreditCard className="w-5 h-5" style={{ color: primaryColor }} />
                    <span className="text-black dark:text-white uppercase font-street text-xs">Paiements Acceptés</span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1 font-street-body">
                    {activePayments.length > 0 ? (
                      activePayments.map((method, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-black/20 dark:border-white/20 text-xs font-bold"
                        >
                          {method}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-neutral-500">Mobile Money & Espèces</span>
                    )}
                  </div>
                </div>

                {/* Contact */}
                <div className="p-4 rounded-2xl bg-white dark:bg-[#18191E] border-2 border-black dark:border-white/10 flex items-center gap-4 shadow-[2px_2px_0px_#000]">
                  <Phone className="w-6 h-6 shrink-0" style={{ color: primaryColor }} />
                  <div>
                    <div className="text-black dark:text-white font-street text-sm uppercase">Contact Rapide</div>
                    <div className="text-xs text-neutral-500 font-street-body">{rawPhone || "Non renseigné"}</div>
                    {restaurant.email && (
                      <div className="text-xs text-neutral-400 mt-0.5 flex items-center gap-1 font-street-body">
                        <Mail className="w-3 h-3" /> {restaurant.email}
                      </div>
                    )}
                  </div>
                </div>

                {/* Real Social Links */}
                {(cleanSocial.facebook || cleanSocial.instagram || cleanSocial.twitter || cleanSocial.tiktok) && (
                  <div className="pt-2 flex items-center gap-3">
                    <span className="text-xs font-street uppercase tracking-wider text-neutral-500">Réseaux :</span>
                    {cleanSocial.facebook && (
                      <a
                        href={cleanSocial.facebook.startsWith("http") ? cleanSocial.facebook : `https://${cleanSocial.facebook}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center hover:scale-105 transition-all shadow-[2px_2px_0px_#000]"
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
                        className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center hover:scale-105 transition-all shadow-[2px_2px_0px_#000]"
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
                        className="w-10 h-10 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center hover:scale-105 transition-all shadow-[2px_2px_0px_#000]"
                        title="Twitter / X"
                      >
                        <TwitterIcon className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Real Map */}
            <div className="min-h-[400px] rounded-3xl overflow-hidden border-3 border-black shadow-[6px_6px_0px_#000] relative">
              <RestaurantLocationMap
                name={restaurant.name}
                address={restaurant.address}
                city={restaurant.city}
                latitude={restaurant.latitude}
                longitude={restaurant.longitude}
                themeColor={primaryColor}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 bg-black text-white text-center text-xs font-bold border-t-2 border-[#27272A] font-street-body">
        <p className="mb-3">
          &copy; {new Date().getFullYear()} {restaurant.name} &bull; Propulsé par{" "}
          <Link href="/" className="hover:underline font-street" style={{ color: primaryColor }}>
            ChopChop
          </Link>
        </p>
        <div className="max-w-md mx-auto px-5 pt-3 border-t border-white/10 flex items-center justify-center gap-6 text-[11px] font-medium text-gray-400">
          <Link
            href={`/${slug}/legal/mentions`}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Mentions Légales
          </Link>
          <span>&bull;</span>
          <Link
            href={`/${slug}/legal/privacy`}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Politique de Confidentialité
          </Link>
        </div>
      </footer>

      {/* Floating Fast WhatsApp */}
      {cleanPhone && (
        <a
          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
            `Salut *${restaurant.name}*, je veux commander en direct !`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-[#25D366] text-white px-4 py-3 rounded-2xl border-2 border-black shadow-[4px_4px_0px_#000] hover:scale-105 transition-all cursor-pointer font-street font-black text-xs uppercase"
          title="WhatsApp Express"
        >
          <MessageCircle size={18} className="fill-white" />
          <span>WhatsApp Express</span>
        </a>
      )}
    </div>
  );
}
