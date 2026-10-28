"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ShoppingCart, MapPin, Phone, Clock, Plus, Minus,
  MessageCircle, CreditCard, Mail, ArrowDown, CalendarDays,
  Search, Star, ArrowUpRight, Utensils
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
    <div className="w-full h-full min-h-[420px] bg-slate-200 dark:bg-slate-800 flex items-center justify-center rounded-3xl">
      <div className="w-8 h-8 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

const formatPrice = (v: any) => `${Number(v || 0).toLocaleString("fr-FR")} FCFA`;

export default function TemplateImmersiveNoir({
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
  const [searchQuery, setSearchQuery] = useState("");
  const [bookingGuests, setBookingGuests] = useState("2");
  const [bookingDate, setBookingDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [bookingTime, setBookingTime] = useState("19:30");

  const accent = themeColor && themeColor !== "#E8181B" ? themeColor : "#0E7C86";

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" });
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

  const filteredProducts = searchQuery.trim()
    ? displayedProducts.filter((p: any) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : displayedProducts;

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
          className="h-9 px-4 rounded-full text-white text-xs font-semibold flex items-center gap-1.5 hover:brightness-110 active:scale-95 transition cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ backgroundColor: accent, outlineColor: accent }}
        >
          <Plus className="w-4 h-4" /> {t.add}
        </button>
      );
    }
    return (
      <div
        className="h-9 flex items-center gap-1 rounded-full text-white text-sm font-semibold px-1"
        style={{ backgroundColor: accent }}
        onClick={(e) => e.stopPropagation()}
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
    "w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:scale-105 transition cursor-pointer";

  return (
    <div className="min-h-screen bg-[#F5F7F8] dark:bg-[#0C0F12] text-slate-900 dark:text-slate-100 font-body selection:bg-black/20">
      <style>{`
        @import url('${fontObj.googleFontUrl}');
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');
        .font-display { font-family: ${fontObj.family} !important; }
        .font-body { font-family: 'DM Sans', ${fontObj.family}, system-ui, sans-serif; }
        .no-scrollbar { scrollbar-width: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        @keyframes hero-in { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
        .hero-in { animation: hero-in .8s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .hero-in { animation: none; } html { scroll-behavior: auto; } }
      `}</style>

      {/* Navigation Flottante */}
      <nav className="fixed top-0 inset-x-0 z-[100] px-3 sm:px-6 pt-3">
        <div
          className={`mx-auto max-w-[1200px] flex items-center justify-between gap-3 rounded-full pl-2 pr-2 py-2 transition-all duration-300 ${
            scrolled
              ? "bg-white/85 dark:bg-[#14181C]/85 backdrop-blur-xl shadow-lg shadow-black/5 border border-slate-200/70 dark:border-white/10 text-slate-900 dark:text-white"
              : "bg-black/35 backdrop-blur-md border border-white/15 text-white"
          }`}
        >
          <button onClick={() => scrollTo("accueil")} className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left">
            {restaurant.logoUrl ? (
              <img src={restaurant.logoUrl} alt={restaurant.name} className="h-9 w-9 rounded-full object-cover bg-white shrink-0" />
            ) : (
              <span
                className="h-9 w-9 rounded-full flex items-center justify-center text-white font-display font-bold shrink-0"
                style={{ backgroundColor: accent }}
              >
                {initial}
              </span>
            )}
            <span className="font-display font-bold text-base truncate max-w-[160px] sm:max-w-[260px]">{restaurant.name}</span>
          </button>

          <div className="hidden md:flex items-center gap-1 text-sm font-medium">
            <button
              onClick={() => scrollTo("menu")}
              className="px-4 py-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            >
              {t.navMenu}
            </button>
            {reservationConfig.enabled && (
              <Link href={`/${slug}/reserver`} className="px-4 py-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition">
                {t.navReservation}
              </Link>
            )}
            {restaurant.posts?.length > 0 && (
              <button
                onClick={() => scrollTo("actualites")}
                className="px-4 py-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
              >
                {t.newsTitle}
              </button>
            )}
            <button
              onClick={() => scrollTo("infos")}
              className="px-4 py-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
            >
              {t.practicalInfoTitle}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="rounded-full bg-black/5 dark:bg-white/10 p-0.5">
              <ThemeToggle />
            </div>
            <Link
              href={`/${slug}/panier`}
              aria-label={t.myCart}
              className="relative h-10 w-10 rounded-full flex items-center justify-center text-white hover:brightness-110 transition shadow-md"
              style={{ backgroundColor: accent }}
            >
              <ShoppingCart className="w-[18px] h-[18px]" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-white text-slate-900 text-[10px] font-bold flex items-center justify-center shadow">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Plein Écran Immersif */}
      <header id="accueil" className="relative min-h-[92svh] flex items-end overflow-hidden rounded-b-[2rem] sm:rounded-b-[3.5rem] bg-slate-900">
        {restaurant.coverUrl ? (
          <img src={restaurant.coverUrl} alt={restaurant.name} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: `radial-gradient(120% 90% at 20% 10%, ${accent}, #0C0F12 70%)` }}
          >
            <span className="absolute -right-6 -bottom-16 font-display font-extrabold text-white/[0.06] text-[28rem] leading-none select-none">
              {initial}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/40" />

        <div className="relative w-full max-w-[1200px] mx-auto px-5 sm:px-6 pb-8 sm:pb-14 pt-32 text-white">
          <div className="hero-in">
            <div className="flex items-center gap-4 mb-6">
              {restaurant.logoUrl ? (
                <img
                  src={restaurant.logoUrl}
                  alt={`Logo ${restaurant.name}`}
                  className="h-20 w-20 sm:h-24 sm:w-24 rounded-3xl object-cover bg-white p-1 shadow-2xl ring-4 ring-white/20"
                />
              ) : (
                <div
                  className="h-20 w-20 sm:h-24 sm:w-24 rounded-3xl flex items-center justify-center font-display text-4xl font-extrabold shadow-2xl ring-4 ring-white/20"
                  style={{ backgroundColor: accent }}
                >
                  {initial}
                </div>
              )}
              <div
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium backdrop-blur-md border ${
                  openStatus.isOpen ? "bg-emerald-400/20 border-emerald-300/40 text-emerald-200" : "bg-white/10 border-white/20 text-white/90"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${openStatus.isOpen ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-slate-400"}`} />
                {openStatus.isOpen
                  ? openStatus.todayHours ? t.openStatus.openWithHours(openStatus.todayHours) : t.openNow
                  : t.closedForNow}
              </div>
            </div>

            <h1 className="font-display font-extrabold text-5xl sm:text-7xl md:text-8xl leading-[0.95] tracking-tight max-w-4xl">
              {restaurant.name}
            </h1>

            {restaurant.speciality && (
              <p className="mt-4 text-lg sm:text-xl font-medium text-white/90">{restaurant.speciality}</p>
            )}

            <div className="mt-4 max-w-xl text-white/80 text-sm sm:text-base leading-relaxed line-clamp-3">
              {hasTextContent(restaurant.description) ? (
                <SafeHtml html={restaurant.description} />
              ) : (
                <p>{t.heroDefaultDescription}</p>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={() => scrollTo("menu")}
                className="h-12 px-7 rounded-full text-white font-semibold text-sm flex items-center gap-2 hover:brightness-110 active:scale-95 transition cursor-pointer shadow-lg"
                style={{ backgroundColor: accent }}
              >
                {t.discoverMenu} <ArrowDown className="w-4 h-4" />
              </button>
              {reservationConfig.enabled && (
                <Link
                  href={`/${slug}/reserver`}
                  className="h-12 px-7 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-semibold text-sm flex items-center gap-2 transition"
                >
                  <CalendarDays className="w-4 h-4" /> {t.bookATable}
                </Link>
              )}
              {location && (
                <span className="flex items-center gap-1.5 text-sm text-white/80 sm:ml-2">
                  <MapPin className="w-4 h-4" /> {location}
                </span>
              )}
              {restaurant.averageRating > 0 && (
                <span className="flex items-center gap-1 text-sm text-amber-300 font-semibold sm:ml-2">
                  <Star className="w-4 h-4 fill-amber-300" /> {Number(restaurant.averageRating).toFixed(1)} / 5
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Réservation Interactive (si activée) */}
      {reservationConfig.enabled && (
        <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 -mt-8 relative z-20">
          <div className="rounded-3xl p-6 sm:p-7 bg-white dark:bg-[#14181C] border border-slate-200/80 dark:border-white/10 shadow-xl shadow-black/5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
              <div>
                <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 block mb-1">{t.guests}</label>
                <select
                  value={bookingGuests}
                  onChange={(e) => setBookingGuests(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl px-4 py-2.5 text-sm font-semibold outline-none cursor-pointer"
                >
                  {Array.from(
                    { length: Math.min(reservationConfig.maxPartySize || 10, 20) },
                    (_, i) => i + 1
                  ).map((n) => (
                    <option key={n} value={String(n)} className="text-black">
                      {n} {n === 1 ? t.guestSingular : t.guestPlural}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 block mb-1">{t.date}</label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl px-4 py-2.5 text-sm font-semibold outline-none cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 block mb-1">{t.time}</label>
                <select
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl px-4 py-2.5 text-sm font-semibold outline-none cursor-pointer"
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

              <div className="pt-5 sm:pt-0">
                <Link
                  href={`/${slug}/reserver?date=${bookingDate}&time=${bookingTime}&guests=${encodeURIComponent(bookingGuests)}`}
                  className="w-full h-11 rounded-2xl text-white font-semibold text-sm flex items-center justify-center gap-2 hover:brightness-110 transition shadow-md"
                  style={{ backgroundColor: accent }}
                >
                  <CalendarDays className="w-4 h-4" /> {t.bookThisTable}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Carte des Plats */}
      <section id="menu" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight">{t.menuTitle}</h2>
            <p className="mt-2 text-slate-500 dark:text-slate-400">
              {t.dishesCount(allProducts.length)}
            </p>
          </div>

          {/* Recherche rapide */}
          <div className="flex items-center bg-white dark:bg-[#14181C] border border-slate-200/80 dark:border-white/10 rounded-full px-4 py-2 text-xs focus-within:border-slate-400 dark:focus-within:border-white/30 transition shadow-sm w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-xs w-full text-slate-900 dark:text-white placeholder-slate-400"
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-[240px_1fr] gap-8 lg:gap-12 items-start">
          {/* Catégories */}
          <div className="lg:sticky lg:top-24 -mx-4 px-4 sm:mx-0 sm:px-0 z-10">
            <div className="flex lg:flex-col gap-2 overflow-x-auto no-scrollbar pb-2 lg:pb-0" role="tablist" aria-label="Catégories">
              {[{ id: "all", name: t.allDishes, count: allProducts.length }, ...(restaurant.categories || []).map((c: any) => ({ id: c.id, name: c.name, count: c.products.length }))].map((cat: any) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`shrink-0 flex items-center justify-between gap-3 rounded-full lg:rounded-2xl px-4 py-2.5 text-sm font-medium text-left transition cursor-pointer ${
                      active
                        ? "text-white shadow-md"
                        : "bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-slate-400 dark:hover:border-white/30"
                    }`}
                    style={active ? { backgroundColor: accent } : undefined}
                  >
                    <span>{cat.name}</span>
                    <span className={`text-xs tabular-nums ${active ? "text-white/80" : "text-slate-400"}`}>{cat.count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Produits */}
          <div>
            {filteredProducts.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 dark:border-white/15 p-12 text-center text-slate-500">
                <Utensils className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="font-semibold text-slate-800 dark:text-slate-200">{t.noDishesFound}</p>
                <p className="text-xs mt-1">{t.tryAnotherSearch}</p>
              </div>
            ) : (
              <ul className="grid gap-4 xl:grid-cols-2">
                {filteredProducts.map((product: any) => (
                  <li
                    key={product.id}
                    onClick={() => setSelectedProduct(product)}
                    className="group flex gap-4 p-3 rounded-3xl bg-white dark:bg-[#14181C] border border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25 hover:shadow-lg hover:shadow-black/5 transition cursor-pointer"
                  >
                    <div className="relative h-28 w-28 sm:h-32 sm:w-32 shrink-0 rounded-2xl overflow-hidden bg-slate-100 dark:bg-white/5">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : restaurant.logoUrl ? (
                        <img src={restaurant.logoUrl} alt="" className="w-full h-full object-contain p-5 opacity-40" />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center font-display text-3xl font-bold text-white/90"
                          style={{ backgroundColor: accent }}
                        >
                          {initial}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col py-1">
                      <h3 className="font-display font-bold text-lg leading-snug">{product.name}</h3>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed font-light">
                        {product.description || t.defaultDishDescription}
                      </p>
                      <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-base" style={{ color: accent }}>
                          {formatPrice(product.basePrice)}
                        </span>
                        <Qty product={product} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Actualités / Gazette (si existantes) */}
      {restaurant.posts && restaurant.posts.length > 0 && (
        <section id="actualites" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pb-20">
          <div className="mb-8">
            <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight">{t.newsTitle}</h2>
            <p className="mt-2 text-slate-500 dark:text-slate-400">{t.newsSubtitle}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {restaurant.posts.map((post: any) => {
              const postImage = post.imageUrl || post.coverUrl;
              const snippet = getPlainTextSnippet(post.summary || post.content, 140);
              return (
                <div key={post.id} className="rounded-3xl bg-white dark:bg-[#14181C] border border-slate-200/80 dark:border-white/10 overflow-hidden flex flex-col">
                  {postImage && (
                    <div className="h-44 overflow-hidden">
                      <img src={postImage} alt={post.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display font-bold text-lg mb-2">{post.title}</h3>
                      {snippet && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed mb-4">{snippet}</p>
                      )}
                    </div>
                    <Link
                      href={`/${slug}/posts/${post.slug || post.id}`}
                      className="text-xs font-bold uppercase tracking-wider flex items-center gap-1"
                      style={{ color: accent }}
                    >
                      {t.readArticle} <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Avis & Témoignages (si existants) */}
      {restaurant.testimonials && restaurant.testimonials.length > 0 && (
        <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pb-20">
          <div className="mb-8">
            <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight">{t.guestReviews}</h2>
            <p className="mt-2 text-slate-500 dark:text-slate-400">{t.guestReviewsSubtitle}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {restaurant.testimonials.map((t: any) => (
              <div key={t.id} className="rounded-3xl bg-white dark:bg-[#14181C] border border-slate-200/80 dark:border-white/10 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 mb-3 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm italic text-slate-700 dark:text-slate-300 leading-relaxed mb-4">"{t.comment}"</p>
                </div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider border-t border-slate-100 dark:border-white/10 pt-3">
                  — {t.customerName}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Infos Pratiques & Horaires */}
      <section id="infos" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 pb-20 sm:pb-28">
        <h2 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight mb-10">{t.practicalInfoTitle}</h2>

        <div className="grid lg:grid-cols-5 gap-5">
          {/* Carte géographique */}
          <div className="lg:col-span-3 lg:row-span-2 relative min-h-[380px] rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 bg-slate-200 dark:bg-slate-800">
            <RestaurantLocationMap
              name={restaurant.name}
              address={restaurant.address}
              city={restaurant.city}
              latitude={restaurant.latitude}
              longitude={restaurant.longitude}
              themeColor={accent}
            />
            <div className="absolute left-3 bottom-3 right-3 sm:right-auto sm:max-w-sm rounded-2xl bg-white/90 dark:bg-[#14181C]/90 backdrop-blur-md p-4 shadow-lg flex items-start gap-3 pointer-events-none">
              <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: accent }} />
              <div className="text-sm">
                <div className="font-semibold">{restaurant.address || t.addressNotSpecified}</div>
                {location && <div className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">{location}</div>}
              </div>
            </div>
          </div>

          {/* Horaires */}
          <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#14181C] border border-slate-200/80 dark:border-white/10 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 font-display font-bold text-lg">
                <Clock className="w-5 h-5" style={{ color: accent }} /> {t.schedule}
              </div>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  openStatus.isOpen
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300"
                }`}
              >
                {openStatus.isOpen ? t.openStatus.open : t.openStatus.closed}
              </span>
            </div>
            {businessHours.length > 0 ? (
              <div className="text-sm divide-y divide-slate-100 dark:divide-white/10">
                {businessHours.map((bh, idx) => (
                  <div key={idx} className="flex justify-between py-2">
                    <span className="text-slate-600 dark:text-slate-300">{translateDay(bh.day, language)}</span>
                    <span className={bh.active ? "font-semibold tabular-nums" : "text-slate-400 italic"}>
                      {bh.active ? `${bh.open} - ${bh.close}` : t.openStatus.closed}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">{t.usualHours}</p>
            )}
          </div>

          {/* Contact + paiement + réseaux */}
          <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#14181C] border border-slate-200/80 dark:border-white/10 p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 font-display font-bold text-lg mb-2">
                <Phone className="w-5 h-5" style={{ color: accent }} /> {t.contactUs}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-300">{rawPhone || t.notSpecified}</div>
              {restaurant.email && (
                <div className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> {restaurant.email}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 font-display font-bold text-lg mb-2">
                <CreditCard className="w-5 h-5" style={{ color: accent }} /> {t.acceptedPayments}
              </div>
              <div className="flex flex-wrap gap-2">
                {activePayments.length > 0 ? (
                  activePayments.map((m, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-slate-100 dark:bg-white/10 text-xs font-medium">
                      {translatePaymentMethod(m, language)}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-500">{t.defaultPayments}</span>
                )}
              </div>
            </div>

            {(cleanSocial.facebook || cleanSocial.instagram || cleanSocial.twitter || cleanSocial.tiktok) && (
              <div className="flex items-center gap-2 pt-1">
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
      <footer className="border-t border-slate-200 dark:border-white/10 py-10 px-6 text-center text-xs text-slate-500">
        <p className="mb-3">
          &copy; {new Date().getFullYear()} {restaurant.name}. {t.poweredBy}{" "}
          <Link href="/" className="font-semibold text-slate-800 dark:text-slate-200 hover:underline">ChopChop</Link>
        </p>
        <div className="flex items-center justify-center gap-5">
          <Link href={`/${slug}/legal/mentions`} className="hover:text-slate-900 dark:hover:text-white transition">
            {t.legalMentions}
          </Link>
          <Link href={`/${slug}/legal/privacy`} className="hover:text-slate-900 dark:hover:text-white transition">
            {t.privacyPolicy}
          </Link>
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
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-[#25D366] text-white h-12 px-4 rounded-full shadow-xl hover:scale-105 transition text-sm font-semibold"
        >
          <MessageCircle size={19} className="fill-white" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </div>
  );
}
