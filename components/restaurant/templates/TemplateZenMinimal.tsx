"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ShoppingCart, MapPin, Phone, Clock,
  Plus, Minus, MessageCircle, Leaf,
  CreditCard, Mail, Menu as MenuIcon, X, Navigation, ArrowRight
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
    <div className="w-full h-full min-h-[420px] bg-stone-200 dark:bg-stone-900 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9a7.3 7.3 0 0 0 4.2 1.3V7.2a4.3 4.3 0 0 1-3.1-1.4z" />
  </svg>
);

const formatPrice = (v: any) => `${Number(v || 0).toLocaleString("fr-FR")} FCFA`;

export default function TemplateZenMinimal({
  restaurant,
  slug,
  activeCategory,
  setActiveCategory,
  displayedProducts,
  allProducts,
  selectedProduct,
  setSelectedProduct,
  scrolled,
  themeColor,
  socialLinks,
  cartStore,
  cartCount,
}: TemplateProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const accent = themeColor && themeColor !== "#E8181B" ? themeColor : "#5E7153";

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 70, behavior: "smooth" });
  };

  // Données réelles du restaurant
  const businessHours = getBusinessHours(restaurant.settings);
  const openStatus = getOpenStatus(restaurant.settings);
  const activePayments = getActivePaymentMethods(restaurant.settings);
  const cleanSocial = getCleanSocialLinks(restaurant.settings?.socialLinks, socialLinks);
  const reservationConfig = getReservationConfig(restaurant);

  const rawPhone = cleanSocial.whatsapp || restaurant.phone || restaurant.owner?.phone || "";
  let cleanPhone = rawPhone.replace(/[^0-9]/g, "");
  if (cleanPhone.length === 10 && cleanPhone.startsWith("0")) cleanPhone = "225" + cleanPhone;

  const initial = restaurant.name ? restaurant.name[0] : "Z";
  const location = [restaurant.city, restaurant.country].filter(Boolean).join(", ");
  const cartTotal = cartStore.items.reduce((s: number, i: any) => s + Number(i.price || 0) * Number(i.qty || 0), 0);

  const mapsUrl =
    restaurant.latitude && restaurant.longitude
      ? `https://www.google.com/maps/search/?api=1&query=${restaurant.latitude},${restaurant.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        [restaurant.name, restaurant.address, restaurant.city].filter(Boolean).join(", ")
      )}`;

  const navLinks: { id: string; label: string }[] = [
    { id: "accueil", label: "Maison" },
    { id: "menu", label: "La Carte" },
    { id: "contact", label: "Lieu & Horaires" },
  ];

  const Qty = ({ product, size = "sm" }: { product: any; size?: "sm" | "lg" }) => {
    const cartItem = cartStore.items.find((i: any) => i.id === product.id);
    const h = size === "lg" ? "h-11" : "h-9";
    if (!cartItem) {
      return (
        <button
          onClick={(e) => {
            e.stopPropagation();
            cartStore.addItem({
              id: product.id,
              name: product.name,
              price: Number(product.basePrice),
              image: product.imageUrl,
              restaurantId: restaurant.id,
              restaurantName: restaurant.name,
              qty: 1,
            });
          }}
          aria-label={`Ajouter ${product.name} au panier`}
          className={`${h} px-4 rounded-full text-xs font-medium bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-900 dark:text-white transition-colors flex items-center gap-1.5 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]`}
        >
          <Plus className="w-3.5 h-3.5" /> Choisir
        </button>
      );
    }
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className={`${h} flex items-center gap-1 bg-stone-900 text-white dark:bg-white dark:text-black px-1.5 rounded-full text-xs font-medium`}
      >
        <button
          onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)}
          aria-label={`Retirer un ${product.name}`}
          className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/20 dark:hover:bg-black/10 cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="min-w-4 text-center tabular-nums">{cartItem.qty}</span>
        <button
          onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
          aria-label={`Ajouter un ${product.name}`}
          className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/20 dark:hover:bg-black/10 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

  const socialBtn =
    "w-9 h-9 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-300 hover:scale-105 transition-all cursor-pointer";

  const categoryTabs = [
    { id: "all", name: "Toute la carte", count: allProducts.length },
    ...(restaurant.categories || []).map((c: any) => ({ id: c.id, name: c.name, count: c.products?.length ?? 0 })),
  ];

  return (
    <div
      style={{ ["--accent" as any]: accent }}
      className="min-h-screen font-zen bg-[#FDFBF7] dark:bg-[#121314] text-[#2D2A26] dark:text-[#E8E6E1] selection:bg-[#E2DACD] selection:text-black"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        .font-zen { font-family: 'Outfit', system-ui, sans-serif; }
        @keyframes zen-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        .zen-rise { animation: zen-rise .9s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .zen-rise { animation: none; } html { scroll-behavior: auto; } }
      `}</style>

      {/* Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${scrolled || menuOpen
            ? "bg-[#FDFBF7]/90 dark:bg-[#121314]/90 backdrop-blur-md shadow-sm border-b border-stone-200/60 dark:border-stone-800 py-3"
            : "bg-transparent py-5 md:py-6"
          }`}
      >
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 flex items-center justify-between gap-3">
          <button onClick={() => scrollTo("accueil")} className="flex items-center gap-3 min-w-0 text-left cursor-pointer">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className="h-10 w-10 rounded-full object-cover border border-stone-300 dark:border-stone-700 shrink-0"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium shrink-0"
                style={{ backgroundColor: accent }}
              >
                {initial}
              </div>
            )}
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-lg tracking-tight text-stone-900 dark:text-white leading-tight truncate max-w-[170px] sm:max-w-[300px]">
                {restaurant.name}
              </span>
              {restaurant.speciality && (
                <span className="text-[11px] text-stone-500 dark:text-stone-400 font-normal truncate max-w-[170px] sm:max-w-[300px]">
                  {restaurant.speciality}
                </span>
              )}
            </div>
          </button>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-600 dark:text-stone-300">
            {navLinks.slice(1, 2).map((l) => (
              <button key={l.id} onClick={() => scrollTo(l.id)} className="hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer">
                {l.label}
              </button>
            ))}
            {reservationConfig.enabled && (
              <Link href={`/${slug}/reserver`} className="hover:text-stone-900 dark:hover:text-white transition-colors">
                Réservation
              </Link>
            )}
            {navLinks.slice(2).map((l) => (
              <button key={l.id} onClick={() => scrollTo(l.id)} className="hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer">
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="p-1 rounded-full bg-stone-100 dark:bg-stone-800">
              <ThemeToggle />
            </div>
            <Link
              href={`/${slug}/panier`}
              className="relative flex items-center p-2.5 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-900 dark:text-white transition-transform hover:scale-105"
              aria-label={`Mon panier${cartCount > 0 ? `, ${cartCount} article${cartCount > 1 ? "s" : ""}` : ""}`}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-white text-[10px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow"
                  style={{ backgroundColor: accent }}
                >
                  {cartCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={menuOpen}
              className="md:hidden p-2.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-white cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        {menuOpen && (
          <div className="md:hidden px-5 pt-3 pb-4">
            <div className="rounded-2xl bg-white dark:bg-[#1A1B1E] border border-stone-200/70 dark:border-stone-800 p-2 shadow-lg text-sm font-medium">
              {navLinks.map((l) => (
                <button
                  key={l.id}
                  onClick={() => scrollTo(l.id)}
                  className="w-full text-left px-4 py-3 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                >
                  {l.label}
                </button>
              ))}
              {reservationConfig.enabled && (
                <Link
                  href={`/${slug}/reserver`}
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-3 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  Réservation
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section id="accueil" className="pt-32 pb-20 md:pt-44 md:pb-28">
        <div className="w-full max-w-[1100px] mx-auto px-5 sm:px-6 text-center">
          <div className="zen-rise">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 text-xs font-medium tracking-wide mb-6">
              <Leaf className="w-3.5 h-3.5" style={{ color: accent }} />
              {restaurant.speciality || "Artisanal & Naturel"}
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-light text-stone-900 dark:text-white tracking-tight mb-6 leading-tight break-words">
              {restaurant.name}
            </h1>

            <div className="max-w-2xl mx-auto mb-10 text-stone-600 dark:text-stone-300 text-base md:text-lg leading-relaxed font-normal">
              {hasTextContent(restaurant.description) ? (
                <SafeHtml html={restaurant.description} />
              ) : (
                <p>Bienvenue chez {restaurant.name}. Découvrez une carte soignée et commandez facilement en ligne.</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
              <button
                onClick={() => scrollTo("menu")}
                className="px-7 py-3.5 rounded-full text-white font-medium text-sm shadow-sm hover:opacity-90 transition-all cursor-pointer flex items-center gap-2"
                style={{ backgroundColor: accent }}
              >
                Découvrir la carte <ArrowRight className="w-4 h-4" />
              </button>
              {reservationConfig.enabled && (
                <Link
                  href={`/${slug}/reserver`}
                  className="px-7 py-3.5 rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white font-medium text-sm hover:bg-stone-50 dark:hover:bg-stone-700 transition-all"
                >
                  Réserver une table
                </Link>
              )}
            </div>
          </div>

          {/* Cover encadré façon galerie */}
          <div className="max-w-5xl mx-auto mt-4">
            <div className="p-3 sm:p-4 md:p-5 bg-stone-100/90 dark:bg-[#18191C] border border-stone-200/80 dark:border-stone-800/80 rounded-[2.5rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.06)] dark:shadow-[0_30px_70px_-20px_rgba(0,0,0,0.45)] group">
              <div className="relative aspect-[16/10] sm:aspect-[21/10] w-full rounded-[2rem] overflow-hidden bg-stone-200 dark:bg-stone-900 border border-stone-300/40 dark:border-white/5">
                {restaurant.coverUrl ? (
                  <img
                    src={restaurant.coverUrl}
                    alt={restaurant.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center p-8 text-center"
                    style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${accent} 18%, #f5f3ee), color-mix(in srgb, ${accent} 38%, #d9d5cb))` }}
                  >
                    {restaurant.logoUrl ? (
                      <img src={restaurant.logoUrl} alt="" className="w-20 h-20 rounded-full object-cover bg-white shadow-md mb-3" />
                    ) : (
                      <div
                        className="w-20 h-20 rounded-full flex items-center justify-center text-white text-3xl font-light mb-3 shadow-md"
                        style={{ backgroundColor: accent }}
                      >
                        {initial}
                      </div>
                    )}
                    <span className="text-xl font-light tracking-wide text-stone-800">{restaurant.name}</span>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />

                {/* Logo sur le cover */}
                {restaurant.coverUrl && restaurant.logoUrl && (
                  <img
                    src={restaurant.logoUrl}
                    alt=""
                    className="absolute top-4 left-4 sm:top-6 sm:left-6 w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover bg-white border-2 border-white/70 shadow-lg"
                  />
                )}

                {location && (
                  <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 flex items-center gap-2 backdrop-blur-md bg-black/40 text-white border border-white/15 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-2xl shadow-lg">
                    <MapPin className="w-3.5 h-3.5 text-stone-300 shrink-0" />
                    <span className="text-xs font-light tracking-wide truncate max-w-[150px] sm:max-w-none">{location}</span>
                  </div>
                )}

                <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 backdrop-blur-md bg-black/40 text-white border border-white/15 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-2xl shadow-lg flex items-center gap-2 text-xs">
                  <span className={`w-2 h-2 rounded-full ${openStatus.isOpen ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-stone-400"}`} />
                  <span className="font-light tracking-wide">
                    {openStatus.isOpen ? (openStatus.todayHours ? `Ouvert · ${openStatus.todayHours}` : "Ouvert") : "Fermé"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Menu */}
      <section id="menu" className="pt-20 pb-24 bg-stone-50/60 dark:bg-[#161719] border-y border-stone-200/50 dark:border-stone-800/80">
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-normal text-stone-900 dark:text-white mb-2">Notre Carte</h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm">
              {openStatus.isOpen
                ? `Ouvert aujourd'hui${openStatus.todayHours ? ` (${openStatus.todayHours})` : ""}`
                : "Fermé actuellement"}
            </p>
          </div>
        </div>

        {/* Catégories : collées sous la navigation */}
        <div className="sticky top-[64px] z-30 py-3 mb-10 bg-stone-50/90 dark:bg-[#161719]/90 backdrop-blur-md border-b border-stone-200/50 dark:border-stone-800/60">
          <div
            className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label="Catégories"
          >
            <div className="flex gap-2 w-max mx-auto px-5 sm:px-6">
              {categoryTabs.map((cat: any) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${active
                        ? "bg-stone-900 text-white dark:bg-white dark:text-black shadow-sm"
                        : "bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700 hover:border-stone-400"
                      }`}
                  >
                    {cat.name} ({cat.count})
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6">
          {displayedProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 dark:border-stone-700 p-12 text-center text-sm text-stone-500">
              Aucun plat dans cette catégorie pour le moment.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedProducts.map((product: any) => (
                <article
                  key={product.id}
                  className="bg-white dark:bg-[#1A1B1E] rounded-2xl p-5 border border-stone-200/70 dark:border-stone-800 shadow-sm hover:shadow-md transition-all flex flex-col group"
                >
                  <button
                    onClick={() => setSelectedProduct(product)}
                    aria-label={`Voir le détail de ${product.name}`}
                    className="block h-48 w-full rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-900 mb-4 cursor-pointer"
                  >
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : restaurant.logoUrl ? (
                      <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `color-mix(in srgb, ${accent} 10%, transparent)` }}>
                        <img src={restaurant.logoUrl} alt="" className="w-20 h-20 rounded-full object-cover opacity-70" />
                      </div>
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center text-4xl font-light text-white/90"
                        style={{ backgroundColor: accent }}
                      >
                        {initial}
                      </div>
                    )}
                  </button>

                  <div className="flex-1">
                    <h3 className="font-medium text-base text-stone-900 dark:text-white mb-1">
                      <button onClick={() => setSelectedProduct(product)} className="text-left hover:opacity-80 transition-opacity cursor-pointer">
                        {product.name}
                      </button>
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 leading-relaxed mb-4">
                      {product.description || "Ingrédients frais et préparation soignée."}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between">
                    <span className="text-sm font-semibold text-stone-900 dark:text-white tabular-nums">
                      {formatPrice(product.basePrice)}
                    </span>
                    <Qty product={product} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lieu, horaires, paiement */}
      <section id="contact" className="py-20">
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-3xl font-light text-stone-900 dark:text-white mb-6">Horaires & Emplacement</h2>
              <div className="space-y-6 text-sm text-stone-600 dark:text-stone-300">
                {/* Adresse */}
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-medium text-stone-900 dark:text-white">{restaurant.address || "Adresse non renseignée"}</div>
                    {location && <div className="text-xs text-stone-500 dark:text-stone-400">{location}</div>}
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium hover:underline underline-offset-4"
                      style={{ color: accent }}
                    >
                      <Navigation className="w-3.5 h-3.5" /> Itinéraire
                    </a>
                  </div>
                </div>

                {/* Horaires */}
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-stone-400 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-stone-900 dark:text-white">Planning d'ouverture</div>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${openStatus.isOpen
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300"
                          }`}
                      >
                        {openStatus.isOpen ? "Ouvert" : "Fermé"}
                      </span>
                    </div>

                    {businessHours.length > 0 ? (
                      <div className="bg-stone-50 dark:bg-stone-900/60 rounded-xl p-3 border border-stone-200/50 dark:border-stone-800 space-y-1 text-xs">
                        {businessHours.map((bh, idx) => (
                          <div key={idx} className="flex justify-between py-1 border-b border-stone-200/40 dark:border-stone-800 last:border-none">
                            <span className="text-stone-700 dark:text-stone-300">{bh.day}</span>
                            <span className={bh.active ? "text-stone-950 dark:text-white font-medium tabular-nums" : "text-stone-400 italic"}>
                              {bh.active ? `${bh.open} - ${bh.close}` : "Fermé"}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-xs text-stone-500">Ouvert aux heures habituelles de service.</div>
                    )}
                  </div>
                </div>

                {/* Paiement */}
                <div className="flex items-start gap-3">
                  <CreditCard className="w-5 h-5 text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-medium text-stone-900 dark:text-white mb-1.5">Moyens de paiement acceptés</div>
                    <div className="flex flex-wrap gap-1.5">
                      {activePayments.length > 0 ? (
                        activePayments.map((method, idx) => (
                          <span key={idx} className="px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs">
                            {method}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-stone-500">Mobile Money & Espèces</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Contact */}
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-medium text-stone-900 dark:text-white">Renseignements & Commandes</div>
                    {rawPhone ? (
                      <a href={`tel:${rawPhone.replace(/\s/g, "")}`} className="text-xs text-stone-500 dark:text-stone-400 hover:underline underline-offset-4">
                        {rawPhone}
                      </a>
                    ) : (
                      <div className="text-xs text-stone-500">Non renseigné</div>
                    )}
                    {restaurant.email && (
                      <a href={`mailto:${restaurant.email}`} className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 flex items-center gap-1 hover:underline underline-offset-4">
                        <Mail className="w-3 h-3" /> {restaurant.email}
                      </a>
                    )}
                  </div>
                </div>

                {/* Réseaux */}
                {(cleanSocial.facebook || cleanSocial.instagram || cleanSocial.twitter || cleanSocial.tiktok) && (
                  <div className="pt-2 flex items-center gap-3">
                    <span className="text-xs text-stone-500 dark:text-stone-400 font-medium">Suivez-nous :</span>
                    {cleanSocial.facebook && (
                      <a
                        href={cleanSocial.facebook.startsWith("http") ? cleanSocial.facebook : `https://${cleanSocial.facebook}`}
                        target="_blank" rel="noopener noreferrer" title="Facebook" aria-label="Facebook" className={socialBtn}
                      >
                        <FacebookIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {cleanSocial.instagram && (
                      <a
                        href={cleanSocial.instagram.startsWith("http") ? cleanSocial.instagram : `https://instagram.com/${cleanSocial.instagram.replace("@", "")}`}
                        target="_blank" rel="noopener noreferrer" title="Instagram" aria-label="Instagram" className={socialBtn}
                      >
                        <InstagramIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {cleanSocial.twitter && (
                      <a
                        href={cleanSocial.twitter.startsWith("http") ? cleanSocial.twitter : `https://twitter.com/${cleanSocial.twitter.replace("@", "")}`}
                        target="_blank" rel="noopener noreferrer" title="Twitter / X" aria-label="Twitter / X" className={socialBtn}
                      >
                        <TwitterIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {cleanSocial.tiktok && (
                      <a
                        href={cleanSocial.tiktok.startsWith("http") ? cleanSocial.tiktok : `https://tiktok.com/@${cleanSocial.tiktok.replace("@", "")}`}
                        target="_blank" rel="noopener noreferrer" title="TikTok" aria-label="TikTok" className={socialBtn}
                      >
                        <TikTokIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Carte */}
            <div className="min-h-[380px] lg:min-h-[520px] lg:sticky lg:top-28 rounded-3xl overflow-hidden border border-stone-200/70 dark:border-stone-800 shadow-sm relative">
              <RestaurantLocationMap
                name={restaurant.name}
                address={restaurant.address}
                city={restaurant.city}
                latitude={restaurant.latitude}
                longitude={restaurant.longitude}
                themeColor={accent}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`py-12 border-t border-stone-200/60 dark:border-stone-800 text-center text-xs text-stone-500 dark:text-stone-400 ${cartCount > 0 ? "pb-28 md:pb-12" : ""}`}>
        <p className="mb-3">
          &copy; {new Date().getFullYear()} {restaurant.name} &bull; Propulsé par{" "}
          <Link href="/" className="text-stone-800 dark:text-stone-200 hover:underline">ChopChop</Link>
        </p>
        <div className="max-w-md mx-auto px-5 pt-3 border-t border-stone-200/40 dark:border-stone-800/40 flex items-center justify-center gap-6 text-[11px]">
          <Link href={`/${slug}/legal/mentions`} className="hover:text-stone-900 dark:hover:text-white transition-colors">
            Mentions Légales
          </Link>
          <span aria-hidden>&bull;</span>
          <Link href={`/${slug}/legal/privacy`} className="hover:text-stone-900 dark:hover:text-white transition-colors">
            Politique de Confidentialité
          </Link>
        </div>
      </footer>

      {/* Barre panier mobile */}
      {cartCount > 0 && (
        <div className="md:hidden fixed bottom-4 left-4 right-4 z-50">
          <Link
            href={`/${slug}/panier`}
            className="flex items-center justify-between rounded-full text-white pl-5 pr-2 py-2 shadow-xl"
            style={{ backgroundColor: accent }}
          >
            <span className="flex items-center gap-2 text-sm font-medium">
              <ShoppingCart className="w-4 h-4" />
              {cartCount} article{cartCount > 1 ? "s" : ""}
            </span>
            <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold tabular-nums">
              Voir le panier · {formatPrice(cartTotal)}
            </span>
          </Link>
        </div>
      )}

      {/* Fiche produit */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-6"
          onClick={() => setSelectedProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedProduct.name}
        >
          <div
            className="w-full sm:max-w-lg max-h-[92svh] overflow-y-auto rounded-t-[2rem] sm:rounded-[2rem] bg-[#FDFBF7] dark:bg-[#1A1B1E] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-stone-100 dark:bg-stone-900">
              {selectedProduct.imageUrl ? (
                <img src={selectedProduct.imageUrl} alt={selectedProduct.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl font-light text-white/90" style={{ backgroundColor: accent }}>
                  {initial}
                </div>
              )}
              <button
                onClick={() => setSelectedProduct(null)}
                aria-label="Fermer"
                className="absolute top-3 right-3 h-10 w-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-2xl font-normal text-stone-900 dark:text-white leading-tight">{selectedProduct.name}</h3>
                <span className="text-base font-semibold whitespace-nowrap tabular-nums text-stone-900 dark:text-white">
                  {formatPrice(selectedProduct.basePrice)}
                </span>
              </div>
              <p className="mt-3 text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                {selectedProduct.description || "Ingrédients frais et préparation soignée."}
              </p>
              <div className="mt-6 flex justify-end">
                <Qty product={selectedProduct} size="lg" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp flottant */}
      {cleanPhone && (
        <a
          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
            `Bonjour *${restaurant.name}*, je consulte votre carte sur ChopChop.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Écrire sur WhatsApp"
          className={`fixed right-4 sm:right-6 z-40 flex items-center gap-2 bg-[#25D366] text-white px-3.5 py-2.5 rounded-full shadow-lg hover:scale-105 transition-all text-xs font-medium ${cartCount > 0 ? "bottom-24 md:bottom-6" : "bottom-6"
            }`}
        >
          <MessageCircle size={17} className="fill-white" />
          <span>WhatsApp</span>
        </a>
      )}
    </div>
  );
}