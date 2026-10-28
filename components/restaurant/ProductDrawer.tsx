"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingCart, Star, Plus, Minus, MessageSquare, X,
  ShoppingBag, Send, CheckCircle2, ChevronLeft, ChevronRight
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { useCartStore } from "@/store/cart";
import { api } from "@/lib/api";
import { getTemplateTranslations } from "./templates/templateHelpers";

interface ProductDrawerProps {
  product: any;
  restaurant: any;
  themeColor: string;
  language?: "fr" | "en";
  onClose: () => void;
}

export default function ProductDrawer({ product, restaurant, themeColor, language, onClose }: ProductDrawerProps) {
  const cartStore = useCartStore();
  const cartItem = cartStore.items.find((i) => i.id === product.id);
  const { user, isAuthenticated } = useAuthStore();
  const lang = language || restaurant?.settings?.language || "fr";
  const t = getTemplateTranslations(lang);

  const [reviews, setReviews] = useState<any[]>(product.reviews || []);
  const [activeImg, setActiveImg] = useState(0);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState(cartItem?.note || "");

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

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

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
      const newReview = await api.post<any>(`/restaurants/products/${product.id}/reviews`, {
        authorName: reviewName,
        authorId: user?.id || undefined,
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviews((prev) => [newReview, ...prev]);
      setReviewComment("");
      setReviewSuccess(true);
      setShowReviewForm(false);
      setTimeout(() => setReviewSuccess(false), 4000);
    } catch (e) {
      console.error(e);
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex" role="dialog" aria-modal="true" aria-labelledby="product-drawer-title">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div
        className="relative ml-auto h-full w-full max-w-xl bg-white dark:bg-[#1A1A1A] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Fermer la fenêtre"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 dark:bg-[#2D2D2D]/90 backdrop-blur-md flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#3D3D3D] transition-colors shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative h-72 shrink-0 bg-gray-100 dark:bg-black overflow-hidden group">
          {images.length > 0 ? (
            <img src={images[activeImg]} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-gray-700 text-6xl">🍽️</div>
          )}

          {images.length > 1 && (
            <>
              <button onClick={() => setActiveImg((i) => (i - 1 + images.length) % images.length)} aria-label="Image précédente" className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/70 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={() => setActiveImg((i) => (i + 1) % images.length)} aria-label="Image suivante" className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/70 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                <ChevronRight className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.map((_: any, idx: number) => (
                  <button key={idx} onClick={() => setActiveImg(idx)} aria-label={`Afficher l'image ${idx + 1}`} className="w-2 h-2 rounded-full transition-all" style={{ backgroundColor: idx === activeImg ? themeColor : "rgba(255,255,255,0.5)" }} />
                ))}
              </div>
            </>
          )}

          <div className="absolute bottom-4 right-4 px-4 py-2 rounded-2xl font-black text-lg text-white shadow-xl" style={{ backgroundColor: themeColor }}>
            {t.formatPrice(product.basePrice)}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            <div className="flex items-start justify-between gap-3 mb-2">
              <h2 id="product-drawer-title" className="text-2xl font-black text-gray-900 dark:text-white leading-tight">{product.name}</h2>
              {avgRating && (
                <div className="flex items-center gap-1 shrink-0 bg-yellow-50 dark:bg-yellow-900/20 px-3 py-1.5 rounded-full border border-yellow-200 dark:border-yellow-800">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-black text-sm text-yellow-700 dark:text-yellow-400">{avgRating}</span>
                  <span className="text-xs text-yellow-600 dark:text-yellow-500">({reviews.length})</span>
                </div>
              )}
            </div>

            {product.description && (
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6 text-base">{product.description}</p>
            )}

            <div className="mb-6">
              <button onClick={() => setNoteOpen(!noteOpen)} className="flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors group">
                <span className="w-7 h-7 rounded-full flex items-center justify-center border-2 border-gray-200 dark:border-[#2D2D2D] group-hover:border-gray-400 transition-colors" style={noteOpen ? { borderColor: themeColor, color: themeColor } : {}}>
                  <MessageSquare className="w-3.5 h-3.5" />
                </span>
                {noteOpen ? (lang === "en" ? "Hide instructions" : "Masquer les instructions") : t.productDrawer.specialInstructions}
                {note && !noteOpen && (
                  <span className="ml-1 px-2 py-0.5 text-xs rounded-full text-white font-bold" style={{ backgroundColor: themeColor }}>1 note</span>
                )}
              </button>
              {noteOpen && (
                <div className="mt-3 animate-in slide-in-from-top-2 duration-150">
                  <textarea rows={3} value={note} onChange={(e) => handleNoteChange(e.target.value)} placeholder={t.productDrawer.instructionsPlaceholder} className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:outline-none resize-none transition-all" onFocus={(e) => { e.currentTarget.style.borderColor = themeColor; }} onBlur={(e) => { if (!note) e.currentTarget.style.borderColor = ""; }} />
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 ml-1">💡 {lang === "en" ? "Sent directly to kitchen" : "Transmis directement au cuisinier"}</p>
                </div>
              )}
            </div>

            {!cartItem ? (
              <button onClick={handleAddToCart} className="w-full py-4 text-white font-black text-lg rounded-2xl transition-all shadow-lg hover:brightness-110 flex justify-center items-center gap-3 hover:-translate-y-0.5 mb-8" style={{ backgroundColor: themeColor, boxShadow: `0 12px 24px -8px ${themeColor}60` }}>
                <ShoppingCart className="w-6 h-6" /> {t.productDrawer.addToCart}
              </button>
            ) : (
              <div className="mb-8 space-y-3">
                <div className="flex items-center justify-between p-2 rounded-2xl shadow-lg" style={{ backgroundColor: themeColor }}>
                  <button onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)} aria-label={t.removeOne} className="w-14 h-14 flex items-center justify-center hover:bg-black/20 rounded-xl transition-colors text-white"><Minus className="w-7 h-7" /></button>
                  <span className="font-black text-2xl text-white">{cartItem.qty}</span>
                  <button onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)} aria-label={t.addOne} className="w-14 h-14 flex items-center justify-center hover:bg-black/20 rounded-xl transition-colors text-white"><Plus className="w-7 h-7" /></button>
                </div>
                <Link href={`/${restaurant.slug}/panier`} className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl border-2 font-bold text-sm transition-colors" style={{ borderColor: themeColor, color: themeColor }}>
                  <ShoppingBag className="w-5 h-5" /> {t.viewCart}
                </Link>
              </div>
            )}

            <div className="border-t border-gray-100 dark:border-[#2D2D2D] pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-black text-lg text-gray-900 dark:text-white flex items-center gap-2">
                  <Star className="w-5 h-5" style={{ color: themeColor }} /> {t.customerReviews}
                  {reviews.length > 0 && <span className="text-sm font-bold text-gray-500 dark:text-gray-400">({reviews.length})</span>}
                </h3>
                <button onClick={() => setShowReviewForm(!showReviewForm)} className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold text-white transition-all hover:brightness-110" style={{ backgroundColor: themeColor }}>
                  <Plus className="w-4 h-4" /> {t.productDrawer.leaveReview}
                </button>
              </div>

              {reviewSuccess && (
                <div className="flex items-center gap-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-2xl mb-4 animate-in slide-in-from-top duration-300">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <p className="text-sm font-semibold">{t.productDrawer.reviewSuccess}</p>
                </div>
              )}

              {showReviewForm && (
                <div className="bg-gray-50 dark:bg-[#111111] rounded-2xl p-5 mb-6 border border-gray-100 dark:border-[#2D2D2D] animate-in slide-in-from-top duration-200">
                  <h4 className="font-bold text-gray-900 dark:text-white mb-4">{t.productDrawer.yourRating}</h4>
                  <div className="flex gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)} onClick={() => setReviewRating(star)} className="transition-transform hover:scale-110">
                        <Star className="w-8 h-8 transition-colors" fill={star <= (hoverRating || reviewRating) ? "#FBBF24" : "none"} stroke={star <= (hoverRating || reviewRating) ? "#FBBF24" : "#D1D5DB"} />
                      </button>
                    ))}
                    <span className="ml-2 self-center text-sm font-bold text-gray-600 dark:text-gray-400">
                      {lang === "en"
                        ? ["", "Poor", "Fair", "Good", "Very Good", "Excellent"][hoverRating || reviewRating]
                        : ["", "Mauvais", "Médiocre", "Correct", "Bon", "Excellent"][hoverRating || reviewRating]}
                    </span>
                  </div>
                  <input type="text" placeholder={t.productDrawer.namePlaceholder} value={reviewName} onChange={(e) => setReviewName(e.target.value)} className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white text-sm mb-3 focus:outline-none transition-colors" onFocus={(e) => { e.currentTarget.style.borderColor = themeColor; }} onBlur={(e) => { if (!reviewName) e.currentTarget.style.borderColor = ""; }} />
                  <textarea rows={3} placeholder={t.productDrawer.commentPlaceholder} value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white text-sm mb-4 focus:outline-none resize-none transition-colors" onFocus={(e) => { e.currentTarget.style.borderColor = themeColor; }} onBlur={(e) => { if (!reviewComment) e.currentTarget.style.borderColor = ""; }} />
                  <div className="flex gap-3">
                    <button onClick={() => setShowReviewForm(false)} className="flex-1 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] text-gray-600 dark:text-gray-400 font-bold text-sm hover:bg-gray-100 dark:hover:bg-[#2D2D2D] transition-colors">{lang === "en" ? "Cancel" : "Annuler"}</button>
                    <button onClick={submitReview} disabled={reviewLoading || !reviewComment.trim() || !reviewName.trim()} className="flex-1 py-3 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed" style={{ backgroundColor: themeColor }}>
                      {reviewLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Send className="w-4 h-4" /> {t.productDrawer.sendReview}</>}
                    </button>
                  </div>
                </div>
              )}

              {reviews.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">⭐</div>
                  <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">{t.productDrawer.noReviews}</p>
                  <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">{t.noReviewsDesc}</p>
                </div>
              ) : (
                <div className="space-y-4 pb-6">
                  {reviews.map((r: any) => (
                    <div key={r.id} className="bg-gray-50 dark:bg-[#111111] rounded-2xl p-4 border border-gray-100 dark:border-[#2D2D2D]">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0" style={{ backgroundColor: themeColor }}>{r.authorName[0]?.toUpperCase()}</div>
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white text-sm">{r.authorName}</p>
                            <p className="text-xs text-gray-400 dark:text-gray-500">{new Date(r.createdAt).toLocaleDateString(lang === "en" ? "en-US" : "fr-FR", { day: "numeric", month: "long", year: "numeric" })}</p>
                          </div>
                        </div>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} className="w-4 h-4" fill={s <= r.rating ? "#FBBF24" : "none"} stroke={s <= r.rating ? "#FBBF24" : "#D1D5DB"} />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed italic">&ldquo;{r.comment}&rdquo;</p>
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
