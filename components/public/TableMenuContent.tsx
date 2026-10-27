"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag, X, CreditCard, Check, Loader2, AlertTriangle } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";

interface RestaurantData {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  coverUrl?: string;
  settings?: { themeColor?: string; fontFamily?: string };
  categories?: {
    id: string;
    name: string;
    icon?: string;
    products: {
      id: string;
      name: string;
      description?: string;
      basePrice: number;
      imageUrl?: string;
      isActive: boolean;
      stockQuantity?: number;
    }[];
  }[];
}

export default function TableMenuContent({ slug, tableNumber }: { slug: string; tableNumber: number }) {
  const [restaurant, setRestaurant] = useState<RestaurantData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const cart = useCartStore();
  const cartItems = cart.items;
  const cartTotal = cart.total();
  const cartCount = cartItems.reduce((a, i) => a + i.qty, 0);

  const { isAuthenticated, user } = useAuthStore();
  const isRestaurantAccount = isAuthenticated && (user?.role === "MANAGER" || user?.role === "STAFF");

  useEffect(() => {
    api
      .get<any>(`/restaurants/${slug}`)
      .then((data) => {
        setRestaurant(data);
        cart.setRestaurant(slug, data.name);
        cart.setTableNumber(tableNumber);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug, tableNumber]);

  const themeColor = restaurant?.settings?.themeColor || "#E8181B";
  const fontFamily = restaurant?.settings?.fontFamily || "Inter";

  const allProducts =
    restaurant?.categories?.flatMap((c) =>
      c.products.filter((p) => p.isActive)
    ) || [];
  const displayedProducts =
    activeCategory === "all"
      ? allProducts
      : restaurant?.categories?.find((c) => c.id === activeCategory)?.products.filter((p) => p.isActive && (p.stockQuantity ?? 10) > 0) || [];

  const paymentMethods = [
    { id: "CASH", label: "Espèces", icon: "💵" },
    { id: "MTN_MONEY", label: "MTN Money", icon: "📱" },
    { id: "ORANGE_MONEY", label: "Orange Money", icon: "📱" },
    { id: "WAVE", label: "Wave", icon: "🌊" },
  ];

  const handleOrder = async () => {
    if (isRestaurantAccount) {
      alert("Les comptes restaurant ne sont pas autorisés à passer des commandes sur table. Veuillez utiliser un compte client ou vous déconnecter.");
      return;
    }
    if (!customerName.trim()) return;
    setIsSubmitting(true);
    try {
      const result = await api.post<{ order: { orderNumber: string } }>(`/restaurants/${slug}/orders`, {
        customerName: customerName.trim(),
        items: cartItems.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        totalAmount: cartTotal,
        orderMode: "sur-place",
        paymentMethod,
        tableNumber,
        note: note || undefined,
      });
      setOrderSuccess(result.order.orderNumber);
      cart.clearCart();
    } catch {
      alert("Erreur lors de la commande. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ fontFamily }}>
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin" size={40} style={{ color: themeColor }} />
          <p className="text-gray-500 font-medium">Chargement du menu...</p>
        </div>
      </div>
    );
  }

  // Not found
  if (!restaurant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center" style={{ fontFamily }}>
        <div className="text-6xl mb-4">🤷‍♂️</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Restaurant introuvable</h1>
        <p className="text-gray-500">Ce restaurant n&apos;existe pas ou n&apos;est plus disponible.</p>
      </div>
    );
  }

  // Order success
  if (orderSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center" style={{ fontFamily }}>
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
          style={{ backgroundColor: `${themeColor}20` }}
        >
          <Check size={40} style={{ color: themeColor }} />
        </div>
        <h1 className="text-2xl font-black uppercase tracking-tight text-gray-900 mb-2">
          Commande envoyée !
        </h1>
        <p className="text-gray-500 mb-1">Votre commande a bien été enregistrée.</p>
        <p className="text-lg font-bold mb-6" style={{ color: themeColor }}>
          #{orderSuccess}
        </p>
        <p className="text-sm text-gray-400 mb-6">Table #{tableNumber}</p>
        <button
          onClick={() => {
            setOrderSuccess(null);
            setCustomerName("");
            setNote("");
          }}
          className="px-6 py-3 rounded-full text-white font-bold text-sm"
          style={{ backgroundColor: themeColor }}
        >
          Nouvelle commande
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24" style={{ fontFamily }}>
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-xl bg-white/90 dark:bg-[#111111]/90 border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            {restaurant.logoUrl ? (
              <Image
                src={restaurant.logoUrl}
                alt={restaurant.name}
                width={40}
                height={40}
                className="rounded-full object-cover border-2"
                style={{ borderColor: themeColor }}
              />
            ) : (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                style={{ backgroundColor: themeColor }}
              >
                {restaurant.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-gray-900 truncate">{restaurant.name}</h1>
              <p className="text-xs text-gray-400">Commande sur place</p>
            </div>
          </div>
          <div
            className="px-3 py-1.5 rounded-full text-white text-xs font-bold shrink-0"
            style={{ backgroundColor: themeColor }}
          >
            Table #{tableNumber}
          </div>
        </div>
      </div>

      {/* Categories */}
      {restaurant.categories && restaurant.categories.length > 0 && (
        <div className="sticky top-[57px] z-30 bg-white dark:bg-[#111111] border-b border-gray-100">
          <div className="max-w-2xl mx-auto px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveCategory("all")}
              className="px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0"
              style={
                activeCategory === "all"
                  ? { backgroundColor: themeColor, color: "#fff" }
                  : { backgroundColor: "#F3F4F6", color: "#6B7280" }
              }
            >
              Tout
            </button>
            {restaurant.categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className="px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0"
                style={
                  activeCategory === cat.id
                    ? { backgroundColor: themeColor, color: "#fff" }
                    : { backgroundColor: "#F3F4F6", color: "#6B7280" }
                }
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Products */}
      <div className="max-w-2xl mx-auto px-4 py-4">
        {displayedProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🍽️</div>
            <p className="text-gray-400 font-medium">Aucun plat disponible</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {displayedProducts.map((product) => {
              const inCart = cartItems.find((i) => i.id === product.id);
              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex"
                >
                  {/* Product image */}
                  <div className="relative w-28 h-28 shrink-0 bg-gray-100">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl">🍽️</div>
                    )}
                  </div>

                  {/* Product info */}
                  <div className="flex-1 p-3 flex flex-col justify-between min-w-0">
                    <div>
                      <h3 className="font-bold text-sm text-gray-900 truncate">{product.name}</h3>
                      {product.description && (
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{product.description}</p>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-black text-sm" style={{ color: themeColor }}>
                        {Number(product.basePrice).toLocaleString("fr-FR")} FCFA
                      </span>
                      {inCart ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => cart.updateQty(product.id, inCart.qty - 1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-white"
                            style={{ backgroundColor: themeColor }}
                          >
                            <Minus size={14} />
                          </button>
                          <span className="font-bold text-sm w-5 text-center">{inCart.qty}</span>
                          <button
                            onClick={() => cart.updateQty(product.id, inCart.qty + 1)}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-white"
                            style={{ backgroundColor: themeColor }}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() =>
                            cart.addItem({
                              id: product.id,
                              name: product.name,
                              price: Number(product.basePrice),
                              image: product.imageUrl || "",
                              qty: 1,
                            })
                          }
                          className="w-7 h-7 rounded-full flex items-center justify-center text-white"
                          style={{ backgroundColor: themeColor }}
                        >
                          <Plus size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Cart Bar */}
      {cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
          <div
            className="max-w-2xl mx-auto rounded-2xl shadow-2xl p-4 flex items-center gap-4"
            style={{ backgroundColor: themeColor }}
          >
            <div className="relative">
              <ShoppingBag size={24} className="text-white" />
              <span className="absolute -top-2 -right-2 bg-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center" style={{ color: themeColor }}>
                {cartCount}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-white/80 text-xs">{cartCount} article{cartCount > 1 ? "s" : ""}</p>
              <p className="text-white font-black text-lg">
                {cartTotal.toLocaleString("fr-FR")} FCFA
              </p>
            </div>
            <button
              onClick={() => setCheckoutOpen(true)}
              className="bg-white px-5 py-2.5 rounded-xl font-bold text-sm"
              style={{ color: themeColor }}
            >
              Commander
            </button>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-t-3xl sm:rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Header */}
            <div className="sticky top-0 bg-white dark:bg-[#1A1A1A] px-6 pt-6 pb-4 border-b border-gray-100 dark:border-[#2D2D2D] flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black uppercase tracking-tight text-gray-900 dark:text-white">
                  Votre commande
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Table #{tableNumber} · {restaurant.name}
                </p>
              </div>
              <button
                onClick={() => setCheckoutOpen(false)}
                className="p-2 rounded-full bg-gray-100 dark:bg-[#2D2D2D] text-gray-500 hover:text-gray-700 dark:hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-4 space-y-5">
              {/* Items summary */}
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Articles</h3>
                <div className="space-y-2">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-md" style={{ backgroundColor: `${themeColor}15`, color: themeColor }}>
                          {item.qty}×
                        </span>
                        <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{item.name}</span>
                      </div>
                      <span className="text-sm font-bold text-gray-900 dark:text-white shrink-0 ml-2">
                        {(item.price * item.qty).toLocaleString("fr-FR")} FCFA
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-3 pt-3 border-t border-gray-100 dark:border-[#2D2D2D]">
                  <span className="font-bold text-gray-900 dark:text-white">Total</span>
                  <span className="font-black text-lg" style={{ color: themeColor }}>
                    {cartTotal.toLocaleString("fr-FR")} FCFA
                  </span>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
                  Votre nom *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex: Amadou"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-sm font-medium text-gray-900 dark:text-white focus:outline-none transition-colors"
                  onFocus={(e) => (e.target.style.borderColor = themeColor)}
                  onBlur={(e) => (e.target.style.borderColor = "")}
                />
              </div>

              {/* Payment */}
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
                  Paiement
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {paymentMethods.map((pm) => (
                    <button
                      key={pm.id}
                      onClick={() => setPaymentMethod(pm.id)}
                      className="p-3 rounded-xl border-2 text-left transition-all flex items-center gap-2"
                      style={{
                        borderColor: paymentMethod === pm.id ? themeColor : "#E5E7EB",
                        backgroundColor: paymentMethod === pm.id ? `${themeColor}08` : "transparent",
                      }}
                    >
                      <span className="text-lg">{pm.icon}</span>
                      <span
                        className="text-xs font-bold"
                        style={{ color: paymentMethod === pm.id ? themeColor : "#6B7280" }}
                      >
                        {pm.label}
                      </span>
                    </button>
                  ))}
                </div>
                {paymentMethod !== "CASH" && (
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Numéro de téléphone"
                    className="w-full px-4 py-3 mt-2 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-sm font-medium text-gray-900 dark:text-white focus:outline-none transition-colors"
                    onFocus={(e) => (e.target.style.borderColor = themeColor)}
                    onBlur={(e) => (e.target.style.borderColor = "")}
                  />
                )}
              </div>

              {/* Note */}
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
                  Note (optionnel)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ex: Sans piment, bien cuit..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-sm font-medium text-gray-900 dark:text-white focus:outline-none transition-colors"
                  onFocus={(e) => (e.target.style.borderColor = themeColor)}
                  onBlur={(e) => (e.target.style.borderColor = "")}
                />
              </div>
            </div>

            {/* Submit */}
            <div className="px-6 pb-6 pt-2">
              {isRestaurantAccount && (
                <div className="mb-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-2.5 text-amber-800 dark:text-amber-200 text-xs">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <div>
                    <p className="font-bold">Compte professionnel restaurant</p>
                    <p className="mt-0.5 text-amber-700 dark:text-amber-300">
                      Les comptes restaurant ne peuvent pas passer de commandes sur table. Déconnectez-vous pour commander.
                    </p>
                  </div>
                </div>
              )}

              <button
                onClick={handleOrder}
                disabled={!customerName.trim() || isSubmitting || isRestaurantAccount}
                className="w-full py-4 rounded-xl font-bold text-white text-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                style={{ backgroundColor: isRestaurantAccount ? "#9CA3AF" : themeColor }}
              >
                {isRestaurantAccount ? (
                  <span>Commande non autorisée (compte restaurant)</span>
                ) : isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Envoi en cours...
                  </>
                ) : (
                  <>
                    <CreditCard size={18} /> Confirmer — {cartTotal.toLocaleString("fr-FR")} FCFA
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
