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
import { getFontById } from "@/lib/fontRegistry";
import { TemplateProps } from "./types";
import {
  getBusinessHours,
  getOpenStatus,
  getActivePaymentMethods,
  getCleanSocialLinks,
  getReservationConfig,
  hasTextContent,
  getTemplateTranslations,
  translateDay,
  translatePaymentMethod,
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
  fontFamily,
  socialLinks,
  cartStore,
  cartCount,
  language = "fr",
}: TemplateProps) {
  const t = getTemplateTranslations(language);
  const fontObj = getFontById(fontFamily);
  const [menuOpen, setMenuOpen] = useState(false);
  const accent = themeColor && themeColor !== "#E8181B" ? themeColor : "#5E7153";

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 70, behavior: "smooth" });
  };

  // Données réelles du restaurant
  const businessHours = getBusinessHours(restaurant.settings);
  const openStatus = getOpenStatus(restaurant.settings, language);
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
    { id: "accueil", label: t.navHome },
    { id: "menu", label: t.navMenu },
    { id: "contact", label: t.locationAndHours },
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
          aria-label={`${t.add} ${product.name}`}
          className={`${h} px-4 rounded-full text-xs font-medium bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-900 dark:text-white transition-colors flex items-center gap-1.5 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]`}
        >
          <Plus className="w-3.5 h-3.5" /> {t.choose}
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
          aria-label={`${t.removeOne} ${product.name}`}
          className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/20 dark:hover:bg-black/10 cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="min-w-4 text-center tabular-nums">{cartItem.qty}</span>
        <button
          onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
          aria-label={`${t.addOne} ${product.name}`}
          className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/20 dark:hover:bg-black/10 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

  // La navigation est transparente (texte blanc) tant qu'on est sur la cover
  const overHero = !scrolled && !menuOpen;
  const linkHover = overHero ? "hover:text-white" : "hover:text-stone-900 dark:hover:text-white";
  const iconBtn = overHero
    ? "bg-white/15 backdrop-blur-md text-white hover:bg-white/25"
    : "bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-900 dark:text-white";

  const socialBtn =
    "w-9 h-9 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-300 hover:scale-105 transition-all cursor-pointer";

  const categoryTabs = [
    { id: "all", name: t.allDishes, count: allProducts.length },
    ...(restaurant.categories || []).map((c: any) => ({ id: c.id, name: c.name, count: c.products?.length ?? 0 })),
  ];

  return (
    <div
      style={{ ["--accent" as any]: accent }}
      className="min-h-screen font-zen bg-[#FDFBF7] dark:bg-[#121314] text-[#2D2A26] dark:text-[#E8E6E1] selection:bg-[#E2DACD] selection:text-black"
    >
      <style>{`
        @import url('${fontObj.googleFontUrl}');
        .font-zen, .font-display { font-family: ${fontObj.family} !important; }
        @keyframes zen-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        .zen-rise { animation: zen-rise .9s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .zen-rise { animation: none; } html { scroll-behavior: auto; } }
      `}</style>

      {/* Navigation : transparente sur la cover, puis opaque au scroll */}
      <nav
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${overHero
          ? "bg-transparent py-5 md:py-6"
          : "bg-[#FDFBF7]/90 dark:bg-[#121314]/90 backdrop-blur-md shadow-sm border-b border-stone-200/60 dark:border-stone-800 py-3"
          }`}
      >
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 flex items-center justify-between gap-3">
          <button onClick={() => scrollTo("accueil")} className="flex items-center gap-3 min-w-0 text-left cursor-pointer">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className={`h-10 w-10 rounded-full object-cover shrink-0 border ${overHero ? "border-white/60 bg-white" : "border-stone-300 dark:border-stone-700"
                  }`}
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium shrink-0 ring-1 ring-white/30"
                style={{ backgroundColor: accent }}
              >
                {initial}
              </div>
            )}
            <div className="flex flex-col min-w-0">
              <span
                className={`font-semibold text-lg tracking-tight leading-tight truncate max-w-[170px] sm:max-w-[300px] transition-colors ${overHero ? "text-white" : "text-stone-900 dark:text-white"
                  }`}
              >
                {restaurant.name}
              </span>
              {restaurant.speciality && (
                <span
                  className={`text-[11px] font-normal truncate max-w-[170px] sm:max-w-[300px] transition-colors ${overHero ? "text-white/75" : "text-stone-500 dark:text-stone-400"
                    }`}
                >
                  {restaurant.speciality}
                </span>
              )}
            </div>
          </button>

          <div
            className={`hidden md:flex items-center gap-8 text-sm font-medium transition-colors ${overHero ? "text-white/90" : "text-stone-600 dark:text-stone-300"
              }`}
          >
            {navLinks.slice(1, 2).map((l) => (
              <button key={l.id} onClick={() => scrollTo(l.id)} className={`${linkHover} transition-colors cursor-pointer`}>
                {l.label}
              </button>
            ))}
            {reservationConfig.enabled && (
              <Link href={`/${slug}/reserver`} className={`${linkHover} transition-colors`}>
                {t.navReservation}
              </Link>
            )}
            {navLinks.slice(2).map((l) => (
              <button key={l.id} onClick={() => scrollTo(l.id)} className={`${linkHover} transition-colors cursor-pointer`}>
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className={`p-1 rounded-full transition-colors ${overHero ? "bg-white/15 backdrop-blur-md text-white" : "bg-stone-100 dark:bg-stone-800"}`}>
              <ThemeToggle />
            </div>
            <Link
              href={`/${slug}/panier`}
              className={`relative flex items-center p-2.5 rounded-full transition-all hover:scale-105 ${iconBtn}`}
              aria-label={`${t.myCart}${cartCount > 0 ? `, ${t.articlesCount(cartCount)}` : ""}`}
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
              className={`md:hidden p-2.5 rounded-full cursor-pointer ${iconBtn}`}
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
                  {t.navReservation}
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Hero : vraie image de couverture plein écran */}
      <section
        id="accueil"
        className="relative min-h-[100svh] flex flex-col items-center justify-center overflow-hidden rounded-b-[2.5rem] md:rounded-b-[4rem] bg-stone-900 text-white"
      >
        {restaurant.coverUrl ? (
          <img src={restaurant.coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(160deg, ${accent}, color-mix(in srgb, ${accent} 35%, #121314))` }}
          >
            <span className="absolute -right-10 -bottom-24 text-[26rem] leading-none font-light text-white/[0.07] select-none">
              {initial}
            </span>
          </div>
        )}

        {/* Voile : haut pour la navigation, bas pour la lisibilité du texte */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-black/75 pointer-events-none" />

        <div className="relative w-full max-w-[900px] mx-auto px-5 sm:px-6 pt-32 pb-32 md:pb-36 text-center zen-rise">
          {restaurant.logoUrl ? (
            <img
              src={restaurant.logoUrl}
              alt={`Logo ${restaurant.name}`}
              className="mx-auto mb-6 h-20 w-20 sm:h-24 sm:w-24 rounded-full object-cover bg-white p-0.5 ring-4 ring-white/25 shadow-2xl"
            />
          ) : (
            <div
              className="mx-auto mb-6 h-20 w-20 sm:h-24 sm:w-24 rounded-full flex items-center justify-center text-3xl font-light ring-4 ring-white/25 shadow-2xl"
              style={{ backgroundColor: accent }}
            >
              {initial}
            </div>
          )}

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white/90 text-xs font-medium tracking-wide mb-6">
            <Leaf className="w-3.5 h-3.5 text-white" />
            {restaurant.speciality || (language === "en" ? "Artisanal & Natural" : "Artisanal & Naturel")}
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-light tracking-tight mb-6 leading-tight break-words drop-shadow-sm">
            {restaurant.name}
          </h1>

          <div className="max-w-2xl mx-auto mb-10 text-white/85 text-base md:text-lg leading-relaxed font-normal [&_*]:text-inherit">
            {hasTextContent(restaurant.description) ? (
              <SafeHtml html={restaurant.description} />
            ) : (
              <p>{t.heroDefaultDescription}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => scrollTo("menu")}
              className="px-7 py-3.5 rounded-full text-white font-medium text-sm shadow-lg ring-1 ring-white/25 hover:brightness-110 transition-all cursor-pointer flex items-center gap-2"
              style={{ backgroundColor: accent }}
            >
              {t.discoverMenu} <ArrowRight className="w-4 h-4" />
            </button>
            {reservationConfig.enabled && (
              <Link
                href={`/${slug}/reserver`}
                className="px-7 py-3.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white font-medium text-sm transition-all"
              >
                {t.bookATable}
              </Link>
            )}
          </div>
        </div>

        {/* Infos en bas de la cover */}
        <div className="absolute bottom-6 md:bottom-9 inset-x-0 px-5 flex flex-wrap items-center justify-center gap-3">
          {location && (
            <div className="flex items-center gap-2 backdrop-blur-md bg-black/40 text-white border border-white/15 px-4 py-2 rounded-2xl shadow-lg">
              <MapPin className="w-3.5 h-3.5 text-stone-300 shrink-0" />
              <span className="text-xs font-light tracking-wide">{location}</span>
            </div>
          )}
          <div className="flex items-center gap-2 backdrop-blur-md bg-black/40 text-white border border-white/15 px-4 py-2 rounded-2xl shadow-lg text-xs">
            <span className={`w-2 h-2 rounded-full ${openStatus.isOpen ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-stone-400"}`} />
            <span className="font-light tracking-wide">
              {openStatus.isOpen ? (openStatus.todayHours ? t.openStatus.openWithHours(openStatus.todayHours) : t.openStatus.open) : t.openStatus.closed}
            </span>
          </div>
        </div>
      </section>

      {/* Menu */}
      <section id="menu" className="pt-20 pb-24 bg-stone-50/60 dark:bg-[#161719] border-y border-stone-200/50 dark:border-stone-800/80">
        <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-normal text-stone-900 dark:text-white mb-2">{t.menuTitle}</h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm">
              {openStatus.isOpen
                ? (openStatus.todayHours ? t.openStatus.openWithHours(openStatus.todayHours) : t.openStatus.open)
                : t.openStatus.closed}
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
              {t.noDishesFound}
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
                      {product.description || t.defaultDishDescription}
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
              <h2 className="text-3xl font-light text-stone-900 dark:text-white mb-6">{t.locationAndHours}</h2>
              <div className="space-y-6 text-sm text-stone-600 dark:text-stone-300">
                {/* Adresse */}
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-medium text-stone-900 dark:text-white">{restaurant.address || t.addressNotSpecified}</div>
                    {location && <div className="text-xs text-stone-500 dark:text-stone-400">{location}</div>}
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium hover:underline underline-offset-4"
                      style={{ color: accent }}
                    >
                      <Navigation className="w-3.5 h-3.5" /> {t.directions}
                    </a>
                  </div>
                </div>

                {/* Horaires */}
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-stone-400 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-stone-900 dark:text-white">{t.openingHours}</div>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${openStatus.isOpen
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300"
                          }`}
                      >
                        {openStatus.isOpen ? t.openStatus.open : t.openStatus.closed}
                      </span>
                    </div>

                    {businessHours.length > 0 ? (
                      <div className="bg-stone-50 dark:bg-stone-900/60 rounded-xl p-3 border border-stone-200/50 dark:border-stone-800 space-y-1 text-xs">
                        {businessHours.map((bh, idx) => (
                          <div key={idx} className="flex justify-between py-1 border-b border-stone-200/40 dark:border-stone-800 last:border-none">
                            <span className="text-stone-700 dark:text-stone-300">{translateDay(bh.day, language)}</span>
                            <span className={bh.active ? "text-stone-950 dark:text-white font-medium tabular-nums" : "text-stone-400 italic"}>
                              {bh.active ? `${bh.open} - ${bh.close}` : t.openStatus.closed}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-xs text-stone-500">{t.usualHours}</div>
                    )}
                  </div>
                </div>

                {/* Paiement */}
                <div className="flex items-start gap-3">
                  <CreditCard className="w-5 h-5 text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-medium text-stone-900 dark:text-white mb-1.5">{t.acceptedPayments}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {activePayments.length > 0 ? (
                        activePayments.map((method, idx) => (
                          <span key={idx} className="px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs">
                            {translatePaymentMethod(method, language)}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-stone-500">{t.defaultPayments}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Contact */}
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-medium text-stone-900 dark:text-white">{t.ordersAndInquiries}</div>
                    {rawPhone ? (
                      <a href={`tel:${rawPhone.replace(/\s/g, "")}`} className="text-xs text-stone-500 dark:text-stone-400 hover:underline underline-offset-4">
                        {rawPhone}
                      </a>
                    ) : (
                      <div className="text-xs text-stone-500">{t.notSpecified}</div>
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
                    <span className="text-xs text-stone-500 dark:text-stone-400 font-medium">{t.followUs} :</span>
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
          &copy; {new Date().getFullYear()} {restaurant.name} &bull; {t.poweredBy}{" "}
          <Link href="/" className="text-stone-800 dark:text-stone-200 hover:underline">ChopChop</Link>
        </p>
        <div className="max-w-md mx-auto px-5 pt-3 border-t border-stone-200/40 dark:border-stone-800/40 flex items-center justify-center gap-6 text-[11px]">
          <Link href={`/${slug}/legal/mentions`} className="hover:text-stone-900 dark:hover:text-white transition-colors">
            {t.legalMentions}
          </Link>
          <span aria-hidden>&bull;</span>
          <Link href={`/${slug}/legal/privacy`} className="hover:text-stone-900 dark:hover:text-white transition-colors">
            {t.privacyPolicy}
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
              {t.articlesCount(cartCount)}
            </span>
            <span className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold tabular-nums">
              {t.viewCart} · {formatPrice(cartTotal)}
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
                aria-label={t.productDrawer.close}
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
                {selectedProduct.description || t.defaultDishDescription}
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
            language === "en"
              ? `Hello *${restaurant.name}*, I'm browsing your menu on ChopChop.`
              : `Bonjour *${restaurant.name}*, je consulte votre carte sur ChopChop.`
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
