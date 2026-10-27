"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ShoppingCart, MapPin, Star, Phone, Clock,
  Plus, Minus, CalendarDays, MessageCircle, Leaf,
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
    <div className="w-full h-full min-h-[420px] bg-stone-200 dark:bg-stone-900 rounded-3xl flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

export default function TemplateZenMinimal({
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
  const accent = themeColor && themeColor !== "#E8181B" ? themeColor : "#5E7153";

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
    <div className="min-h-screen bg-[#FDFBF7] dark:bg-[#121314] text-[#2D2A26] dark:text-[#E8E6E1] font-sans selection:bg-[#E2DACD] selection:text-black">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        .font-zen { font-family: 'Outfit', sans-serif; }
      `}</style>

      {/* Zen Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 font-zen ${
          scrolled
            ? "bg-[#FDFBF7]/90 dark:bg-[#121314]/90 backdrop-blur-md shadow-sm border-b border-stone-200/60 dark:border-stone-800 py-3"
            : "bg-transparent py-6"
        }`}
      >
        <div className="w-full max-w-[1200px] mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className="h-10 w-10 rounded-full object-cover border border-stone-300 dark:border-stone-700"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
                style={{ backgroundColor: accent }}
              >
                {restaurant.name ? restaurant.name[0] : "Z"}
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-semibold text-lg tracking-tight text-stone-900 dark:text-white leading-tight">
                {restaurant.name}
              </span>
              {restaurant.speciality && (
                <span className="text-[10px] text-stone-500 font-normal">
                  {restaurant.speciality}
                </span>
              )}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-600 dark:text-stone-300">
            <button
              onClick={() => scrollTo("accueil")}
              className="hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Maison
            </button>
            <button
              onClick={() => scrollTo("menu")}
              className="hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              La Carte
            </button>
            {reservationConfig.enabled && (
              <Link
                href={`/${slug}/reserver`}
                className="hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Réservation
              </Link>
            )}
            <button
              onClick={() => scrollTo("contact")}
              className="hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Lieu & Horaires
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-1 rounded-full bg-stone-100 dark:bg-stone-800">
              <ThemeToggle />
            </div>
            <Link
              href={`/${slug}/panier`}
              className="relative flex items-center p-2.5 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-900 dark:text-white transition-transform hover:scale-105 cursor-pointer"
              aria-label="Mon panier"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow"
                  style={{ backgroundColor: accent }}
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Serene Hero */}
      <section
        id="accueil"
        className="pt-32 pb-20 md:pt-44 md:pb-28 font-zen"
      >
        <div className="w-full max-w-[1100px] mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 text-xs font-medium tracking-wide mb-6">
            <Leaf className="w-3.5 h-3.5" style={{ color: accent }} />
            {restaurant.speciality || "Artisanal & Naturel"}
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-light text-stone-900 dark:text-white tracking-tight mb-6 leading-tight">
            {restaurant.name}
          </h1>

          <div className="max-w-2xl mx-auto mb-10 text-stone-600 dark:text-stone-300 text-base md:text-lg leading-relaxed font-normal">
            {hasTextContent(restaurant.description) ? (
              <SafeHtml html={restaurant.description} />
            ) : (
              <p>
                Bienvenue chez {restaurant.name}. Découvrez une carte soignée et commandez facilement en ligne.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
            <button
              onClick={() => scrollTo("menu")}
              className="px-7 py-3.5 rounded-full text-white font-medium text-sm shadow-sm hover:opacity-90 transition-all cursor-pointer"
              style={{ backgroundColor: accent }}
            >
              Découvrir la carte
            </button>
            {reservationConfig.enabled && (
              <Link
                href={`/${slug}/reserver`}
                className="px-7 py-3.5 rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-white font-medium text-sm hover:bg-stone-50 dark:hover:bg-stone-700 transition-all cursor-pointer"
              >
                Réserver une table
              </Link>
            )}
          </div>

          {/* Elevated Architectural Gallery Cover Banner */}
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
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-b from-stone-100 to-stone-200 dark:from-stone-900 dark:to-[#121315] text-center">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-light mb-3 shadow-sm"
                      style={{ backgroundColor: accent }}
                    >
                      {restaurant.name ? restaurant.name[0] : "Z"}
                    </div>
                    <span className="text-xl font-light tracking-wide text-stone-800 dark:text-stone-200">{restaurant.name}</span>
                    <span className="text-xs text-stone-500 dark:text-stone-400 mt-1 uppercase tracking-widest font-mono">
                      {restaurant.speciality || "Maison Culinaire"} &bull; {restaurant.city || "Abidjan"}
                    </span>
                  </div>
                )}

                {/* Subtle Cinematic Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />

                {/* Left Floating Archival Badge */}
                <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 flex items-center gap-2 backdrop-blur-md bg-black/40 text-white border border-white/15 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-2xl shadow-lg">
                  <MapPin className="w-3.5 h-3.5 text-stone-300 shrink-0" />
                  <span className="text-xs font-light tracking-wide truncate max-w-[200px] sm:max-w-none">
                    {restaurant.city || "Abidjan"}{restaurant.country ? `, ${restaurant.country}` : ""}
                  </span>
                </div>

                {/* Right Floating Live Status Capsule */}
                <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 backdrop-blur-md bg-black/40 text-white border border-white/15 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-2xl shadow-lg flex items-center gap-2 text-xs">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      openStatus.isOpen ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-stone-400"
                    }`}
                  />
                  <span className="font-light tracking-wide">
                    {openStatus.isOpen ? (openStatus.todayHours ? `Ouvert · ${openStatus.todayHours}` : "Ouvert") : "Fermé"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Menu Section */}
      <section id="menu" className="py-20 bg-stone-50/60 dark:bg-[#161719] border-y border-stone-200/50 dark:border-stone-800/80 font-zen">
        <div className="w-full max-w-[1200px] mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-normal text-stone-900 dark:text-white mb-2">
              Notre Carte
            </h2>
            <p className="text-stone-500 text-sm">
              {openStatus.isOpen ? `Ouvert aujourd'hui (${openStatus.todayHours || ""})` : "Fermé actuellement"}
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex justify-center gap-2 overflow-x-auto pb-4 mb-12 hide-scrollbar">
            <button
              onClick={() => setActiveCategory("all")}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                activeCategory === "all"
                  ? "bg-stone-900 text-white dark:bg-white dark:text-black shadow-sm"
                  : "bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700 hover:border-stone-400"
              }`}
            >
              Toute la carte ({allProducts.length})
            </button>
            {restaurant.categories?.map((cat: any) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? "bg-stone-900 text-white dark:bg-white dark:text-black shadow-sm"
                    : "bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700 hover:border-stone-400"
                }`}
              >
                {cat.name} ({cat.products.length})
              </button>
            ))}
          </div>

          {/* Product Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedProducts.map((product: any) => {
              const cartItem = cartStore.items.find((i: any) => i.id === product.id);

              return (
                <div
                  key={product.id}
                  className="bg-white dark:bg-[#1A1B1E] rounded-2xl p-5 border border-stone-200/70 dark:border-stone-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div
                    onClick={() => setSelectedProduct(product)}
                    className="h-48 rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-900 mb-4 cursor-pointer relative"
                  >
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
                        Photo
                      </div>
                    )}
                    <div className="absolute top-3 right-3 bg-white/90 dark:bg-black/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-stone-900 dark:text-white shadow-sm">
                      {product.basePrice} FCFA
                    </div>
                  </div>

                  <div>
                    <h3
                      onClick={() => setSelectedProduct(product)}
                      className="font-medium text-base text-stone-900 dark:text-white mb-1 hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      {product.name}
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 leading-relaxed mb-4">
                      {product.description || "Ingrédients frais et préparation soignée."}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-900 dark:text-white">
                      {product.basePrice} FCFA
                    </span>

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
                        className="px-4 py-1.5 rounded-full text-xs font-medium bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-900 dark:text-white transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Choisir
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 bg-stone-900 text-white dark:bg-white dark:text-black px-2 py-0.5 rounded-full text-xs font-medium">
                        <button
                          onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)}
                          className="w-5 h-5 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span>{cartItem.qty}</span>
                        <button
                          onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
                          className="w-5 h-5 flex items-center justify-center"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Location, Real Business Hours & Payment Methods */}
      <section id="contact" className="py-20 font-zen">
        <div className="w-full max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-3xl font-light text-stone-900 dark:text-white mb-6">
                Horaires & Emplacement
              </h2>
              <div className="space-y-6 text-sm text-stone-600 dark:text-stone-300">
                {/* Real Address */}
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-medium text-stone-900 dark:text-white">{restaurant.address || "Adresse non renseignée"}</div>
                    <div className="text-xs text-stone-500">{restaurant.city}, {restaurant.country}</div>
                  </div>
                </div>

                {/* Real Weekly Schedule */}
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-stone-400 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-stone-900 dark:text-white">Planning d'ouverture</div>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                        {openStatus.isOpen ? "Ouvert" : "Fermé"}
                      </span>
                    </div>

                    {businessHours.length > 0 ? (
                      <div className="bg-stone-50 dark:bg-stone-900/60 rounded-xl p-3 border border-stone-200/50 dark:border-stone-800 space-y-1 text-xs">
                        {businessHours.map((bh, idx) => (
                          <div key={idx} className="flex justify-between py-0.5 border-b border-stone-200/40 dark:border-stone-800 last:border-none">
                            <span className="text-stone-700 dark:text-stone-300">{bh.day}</span>
                            <span className={bh.active ? "text-stone-950 dark:text-white font-medium" : "text-stone-400 italic"}>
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

                {/* Real Payment Methods */}
                <div className="flex items-start gap-3">
                  <CreditCard className="w-5 h-5 text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-medium text-stone-900 dark:text-white mb-1.5">Moyens de paiement acceptés</div>
                    <div className="flex flex-wrap gap-1.5">
                      {activePayments.length > 0 ? (
                        activePayments.map((method, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs"
                          >
                            {method}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-stone-500">Mobile Money & Espèces</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Phone & Direct Contact */}
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-medium text-stone-900 dark:text-white">Renseignements & Commandes</div>
                    <div className="text-xs text-stone-500">{rawPhone || "Non renseigné"}</div>
                    {restaurant.email && (
                      <div className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {restaurant.email}
                      </div>
                    )}
                  </div>
                </div>

                {/* Real Social Links */}
                {(cleanSocial.facebook || cleanSocial.instagram || cleanSocial.twitter || cleanSocial.tiktok) && (
                  <div className="pt-2 flex items-center gap-3">
                    <span className="text-xs text-stone-500 font-medium">Suivez-nous :</span>
                    {cleanSocial.facebook && (
                      <a
                        href={cleanSocial.facebook.startsWith("http") ? cleanSocial.facebook : `https://${cleanSocial.facebook}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-300 hover:scale-105 transition-all"
                        title="Facebook"
                      >
                        <FacebookIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {cleanSocial.instagram && (
                      <a
                        href={cleanSocial.instagram.startsWith("http") ? cleanSocial.instagram : `https://instagram.com/${cleanSocial.instagram.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-300 hover:scale-105 transition-all"
                        title="Instagram"
                      >
                        <InstagramIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {cleanSocial.twitter && (
                      <a
                        href={cleanSocial.twitter.startsWith("http") ? cleanSocial.twitter : `https://twitter.com/${cleanSocial.twitter.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-700 dark:text-stone-300 hover:scale-105 transition-all"
                        title="Twitter / X"
                      >
                        <TwitterIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Real Map Coordinates */}
            <div className="min-h-[380px] rounded-3xl overflow-hidden border border-stone-200/70 dark:border-stone-800 shadow-sm relative">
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

      {/* Zen Footer */}
      <footer className="py-12 border-t border-stone-200/60 dark:border-stone-800 text-center font-zen text-xs text-stone-500">
        <p className="mb-3">
          &copy; {new Date().getFullYear()} {restaurant.name} &bull; Propulsé par{" "}
          <Link href="/" className="text-stone-800 dark:text-stone-200 hover:underline">
            ChopChop
          </Link>
        </p>
        <div className="max-w-md mx-auto px-5 pt-3 border-t border-stone-200/40 dark:border-stone-800/40 flex items-center justify-center gap-6 text-[11px] text-stone-500">
          <Link
            href={`/${slug}/legal/mentions`}
            className="hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Mentions Légales
          </Link>
          <span>&bull;</span>
          <Link
            href={`/${slug}/legal/privacy`}
            className="hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Politique de Confidentialité
          </Link>
        </div>
      </footer>

      {/* Floating WhatsApp */}
      {cleanPhone && (
        <a
          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
            `Bonjour *${restaurant.name}*, je consulte votre carte sur ChopChop.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-[#25D366] text-white px-3.5 py-2.5 rounded-full shadow-lg hover:scale-105 transition-all cursor-pointer font-zen text-xs font-medium"
        >
          <MessageCircle size={17} className="fill-white" />
          <span>WhatsApp</span>
        </a>
      )}
    </div>
  );
}
