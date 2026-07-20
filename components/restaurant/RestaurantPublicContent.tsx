"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft, ShoppingCart, MapPin, Star, Phone, Globe, Clock,
  Plus, Minus, ChevronDown, ChevronUp, MessageSquare, X, Camera,
  ShoppingBag, Send, CheckCircle2, ChevronLeft, ChevronRight
} from "lucide-react";
import { API_URL, useAuthStore } from "@/store/auth";
import { useCartStore } from "@/store/cart";
import { ThemeToggle } from "@/components/ThemeToggle";
import SafeHtml from "@/components/ui/SafeHtml";

// ─── Product Drawer ──────────────────────────────────────────────────────────
function ProductDrawer({
  product,
  restaurant,
  themeColor,
  onClose,
}: {
  product: any;
  restaurant: any;
  themeColor: string;
  onClose: () => void;
}) {
  const cartStore = useCartStore();
  const cartItem = cartStore.items.find((i) => i.id === product.id);
  const { user, isAuthenticated } = useAuthStore();

  const [reviews, setReviews] = useState<any[]>(product.reviews || []);
  const [activeImg, setActiveImg] = useState(0);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState(cartItem?.note || "");

  // Review form
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewName, setReviewName] = useState(
    isAuthenticated && user ? `${user.firstName} ${user.lastName || ""}`.trim() : ""
  );
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);

  const images = product.images?.length > 0 ? product.images : product.imageUrl ? [product.imageUrl] : [];

  const avgRating = reviews.length > 0
    ? (reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const handleNoteChange = (val: string) => {
    setNote(val);
    if (cartItem) cartStore.updateNote(product.id, val);
  };

  const handleAddToCart = () => {
    cartStore.addItem({
      id: product.id,
      name: product.name,
      price: Number(product.basePrice),
      image: product.imageUrl,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      qty: 1,
      note: note || undefined,
    } as any);
    if (note) cartStore.updateNote(product.id, note);
  };

  const submitReview = async () => {
    if (!reviewComment.trim() || !reviewName.trim()) return;
    setReviewLoading(true);
    try {
      const res = await fetch(`${API_URL}/restaurants/products/${product.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: reviewName,
          authorId: user?.id || undefined,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      if (res.ok) {
        const newReview = await res.json();
        setReviews((prev) => [newReview, ...prev]);
        setReviewComment("");
        setReviewSuccess(true);
        setShowReviewForm(false);
        setTimeout(() => setReviewSuccess(false), 4000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div
        className="relative ml-auto h-full w-full max-w-xl bg-white dark:bg-[#1A1A1A] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 dark:bg-[#2D2D2D]/90 backdrop-blur-md flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#3D3D3D] transition-colors shadow-md"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image Gallery */}
        <div className="relative h-72 shrink-0 bg-gray-100 dark:bg-black overflow-hidden group">
          {images.length > 0 ? (
            <img
              src={images[activeImg]}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-gray-700 text-6xl">🍽️</div>
          )}

          {/* Prev/Next */}
          {images.length > 1 && (
            <>
              <button
                onClick={() => setActiveImg((i) => (i - 1 + images.length) % images.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/70 transition"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setActiveImg((i) => (i + 1) % images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/70 transition"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.map((_: any, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImg(idx)}
                    className="w-2 h-2 rounded-full transition-all"
                    style={{ backgroundColor: idx === activeImg ? themeColor : "rgba(255,255,255,0.5)" }}
                  />
                ))}
              </div>
            </>
          )}

          {/* Price badge */}
          <div
            className="absolute bottom-4 right-4 px-4 py-2 rounded-2xl font-black text-lg text-white shadow-xl"
            style={{ backgroundColor: themeColor }}
          >
            {Number(product.basePrice).toLocaleString("fr-FR")} FCFA
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            {/* Title + rating */}
            <div className="flex items-start justify-between gap-3 mb-2">
              <h2 className="text-2xl font-black text-gray-900 dark:text-white leading-tight">{product.name}</h2>
              {avgRating && (
                <div className="flex items-center gap-1 shrink-0 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1.5 rounded-full border border-yellow-200 dark:border-yellow-800">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-black text-sm text-yellow-700 dark:text-yellow-400">{avgRating}</span>
                  <span className="text-xs text-yellow-600 dark:text-yellow-500">({reviews.length})</span>
                </div>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6 text-base">
                {product.description}
              </p>
            )}

            {/* Special instructions */}
            <div className="mb-6">
              <button
                onClick={() => setNoteOpen(!noteOpen)}
                className="flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors group"
              >
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center border-2 border-gray-200 dark:border-[#2D2D2D] group-hover:border-gray-400 transition-colors"
                  style={noteOpen ? { borderColor: themeColor, color: themeColor } : {}}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                </span>
                {noteOpen ? "Masquer les instructions" : "Instructions spéciales"}
                {note && !noteOpen && (
                  <span className="ml-1 px-2 py-0.5 text-xs rounded-full text-white font-bold" style={{ backgroundColor: themeColor }}>
                    1 note
                  </span>
                )}
              </button>
              {noteOpen && (
                <div className="mt-3 animate-in slide-in-from-top-2 duration-150">
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => handleNoteChange(e.target.value)}
                    placeholder="Ex: sans oignons, bien cuit, sauce à part..."
                    className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none resize-none transition-all"
                    onFocus={(e) => { e.currentTarget.style.borderColor = themeColor; }}
                    onBlur={(e) => { if (!note) e.currentTarget.style.borderColor = ""; }}
                  />
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 ml-1">
                    💡 Transmis directement au cuisinier
                  </p>
                </div>
              )}
            </div>

            {/* Cart Controls */}
            {!cartItem ? (
              <button
                onClick={handleAddToCart}
                className="w-full py-4 text-white font-black text-lg rounded-2xl transition-all shadow-lg hover:brightness-110 flex justify-center items-center gap-3 hover:-translate-y-0.5 mb-8"
                style={{ backgroundColor: themeColor, boxShadow: `0 12px 24px -8px ${themeColor}60` }}
              >
                <ShoppingCart className="w-6 h-6" /> Ajouter au panier
              </button>
            ) : (
              <div className="mb-8 space-y-3">
                <div className="flex items-center justify-between p-2 rounded-2xl shadow-lg" style={{ backgroundColor: themeColor }}>
                  <button
                    onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)}
                    className="w-14 h-14 flex items-center justify-center hover:bg-black/20 rounded-xl transition-colors text-white"
                  >
                    <Minus className="w-7 h-7" />
                  </button>
                  <span className="font-black text-2xl text-white">{cartItem.qty}</span>
                  <button
                    onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
                    className="w-14 h-14 flex items-center justify-center hover:bg-black/20 rounded-xl transition-colors text-white"
                  >
                    <Plus className="w-7 h-7" />
                  </button>
                </div>
                <Link
                  href={`/${restaurant.slug}/panier`}
                  className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl border-2 font-bold text-sm transition-colors"
                  style={{ borderColor: themeColor, color: themeColor }}
                >
                  <ShoppingBag className="w-5 h-5" /> Voir le panier
                </Link>
              </div>
            )}

            {/* ─── Reviews Section ─────────────────────────────────────────── */}
            <div className="border-t border-gray-100 dark:border-[#2D2D2D] pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-black text-lg text-gray-900 dark:text-white flex items-center gap-2">
                  <Star className="w-5 h-5" style={{ color: themeColor }} />
                  Avis clients
                  {reviews.length > 0 && (
                    <span className="text-sm font-bold text-gray-500 dark:text-gray-400">({reviews.length})</span>
                  )}
                </h3>
                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold text-white transition-all hover:brightness-110"
                  style={{ backgroundColor: themeColor }}
                >
                  <Plus className="w-4 h-4" />
                  Laisser un avis
                </button>
              </div>

              {/* Review success */}
              {reviewSuccess && (
                <div className="flex items-center gap-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-2xl mb-4 animate-in slide-in-from-top duration-300">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <p className="text-sm font-semibold">Votre avis a été publié avec succès !</p>
                </div>
              )}

              {/* Review form */}
              {showReviewForm && (
                <div className="bg-gray-50 dark:bg-[#111111] rounded-2xl p-5 mb-6 border border-gray-100 dark:border-[#2D2D2D] animate-in slide-in-from-top duration-200">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-4">Votre avis</h4>

                  {/* Stars */}
                  <div className="flex gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setReviewRating(star)}
                        className="transition-transform hover:scale-110"
                      >
                        <Star
                          className="w-8 h-8 transition-colors"
                          fill={star <= (hoverRating || reviewRating) ? "#FBBF24" : "none"}
                          stroke={star <= (hoverRating || reviewRating) ? "#FBBF24" : "#D1D5DB"}
                        />
                      </button>
                    ))}
                    <span className="ml-2 self-center text-sm font-bold text-gray-600 dark:text-gray-400">
                      {["", "Mauvais", "Médiocre", "Correct", "Bon", "Excellent"][hoverRating || reviewRating]}
                    </span>
                  </div>

                  {/* Name */}
                  <input
                    type="text"
                    placeholder="Votre nom"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white text-sm mb-3 focus:outline-none transition-colors"
                    onFocus={(e) => { e.currentTarget.style.borderColor = themeColor; }}
                    onBlur={(e) => { if (!reviewName) e.currentTarget.style.borderColor = ""; }}
                  />

                  {/* Comment */}
                  <textarea
                    rows={3}
                    placeholder="Partagez votre expérience avec ce plat..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white text-sm mb-4 focus:outline-none resize-none transition-colors"
                    onFocus={(e) => { e.currentTarget.style.borderColor = themeColor; }}
                    onBlur={(e) => { if (!reviewComment) e.currentTarget.style.borderColor = ""; }}
                  />

                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowReviewForm(false)}
                      className="flex-1 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] text-gray-600 dark:text-gray-400 font-bold text-sm hover:bg-gray-100 dark:hover:bg-[#2D2D2D] transition-colors"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={submitReview}
                      disabled={reviewLoading || !reviewComment.trim() || !reviewName.trim()}
                      className="flex-1 py-3 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
                      style={{ backgroundColor: themeColor }}
                    >
                      {reviewLoading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <><Send className="w-4 h-4" /> Publier</>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Reviews list */}
              {reviews.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">⭐</div>
                  <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">Pas encore d'avis pour ce plat.</p>
                  <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Soyez le premier à partager votre expérience !</p>
                </div>
              ) : (
                <div className="space-y-4 pb-6">
                  {reviews.map((r: any) => (
                    <div key={r.id} className="bg-gray-50 dark:bg-[#111111] rounded-2xl p-4 border border-gray-100 dark:border-[#2D2D2D]">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0"
                            style={{ backgroundColor: themeColor }}
                          >
                            {r.authorName[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white text-sm">{r.authorName}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500">
                              {new Date(r.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className="w-4 h-4"
                              fill={s <= r.rating ? "#FBBF24" : "none"}
                              stroke={s <= r.rating ? "#FBBF24" : "#D1D5DB"}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed italic">"{r.comment}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function RestaurantPublicContent({ slug }: { slug: string }) {
  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const cartStore = useCartStore();
  const cartCount = cartStore.items.reduce((acc, i) => acc + i.qty, 0);

  useEffect(() => {
    fetch(`${API_URL}/restaurants/${slug}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        setRestaurant(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex justify-center items-center">
        <div className="w-16 h-16 border-4 border-gray-200 rounded-full animate-spin border-t-theme" style={{ borderTopColor: "var(--theme-primary)" }}></div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex flex-col justify-center items-center p-5 text-center">
        <div className="text-8xl mb-6">🤷‍♂️</div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Restaurant Introuvable</h1>
        <p className="text-gray-500 mb-8 max-w-md">Ce restaurant n'existe pas ou n'est plus disponible sur notre plateforme.</p>
        <Link href="/restaurants" className="btn-primary">
          <ArrowLeft className="mr-2 w-5 h-5" /> Retour aux restaurants
        </Link>
      </div>
    );
  }

  const allProducts = restaurant.categories?.flatMap((c: any) => c.products) || [];
  const displayedProducts = activeCategory === "all"
    ? allProducts
    : restaurant.categories?.find((c: any) => c.id === activeCategory)?.products || [];

  const themeColor = restaurant.settings?.themeColor || "#E8181B";
  const fontFamily = restaurant.settings?.fontFamily || "Inter";
  const socialLinks = restaurant.settings?.socialLinks || {};

  return (
    <main
      className="min-h-screen bg-gray-50 dark:bg-[#111111]"
      style={{ fontFamily: `"${fontFamily}", sans-serif` }}
    >
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=${fontFamily.replace(/\s+/g, '+')}:wght@400;500;700;900&display=swap');
        :root { --theme-primary: ${themeColor}; }
        .text-theme { color: var(--theme-primary) !important; }
        .bg-theme { background-color: var(--theme-primary) !important; }
        .border-theme { border-color: var(--theme-primary) !important; }
        .hover-bg-theme:hover { background-color: var(--theme-primary) !important; }
        .hover-text-theme:hover { color: var(--theme-primary) !important; }
      `}} />

      {/* Product Drawer */}
      {selectedProduct && (
        <ProductDrawer
          product={selectedProduct}
          restaurant={restaurant}
          themeColor={themeColor}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {/* Dynamic Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-300 ${scrolled ? "bg-white/90 dark:bg-[#1A1A1A]/90 backdrop-blur-md shadow-md py-3" : "bg-transparent py-5"}`}>
        <div className="w-full max-w-[1300px] mx-auto px-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {restaurant.logoUrl ? (
              <img src={restaurant.logoUrl} alt={restaurant.name} className="h-10 w-10 rounded-full object-cover border-2 border-white shadow-sm" />
            ) : (
              <div className="w-10 h-10 bg-theme rounded-full flex items-center justify-center text-white font-bold">{restaurant.name[0]}</div>
            )}
            <span className={`font-black text-xl tracking-tight ${scrolled ? "text-gray-900 dark:text-white" : "text-white drop-shadow-md"}`}>
              {restaurant.name}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollTo("accueil")} className={`font-bold text-sm hover-text-theme transition-colors ${scrolled ? "text-gray-600 dark:text-gray-300" : "text-white/90 drop-shadow-md"}`}>Accueil</button>
            <button onClick={() => scrollTo("menu")} className={`font-bold text-sm hover-text-theme transition-colors ${scrolled ? "text-gray-600 dark:text-gray-300" : "text-white/90 drop-shadow-md"}`}>Menu</button>
            <button onClick={() => scrollTo("blog")} className={`font-bold text-sm hover-text-theme transition-colors ${scrolled ? "text-gray-600 dark:text-gray-300" : "text-white/90 drop-shadow-md"}`}>Blog</button>
            <button onClick={() => scrollTo("contact")} className={`font-bold text-sm hover-text-theme transition-colors ${scrolled ? "text-gray-600 dark:text-gray-300" : "text-white/90 drop-shadow-md"}`}>Contact</button>
          </div>

          <div className="flex items-center gap-4">
            <div className={`p-1 rounded-full ${scrolled ? "bg-gray-100 dark:bg-[#2D2D2D]" : "bg-white/20 backdrop-blur-sm"}`}>
              <ThemeToggle />
            </div>
            <Link href={`/${slug}/panier`} className={`relative flex items-center p-3 rounded-full transition-colors ${scrolled ? "bg-gray-100 dark:bg-[#2D2D2D] text-gray-900 dark:text-white hover-text-theme" : "bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm"}`}>
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-theme text-white text-[11px] font-extrabold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white dark:border-[#1A1A1A] shadow-md animate-in zoom-in">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="accueil" className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        {restaurant.coverUrl ? (
          <>
            <img src={restaurant.coverUrl} alt={restaurant.name} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-[#111111] dark:to-[#111111]"></div>
          </>
        ) : restaurant.logoUrl ? (
          <>
            <img src={restaurant.logoUrl} alt={restaurant.name} className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-50" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-[#111111] dark:to-[#111111]"></div>
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black"></div>
        )}

        <div className="relative z-10 w-full max-w-[1000px] mx-auto px-5 text-center flex flex-col items-center animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
          <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-white dark:bg-black shadow-2xl overflow-hidden border-4 border-white/20 backdrop-blur-md mb-8 flex items-center justify-center">
            {restaurant.logoUrl ? (
              <img src={restaurant.logoUrl} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="text-6xl font-black text-gray-300">{restaurant.name[0]}</span>
            )}
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight mb-6 drop-shadow-xl">{restaurant.name}</h1>
          <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6 text-sm md:text-base font-bold text-white/90 mb-8">
            <span className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/10"><MapPin className="w-5 h-5 text-theme" /> {restaurant.city}</span>
            <span className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/10"><Star className="w-5 h-5 text-yellow-400 fill-current" /> {restaurant.averageRating > 0 ? restaurant.averageRating.toFixed(1) : "Nouveau"}</span>
          </div>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto leading-relaxed mb-10 font-medium">
            {restaurant.description || "Bienvenue dans notre univers culinaire. Découvrez des saveurs authentiques et une expérience inoubliable."}
          </p>
          <button onClick={() => scrollTo("menu")} className="bg-theme text-white px-8 py-4 rounded-full font-black text-lg shadow-2xl transition-all hover:-translate-y-1 hover:brightness-110">
            Voir le Menu & Commander
          </button>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <button onClick={() => scrollTo("menu")} className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors">
            <ChevronDown className="w-6 h-6" />
          </button>
        </div>
      </section>

      {/* Menu Section */}
      <section id="menu" className="py-24 bg-gray-50 dark:bg-[#111111]">
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">Notre <span className="text-theme">Carte</span></h2>
            <p className="text-gray-500 text-lg">Découvrez nos spécialités préparées avec passion</p>
          </div>

          <div className="flex flex-col lg:flex-row gap-10">
            {/* Categories Sidebar */}
            <div className="lg:w-72 shrink-0">
              <div className="sticky top-28 bg-white dark:bg-[#1A1A1A] rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-[#2D2D2D] p-3 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible hide-scrollbar">
                <button
                  onClick={() => setActiveCategory("all")}
                  className={`px-5 py-4 rounded-2xl font-bold text-left transition-all whitespace-nowrap lg:whitespace-normal ${activeCategory === "all" ? "bg-theme text-white shadow-md shadow-theme/20" : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#2D2D2D]"}`}
                >
                  Tous les plats
                </button>
                {restaurant.categories?.map((cat: any) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-5 py-4 rounded-2xl font-bold text-left transition-all flex items-center gap-3 whitespace-nowrap lg:whitespace-normal ${activeCategory === cat.id ? "bg-theme text-white shadow-md shadow-theme/20" : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#2D2D2D]"}`}
                  >
                    {cat.icon && <span className="text-2xl">{cat.icon}</span>}
                    {cat.name}
                    <span className={`ml-auto text-xs font-black px-2.5 py-1 rounded-full ${activeCategory === cat.id ? "bg-white/20 text-white" : "bg-gray-100 dark:bg-black text-gray-500"}`}>{cat.products.length}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Products Grid */}
            <div className="flex-1">
              {displayedProducts.length === 0 ? (
                <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl p-16 text-center border border-gray-100 dark:border-[#2D2D2D] shadow-sm">
                  <div className="text-7xl mb-6">🍽️</div>
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3">Aucun plat disponible</h3>
                  <p className="text-gray-500">Ce restaurant n'a pas encore ajouté de plats dans cette catégorie.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {displayedProducts.map((product: any) => {
                    const cartItem = cartStore.items.find((i) => i.id === product.id);
                    const avgRating = product.reviews?.length > 0
                      ? (product.reviews.reduce((s: number, r: any) => s + r.rating, 0) / product.reviews.length).toFixed(1)
                      : null;

                    return (
                      <div
                        key={product.id}
                        className="bg-white dark:bg-[#1A1A1A] rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl border border-gray-100 dark:border-[#2D2D2D] transition-all group flex flex-col hover:-translate-y-1 cursor-pointer"
                      >
                        {/* Image — click opens drawer */}
                        <button
                          onClick={() => setSelectedProduct(product)}
                          className="h-56 bg-gray-100 dark:bg-black relative overflow-hidden block w-full text-left"
                        >
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-gray-700">Pas d'image</div>
                          )}
                          <div className="absolute top-4 right-4 bg-white/95 dark:bg-black/95 backdrop-blur-md px-4 py-2 rounded-2xl font-black text-lg text-theme shadow-lg">
                            {product.basePrice} FCFA
                          </div>
                          {avgRating && (
                            <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full">
                              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                              <span className="text-white text-xs font-bold">{avgRating}</span>
                            </div>
                          )}
                        </button>

                        <div className="p-6 flex-1 flex flex-col">
                          {/* Title — click opens drawer */}
                          <button
                            onClick={() => setSelectedProduct(product)}
                            className="text-left mb-3"
                          >
                            <h3 className="font-black text-xl text-gray-900 dark:text-white line-clamp-1 hover-text-theme transition-colors">{product.name}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-1 leading-relaxed">{product.description}</p>
                          </button>

                          {/* Reviews count */}
                          {product.reviews?.length > 0 && (
                            <button
                              onClick={() => setSelectedProduct(product)}
                              className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500 mb-4 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              {product.reviews.length} avis
                            </button>
                          )}

                          <div className="mt-auto">
                            {!cartItem ? (
                              <button
                                onClick={() => cartStore.addItem({
                                  id: product.id,
                                  name: product.name,
                                  price: Number(product.basePrice),
                                  image: product.imageUrl,
                                  restaurantId: restaurant.id,
                                  restaurantName: restaurant.name,
                                  qty: 1,
                                } as any)}
                                className="w-full py-3.5 bg-gray-50 dark:bg-[#2D2D2D] hover-bg-theme text-gray-900 dark:text-white hover:text-white font-black rounded-2xl transition-all flex items-center justify-center gap-2 group-hover:shadow-md"
                              >
                                <Plus className="w-5 h-5" /> Ajouter au panier
                              </button>
                            ) : (
                              <div className="flex items-center justify-between bg-theme text-white p-1.5 rounded-2xl shadow-md">
                                <button
                                  onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)}
                                  className="w-12 h-12 flex items-center justify-center hover:bg-white/20 rounded-xl transition-colors"
                                >
                                  <Minus className="w-6 h-6" />
                                </button>
                                <span className="font-black text-xl">{cartItem.qty}</span>
                                <button
                                  onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
                                  className="w-12 h-12 flex items-center justify-center hover:bg-white/20 rounded-xl transition-colors"
                                >
                                  <Plus className="w-6 h-6" />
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

      {/* Testimonials Section */}
      {restaurant.testimonials && restaurant.testimonials.length > 0 && (
        <section className="py-24 bg-white dark:bg-[#1A1A1A]">
          <div className="w-full max-w-[1300px] mx-auto px-5">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-4">Ce que disent <span className="text-theme">nos clients</span></h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {restaurant.testimonials.map((t: any) => (
                <div key={t.id} className="bg-gray-50 dark:bg-[#111111] p-8 rounded-3xl relative">
                  <div className="text-theme opacity-20 absolute top-6 right-6">
                    <MessageSquare className="w-16 h-16" fill="currentColor" />
                  </div>
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-5 h-5 ${i < t.rating ? "text-yellow-400 fill-current" : "text-gray-300"}`} />
                    ))}
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 italic mb-6 text-lg relative z-10">"{t.comment}"</p>
                  <div className="font-bold text-gray-900 dark:text-white flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-[#2D2D2D] flex items-center justify-center text-lg">{t.customerName[0]}</div>
                    {t.customerName}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog / News Section */}
      <section id="blog" className="py-24 bg-gray-50 dark:bg-[#111111]">
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-4">Dernières <span className="text-theme">Actualités</span></h2>
            <p className="text-gray-500 text-lg">Ne manquez rien de nos nouveautés et événements</p>
          </div>

          {(!restaurant.posts || restaurant.posts.length === 0) ? (
            <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl p-16 text-center border border-gray-100 dark:border-[#2D2D2D] shadow-sm max-w-2xl mx-auto">
              <div className="text-6xl mb-6">📰</div>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-3">Aucun article pour le moment</h3>
              <p className="text-gray-500">Restez à l'écoute ! Nos actualités et annonces apparaîtront ici très bientôt.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {restaurant.posts.slice(0, 3).map((post: any) => (
                <Link href={`/${slug}/post/${post.id}`} key={post.id} className="bg-white dark:bg-[#1A1A1A] rounded-3xl overflow-hidden shadow-sm border border-gray-100 dark:border-[#2D2D2D] group hover:-translate-y-2 transition-all block">
                  {post.imageUrl && (
                    <div className="h-60 w-full relative overflow-hidden">
                      <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    </div>
                  )}
                  <div className="p-8">
                    <div className="text-xs font-black text-theme mb-3 uppercase tracking-wider">{new Date(post.createdAt).toLocaleDateString()}</div>
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white mb-4 hover-text-theme transition-colors line-clamp-2">{post.title}</h3>
                    <SafeHtml html={post.content} className="prose prose-sm dark:prose-invert max-w-none text-gray-600 dark:text-gray-400 line-clamp-3" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FAQ Section */}
      {restaurant.faqs && restaurant.faqs.length > 0 && (
        <section className="py-24 bg-white dark:bg-[#1A1A1A]">
          <div className="w-full max-w-3xl mx-auto px-5">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-4">Questions <span className="text-theme">Fréquentes</span></h2>
            </div>
            <div className="space-y-4">
              {restaurant.faqs.map((faq: any) => (
                <div key={faq.id} className="border border-gray-100 dark:border-[#2D2D2D] rounded-3xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                    className="w-full p-6 text-left flex justify-between items-center bg-gray-50 hover:bg-gray-100 dark:bg-[#111111] dark:hover:bg-[#2D2D2D] transition-colors"
                  >
                    <span className="font-bold text-lg text-gray-900 dark:text-white">{faq.question}</span>
                    {openFaq === faq.id ? <ChevronUp className="w-5 h-5 text-theme" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                  </button>
                  {openFaq === faq.id && (
                    <div className="p-6 bg-white dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-300 leading-relaxed border-t border-gray-100 dark:border-[#2D2D2D]">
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
      <section id="contact" className="py-24 bg-gray-900 dark:bg-black text-white">
        <div className="w-full max-w-[1300px] mx-auto px-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-black mb-6">Venez nous <span className="text-theme">rendre visite</span></h2>
              <p className="text-gray-400 text-lg mb-12 max-w-lg">Nous sommes ouverts tous les jours pour vous faire découvrir nos meilleures recettes. N'hésitez pas à nous contacter.</p>

              <div className="space-y-8">
                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center shrink-0"><MapPin className="w-6 h-6 text-theme" /></div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">Notre Adresse</h4>
                    <p className="text-gray-300 text-lg">{restaurant.address}</p>
                    <p className="text-gray-400">{restaurant.city}, {restaurant.country}</p>
                  </div>
                </div>
                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center shrink-0"><Clock className="w-6 h-6 text-theme" /></div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">Horaires d'ouverture</h4>
                    <p className="text-gray-300 text-lg">Lundi - Dimanche</p>
                    <p className="text-gray-400 font-bold text-theme">10:00 - 23:30</p>
                  </div>
                </div>
                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center shrink-0"><Phone className="w-6 h-6 text-theme" /></div>
                  <div>
                    <h4 className="text-xl font-bold mb-2">Contactez-nous</h4>
                    <p className="text-gray-300 text-lg">+225 00 00 00 00 00</p>
                    <p className="text-gray-400">contact@{restaurant.slug}.com</p>
                  </div>
                </div>
              </div>

              <div className="mt-12 flex gap-4">
                {socialLinks.facebook && (
                  <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white/10 hover-bg-theme flex items-center justify-center transition-colors">
                    <span className="font-bold text-lg">f</span>
                  </a>
                )}
                {socialLinks.instagram && (
                  <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white/10 hover-bg-theme flex items-center justify-center transition-colors">
                    <Camera className="w-5 h-5" />
                  </a>
                )}
                {socialLinks.twitter && (
                  <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white/10 hover-bg-theme flex items-center justify-center transition-colors">
                    <span className="font-bold text-lg">X</span>
                  </a>
                )}
                {!socialLinks.facebook && !socialLinks.instagram && !socialLinks.twitter && (
                  <a href="#" className="w-12 h-12 rounded-full bg-white/10 hover-bg-theme flex items-center justify-center transition-colors">
                    <Globe className="w-5 h-5" />
                  </a>
                )}
              </div>
            </div>

            <div className="h-[500px] rounded-3xl overflow-hidden shadow-2xl relative bg-gray-800 border-4 border-white/5">
              <iframe
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                src={`https://www.google.com/maps?q=${encodeURIComponent(restaurant.address + " " + restaurant.city)}&output=embed`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-black text-center border-t border-white/10">
        <p className="text-gray-500 text-sm mb-6">
          &copy; {new Date().getFullYear()} {restaurant.name}. Propulsé par <Link href="/" className="text-white hover-text-theme font-bold transition-colors">ChopChop</Link>
        </p>
        <div className="max-w-4xl mx-auto px-5 mt-8 pt-8 border-t border-white/5 flex flex-wrap justify-center gap-6">
          {restaurant.settings?.legalMentions && (
            <Link href={`/${slug}/legal/mentions`} className="text-gray-500 hover-text-theme transition-colors text-sm font-medium">Mentions Légales</Link>
          )}
          {restaurant.settings?.privacyPolicy && (
            <Link href={`/${slug}/legal/privacy`} className="text-gray-500 hover-text-theme transition-colors text-sm font-medium">Politique de Confidentialité</Link>
          )}
        </div>
      </footer>
    </main>
  );
}
