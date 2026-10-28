"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ShoppingCart, MapPin, Phone, Clock, Plus, Minus,
  MessageCircle, CreditCard, Mail, CalendarDays,
  Search, Star, ArrowUpRight, X, UtensilsCrossed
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
  getPlainTextSnippet,
  getTemplateTranslations,
  translateDay,
  translatePaymentMethod,
  FacebookIcon,
  InstagramIcon,
  TwitterIcon,
  TikTokIcon
} from "./templateHelpers";

const RestaurantLocationMap = dynamic(() => import("@/components/maps/RestaurantLocationMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[320px] bg-black/5 dark:bg-white/5 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-neutral-400 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

const formatPrice = (v: any) => `${Number(v || 0).toLocaleString("fr-FR")} FCFA`;

// Texte teinté : couleur du thème en clair, éclaircie en sombre pour une lisibilité impeccable
const ACCENT_TEXT = "text-[var(--accent)] dark:text-[color-mix(in_srgb,var(--accent)_55%,white)]";
// Points de conduite façon carte imprimée parisienne
const Leader = () => <span aria-hidden className="flex-1 mb-1.5 border-b-2 border-dotted border-current opacity-25" />;

export default function TemplateCarteBistrot({
  restaurant,
  slug,
  activeCategory,
  setActiveCategory,
  displayedProducts,
  allProducts,
  selectedProduct: _selectedProduct,
  setSelectedProduct,
  themeColor,
  fontFamily,
  socialLinks,
  cartStore,
  cartCount,
  language = "fr",
}: TemplateProps) {
  const t = getTemplateTranslations(language);
  const fontObj = getFontById(fontFamily);
  const [searchQuery, setSearchQuery] = useState("");
  const accent = themeColor && themeColor !== "#E8181B" ? themeColor : "#9F1D3F";

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 20, behavior: "smooth" });
  };

  const businessHours = getBusinessHours(restaurant.settings);
  const openStatus = getOpenStatus(restaurant.settings, language);
  const activePayments = getActivePaymentMethods(restaurant.settings);
  const cleanSocial = getCleanSocialLinks(restaurant.settings?.socialLinks, socialLinks);
  const reservationConfig = getReservationConfig(restaurant);

  const rawPhone = cleanSocial.whatsapp || restaurant.phone || restaurant.owner?.phone || "";
  let cleanPhone = rawPhone.replace(/[^0-9]/g, "");
  if (cleanPhone.length === 10 && cleanPhone.startsWith("0")) cleanPhone = "225" + cleanPhone;

  const initial = restaurant.name ? restaurant.name[0] : "R";
  const location = [restaurant.city, restaurant.country].filter(Boolean).join(", ");
  const categories: any[] = restaurant.categories || [];

  // Sections affichées : résultats de recherche, toutes les catégories, ou catégorie active
  const sections = (() => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matched = allProducts.filter(
        (p: any) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
      return [
        {
          id: "search",
          name: t.searchResultsFor(searchQuery),
          products: matched,
        },
      ];
    }

    if (activeCategory === "all" && categories.length > 0) {
      return categories
        .filter((c) => c.products?.length)
        .map((c) => ({ id: c.id, name: c.name, products: c.products }));
    }

    return [
      {
        id: String(activeCategory),
        name:
          activeCategory === "all"
            ? t.menuTitle
            : categories.find((c) => c.id === activeCategory)?.name || t.menuTitle,
        products: displayedProducts,
      },
    ];
  })();

  const Qty = ({ product }: { product: any }) => {
    const cartItem = cartStore.items.find((i: any) => i.id === product.id);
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
          className="h-9 px-4 rounded-full border border-[var(--accent)] text-sm font-medium flex items-center gap-1.5 hover:bg-[var(--accent)] hover:text-white transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          <span className={`${ACCENT_TEXT} contents`}><Plus className="w-4 h-4" /></span> {t.add}
        </button>
      );
    }
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="h-9 inline-flex items-center gap-1 rounded-full bg-[var(--accent)] text-white text-sm font-semibold px-1"
      >
        <button
          onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)}
          aria-label={t.removeOne}
          className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/20 cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="min-w-5 text-center tabular-nums">{cartItem.qty}</span>
        <button
          onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
          aria-label={t.addOne}
          className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    );
  };

  const socialBtn =
    "w-10 h-10 rounded-full border border-current/20 flex items-center justify-center hover:bg-[var(--accent)] hover:text-white hover:border-transparent transition cursor-pointer";

  return (
    <div
      style={{ ["--accent" as any]: accent }}
      className="min-h-screen font-body text-[#1C1A1B] dark:text-[#ECE9EA] bg-[color-mix(in_srgb,var(--accent)_6%,white)] dark:bg-[color-mix(in_srgb,var(--accent)_9%,#0B0B0C)] selection:bg-[var(--accent)] selection:text-white"
    >
      <style>{`
        @import url('${fontObj.googleFontUrl}');
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap');
        .font-display { font-family: ${fontObj.family} !important; }
        .font-body { font-family: 'Instrument Sans', ${fontObj.family}, system-ui, sans-serif; }
        @keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        .rise { animation: rise .8s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .rise { animation: none; } html { scroll-behavior: auto; } }
      `}</style>

      {/* Contrôles flottants : thème + panier */}
      <div className="fixed top-3 right-3 sm:top-5 sm:right-5 z-[100] flex items-center gap-2">
        <div className="rounded-full bg-white/90 dark:bg-black/60 backdrop-blur-md shadow-md p-0.5">
          <ThemeToggle />
        </div>
        <Link
          href={`/${slug}/panier`}
          aria-label={t.myCart}
          className="relative h-11 px-4 rounded-full bg-[var(--accent)] text-white shadow-lg flex items-center gap-2 text-sm font-semibold hover:brightness-110 transition"
        >
          <ShoppingCart className="w-[18px] h-[18px]" />
          <span className="hidden sm:inline">{t.cart}</span>
          {cartCount > 0 && (
            <span className="min-w-6 h-6 px-1.5 rounded-full bg-white text-[var(--accent)] text-xs font-bold flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          )}
        </Link>
      </div>

      <div className="relative">
        {/* Panneau identité : 100% FIXE sur desktop, bandeau naturel sur mobile */}
        <aside
          id="accueil"
          className="relative lg:fixed lg:top-0 lg:bottom-0 lg:left-0 lg:w-[380px] xl:w-[420px] 2xl:w-[460px] lg:h-screen min-h-[82svh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden text-white bg-neutral-900 z-30"
        >
          {restaurant.coverUrl ? (
            <img src={restaurant.coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div
              className="absolute inset-0"
              style={{ background: `linear-gradient(160deg, ${accent}, color-mix(in srgb, ${accent} 35%, #0B0B0C))` }}
            >
              <span className="absolute -left-10 top-1/4 font-display text-[30rem] leading-none text-white/[0.07] select-none">
                {initial}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/30 pointer-events-none" />

          <div className="relative min-h-full flex flex-col justify-between p-6 sm:p-8 lg:p-10 pt-20 lg:pt-10">
            <div>
              {restaurant.logoUrl ? (
                <img
                  src={restaurant.logoUrl}
                  alt={`Logo ${restaurant.name}`}
                  className="h-20 w-20 lg:h-24 lg:w-24 rounded-full object-cover bg-white p-1 ring-4 ring-white/25 shadow-2xl"
                />
              ) : (
                <div
                  className="h-20 w-20 lg:h-24 lg:w-24 rounded-full flex items-center justify-center font-display text-4xl ring-4 ring-white/25 shadow-2xl"
                  style={{ backgroundColor: accent }}
                >
                  {initial}
                </div>
              )}
            </div>

            <div className="rise mt-10 lg:mt-16 pb-4">
              <div
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium backdrop-blur-md border mb-4 ${
                  openStatus.isOpen ? "bg-emerald-400/15 border-emerald-300/30 text-emerald-200" : "bg-white/10 border-white/20 text-white/80"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${openStatus.isOpen ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-neutral-400"}`} />
                {openStatus.isOpen
                  ? openStatus.todayHours ? `${t.open}, ${openStatus.todayHours}` : t.open
                  : t.closed}
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-5xl xl:text-6xl leading-[1.05] break-words">
                {restaurant.name}
              </h1>
              {restaurant.speciality && <p className="mt-2 text-base lg:text-lg text-white/85 italic">{restaurant.speciality}</p>}

              <div className="mt-3 text-sm text-white/75 leading-relaxed max-w-sm line-clamp-4">
                {hasTextContent(restaurant.description) ? (
                  <SafeHtml html={restaurant.description} />
                ) : (
                  <p>{t.menuSubtitle}</p>
                )}
              </div>

              {location && (
                <p className="mt-3 flex items-center gap-2 text-sm text-white/80">
                  <MapPin className="w-4 h-4 shrink-0" /> {location}
                </p>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => scrollTo("menu")}
                  className="h-11 px-6 rounded-full bg-white text-neutral-900 font-semibold text-sm hover:bg-white/90 transition cursor-pointer"
                >
                  {t.discoverMenu}
                </button>
                {reservationConfig.enabled && (
                  <Link
                    href={`/${slug}/reserver`}
                    className="h-11 px-5 rounded-full border border-white/40 hover:bg-white/15 backdrop-blur-md text-white font-semibold text-sm flex items-center gap-2 transition"
                  >
                    <CalendarDays className="w-4 h-4" /> {t.navReservation}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Colonne contenu défilant */}
        <main className="min-w-0 lg:pl-[380px] xl:pl-[420px] 2xl:pl-[460px]">
          {/* Carte */}
          <section id="menu" className="px-5 sm:px-10 xl:px-16 pt-14 sm:pt-20 pb-12 max-w-4xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <h2 className="font-display text-4xl sm:text-5xl">{t.menuTitle}</h2>
                <p className="mt-2 text-sm opacity-70">
                  {t.dishesCount(allProducts.length)}. {language === "en" ? "Tap a dish for details." : "Touchez un plat pour le détail."}
                </p>
              </div>

              {/* Recherche rapide */}
              <div className="relative w-full md:max-w-xs">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none" />
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-9 py-2 rounded-full border border-current/20 bg-transparent text-sm font-medium placeholder:opacity-50 focus:outline-none focus:border-[var(--accent)]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                    aria-label="Effacer la recherche"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Catégories (si pas de recherche active) */}
            {!searchQuery && (
              <div className="sticky top-0 z-30 -mx-5 px-5 sm:-mx-10 sm:px-10 xl:-mx-16 xl:px-16 py-4 bg-[color-mix(in_srgb,var(--accent)_6%,white)]/90 dark:bg-[color-mix(in_srgb,var(--accent)_9%,#0B0B0C)]/90 backdrop-blur-md">
                <div className="flex gap-2 overflow-x-auto pr-16 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label={t.allCategories}>
                  {[{ id: "all", name: t.allCategories }, ...categories.map((c) => ({ id: c.id, name: c.name }))].map((cat) => {
                    const active = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`shrink-0 h-10 px-5 rounded-full text-sm font-medium transition cursor-pointer ${
                          active
                            ? "bg-[var(--accent)] text-white shadow-sm"
                            : "border border-current/20 hover:border-[var(--accent)]"
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {sections.every((s) => s.products.length === 0) ? (
              <div className="mt-8 rounded-2xl border border-dashed border-current/25 p-10 text-center text-sm opacity-70">
                {searchQuery ? t.noDishesFoundFor(searchQuery) : t.noDishesFoundDesc}
              </div>
            ) : (
              sections.map((section) => (
                <div key={section.id} className="mt-10">
                  <div className="flex items-center gap-4 mb-2">
                    <h3 className={`font-display text-2xl sm:text-3xl ${ACCENT_TEXT}`}>{section.name}</h3>
                    <span className="flex-1 h-px bg-current opacity-15" />
                  </div>

                  <ul>
                    {section.products.map((product: any) => (
                      <li
                        key={product.id}
                        onClick={() => setSelectedProduct(product)}
                        className="group flex gap-4 py-5 border-b border-current/10 last:border-none cursor-pointer"
                      >
                        <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-2xl overflow-hidden bg-black/5 dark:bg-white/10">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                          ) : restaurant.logoUrl ? (
                            <img src={restaurant.logoUrl} alt="" className="w-full h-full object-contain p-4 opacity-40" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-display text-2xl text-white" style={{ backgroundColor: accent }}>
                              {initial}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-end gap-2">
                            <h4 className="font-semibold text-base sm:text-lg leading-tight">{product.name}</h4>
                            <Leader />
                            <span className={`font-display text-base sm:text-lg whitespace-nowrap ${ACCENT_TEXT}`}>
                              {t.formatPrice(product.basePrice)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm opacity-70 line-clamp-2 leading-relaxed">
                            {product.description || (language === "en" ? "Fresh ingredients and careful preparation." : "Ingrédients frais et préparation soignée.")}
                          </p>
                          <div className="mt-3">
                            <Qty product={product} />
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </section>

          {/* Réservations (si activées dans les paramètres) */}
          {reservationConfig.enabled && (
            <section id="reserver" className="px-5 sm:px-10 xl:px-16 py-10 max-w-4xl">
              <div
                className="rounded-3xl p-8 sm:p-10 border border-current/15 flex flex-col md:flex-row items-center justify-between gap-6"
                style={{
                  backgroundColor: `color-mix(in srgb, ${accent} 8%, transparent)`,
                }}
              >
                <div className="max-w-lg">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest opacity-80 mb-2">
                    <CalendarDays className="w-3.5 h-3.5" /> {t.reservationTitle}
                  </div>
                  <h3 className="font-display text-3xl sm:text-4xl leading-tight">
                    {language === "en" ? "A table is waiting for you" : "Une table vous attend"}
                  </h3>
                  <p className="mt-2 text-sm opacity-80 leading-relaxed">
                    {t.reservationSubtitle}
                  </p>
                </div>
                <Link
                  href={`/${slug}/reserver`}
                  className="shrink-0 h-12 px-8 rounded-full bg-[var(--accent)] text-white font-semibold text-sm hover:brightness-110 shadow-lg flex items-center gap-2 transition"
                >
                  <CalendarDays className="w-4 h-4" /> {t.bookOnline}
                </Link>
              </div>
            </section>
          )}

          {/* Gazette / Actualités (si existantes) */}
          {restaurant.posts && restaurant.posts.length > 0 && (
            <section id="actualites" className="px-5 sm:px-10 xl:px-16 py-14 sm:py-20 border-t border-current/10 max-w-4xl">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-xs uppercase tracking-widest font-semibold opacity-60">Édition de saison</span>
                  <h2 className="font-display text-4xl sm:text-5xl mt-1">{t.gazette}</h2>
                </div>
                <p className="text-sm opacity-70">{t.newsSubtitle}</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                {restaurant.posts.map((post: any) => {
                  const postImage = post.imageUrl || post.coverUrl;
                  const snippet = getPlainTextSnippet(post.summary || post.content, 140);
                  return (
                    <article
                      key={post.id}
                      className="rounded-3xl border border-current/15 overflow-hidden flex flex-col bg-black/[0.02] dark:bg-white/[0.02] hover:border-current/30 transition group"
                    >
                      {postImage && (
                        <div className="h-44 overflow-hidden bg-black/5 dark:bg-white/5">
                          <img
                            src={postImage}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-display text-2xl leading-snug mb-2 group-hover:text-[var(--accent)] transition-colors">
                            {post.title}
                          </h3>
                          {snippet && (
                            <p className="text-sm opacity-75 line-clamp-3 leading-relaxed mb-4">
                              {snippet}
                            </p>
                          )}
                        </div>
                        <Link
                          href={`/${slug}/posts/${post.slug || post.id}`}
                          className="text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 hover:underline"
                          style={{ color: accent }}
                        >
                          {t.readArticle} <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Témoignages / Avis convives (si existants) */}
          {restaurant.testimonials && restaurant.testimonials.length > 0 && (
            <section className="px-5 sm:px-10 xl:px-16 py-14 sm:py-20 border-t border-current/10 max-w-4xl">
              <div className="mb-8">
                <span className="text-xs uppercase tracking-widest font-semibold opacity-60">{t.customerReviews}</span>
                <h2 className="font-display text-4xl sm:text-5xl mt-1">{t.reviewsTitle}</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                {restaurant.testimonials.map((test: any) => (
                  <blockquote
                    key={test.id}
                    className="rounded-3xl border border-current/15 p-6 sm:p-7 flex flex-col justify-between bg-black/[0.02] dark:bg-white/[0.02]"
                  >
                    <div>
                      <div className="flex gap-1 mb-4 text-amber-500">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                        ))}
                      </div>
                      <p className="font-display text-lg sm:text-xl italic leading-relaxed opacity-90 mb-5">
                        « {test.comment} »
                      </p>
                    </div>
                    <footer className="pt-3 border-t border-current/10 flex items-center justify-between text-xs opacity-75">
                      <span className="font-semibold uppercase tracking-wider">{test.customerName}</span>
                      <span className="italic">{t.verifiedFeedback}</span>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </section>
          )}

          {/* Infos pratiques */}
          <section id="infos" className="px-5 sm:px-10 xl:px-16 py-14 sm:py-20 border-t border-current/10 max-w-4xl">
            <h2 className="font-display text-4xl sm:text-5xl mb-10">{t.findUs}</h2>

            <div className="rounded-3xl overflow-hidden relative min-h-[320px] bg-black/5 dark:bg-white/5 shadow-sm">
              <RestaurantLocationMap
                name={restaurant.name}
                address={restaurant.address}
                city={restaurant.city}
                latitude={restaurant.latitude}
                longitude={restaurant.longitude}
                themeColor={accent}
              />
            </div>

            <div className="mt-10 grid sm:grid-cols-2 gap-x-12 gap-y-10">
              {/* Horaires */}
              <div>
                <h3 className="font-display text-2xl mb-4 flex items-center gap-2">
                  <Clock className={`w-5 h-5 ${ACCENT_TEXT}`} /> {t.openingHours}
                </h3>
                {businessHours.length > 0 ? (
                  <ul className="text-sm space-y-2.5">
                    {businessHours.map((bh, idx) => (
                      <li key={idx} className="flex items-end gap-2">
                        <span>{translateDay(bh.day, language)}</span>
                        <Leader />
                        <span className={bh.active ? "font-semibold tabular-nums" : "italic opacity-50"}>
                          {bh.active ? `${bh.open} - ${bh.close}` : t.closed}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm opacity-70">{language === "en" ? "Open during regular service hours." : "Ouvert aux heures habituelles de service."}</p>
                )}
              </div>

              <div className="space-y-8">
                {/* Adresse */}
                <div>
                  <h3 className="font-display text-2xl mb-3 flex items-center gap-2">
                    <MapPin className={`w-5 h-5 ${ACCENT_TEXT}`} /> {t.address}
                  </h3>
                  <p className="text-sm font-medium">{restaurant.address || (language === "en" ? "Address not specified" : "Adresse non renseignée")}</p>
                  {location && <p className="text-sm opacity-70">{location}</p>}
                </div>

                {/* Contact */}
                <div>
                  <h3 className="font-display text-2xl mb-3 flex items-center gap-2">
                    <Phone className={`w-5 h-5 ${ACCENT_TEXT}`} /> {t.contactUs}
                  </h3>
                  <p className="text-sm font-medium">{rawPhone || (language === "en" ? "Not specified" : "Non renseigné")}</p>
                  {restaurant.email && (
                    <p className="text-sm opacity-70 mt-0.5 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" /> {restaurant.email}
                    </p>
                  )}
                </div>

                {/* Paiement */}
                <div>
                  <h3 className="font-display text-2xl mb-3 flex items-center gap-2">
                    <CreditCard className={`w-5 h-5 ${ACCENT_TEXT}`} /> {t.acceptedPayments}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {activePayments.length > 0 ? (
                      activePayments.map((m, i) => (
                        <span key={i} className="px-3.5 py-1 rounded-full border border-current/20 text-sm">
                          {translatePaymentMethod(m, language)}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm opacity-70">{language === "en" ? "Mobile Money and cash" : "Mobile Money et espèces"}</span>
                    )}
                  </div>
                </div>

                {/* Réseaux */}
                {(cleanSocial.facebook || cleanSocial.instagram || cleanSocial.twitter || cleanSocial.tiktok) && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    {cleanSocial.facebook && (
                      <a
                        href={cleanSocial.facebook.startsWith("http") ? cleanSocial.facebook : `https://${cleanSocial.facebook}`}
                        target="_blank" rel="noopener noreferrer" title="Facebook" aria-label="Facebook" className={socialBtn}
                      >
                        <FacebookIcon className="w-4 h-4" />
                      </a>
                    )}
                    {cleanSocial.instagram && (
                      <a
                        href={cleanSocial.instagram.startsWith("http") ? cleanSocial.instagram : `https://instagram.com/${cleanSocial.instagram.replace("@", "")}`}
                        target="_blank" rel="noopener noreferrer" title="Instagram" aria-label="Instagram" className={socialBtn}
                      >
                        <InstagramIcon className="w-4 h-4" />
                      </a>
                    )}
                    {cleanSocial.twitter && (
                      <a
                        href={cleanSocial.twitter.startsWith("http") ? cleanSocial.twitter : `https://twitter.com/${cleanSocial.twitter.replace("@", "")}`}
                        target="_blank" rel="noopener noreferrer" title="Twitter / X" aria-label="Twitter / X" className={socialBtn}
                      >
                        <TwitterIcon className="w-4 h-4" />
                      </a>
                    )}
                    {cleanSocial.tiktok && (
                      <a
                        href={cleanSocial.tiktok.startsWith("http") ? cleanSocial.tiktok : `https://tiktok.com/@${cleanSocial.tiktok.replace("@", "")}`}
                        target="_blank" rel="noopener noreferrer" title="TikTok" aria-label="TikTok" className={socialBtn}
                      >
                        <TikTokIcon className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="px-5 sm:px-10 xl:px-16 py-10 border-t border-current/10 text-xs opacity-80">
            <p className="mb-3">
              &copy; {new Date().getFullYear()} {restaurant.name}. {t.poweredBy}{" "}
              <Link href="/" className="font-semibold hover:underline">ChopChop</Link>
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link href={`/${slug}/legal/mentions`} className="hover:underline">{t.legalMentions}</Link>
              <Link href={`/${slug}/legal/privacy`} className="hover:underline">{t.privacyPolicy}</Link>
            </div>
          </footer>
        </main>
      </div>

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
          aria-label={t.orderOnWhatsapp}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-[#25D366] text-white h-12 px-4 rounded-full shadow-xl hover:scale-105 transition text-sm font-semibold"
        >
          <MessageCircle size={19} className="fill-white" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </div>
  );
}
