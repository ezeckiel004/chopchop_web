"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ShoppingCart, MapPin, Star, Phone, Globe, Clock,
  Plus, Minus, ChevronDown, ChevronUp, MessageSquare, Camera, CalendarDays, MessageCircle, Utensils
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import SafeHtml from "@/components/ui/SafeHtml";

const RestaurantLocationMap = dynamic(() => import("@/components/maps/RestaurantLocationMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[450px] bg-gray-900 rounded-3xl flex items-center justify-center animate-pulse">
      <div className="w-8 h-8 border-3 border-[#E8181B] border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

function hasTextContent(html?: string): boolean {
  if (!html) return false;
  return html.replace(/<[^>]*>/g, "").trim().length > 0;
}

export interface TemplateProps {
  restaurant: any;
  slug: string;
  activeCategory: string;
  setActiveCategory: (catId: string) => void;
  displayedProducts: any[];
  allProducts: any[];
  selectedProduct: any;
  setSelectedProduct: (p: any) => void;
  openFaq: string | null;
  setOpenFaq: (id: string | null) => void;
  scrolled: boolean;
  themeColor: string;
  fontFamily: string;
  socialLinks: any;
  cartStore: any;
  cartCount: number;
}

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
  fontFamily,
  socialLinks,
  cartStore,
  cartCount,
}: TemplateProps) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" });
  };

  const rawPhone = socialLinks?.whatsapp || restaurant.phone || restaurant.owner?.phone || "";
  let cleanPhone = rawPhone.replace(/[^0-9]/g, "");
  if (cleanPhone.length === 10 && cleanPhone.startsWith("0")) cleanPhone = "225" + cleanPhone;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white transition-colors duration-200">
      {/* Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${
          scrolled
            ? "bg-white/95 dark:bg-[#1A1A1A]/95 backdrop-blur-md shadow-md py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="w-full max-w-[1300px] mx-auto px-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className="h-10 w-10 rounded-full object-cover border-2 border-white shadow-sm"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: themeColor }}
              >
                {restaurant.name[0]}
              </div>
            )}
            <span
              className={`font-black text-xl tracking-tight ${
                scrolled ? "text-gray-900 dark:text-white" : "text-white drop-shadow-md"
              }`}
            >
              {restaurant.name}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <button
              onClick={() => scrollTo("accueil")}
              className={`font-bold text-sm transition-colors cursor-pointer ${
                scrolled ? "text-gray-600 dark:text-gray-300 hover:opacity-80" : "text-white/90 drop-shadow-md hover:text-white"
              }`}
            >
              Accueil
            </button>
            <button
              onClick={() => scrollTo("menu")}
              className={`font-bold text-sm transition-colors cursor-pointer ${
                scrolled ? "text-gray-600 dark:text-gray-300 hover:opacity-80" : "text-white/90 drop-shadow-md hover:text-white"
              }`}
            >
              Menu
            </button>
            <Link
              href={`/${slug}/reserver`}
              className={`font-bold text-sm transition-colors cursor-pointer ${
                scrolled ? "text-gray-600 dark:text-gray-300 hover:opacity-80" : "text-white/90 drop-shadow-md hover:text-white"
              }`}
            >
              Réserver
            </Link>
            <button
              onClick={() => scrollTo("blog")}
              className={`font-bold text-sm transition-colors cursor-pointer ${
                scrolled ? "text-gray-600 dark:text-gray-300 hover:opacity-80" : "text-white/90 drop-shadow-md hover:text-white"
              }`}
            >
              Actualités
            </button>
            <button
              onClick={() => scrollTo("contact")}
              className={`font-bold text-sm transition-colors cursor-pointer ${
                scrolled ? "text-gray-600 dark:text-gray-300 hover:opacity-80" : "text-white/90 drop-shadow-md hover:text-white"
              }`}
            >
              Contact
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div
              className={`p-1 rounded-full ${
                scrolled ? "bg-gray-100 dark:bg-[#2D2D2D]" : "bg-white/20 backdrop-blur-sm"
              }`}
            >
              <ThemeToggle />
            </div>
            <Link
              href={`/${slug}/panier`}
              className={`relative flex items-center p-3 rounded-full transition-transform hover:scale-105 cursor-pointer ${
                scrolled
                  ? "bg-gray-100 dark:bg-[#2D2D2D] text-gray-900 dark:text-white"
                  : "bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm"
              }`}
              aria-label="Voir le panier"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-white text-[11px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-[#1A1A1A] shadow-md"
                  style={{ backgroundColor: themeColor }}
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        id="accueil"
        className="relative h-[80vh] min-h-[580px] flex items-center justify-center overflow-hidden"
      >
        {restaurant.coverUrl ? (
          <>
            <img
              src={restaurant.coverUrl}
              alt={restaurant.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-[#111111]" />
          </>
        ) : restaurant.logoUrl ? (
          <>
            <img
              src={restaurant.logoUrl}
              alt={restaurant.name}
              className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-[#111111]" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-neutral-900 to-black" />
        )}

        <div className="relative z-10 w-full max-w-[1000px] mx-auto px-5 text-center flex flex-col items-center">
          <div className="w-28 h-28 md:w-36 md:h-36 rounded-full bg-white dark:bg-black shadow-2xl overflow-hidden border-4 border-white/20 backdrop-blur-md mb-6 flex items-center justify-center">
            {restaurant.logoUrl ? (
              <img src={restaurant.logoUrl} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="text-5xl font-black text-gray-300">{restaurant.name[0]}</span>
            )}
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-4 drop-shadow-xl">
            {restaurant.name}
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-3 md:gap-5 text-sm md:text-base font-bold text-white/90 mb-6">
            <span className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
              <MapPin className="w-4 h-4" style={{ color: themeColor }} /> {restaurant.city || "Abidjan"}
            </span>
            <span className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />{" "}
              {restaurant.averageRating > 0 ? Number(restaurant.averageRating).toFixed(1) : "Nouveau"}
            </span>
          </div>
          <div className="max-w-2xl mx-auto mb-8">
            {hasTextContent(restaurant.description) ? (
              <SafeHtml
                html={restaurant.description}
                className="text-base md:text-lg text-white/85 leading-relaxed font-medium"
              />
            ) : (
              <p className="text-base md:text-lg text-white/85 leading-relaxed font-medium">
                Bienvenue dans notre univers culinaire. Découvrez nos saveurs gourmandes et profitez d'une expérience conviviale.
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => scrollTo("menu")}
              className="text-white px-8 py-3.5 rounded-full font-bold text-base shadow-xl transition-all hover:-translate-y-0.5 hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: themeColor }}
            >
              Voir le Menu & Commander
            </button>
            <Link
              href={`/${slug}/reserver`}
              className="bg-white/20 backdrop-blur-md text-white px-8 py-3.5 rounded-full font-bold text-base shadow-xl border border-white/20 transition-all hover:-translate-y-0.5 hover:bg-white/30 flex items-center gap-2 cursor-pointer"
            >
              <CalendarDays className="w-4 h-4" /> Réserver une table
            </Link>
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
          <button
            onClick={() => scrollTo("menu")}
            className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors cursor-pointer"
            aria-label="Défiler vers le menu"
          >
            <ChevronDown className="w-5 h-5 animate-bounce" />
          </button>
        </div>
      </section>

      {/* Menu Section */}
      <section id="menu" className="py-20 bg-gray-50 dark:bg-[#111111]">
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-3">
              Notre <span style={{ color: themeColor }}>Carte</span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-base">
              Nos plats soigneusement préparés pour ravir vos papilles
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Categories Sidebar */}
            <div className="lg:w-64 shrink-0">
              <div className="sticky top-24 bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] p-3 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible hide-scrollbar">
                <button
                  onClick={() => setActiveCategory("all")}
                  className={`px-4 py-3 rounded-xl font-bold text-left text-sm transition-all whitespace-nowrap lg:whitespace-normal cursor-pointer ${
                    activeCategory === "all"
                      ? "text-white shadow-sm"
                      : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#2D2D2D]"
                  }`}
                  style={activeCategory === "all" ? { backgroundColor: themeColor } : {}}
                >
                  Tous les plats ({allProducts.length})
                </button>
                {restaurant.categories?.map((cat: any) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-4 py-3 rounded-xl font-bold text-left text-sm transition-all flex items-center justify-between whitespace-nowrap lg:whitespace-normal cursor-pointer ${
                      activeCategory === cat.id
                        ? "text-white shadow-sm"
                        : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#2D2D2D]"
                    }`}
                    style={activeCategory === cat.id ? { backgroundColor: themeColor } : {}}
                  >
                    <span className="truncate">{cat.name}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ml-2 ${
                        activeCategory === cat.id
                          ? "bg-white/20 text-white"
                          : "bg-gray-100 dark:bg-black text-gray-500"
                      }`}
                    >
                      {cat.products.length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Products Grid */}
            <div className="flex-1">
              {displayedProducts.length === 0 ? (
                <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-12 text-center border border-gray-100 dark:border-[#2D2D2D]">
                  <Utensils className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    Aucun plat dans cette catégorie
                  </h3>
                  <p className="text-gray-500 text-sm">Veuillez sélectionner une autre catégorie pour commander.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {displayedProducts.map((product: any) => {
                    const cartItem = cartStore.items.find((i: any) => i.id === product.id);
                    const avgRating =
                      product.reviews?.length > 0
                        ? (
                            product.reviews.reduce((s: number, r: any) => s + r.rating, 0) /
                            product.reviews.length
                          ).toFixed(1)
                        : null;

                    return (
                      <div
                        key={product.id}
                        className="bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg border border-gray-100 dark:border-[#2D2D2D] transition-all flex flex-col group cursor-pointer"
                      >
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="h-48 bg-gray-100 dark:bg-black relative overflow-hidden block w-full text-left cursor-pointer"
                        >
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                              Pas d'image
                            </div>
                          )}
                          <div
                            className="absolute top-3 right-3 bg-white/95 dark:bg-black/95 backdrop-blur-md px-3 py-1.5 rounded-xl font-bold text-sm shadow-md"
                            style={{ color: themeColor }}
                          >
                            {product.basePrice} FCFA
                          </div>
                          {avgRating && (
                            <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full">
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              <span className="text-white text-xs font-bold">{avgRating}</span>
                            </div>
                          )}
                        </button>

                        <div className="p-5 flex-1 flex flex-col">
                          <button
                            onClick={() => setSelectedProduct(product)}
                            className="text-left mb-2 cursor-pointer"
                          >
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white line-clamp-1 hover:opacity-80 transition-opacity">
                              {product.name}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mt-1 leading-relaxed">
                              {product.description}
                            </p>
                          </button>

                          <div className="mt-auto pt-3">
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
                                className="w-full py-2.5 bg-gray-100 dark:bg-[#2D2D2D] hover:text-white text-gray-900 dark:text-white font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer hover:brightness-105"
                                style={{
                                  // hover handled via active states
                                }}
                              >
                                <Plus className="w-4 h-4" /> Ajouter au panier
                              </button>
                            ) : (
                              <div
                                className="flex items-center justify-between text-white p-1 rounded-xl shadow-sm"
                                style={{ backgroundColor: themeColor }}
                              >
                                <button
                                  onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)}
                                  className="w-9 h-9 flex items-center justify-center hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
                                  aria-label="Diminuer la quantité"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                <span className="font-black text-base">{cartItem.qty}</span>
                                <button
                                  onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
                                  className="w-9 h-9 flex items-center justify-center hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
                                  aria-label="Augmenter la quantité"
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
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Reservation CTA Section */}
      <section
        className="py-16 text-white text-center"
        style={{
          background: `linear-gradient(135deg, ${themeColor}, #111111)`,
        }}
      >
        <div className="max-w-3xl mx-auto px-5">
          <CalendarDays className="w-12 h-12 mx-auto mb-4 opacity-90" />
          <h2 className="text-3xl md:text-4xl font-black mb-3">Réservez votre table</h2>
          <p className="text-white/80 text-base mb-8 max-w-lg mx-auto">
            Organisez votre repas en avance pour un accueil parfait. Confirmation instantanée.
          </p>
          <Link
            href={`/${slug}/reserver`}
            className="inline-flex items-center gap-2 bg-white px-8 py-3.5 rounded-full font-bold text-base shadow-xl transition-transform hover:scale-105 cursor-pointer"
            style={{ color: themeColor }}
          >
            <CalendarDays className="w-5 h-5" /> Réserver maintenant
          </Link>
        </div>
      </section>

      {/* Testimonials Section */}
      {restaurant.testimonials && restaurant.testimonials.length > 0 && (
        <section className="py-20 bg-white dark:bg-[#1A1A1A]">
          <div className="w-full max-w-[1300px] mx-auto px-5">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
                Avis de nos <span style={{ color: themeColor }}>clients</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {restaurant.testimonials.map((t: any) => (
                <div key={t.id} className="bg-gray-50 dark:bg-[#111111] p-6 rounded-2xl relative">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < t.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300 dark:text-gray-700"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 italic mb-4 text-sm">
                    "{t.comment}"
                  </p>
                  <div className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-[#2D2D2D] flex items-center justify-center text-xs">
                      {t.customerName[0]}
                    </div>
                    {t.customerName}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog / News Section */}
      <section id="blog" className="py-20 bg-gray-50 dark:bg-[#111111]">
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
              Dernières <span style={{ color: themeColor }}>Actualités</span>
            </h2>
            <p className="text-gray-500 text-sm">Événements, nouveautés et offres exclusives</p>
          </div>

          {(!restaurant.posts || restaurant.posts.length === 0) ? (
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-10 text-center border border-gray-100 dark:border-[#2D2D2D] max-w-xl mx-auto">
              <p className="text-gray-400 text-sm">Nos actualités apparaîtront ici bientôt.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {restaurant.posts.slice(0, 3).map((post: any) => (
                <Link
                  href={`/${slug}/post/${post.id}`}
                  key={post.id}
                  className="bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-[#2D2D2D] group hover:-translate-y-1 transition-all block cursor-pointer"
                >
                  {post.imageUrl && (
                    <div className="h-48 w-full relative overflow-hidden">
                      <img
                        src={post.imageUrl}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <div
                      className="text-xs font-bold mb-2 uppercase tracking-wider"
                      style={{ color: themeColor }}
                    >
                      {new Date(post.createdAt).toLocaleDateString()}
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-1">
                      {post.title}
                    </h3>
                    <SafeHtml
                      html={post.content}
                      className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FAQ Section */}
      {restaurant.faqs && restaurant.faqs.length > 0 && (
        <section className="py-20 bg-white dark:bg-[#1A1A1A]">
          <div className="w-full max-w-3xl mx-auto px-5">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
                Questions <span style={{ color: themeColor }}>Fréquentes</span>
              </h2>
            </div>
            <div className="space-y-3">
              {restaurant.faqs.map((faq: any) => (
                <div
                  key={faq.id}
                  className="border border-gray-100 dark:border-[#2D2D2D] rounded-2xl overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                    className="w-full p-5 text-left flex justify-between items-center bg-gray-50 dark:bg-[#111111] hover:bg-gray-100 dark:hover:bg-[#2D2D2D] transition-colors cursor-pointer"
                  >
                    <span className="font-bold text-base text-gray-900 dark:text-white">{faq.question}</span>
                    {openFaq === faq.id ? (
                      <ChevronUp className="w-5 h-5" style={{ color: themeColor }} />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  {openFaq === faq.id && (
                    <div className="p-5 bg-white dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-300 text-sm leading-relaxed border-t border-gray-100 dark:border-[#2D2D2D]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-gray-900 text-white">
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-black mb-4">
                Nous <span style={{ color: themeColor }}>trouver</span>
              </h2>
              <p className="text-gray-400 text-base mb-8 max-w-lg">
                Découvrez nos horaires, notre emplacement et contactez-nous pour toute demande spéciale.
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" style={{ color: themeColor }} />
                  </div>
                  <div>
                    <h4 className="text-base font-bold mb-1">Adresse</h4>
                    <p className="text-gray-300 text-sm">{restaurant.address}</p>
                    <p className="text-gray-400 text-xs">{restaurant.city}, {restaurant.country}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" style={{ color: themeColor }} />
                  </div>
                  <div>
                    <h4 className="text-base font-bold mb-1">Horaires</h4>
                    <p className="text-gray-300 text-sm">Lundi - Dimanche</p>
                    <p className="text-xs font-bold" style={{ color: themeColor }}>10:00 - 23:30</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" style={{ color: themeColor }} />
                  </div>
                  <div>
                    <h4 className="text-base font-bold mb-1">Contact</h4>
                    <p className="text-gray-300 text-sm">
                      {rawPhone || "+225 00 00 00 00 00"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex gap-3">
                {socialLinks?.facebook && (
                  <a
                    href={socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                  >
                    <span className="font-bold text-sm">f</span>
                  </a>
                )}
                {socialLinks?.instagram && (
                  <a
                    href={socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            <div className="min-h-[420px] rounded-2xl overflow-hidden shadow-2xl relative">
              <RestaurantLocationMap
                name={restaurant.name}
                address={restaurant.address}
                city={restaurant.city}
                latitude={restaurant.latitude}
                longitude={restaurant.longitude}
                themeColor={themeColor}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 bg-black text-center border-t border-white/10 text-gray-400 text-xs">
        <p>
          &copy; {new Date().getFullYear()} {restaurant.name}. Propulsé par{" "}
          <Link href="/" className="text-white hover:underline font-bold">
            ChopChop
          </Link>
        </p>
        <div className="max-w-4xl mx-auto px-5 mt-4 pt-4 border-t border-white/5 flex flex-wrap justify-center gap-4">
          {hasTextContent(restaurant.settings?.legalMentions) && (
            <Link href={`/${slug}/legal/mentions`} className="hover:text-white transition-colors">
              Mentions Légales
            </Link>
          )}
          {hasTextContent(restaurant.settings?.privacyPolicy) && (
            <Link href={`/${slug}/legal/privacy`} className="hover:text-white transition-colors">
              Politique de Confidentialité
            </Link>
          )}
        </div>
      </footer>

      {/* Floating Buttons */}
      <Link
        href={`/${slug}/reserver`}
        className="fixed bottom-6 left-6 z-40 text-white px-4 py-2.5 rounded-full shadow-lg font-bold text-xs flex items-center gap-2 transition-all hover:scale-105 cursor-pointer"
        style={{ backgroundColor: themeColor }}
      >
        <CalendarDays size={16} /> Réserver
      </Link>

      {cleanPhone && (
        <a
          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
            `Bonjour *${restaurant.name}*, je consulte votre carte sur ChopChop et j'aimerais avoir des informations.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-[#25D366] text-white px-3.5 py-2.5 rounded-full shadow-xl hover:scale-105 transition-all cursor-pointer"
          title="Discuter sur WhatsApp"
        >
          <MessageCircle size={18} className="fill-white" />
          <span className="font-bold text-xs hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </div>
  );
}
