"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ShoppingCart, MapPin, Phone, Clock, Plus, Minus,
  MessageCircle, CreditCard, Mail, CalendarDays, Utensils,
  Search, Star, ArrowUpRight, X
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
    <div className="w-full h-full min-h-[360px] bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-neutral-500 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

const SUN = "#FFD84D"; // jaune sticker pop vibrant
const formatPrice = (v: any) => `${Number(v || 0).toLocaleString("fr-FR")} FCFA`;

export default function TemplatePopGourmand({
  restaurant,
  slug,
  activeCategory,
  setActiveCategory,
  displayedProducts,
  allProducts,
  selectedProduct: _selectedProduct,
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
  const [searchQuery, setSearchQuery] = useState("");
  const accent = themeColor && themeColor !== "#E8181B" ? themeColor : "#15803D";

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 90, behavior: "smooth" });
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

  // Filtrage par recherche
  const filteredProducts = searchQuery.trim()
    ? displayedProducts.filter((p: any) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : displayedProducts;

  // Classes "pop" : bordure épaisse + ombre franche décalée
  const pop = "border-2 border-[var(--ink)] shadow-[4px_4px_0_0_var(--ink)]";
  const popBtn = `${pop} active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_0_var(--ink)] transition-all cursor-pointer`;

  const Qty = ({ product, full }: { product: any; full?: boolean }) => {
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
          className={`${popBtn} h-11 ${full ? "w-full" : "px-5"} rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2`}
          style={{ backgroundColor: accent }}
        >
          <Plus className="w-4 h-4" /> {t.add}
        </button>
      );
    }
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className={`${pop} h-11 ${full ? "w-full justify-between" : "gap-2"} rounded-xl flex items-center px-1.5 text-white text-sm font-bold`}
        style={{ backgroundColor: accent }}
      >
        <button
          onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)}
          aria-label={t.removeOne}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/25 cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="min-w-6 text-center tabular-nums">{cartItem.qty}</span>
        <button
          onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
          aria-label={t.addOne}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/25 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    );
  };

  const socialBtn = `${popBtn} w-11 h-11 rounded-xl bg-white dark:bg-neutral-900 flex items-center justify-center text-[var(--ink)]`;

  return (
    <div className="min-h-screen font-body bg-[#F7F7F2] dark:bg-[#101110] text-[#141414] dark:text-[#F2F2EC] [--ink:#141414] dark:[--ink:#F2F2EC] selection:bg-[#FFD84D] selection:text-black">
      <style>{`
        @import url('${fontObj.googleFontUrl}');
        @import url('https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap');
        .font-display { font-family: ${fontObj.family} !important; }
        .font-body { font-family: 'Figtree', ${fontObj.family}, system-ui, sans-serif; }
        .no-scrollbar { scrollbar-width: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        @keyframes pop-in { 0% { opacity: 0; transform: scale(.92) rotate(-6deg); } 100% { opacity: 1; transform: scale(1) rotate(var(--r, 0deg)); } }
        .pop-in { animation: pop-in .6s cubic-bezier(.2,1.4,.4,1) both; }
        @media (prefers-reduced-motion: reduce) { .pop-in { animation: none; } html { scroll-behavior: auto; } }
      `}</style>

      {/* Navigation */}
      <nav
        className={`fixed top-0 inset-x-0 z-[100] bg-[#F7F7F2] dark:bg-[#101110] border-b-2 border-[var(--ink)] transition-all ${
          scrolled ? "py-2" : "py-3"
        }`}
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
          <button onClick={() => scrollTo("accueil")} className="flex items-center gap-3 min-w-0 cursor-pointer text-left">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className="h-11 w-11 rounded-xl object-cover bg-white border-2 border-[var(--ink)] shrink-0"
              />
            ) : (
              <span
                className="h-11 w-11 rounded-xl border-2 border-[var(--ink)] flex items-center justify-center text-white font-display font-black text-lg shrink-0"
                style={{ backgroundColor: accent }}
              >
                {initial}
              </span>
            )}
            <span className="font-display font-bold text-sm sm:text-base truncate max-w-[150px] sm:max-w-[280px]">
              {restaurant.name}
            </span>
          </button>

          <div className="hidden md:flex items-center gap-2 text-sm font-bold">
            <button onClick={() => scrollTo("menu")} className="px-4 py-2 rounded-lg hover:bg-[#FFD84D] hover:text-black transition cursor-pointer">
              {t.navMenu}
            </button>
            {reservationConfig.enabled && (
              <Link href={`/${slug}/reserver`} className="px-4 py-2 rounded-lg hover:bg-[#FFD84D] hover:text-black transition">
                {t.navReservation}
              </Link>
            )}
            {restaurant.posts && restaurant.posts.length > 0 && (
              <button onClick={() => scrollTo("actualites")} className="px-4 py-2 rounded-lg hover:bg-[#FFD84D] hover:text-black transition cursor-pointer">
                {t.newsTitle}
              </button>
            )}
            <button onClick={() => scrollTo("infos")} className="px-4 py-2 rounded-lg hover:bg-[#FFD84D] hover:text-black transition cursor-pointer">
              {t.findUs}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className={`${pop} rounded-xl bg-white dark:bg-neutral-900 p-0.5`}>
              <ThemeToggle />
            </div>
            <Link
              href={`/${slug}/panier`}
              aria-label={t.myCart}
              className={`${popBtn} relative h-11 px-4 rounded-xl flex items-center gap-2 text-black font-bold text-sm`}
              style={{ backgroundColor: SUN }}
            >
              <ShoppingCart className="w-[18px] h-[18px]" />
              <span className="hidden sm:inline">{t.cart}</span>
              {cartCount > 0 && (
                <span className="min-w-6 h-6 px-1.5 rounded-full bg-black text-white text-xs flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header id="accueil" className="pt-28 sm:pt-32 pb-14 sm:pb-20">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-14 items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span
                className={`${pop} inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold bg-white dark:bg-neutral-900`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${openStatus.isOpen ? "bg-emerald-500" : "bg-neutral-400"}`} />
                {openStatus.isOpen
                  ? openStatus.todayHours ? t.openStatus.openWithHours(openStatus.todayHours) : t.openStatus.open
                  : t.openStatus.closed}
              </span>
              {restaurant.speciality && (
                <span
                  className={`${pop} pop-in inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold text-black`}
                  style={{ backgroundColor: SUN, ["--r" as any]: "-3deg" }}
                >
                  <Utensils className="w-4 h-4" /> {restaurant.speciality}
                </span>
              )}
            </div>

            <h1 className="font-display font-black text-[2.6rem] sm:text-6xl xl:text-7xl leading-[1.02] tracking-tight break-words">
              {restaurant.name}
            </h1>

            <div className="mt-6 max-w-lg text-base sm:text-lg leading-relaxed text-neutral-700 dark:text-neutral-300">
              {hasTextContent(restaurant.description) ? (
                <SafeHtml html={restaurant.description} />
              ) : (
                <p>{t.heroDefaultDescription}</p>
              )}
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <button
                onClick={() => scrollTo("menu")}
                className={`${popBtn} h-14 px-8 rounded-2xl text-white font-bold text-base`}
                style={{ backgroundColor: accent }}
              >
                {t.orderNow}
              </button>
              {reservationConfig.enabled && (
                <Link
                  href={`/${slug}/reserver`}
                  className={`${popBtn} h-14 px-8 rounded-2xl bg-white dark:bg-neutral-900 font-bold text-base flex items-center gap-2`}
                >
                  <CalendarDays className="w-5 h-5" /> {t.bookATable}
                </Link>
              )}
            </div>

            {location && (
              <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-neutral-600 dark:text-neutral-400">
                <MapPin className="w-4 h-4" style={{ color: accent }} /> {location}
              </p>
            )}
          </div>

          {/* Cover + logo */}
          <div className="relative pb-6 pr-0 sm:pr-4">
            <div
              className={`${pop} relative aspect-[4/5] sm:aspect-[5/5] rounded-[2rem] overflow-hidden rotate-[1.5deg]`}
              style={{ backgroundColor: accent }}
            >
              {restaurant.coverUrl ? (
                <img src={restaurant.coverUrl} alt={restaurant.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="font-display font-black text-white/90 text-[10rem] leading-none">{initial}</span>
                </div>
              )}
            </div>

            {/* Sticker logo */}
            <div
              className={`${pop} pop-in absolute -bottom-2 -left-2 sm:-left-6 h-24 w-24 sm:h-28 sm:w-28 rounded-full overflow-hidden bg-white flex items-center justify-center`}
              style={{ ["--r" as any]: "-8deg" }}
            >
              {restaurant.logoUrl ? (
                <img src={restaurant.logoUrl} alt={`Logo ${restaurant.name}`} className="w-full h-full object-cover" />
              ) : (
                <span className="font-display font-black text-4xl" style={{ color: accent }}>{initial}</span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Menu */}
      <section id="menu" className="border-y-2 border-[var(--ink)] bg-white dark:bg-[#171917]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-14 sm:pt-20 pb-16 sm:pb-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight">{t.menuTitle}</h2>
              <p className="mt-2 text-sm font-semibold text-neutral-600 dark:text-neutral-400">
                {t.dishesCount(allProducts.length)}
              </p>
            </div>

            {/* Recherche rapide */}
            <div className="relative w-full md:max-w-xs">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`${pop} w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#F7F7F2] dark:bg-[#101110] text-sm font-semibold placeholder:text-neutral-400 focus:outline-none`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                  aria-label="Effacer la recherche"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Catégories */}
          <div className="sticky top-[68px] z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-white/95 dark:bg-[#171917]/95 backdrop-blur mb-8">
            <div className="flex gap-3 overflow-x-auto no-scrollbar py-1 pr-2" role="tablist" aria-label="Catégories">
              {[{ id: "all", name: t.allDishes, count: allProducts.length }, ...(restaurant.categories || []).map((c: any) => ({ id: c.id, name: c.name, count: c.products.length }))].map((cat: any) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`${popBtn} shrink-0 h-11 px-5 rounded-full text-sm font-bold flex items-center gap-2 ${
                      active ? "text-black" : "bg-white dark:bg-neutral-900"
                    }`}
                    style={active ? { backgroundColor: SUN } : undefined}
                  >
                    {cat.name}
                    <span className={`text-xs tabular-nums ${active ? "text-black/70" : "text-neutral-500"}`}>{cat.count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className={`${pop} rounded-3xl p-12 text-center font-semibold`}>
              {searchQuery ? t.noDishesFoundFor(searchQuery) : t.noDishesFound}
            </div>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product: any) => (
                <li
                  key={product.id}
                  onClick={() => setSelectedProduct(product)}
                  className={`${pop} group flex flex-col rounded-3xl bg-[#F7F7F2] dark:bg-[#101110] overflow-hidden cursor-pointer hover:-translate-y-1 hover:shadow-[7px_7px_0_0_var(--ink)] transition-all`}
                >
                  <div className="relative aspect-[4/3] border-b-2 border-[var(--ink)] bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : restaurant.logoUrl ? (
                      <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${accent}22` }}>
                        <img src={restaurant.logoUrl} alt="" className="h-1/2 w-1/2 object-contain opacity-60" />
                      </div>
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center font-display font-black text-6xl text-white/90"
                        style={{ backgroundColor: accent }}
                      >
                        {initial}
                      </div>
                    )}
                    <span
                      className={`${pop} absolute top-3 right-3 rounded-full px-3 py-1 text-sm font-black text-black rotate-3`}
                      style={{ backgroundColor: SUN }}
                    >
                      {formatPrice(product.basePrice)}
                    </span>
                  </div>

                  <div className="flex-1 flex flex-col p-5">
                    <h3 className="font-display font-bold text-lg leading-snug">{product.name}</h3>
                    <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                      {product.description || t.defaultDishDescription}
                    </p>
                    <div className="mt-5 pt-1 mt-auto">
                      <Qty product={product} full />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Réservations (si activées dans les paramètres) */}
      {reservationConfig.enabled && (
        <section id="reserver" className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-16 sm:pt-24">
          <div
            className={`${pop} rounded-[2.5rem] p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 text-black`}
            style={{ backgroundColor: SUN }}
          >
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider mb-3">
                <CalendarDays className="w-3.5 h-3.5" /> {t.openReservations}
              </div>
              <h2 className="font-display font-black text-3xl sm:text-5xl leading-tight">
                {t.wantATable}
              </h2>
              <p className="mt-3 text-base font-semibold text-black/80">
                {t.wantATableDesc}
              </p>
            </div>
            <Link
              href={`/${slug}/reserver`}
              className={`${popBtn} shrink-0 h-16 px-8 rounded-2xl bg-black text-white font-display font-bold text-base flex items-center gap-3 hover:bg-neutral-900`}
            >
              <CalendarDays className="w-5 h-5" /> {t.bookMyTable}
            </Link>
          </div>
        </section>
      )}

      {/* Actualités / Gazette (si existantes) */}
      {restaurant.posts && restaurant.posts.length > 0 && (
        <section id="actualites" className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-16 sm:pt-24">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-8">
            <div>
              <span className={`${pop} inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white dark:bg-neutral-900 mb-2`}>
                {t.gazette}
              </span>
              <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight">{t.newsTitle}</h2>
            </div>
            <p className="text-sm font-semibold text-neutral-600 dark:text-neutral-400">
              {t.newsSubtitle}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurant.posts.map((post: any) => {
              const postImage = post.imageUrl || post.coverUrl;
              const snippet = getPlainTextSnippet(post.summary || post.content, 140);
              return (
                <div
                  key={post.id}
                  className={`${pop} group rounded-3xl bg-white dark:bg-[#171917] overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-[7px_7px_0_0_var(--ink)] transition-all`}
                >
                  {postImage && (
                    <div className="h-48 border-b-2 border-[var(--ink)] overflow-hidden bg-neutral-200 dark:bg-neutral-800">
                      <img
                        src={postImage}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display font-bold text-lg mb-2 leading-snug">{post.title}</h3>
                      {snippet && (
                        <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-3 leading-relaxed mb-4">
                          {snippet}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/${slug}/posts/${post.slug || post.id}`}
                      className={`${popBtn} inline-flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-black`}
                      style={{ backgroundColor: SUN }}
                    >
                      <span>{t.readArticle}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Témoignages / Avis convives (si existants) */}
      {restaurant.testimonials && restaurant.testimonials.length > 0 && (
        <section className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-16 sm:pt-24">
          <div className="mb-8">
            <span className={`${pop} inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white dark:bg-neutral-900 mb-2`}>
              {t.verifiedFeedback}
            </span>
            <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight">{t.guestReviews}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurant.testimonials.map((t: any) => (
              <div
                key={t.id}
                className={`${pop} rounded-3xl p-6 bg-white dark:bg-[#171917] flex flex-col justify-between`}
              >
                <div>
                  <div className="flex gap-1 mb-4 text-[#FFB800]">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#FFB800]" />
                    ))}
                  </div>
                  <p className="text-sm font-medium italic text-neutral-800 dark:text-neutral-200 leading-relaxed mb-6">
                    "{t.comment}"
                  </p>
                </div>
                <div className="pt-4 border-t-2 border-[var(--ink)]/15 flex items-center justify-between">
                  <span className="font-display font-bold text-xs uppercase tracking-wider">
                    {t.customerName}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                    {t.verifiedCustomer}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Infos pratiques */}
      <section id="infos" className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight mb-10">{t.findUs}</h2>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Horaires */}
          <div className={`${pop} rounded-3xl p-6 sm:p-8 text-black`} style={{ backgroundColor: SUN }}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-xl flex items-center gap-2">
                <Clock className="w-6 h-6" /> {t.schedule}
              </h3>
              <span className="rounded-full bg-black text-white text-xs font-bold px-3 py-1">
                {openStatus.isOpen ? t.openStatus.open : t.openStatus.closed}
              </span>
            </div>
            {businessHours.length > 0 ? (
              <div className="text-sm font-semibold divide-y-2 divide-black/15">
                {businessHours.map((bh, idx) => (
                  <div key={idx} className="flex justify-between py-2.5">
                    <span>{translateDay(bh.day, language)}</span>
                    <span className={bh.active ? "tabular-nums" : "italic opacity-60"}>
                      {bh.active ? `${bh.open} - ${bh.close}` : t.openStatus.closed}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm font-semibold">{t.usualHours}</p>
            )}
          </div>

          {/* Carte */}
          <div className={`${pop} rounded-3xl overflow-hidden relative min-h-[360px] bg-neutral-200 dark:bg-neutral-800`}>
            <RestaurantLocationMap
              name={restaurant.name}
              address={restaurant.address}
              city={restaurant.city}
              latitude={restaurant.latitude}
              longitude={restaurant.longitude}
              themeColor={accent}
            />
          </div>

          {/* Adresse + contact */}
          <div className={`${pop} rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#171917] space-y-6`}>
            <div className="flex items-start gap-4">
              <span
                className="h-11 w-11 rounded-xl border-2 border-[var(--ink)] flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: accent }}
              >
                <MapPin className="w-5 h-5" />
              </span>
              <div>
                <div className="font-display font-bold">{t.address}</div>
                <div className="text-sm mt-1 font-medium">{restaurant.address || t.addressNotSpecified}</div>
                {location && <div className="text-sm text-neutral-500">{location}</div>}
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span
                className="h-11 w-11 rounded-xl border-2 border-[var(--ink)] flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: accent }}
              >
                <Phone className="w-5 h-5" />
              </span>
              <div>
                <div className="font-display font-bold">{t.ordersAndInquiries}</div>
                <div className="text-sm mt-1 font-medium">{rawPhone || t.notSpecified}</div>
                {restaurant.email && (
                  <div className="text-sm text-neutral-500 mt-0.5 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> {restaurant.email}
                  </div>
                )}
              </div>
            </div>

            {(cleanSocial.facebook || cleanSocial.instagram || cleanSocial.twitter || cleanSocial.tiktok) && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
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

          {/* Paiement */}
          <div className={`${pop} rounded-3xl p-6 sm:p-8 text-white`} style={{ backgroundColor: accent }}>
            <h3 className="font-display font-bold text-xl flex items-center gap-2 mb-5">
              <CreditCard className="w-6 h-6" /> {t.acceptedPayments}
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {activePayments.length > 0 ? (
                activePayments.map((m, i) => (
                  <span key={i} className="rounded-full bg-white text-black border-2 border-black px-4 py-1.5 text-sm font-bold">
                    {translatePaymentMethod(m, language)}
                  </span>
                ))
              ) : (
                <span className="rounded-full bg-white text-black border-2 border-black px-4 py-1.5 text-sm font-bold">
                  {t.defaultPayments}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-2 border-[var(--ink)] text-white" style={{ backgroundColor: accent }}>
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-5 text-sm font-semibold">
          <div className="flex items-center gap-3">
            {restaurant.logoUrl ? (
              <img src={restaurant.logoUrl} alt="" className="h-10 w-10 rounded-xl object-cover bg-white border-2 border-black" />
            ) : null}
            <p>
              &copy; {new Date().getFullYear()} {restaurant.name}. {t.poweredBy}{" "}
              <Link href="/" className="underline underline-offset-4">ChopChop</Link>
            </p>
          </div>
          <div className="flex items-center gap-5">
            <Link href={`/${slug}/legal/mentions`} className="hover:underline underline-offset-4">{t.legalMentions}</Link>
            <Link href={`/${slug}/legal/privacy`} className="hover:underline underline-offset-4">{t.privacyPolicy}</Link>
          </div>
        </div>
      </footer>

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
          className={`${popBtn} fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-[#25D366] text-black h-12 px-4 rounded-2xl text-sm font-bold`}
        >
          <MessageCircle size={19} />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </div>
  );
}
