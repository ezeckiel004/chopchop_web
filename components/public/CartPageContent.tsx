"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag, MapPin, AlertTriangle } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { api } from "@/lib/api";
import AuthModal from "@/components/public/AuthModal";
import { useTranslations } from "@/lib/i18n";
import PhoneInput from "@/components/ui/PhoneInput";
import AddressPickerModal from "@/components/maps/AddressPickerModal";

export default function CartPageContent() {
  const t = useTranslations("cart");
  const deliveryOptions = [
    { id: "sur-place", label: t("delivery.dineIn"), icon: "🪑", price: 0, time: t("delivery.dineInTime") },
    { id: "emporter", label: t("delivery.takeaway"), icon: "🛍️", price: 0, time: t("delivery.takeawayTime") },
    { id: "livraison", label: t("delivery.delivery"), icon: "🛵", price: 500, time: t("delivery.deliveryTime") },
  ];

  const paymentMethods = [
    { id: "MTN_MONEY", label: "MTN Money", icon: "📱", color: "#FFCC00" },
    { id: "ORANGE_MONEY", label: "Orange Money", icon: "📱", color: "#FF6600" },
    { id: "WAVE", label: "Wave", icon: "🌊", color: "#00C4B4" },
    { id: "CASH", label: t("payment.cash"), icon: "💵", color: "#10B981" },
  ];
  const { items, updateQty, removeItem, clearCart, restaurantSlug, restaurantName } = useCartStore();
  const total = useCartStore((s) => s.total());
  const router = useRouter();
  const [deliveryMode, setDeliveryMode] = useState("emporter");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryLat, setDeliveryLat] = useState<number | undefined>(undefined);
  const [deliveryLng, setDeliveryLng] = useState<number | undefined>(undefined);
  const [mapPickerOpen, setMapPickerOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("MTN_MONEY");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { isAuthenticated, user } = useAuthStore();
  const [isCheckout, setIsCheckout] = useState(false);
  const [step, setStep] = useState<"cart" | "payment">("cart");

  const isRestaurantAccount = isAuthenticated && (user?.role === "MANAGER" || user?.role === "STAFF");

  const handleCheckout = async () => {
    if (isRestaurantAccount) {
      alert("Les comptes restaurant ne sont pas autorisés à passer des commandes. Veuillez utiliser un compte client ou vous déconnecter.");
      return;
    }
    if (!isAuthenticated || user?.role !== "CLIENT") {
      setAuthModalOpen(true);
      return;
    }
    setStep("payment");
  };

  const handlePayment = async () => {
    if (isRestaurantAccount) {
      alert("Les comptes restaurant ne sont pas autorisés à passer des commandes.");
      return;
    }

    if (!restaurantSlug) {
      alert(t("errorNoRestaurant"));
      return;
    }

    if (deliveryMode === "livraison" && !deliveryAddress.trim()) {
      alert("Veuillez renseigner votre adresse de livraison.");
      return;
    }

    if (paymentMethod !== "CASH" && !phoneNumber) {
      alert(t("errorNoPhoneNumber"));
      return;
    }

    setIsCheckout(true);
    try {
      const orderData = await api.post<{ order: { id: string } }>(`/restaurants/${restaurantSlug}/orders`, {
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
        deliveryAddress: deliveryMode === "livraison" ? deliveryAddress : undefined,
        deliveryLat: deliveryMode === "livraison" ? deliveryLat : undefined,
        deliveryLng: deliveryMode === "livraison" ? deliveryLng : undefined,
        paymentMethod,
        note: undefined,
      });

      const orderId = orderData.order?.id;

      if (paymentMethod !== "CASH" && orderId) {
          try {
            await api.post<any>('/payment/init', {
            orderId,
            amount: finalTotal,
            method: paymentMethod,
            phoneNumber,
          });
        } catch {
          console.warn("Paiement simulé échoué, mais commande créée");
        }
      }

      clearCart();
      router.push("/compte/commandes");
    } catch (e: any) {
      alert(e.message || t("errorNetwork"));
    } finally {
      setIsCheckout(false);
    }
  };

  const deliveryFee = deliveryOptions.find((d) => d.id === deliveryMode)?.price || 0;
  const finalTotal = total + deliveryFee - discount;

  const handlePromo = async () => {
    if (!restaurantSlug) {
      alert(t("errorSelectRestaurantFirst"));
      return;
    }
    try {
      const result = await api.post<{ valid: boolean; discount: number; promoName: string }>(
        `/restaurants/${restaurantSlug}/promo/validate`,
        { code: promoCode, subtotal: total }
      );
      if (result.valid) {
        setDiscount(result.discount);
      }
    } catch (e: any) {
      alert(e.message || t("errorInvalidPromo"));
    }
  };

  if (items.length === 0) {
    return (
      <section className="py-20 px-6 text-center">
        <div className="max-w-[400px] mx-auto">
          <div className="text-[72px] mb-6">🛒</div>
          <h1 className="font-['Barlow_Condensed'] font-black text-4xl uppercase text-[#1A1A1A] dark:text-white m-0 mb-3">
            {t("empty.title")}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed font-inter">
            {t("empty.description")}
          </p>
          <Link href="/restaurants" className="btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#E8181B] text-white rounded-full font-inter font-semibold transition-transform hover:scale-105">
            {t("empty.viewRestaurants")} <ArrowRight size={16} />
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
            {t("paymentStep.backToCart")}
          </button>

          <h1 className="font-['Barlow_Condensed'] font-black text-3xl uppercase text-[#1A1A1A] dark:text-white m-0 mb-2 tracking-tight">
            PAIEMENT <span className="text-[#E8181B]">SIMULÉ</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 font-inter text-sm mb-8">
            {restaurantName && t("paymentStep.orderFor", { name: restaurantName })} {finalTotal.toLocaleString("fr-FR")} FCFA
          </p>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-[#2D2D2D] mb-6">
            <h3 className="font-inter font-bold text-[15px] text-[#1A1A1A] dark:text-white m-0 mb-4">
              {t("paymentStep.methodTitle")}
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
                <PhoneInput
                  value={phoneNumber}
                  onChange={(fullPhone) => setPhoneNumber(fullPhone)}
                  label={t("paymentStep.phoneLabel")}
                  required
                />
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 font-inter">
                  {t("paymentStep.simulationNote")}
                </p>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-[#2D2D2D] mb-6">
            <h3 className="font-inter font-bold text-[15px] text-[#1A1A1A] dark:text-white m-0 mb-4">
              {t("summaryTitle")}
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
                  <span className="text-gray-600 dark:text-gray-400 font-inter">{t("deliveryFee")}</span>
                  <span className="font-['Barlow_Condensed'] font-bold text-[#1A1A1A] dark:text-white">
                    {deliveryFee.toLocaleString("fr-FR")} FCFA
                  </span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-[#10B981] font-inter">{t("discount")}</span>
                  <span className="font-['Barlow_Condensed'] font-bold text-[#10B981]">
                    -{discount.toLocaleString("fr-FR")} FCFA
                  </span>
                </div>
              )}
              <div className="border-t-2 border-gray-100 dark:border-[#2D2D2D] pt-3 mt-2 flex justify-between items-center">
                <span className="font-bold text-base text-[#1A1A1A] dark:text-white font-inter">{t("total")}</span>
                <span className="font-['Barlow_Condensed'] font-black text-2xl text-[#E8181B]">
                  {finalTotal.toLocaleString("fr-FR")} FCFA
                </span>
              </div>
            </div>
          </div>

          {isRestaurantAccount && (
            <div className="mb-4 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-3 text-amber-800 dark:text-amber-200">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div className="text-xs">
                <p className="font-bold">Compte restaurant détecté</p>
                <p className="mt-1 text-amber-700 dark:text-amber-300">
                  Les comptes restaurant ne sont pas autorisés à passer des commandes sur ChopChop. Veuillez vous déconnecter ou utiliser un compte client.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    useAuthStore.getState().logout();
                    router.push("/login");
                  }}
                  className="mt-2 font-bold underline hover:text-amber-900 dark:hover:text-amber-100 cursor-pointer"
                >
                  Se déconnecter
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handlePayment}
            disabled={isCheckout || isRestaurantAccount}
            className={`w-full flex items-center justify-center gap-2 p-4 text-white rounded-full font-inter font-bold text-[15px] border-none transition-transform ${
              isRestaurantAccount
                ? "bg-gray-400 cursor-not-allowed opacity-75 shadow-none hover:scale-100"
                : "bg-gradient-to-br from-[#E8181B] to-[#FF6B35] cursor-pointer shadow-[0_8px_24px_rgba(232,24,27,0.3)] hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
            }`}
          >
            {isRestaurantAccount ? (
              <span>Commande non autorisée (compte restaurant)</span>
            ) : isCheckout ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                {t("paymentStep.confirmButton", { amount: finalTotal.toLocaleString("fr-FR") })}
                <ArrowRight size={16} />
              </>
            )}
          </button>

          <p className="text-[12px] text-gray-500 dark:text-gray-400 text-center mt-3 font-inter">
            {t("paymentStep.simulationDisclaimer")}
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
                {t("title")}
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
              {t("clearButton")}
            </button>
          </div>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-5 mb-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-[#2D2D2D]">
            <h3 className="font-inter font-bold text-[15px] text-[#1A1A1A] dark:text-white m-0 mb-4">
              {t("serviceModeTitle")}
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

            {deliveryMode === "livraison" && (
              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-[#2D2D2D] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 font-inter">
                    📍 Adresse exacte de livraison (obligatoire) :
                  </label>
                  <button
                    type="button"
                    onClick={() => setMapPickerOpen(true)}
                    className="text-xs font-bold text-[#E8181B] hover:underline flex items-center gap-1 cursor-pointer font-inter"
                  >
                    <MapPin size={14} />
                    <span>Pointer sur la carte</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Ex: Haie Vive, Rue 340, Maison blanche portail noir, Cotonou"
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-[#111] text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#E8181B] font-inter"
                  />

                  <button
                    type="button"
                    onClick={() => setMapPickerOpen(true)}
                    className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/30 text-[#E8181B] border border-red-200 dark:border-red-900/40 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-red-100 transition-all shrink-0 cursor-pointer font-inter"
                  >
                    <MapPin size={16} />
                    <span>🗺️ Choisir sur la carte</span>
                  </button>
                </div>

                {deliveryLat && deliveryLng ? (
                  <div className="flex items-center justify-between bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/40 p-2.5 rounded-xl text-xs text-green-700 dark:text-green-400 font-inter">
                    <span className="flex items-center gap-1.5 font-medium truncate">
                      <span>📍</span>
                      <span>Position GPS sélectionnée ({deliveryLat.toFixed(4)}, {deliveryLng.toFixed(4)})</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setMapPickerOpen(true)}
                      className="font-bold underline ml-2 shrink-0 hover:text-green-800 cursor-pointer"
                    >
                      Modifier
                    </button>
                  </div>
                ) : null}
              </div>
            )}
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
              {t("summaryTitle")}
            </h3>

            <div className="mb-6">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
                  <input
                    id="promo-code-input"
                    type="text"
                    placeholder={t("promoPlaceholder")}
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
                  {t("promoApplyButton")}
                </button>
              </div>
              {discount > 0 && (
                <p className="text-[12px] text-[#10B981] mt-2 font-inter">
                  ✓ {t("promoApplied", { amount: discount.toLocaleString("fr-FR") })}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 mb-6">
              {[
                { label: t("subtotal", { count: items.length }), value: total, color: "text-[#2D2D2D] dark:text-gray-300" },
                { label: t("deliveryFee"), value: deliveryFee, color: "text-[#2D2D2D] dark:text-gray-300" },
                ...(discount > 0 ? [{ label: t("discount"), value: -discount, color: "text-[#10B981]" }] : []),
              ].map((line, idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-sm text-gray-500 dark:text-gray-400 font-inter">{line.label}</span>
                  <span className={`font-['Barlow_Condensed'] font-bold text-base ${line.color}`}>
                    {line.value === 0 ? t("free") : `${line.value > 0 ? "" : "-"}${Math.abs(line.value).toLocaleString("fr-FR")} FCFA`}
                  </span>
                </div>
              ))}
              <div className="border-t-2 border-gray-100 dark:border-[#2D2D2D] pt-3 flex justify-between items-center">
                <span className="font-bold text-base text-[#1A1A1A] dark:text-white font-inter">{t("total")}</span>
                <span className="font-['Barlow_Condensed'] font-black text-2xl text-[#E8181B]">
                  {finalTotal.toLocaleString("fr-FR")} FCFA
                </span>
              </div>
            </div>

            {isRestaurantAccount && (
              <div className="mb-4 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-3 text-amber-800 dark:text-amber-200">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <div className="text-xs">
                  <p className="font-bold">Compte professionnel restaurant</p>
                  <p className="mt-1 text-amber-700 dark:text-amber-300">
                    Les comptes restaurant ne sont pas autorisés à passer des commandes sur ChopChop. Veuillez vous déconnecter ou utiliser un compte client.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      useAuthStore.getState().logout();
                      router.push("/login");
                    }}
                    className="mt-2 font-bold underline hover:text-amber-900 dark:hover:text-amber-100 cursor-pointer"
                  >
                    Se déconnecter
                  </button>
                </div>
              </div>
            )}

            <button
              id="cart-checkout-btn"
              onClick={handleCheckout}
              disabled={isCheckout || isRestaurantAccount}
              className={`w-full flex items-center justify-center gap-2 p-4 text-white rounded-full font-inter font-bold text-[15px] border-none transition-transform ${
                isRestaurantAccount
                  ? "bg-gray-400 cursor-not-allowed opacity-75 shadow-none hover:scale-100"
                  : "bg-gradient-to-br from-[#E8181B] to-[#FF6B35] cursor-pointer shadow-[0_8px_24px_rgba(232,24,27,0.3)] hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
              }`}
            >
              {isRestaurantAccount ? (
                <span>Commande non autorisée (compte restaurant)</span>
              ) : isCheckout ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <ShoppingBag size={18} />
                  {isAuthenticated ? t("proceedToPayment") : t("loginToOrder")}
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            <AuthModal
              isOpen={authModalOpen}
              onClose={() => setAuthModalOpen(false)}
              onSuccess={() => setAuthModalOpen(false)}
              reason={t("authModalReason")}
            />

            <p className="text-[12px] text-gray-500 dark:text-gray-400 text-center mt-3 font-inter">
              {t("simulatedPaymentNote")}
            </p>
          </div>
        </div>
      </div>

      <AddressPickerModal
        isOpen={mapPickerOpen}
        onClose={() => setMapPickerOpen(false)}
        initialAddress={deliveryAddress}
        initialLat={deliveryLat || 6.3654}
        initialLng={deliveryLng || 2.4183}
        onSelectAddress={(loc) => {
          setDeliveryAddress(loc.address);
          setDeliveryLat(loc.lat);
          setDeliveryLng(loc.lng);
        }}
      />
    </section>
  );
}
