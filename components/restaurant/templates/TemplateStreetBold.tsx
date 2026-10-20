"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ShoppingCart, MapPin, Star, Phone, Clock,
  Plus, Minus, ChevronDown, ChevronUp, CalendarDays, MessageCircle, Zap, Flame, ArrowRight
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import SafeHtml from "@/components/ui/SafeHtml";
import { TemplateProps } from "./types";

const RestaurantLocationMap = dynamic(() => import("@/components/maps/RestaurantLocationMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[420px] bg-neutral-900 rounded-3xl flex items-center justify-center border-2 border-black">
      <div className="w-8 h-8 border-4 border-[#FF4500] border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

function hasTextContent(html?: string): boolean {
  if (!html) return false;
  return html.replace(/<[^>]*>/g, "").trim().length > 0;
}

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
  const primaryColor = themeColor || "#FF4500";

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 70, behavior: "smooth" });
  };

  const rawPhone = socialLinks?.whatsapp || restaurant.phone || restaurant.owner?.phone || "";
  let cleanPhone = rawPhone.replace(/[^0-9]/g, "");
  if (cleanPhone.length === 10 && cleanPhone.startsWith("0")) cleanPhone = "225" + cleanPhone;

  return (
    <div className="min-h-screen bg-[#F4F4F0] dark:bg-[#0F0F11] text-neutral-900 dark:text-neutral-100 font-sans selection:bg-[#FF4500] selection:text-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
        .font-street { font-family: 'Syne', sans-serif; }
      `}</style>

      {/* Street Header */}
      <nav
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-200 ${
          scrolled
            ? "bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-md shadow-lg py-2.5 border-b-2 border-black dark:border-[#27272A]"
            : "bg-transparent py-4"
        }`}
      >
        <div className="w-full max-w-[1300px] mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className="h-11 w-11 rounded-2xl object-cover border-2 border-black dark:border-white shadow-[2px_2px_0px_#000]"
              />
            ) : (
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-street font-black text-xl border-2 border-black shadow-[2px_2px_0px_#000]"
                style={{ backgroundColor: primaryColor }}
              >
                {restaurant.name[0]}
              </div>
            )}
            <div>
              <span className="font-street font-black text-xl tracking-tight uppercase text-black dark:text-white block leading-none">
                {restaurant.name}
              </span>
              <span className="text-[10px] font-black uppercase text-[#FF4500] tracking-wider">
                Street & Fast Good
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 font-bold text-xs uppercase tracking-wider">
            <button
              onClick={() => scrollTo("menu")}
              className="hover:text-[#FF4500] transition-colors cursor-pointer"
            >
              Le Menu
            </button>
            <Link
              href={`/${slug}/reserver`}
              className="hover:text-[#FF4500] transition-colors cursor-pointer"
            >
              Table & Sur Place
            </Link>
            <button
              onClick={() => scrollTo("contact")}
              className="hover:text-[#FF4500] transition-colors cursor-pointer"
            >
              Infos & Horaires
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-1 rounded-xl bg-black/5 dark:bg-white/10">
              <ThemeToggle />
            </div>
            <Link
              href={`/${slug}/panier`}
              className="relative flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black text-white dark:bg-white dark:text-black font-street font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_#FF4500] hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer"
              aria-label="Voir mon panier"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Panier</span>
              {cartCount > 0 && (
                <span className="bg-[#FF4500] text-white px-2 py-0.5 rounded-md text-[11px] font-black">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Bold Hero */}
      <section
        id="accueil"
        className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden border-b-3 border-black dark:border-[#27272A] bg-white dark:bg-[#121215]"
      >
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FF4500]/10 border border-[#FF4500]/30 text-[#FF4500] text-xs font-black uppercase tracking-wider mb-4">
                <Flame className="w-4 h-4 fill-[#FF4500]" /> Chaud, Frais & Généreux
              </div>
              <h1 className="font-street font-black text-4xl sm:text-6xl md:text-7xl uppercase tracking-tight text-black dark:text-white leading-[0.95] mb-6">
                Mangez Bien, <br />
                <span className="text-[#FF4500]">Sans Attendre.</span>
              </h1>
              <div className="max-w-xl text-neutral-600 dark:text-neutral-400 text-base md:text-lg font-medium leading-relaxed mb-8">
                {hasTextContent(restaurant.description) ? (
                  <SafeHtml html={restaurant.description} />
                ) : (
                  <p>
                    Recettes gourmandes, portions généreuses et assaisonnements intenses. Commandez en ligne en quelques clics ou réservez votre place !
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => scrollTo("menu")}
                  className="px-8 py-4 bg-[#FF4500] hover:bg-[#E03A00] text-white font-street font-black text-sm uppercase tracking-wider rounded-2xl shadow-[4px_4px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4 fill-white" /> Commander Tout de Suite
                </button>
                <Link
                  href={`/${slug}/reserver`}
                  className="px-6 py-4 bg-white dark:bg-[#202025] border-2 border-black dark:border-white text-black dark:text-white font-street font-black text-sm uppercase tracking-wider rounded-2xl shadow-[4px_4px_0px_#FF4500] hover:translate-x-0.5 hover:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <CalendarDays className="w-4 h-4" /> Réserver
                </Link>
              </div>

              <div className="mt-8 flex items-center gap-6 text-xs font-bold text-neutral-500 dark:text-neutral-400">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#FF4500]" /> Préparation rapide ~ 20 min
                </span>
                <span className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />{" "}
                  {restaurant.averageRating > 0 ? Number(restaurant.averageRating).toFixed(1) : "5.0"} / 5
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 relative">
              <div className="aspect-square rounded-3xl overflow-hidden border-3 border-black dark:border-white shadow-[8px_8px_0px_#FF4500] bg-neutral-100 dark:bg-neutral-800">
                {restaurant.coverUrl ? (
                  <img
                    src={restaurant.coverUrl}
                    alt={restaurant.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl font-street font-black text-[#FF4500]">
                    {restaurant.name[0]}
                  </div>
                )}
              </div>
              <div className="absolute -bottom-4 -left-4 bg-yellow-400 text-black px-4 py-2 rounded-2xl border-2 border-black font-street font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_#000] rotate-[-3deg]">
                ⚡ 100% Goût & Fraîcheur
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Fast-Order Menu */}
      <section id="menu" className="py-16">
        <div className="w-full max-w-[1300px] mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-black uppercase text-[#FF4500] tracking-wider block mb-1">
                Au Menu Aujourd'hui
              </span>
              <h2 className="font-street font-black text-3xl sm:text-5xl uppercase tracking-tight text-black dark:text-white">
                Faites Votre Choix
              </h2>
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-8 hide-scrollbar">
            <button
              onClick={() => setActiveCategory("all")}
              className={`px-5 py-3 rounded-2xl font-street font-black text-xs uppercase tracking-wider shrink-0 border-2 transition-all cursor-pointer ${
                activeCategory === "all"
                  ? "bg-[#FF4500] text-white border-black shadow-[3px_3px_0px_#000]"
                  : "bg-white dark:bg-[#1A1A1E] text-black dark:text-white border-black/20 hover:border-black"
              }`}
            >
              Tous ({allProducts.length})
            </button>
            {restaurant.categories?.map((cat: any) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-5 py-3 rounded-2xl font-street font-black text-xs uppercase tracking-wider shrink-0 border-2 transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? "bg-[#FF4500] text-white border-black shadow-[3px_3px_0px_#000]"
                    : "bg-white dark:bg-[#1A1A1E] text-black dark:text-white border-black/20 hover:border-black"
                }`}
              >
                {cat.name} ({cat.products.length})
              </button>
            ))}
          </div>

          {/* Product Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {displayedProducts.map((product: any) => {
              const cartItem = cartStore.items.find((i: any) => i.id === product.id);

              return (
                <div
                  key={product.id}
                  className="bg-white dark:bg-[#18181C] rounded-2xl border-2 border-black dark:border-[#2E2E34] overflow-hidden shadow-[4px_4px_0px_#000] dark:shadow-[4px_4px_0px_#222] hover:-translate-y-1 transition-all flex flex-col group"
                >
                  <div
                    onClick={() => setSelectedProduct(product)}
                    className="h-44 bg-neutral-100 dark:bg-black relative overflow-hidden cursor-pointer"
                  >
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-400">
                        Image à venir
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
                        className="font-street font-bold text-base text-black dark:text-white uppercase leading-snug hover:text-[#FF4500] transition-colors cursor-pointer mb-1 line-clamp-1"
                      >
                        {product.name}
                      </h3>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed mb-3">
                        {product.description || "Préparé avec les meilleurs ingrédients, servi chaud."}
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
                          className="w-full py-2.5 bg-black dark:bg-white text-white dark:text-black hover:bg-[#FF4500] dark:hover:bg-[#FF4500] hover:text-white font-street font-black text-xs uppercase tracking-wider rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" /> Ajouter
                        </button>
                      ) : (
                        <div className="flex items-center justify-between bg-[#FF4500] text-white p-1 rounded-xl">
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

      {/* Map & Location */}
      <section id="contact" className="py-16 bg-white dark:bg-[#121215] border-t-3 border-black dark:border-[#27272A]">
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <span className="text-xs font-black uppercase text-[#FF4500] tracking-wider block mb-1">
                Où Nous Trouver ?
              </span>
              <h2 className="font-street font-black text-3xl sm:text-5xl uppercase text-black dark:text-white mb-6">
                Passez Au Comptoir
              </h2>

              <div className="space-y-4 font-bold text-sm">
                <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-[#1A1A1E] border-2 border-black dark:border-[#27272A] flex items-center gap-4">
                  <MapPin className="w-6 h-6 text-[#FF4500] shrink-0" />
                  <div>
                    <div className="text-black dark:text-white">{restaurant.address}</div>
                    <div className="text-xs text-neutral-500">{restaurant.city}, {restaurant.country}</div>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-[#1A1A1E] border-2 border-black dark:border-[#27272A] flex items-center gap-4">
                  <Phone className="w-6 h-6 text-[#FF4500] shrink-0" />
                  <div>
                    <div className="text-black dark:text-white">Commande directe</div>
                    <div className="text-xs text-neutral-500">{rawPhone || "+225 00 00 00 00 00"}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="min-h-[380px] rounded-3xl overflow-hidden border-3 border-black shadow-[6px_6px_0px_#FF4500] relative">
              <RestaurantLocationMap
                name={restaurant.name}
                address={restaurant.address}
                city={restaurant.city}
                latitude={restaurant.latitude}
                longitude={restaurant.longitude}
                themeColor="#FF4500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 bg-black text-white text-center text-xs font-bold border-t-2 border-[#27272A]">
        <p className="mb-3">
          &copy; {new Date().getFullYear()} {restaurant.name} &bull; Propulsé par{" "}
          <Link href="/" className="text-[#FF4500] hover:underline">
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
