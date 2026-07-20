"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { useAuthStore, API_URL } from "@/store/auth";
import AuthModal from "@/components/public/AuthModal";

const deliveryOptions = [
  { id: "sur-place", label: "Sur place", icon: "🪑", price: 0, time: "Immédiat" },
  { id: "emporter", label: "À emporter", icon: "🛍️", price: 0, time: "~10 min" },
  { id: "livraison", label: "Livraison", icon: "🛵", price: 500, time: "~25 min" },
];

const paymentMethods = [
  { id: "MTN_MONEY", label: "MTN Money", icon: "📱", color: "#FFCC00" },
  { id: "ORANGE_MONEY", label: "Orange Money", icon: "📱", color: "#FF6600" },
  { id: "WAVE", label: "Wave", icon: "🌊", color: "#00C4B4" },
  { id: "CASH", label: "Espèces", icon: "💵", color: "#10B981" },
];

export default function CartPageContent() {
  const { items, updateQty, removeItem, clearCart, restaurantSlug, restaurantName } = useCartStore();
  const total = useCartStore((s) => s.total());
  const router = useRouter();
  const [deliveryMode, setDeliveryMode] = useState("emporter");
  const [paymentMethod, setPaymentMethod] = useState("MTN_MONEY");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { isAuthenticated, user, accessToken } = useAuthStore();
  const [isCheckout, setIsCheckout] = useState(false);
  const [step, setStep] = useState<"cart" | "payment">("cart");

  const handleCheckout = async () => {
    if (!isAuthenticated || user?.role !== "CLIENT") {
      setAuthModalOpen(true);
      return;
    }
    setStep("payment");
  };

  const handlePayment = async () => {
    if (!restaurantSlug) {
      alert("Erreur: aucun restaurant sélectionné. Veuillez ajouter des articles depuis un restaurant.");
      return;
    }

    if (paymentMethod !== "CASH" && !phoneNumber) {
      alert("Veuillez entrer votre numéro de téléphone pour le paiement mobile.");
      return;
    }

    setIsCheckout(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`;

      const orderRes = await fetch(`${API_URL}/restaurants/${restaurantSlug}/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          customerId: user?.id,
          customerName: user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : "Client",
          items: items.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            qty: item.qty,
          })),
          totalAmount: finalTotal,
          orderMode: deliveryMode,
          paymentMethod,
          note: undefined,
        }),
      });

      if (!orderRes.ok) {
        const err = await orderRes.json().catch(() => ({}));
        throw new Error(err.message || "Erreur lors de la création de la commande");
      }

      const orderData = await orderRes.json();
      const orderId = orderData.order?.id;

      if (paymentMethod !== "CASH" && orderId) {
        const payRes = await fetch(`${API_URL}/payment/init`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            orderId,
            amount: finalTotal,
            method: paymentMethod,
            phoneNumber,
          }),
        });

        if (!payRes.ok) {
          console.warn("Paiement simulé échoué, mais commande créée");
        }
      }

      clearCart();
      router.push("/compte/commandes");
    } catch (e: any) {
      alert(e.message || "Erreur réseau");
    } finally {
      setIsCheckout(false);
    }
  };

  const deliveryFee = deliveryOptions.find((d) => d.id === deliveryMode)?.price || 0;
  const finalTotal = total + deliveryFee - discount;

  const handlePromo = () => {
    if (promoCode.toUpperCase() === "CHOPCHOP10") {
      setDiscount(Math.floor(total * 0.1));
    } else {
      alert("Code promo invalide");
    }
  };

  if (items.length === 0) {
    return (
      <section className="py-20 px-6 text-center">
        <div className="max-w-[400px] mx-auto">
          <div className="text-[72px] mb-6">🛒</div>
          <h1 className="font-['Barlow_Condensed'] font-black text-4xl uppercase text-[#1A1A1A] dark:text-white m-0 mb-3">
            Votre panier est <span className="text-[#E8181B]">vide</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed font-inter">
            Ajoutez des plats depuis notre menu pour commencer votre commande.
          </p>
          <Link href="/restaurants" className="btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#E8181B] text-white rounded-full font-inter font-semibold transition-transform hover:scale-105">
            Voir les restaurants <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    );
  }

  if (step === "payment") {
    return (
      <section className="px-4 sm:px-6 pt-10 pb-20">
        <div className="max-w-[600px] mx-auto">
          <button
            onClick={() => setStep("cart")}
            className="flex items-center gap-2 text-gray-500 dark:text-gray-400 font-inter text-sm mb-6 bg-transparent border-none cursor-pointer hover:text-[#E8181B] transition-colors"
          >
            ← Retour au panier
          </button>

          <h1 className="font-['Barlow_Condensed'] font-black text-3xl uppercase text-[#1A1A1A] dark:text-white m-0 mb-2 tracking-tight">
            PAIEMENT <span className="text-[#E8181B]">SIMULÉ</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 font-inter text-sm mb-8">
            {restaurantName && `Commande pour ${restaurantName} ·`} {finalTotal.toLocaleString("fr-FR")} FCFA
          </p>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-[#2D2D2D] mb-6">
            <h3 className="font-inter font-bold text-[15px] text-[#1A1A1A] dark:text-white m-0 mb-4">
              Méthode de paiement
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {paymentMethods.map((pm) => (
                <button
                  key={pm.id}
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col items-center gap-2 ${
                    paymentMethod === pm.id
                      ? "border-[#E8181B] bg-[#E8181B]/5"
                      : "border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A]"
                  }`}
                >
                  <span className="text-[24px]">{pm.icon}</span>
                  <span className={`font-semibold text-[13px] ${paymentMethod === pm.id ? "text-[#E8181B]" : "text-[#1A1A1A] dark:text-white"}`}>
                    {pm.label}
                  </span>
                </button>
              ))}
            </div>

            {paymentMethod !== "CASH" && (
              <div className="mt-4">
                <label className="block text-[13px] font-semibold text-gray-900 dark:text-gray-200 mb-1.5 font-inter">
                  Numéro de téléphone
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+225 07 08 09 10"
                  className="w-full py-3 px-4 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-[#1A1A1A] dark:text-white font-inter text-sm outline-none focus:border-[#E8181B] transition-colors"
                />
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 font-inter">
                  🔒 Simulation — aucun paiement réel ne sera effectué
                </p>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-[#2D2D2D] mb-6">
            <h3 className="font-inter font-bold text-[15px] text-[#1A1A1A] dark:text-white m-0 mb-4">
              Récapitulatif
            </h3>
            <div className="flex flex-col gap-2">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400 font-inter">
                    {item.name} × {item.qty}
                  </span>
                  <span className="font-['Barlow_Condensed'] font-bold text-[#1A1A1A] dark:text-white">
                    {(item.price * item.qty).toLocaleString("fr-FR")} FCFA
                  </span>
                </div>
              ))}
              {deliveryFee > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400 font-inter">Livraison</span>
                  <span className="font-['Barlow_Condensed'] font-bold text-[#1A1A1A] dark:text-white">
                    {deliveryFee.toLocaleString("fr-FR")} FCFA
                  </span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-[#10B981] font-inter">Réduction</span>
                  <span className="font-['Barlow_Condensed'] font-bold text-[#10B981]">
                    -{discount.toLocaleString("fr-FR")} FCFA
                  </span>
                </div>
              )}
              <div className="border-t-2 border-gray-100 dark:border-[#2D2D2D] pt-3 mt-2 flex justify-between items-center">
                <span className="font-bold text-base text-[#1A1A1A] dark:text-white font-inter">Total</span>
                <span className="font-['Barlow_Condensed'] font-black text-2xl text-[#E8181B]">
                  {finalTotal.toLocaleString("fr-FR")} FCFA
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={isCheckout}
            className="w-full flex items-center justify-center gap-2 p-4 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] text-white rounded-full font-inter font-bold text-[15px] border-none cursor-pointer shadow-[0_8px_24px_rgba(232,24,27,0.3)] transition-transform hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
          >
            {isCheckout ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                Confirmer le paiement ({finalTotal.toLocaleString("fr-FR")} FCFA)
                <ArrowRight size={16} />
              </>
            )}
          </button>

          <p className="text-[12px] text-gray-500 dark:text-gray-400 text-center mt-3 font-inter">
            🔒 Paiement simulé — Aucun argent réel ne sera débité
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="px-4 sm:px-6 pt-10 pb-20">
      <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
        <div>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="font-['Barlow_Condensed'] font-black text-3xl sm:text-[40px] uppercase text-[#1A1A1A] dark:text-white m-0 tracking-tight">
                MON <span className="text-[#E8181B]">PANIER</span>
              </h1>
              {restaurantName && (
                <p className="text-gray-500 dark:text-gray-400 font-inter text-sm mt-1">
                  {restaurantName}
                </p>
              )}
            </div>
            <button
              id="cart-clear-btn"
              onClick={clearCart}
              className="flex items-center gap-1.5 text-[13px] text-gray-500 dark:text-gray-400 bg-transparent border-none cursor-pointer font-inter transition-colors hover:text-[#E8181B] dark:hover:text-[#E8181B]"
            >
              <Trash2 size={15} />
              Vider le panier
            </button>
          </div>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-5 mb-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-[#2D2D2D]">
            <h3 className="font-inter font-bold text-[15px] text-[#1A1A1A] dark:text-white m-0 mb-4">
              Mode de service
            </h3>
            <div className="flex flex-col sm:flex-row gap-3">
              {deliveryOptions.map((opt) => (
                <button
                  key={opt.id}
                  id={`delivery-${opt.id}`}
                  onClick={() => setDeliveryMode(opt.id)}
                  className={`flex-1 p-3.5 rounded-xl border-2 cursor-pointer transition-all flex flex-col items-center gap-1 ${
                    deliveryMode === opt.id
                      ? "border-[#E8181B] bg-[#E8181B]/5"
                      : "border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A]"
                  }`}
                >
                  <span className="text-[22px]">{opt.icon}</span>
                  <span className={`font-semibold text-[13px] ${deliveryMode === opt.id ? "text-[#E8181B]" : "text-[#1A1A1A] dark:text-white"}`}>
                    {opt.label}
                  </span>
                  <span className="text-[11px] text-gray-500 dark:text-gray-400">{opt.time}</span>
                  {opt.price > 0 && (
                    <span className="text-[11px] text-[#E8181B] font-semibold">+{opt.price} FCFA</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-[#2D2D2D] flex flex-col sm:flex-row items-start sm:items-center gap-4"
              >
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-[72px] h-[72px] rounded-xl overflow-hidden shrink-0">
                    <Image src={item.image} alt={item.name} width={72} height={72} className="object-cover w-full h-full" />
                  </div>
                  <div className="flex-1 sm:hidden">
                    <h4 className="font-['Barlow_Condensed'] font-bold text-[17px] text-[#1A1A1A] dark:text-white m-0 mb-1">
                      {item.name}
                    </h4>
                    <div className="font-['Barlow_Condensed'] font-extrabold text-[16px] text-[#E8181B]">
                      {item.price.toLocaleString("fr-FR")} FCFA
                    </div>
                  </div>
                </div>
                <div className="hidden sm:block flex-1">
                  <h4 className="font-['Barlow_Condensed'] font-bold text-[17px] text-[#1A1A1A] dark:text-white m-0 mb-1">
                    {item.name}
                  </h4>
                  <div className="font-['Barlow_Condensed'] font-extrabold text-[16px] text-[#E8181B]">
                    {item.price.toLocaleString("fr-FR")} FCFA
                  </div>
                </div>
                <div className="flex items-center justify-between w-full sm:w-auto mt-2 sm:mt-0 gap-4">
                  <div className="flex items-center gap-3">
                    <button
                      id={`cart-minus-${item.id}`}
                      onClick={() => updateQty(item.id, item.qty - 1)}
                      className="w-8 h-8 rounded-full border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#2D2D2D] flex items-center justify-center cursor-pointer transition-colors hover:border-[#E8181B] dark:hover:border-[#E8181B] text-[#1A1A1A] dark:text-white"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="font-['Barlow_Condensed'] font-extrabold text-[18px] min-w-[20px] text-center text-[#1A1A1A] dark:text-white">
                      {item.qty}
                    </span>
                    <button
                      id={`cart-plus-${item.id}`}
                      onClick={() => updateQty(item.id, item.qty + 1)}
                      className="w-8 h-8 rounded-full bg-[#E8181B] border-none flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                    >
                      <Plus size={14} color="white" strokeWidth={2.5} />
                    </button>
                  </div>
                  <div className="font-['Barlow_Condensed'] font-extrabold text-[17px] text-[#1A1A1A] dark:text-white sm:min-w-[90px] text-right">
                    {(item.price * item.qty).toLocaleString("fr-FR")} FCFA
                  </div>
                  <button
                    id={`cart-remove-${item.id}`}
                    onClick={() => removeItem(item.id)}
                    className="w-9 h-9 rounded-full bg-red-500/10 border-none flex items-center justify-center cursor-pointer transition-colors hover:bg-red-500/20 text-red-500"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sticky top-[90px] w-full">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-[20px] p-7 shadow-[0_4px_24px_rgba(0,0,0,0.1)] border border-gray-100 dark:border-[#2D2D2D]">
            <h3 className="font-['Barlow_Condensed'] font-black text-[24px] uppercase text-[#1A1A1A] dark:text-white m-0 mb-6 tracking-tight">
              Récapitulatif
            </h3>

            <div className="mb-6">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
                  <input
                    id="promo-code-input"
                    type="text"
                    placeholder="Code promo"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="w-full py-2.5 pr-3 pl-9 rounded-full border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-[#1A1A1A] dark:text-white font-inter text-[13px] outline-none focus:border-[#E8181B] transition-colors"
                  />
                </div>
                <button
                  id="promo-apply-btn"
                  onClick={handlePromo}
                  className="py-2.5 px-4 rounded-full bg-[#1A1A1A] dark:bg-white text-white dark:text-[#1A1A1A] border-none cursor-pointer font-inter font-semibold text-[13px] transition-colors hover:bg-[#E8181B] dark:hover:bg-[#E8181B] dark:hover:text-white"
                >
                  Appliquer
                </button>
              </div>
              {discount > 0 && (
                <p className="text-[12px] text-[#10B981] mt-2 font-inter">
                  ✓ Code CHOPCHOP10 appliqué — -{discount.toLocaleString("fr-FR")} FCFA
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 mb-6">
              {[
                { label: `Sous-total (${items.length} article${items.length > 1 ? "s" : ""})`, value: total, color: "text-[#2D2D2D] dark:text-gray-300" },
                { label: "Livraison", value: deliveryFee, color: "text-[#2D2D2D] dark:text-gray-300" },
                ...(discount > 0 ? [{ label: "Réduction", value: -discount, color: "text-[#10B981]" }] : []),
              ].map((line, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-sm text-gray-500 dark:text-gray-400 font-inter">{line.label}</span>
                  <span className={`font-['Barlow_Condensed'] font-bold text-base ${line.color}`}>
                    {line.value === 0 ? "Gratuit" : `${line.value > 0 ? "" : "-"}${Math.abs(line.value).toLocaleString("fr-FR")} FCFA`}
                  </span>
                </div>
              ))}
              <div className="border-t-2 border-gray-100 dark:border-[#2D2D2D] pt-3 flex justify-between items-center">
                <span className="font-bold text-base text-[#1A1A1A] dark:text-white font-inter">Total</span>
                <span className="font-['Barlow_Condensed'] font-black text-2xl text-[#E8181B]">
                  {finalTotal.toLocaleString("fr-FR")} FCFA
                </span>
              </div>
            </div>

            <button
              id="cart-checkout-btn"
              onClick={handleCheckout}
              disabled={isCheckout}
              className="w-full flex items-center justify-center gap-2 p-4 bg-gradient-to-br from-[#E8181B] to-[#FF6B35] text-white rounded-full font-inter font-bold text-[15px] border-none cursor-pointer shadow-[0_8px_24px_rgba(232,24,27,0.3)] transition-transform hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
            >
              {isCheckout ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <ShoppingBag size={18} />
                  {isAuthenticated ? "Procéder au paiement" : "Se connecter pour commander"}
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            <AuthModal
              isOpen={authModalOpen}
              onClose={() => setAuthModalOpen(false)}
              onSuccess={() => setAuthModalOpen(false)}
              reason="Connectez-vous pour valider votre commande"
            />

            <p className="text-[12px] text-gray-500 dark:text-gray-400 text-center mt-3 font-inter">
              🔒 Paiement simulé · Mobile Money · Espèces
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
