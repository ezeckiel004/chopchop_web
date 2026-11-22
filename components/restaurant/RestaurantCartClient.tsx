"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag, MessageSquare, MessageCircle, X, MapPin, AlertTriangle, Check, Shield, CreditCard, Banknote, Smartphone, ExternalLink } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { useCartStore } from "@/store/cart";
import { api } from "@/lib/api";
import AuthModal from "@/components/public/AuthModal";
import AddressPickerModal from "@/components/maps/AddressPickerModal";
import PaymentPhoneInput from "@/components/payment/PaymentPhoneInput";

const deliveryOptions = [
  { id: "sur-place", label: "Sur place", icon: "🪑", price: 0, time: "Immédiat" },
  { id: "emporter", label: "À emporter", icon: "🛍️", price: 0, time: "~10 min" },
  { id: "livraison", label: "Livraison", icon: "🛵", price: 500, time: "~25 min" },
];

export default function RestaurantCartClient({ slug }: { slug: string }) {
  const router = useRouter();
  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const { items, updateQty, removeItem, clearCart, updateNote } = useCartStore();
  const total = useCartStore((s) => s.total());
  const [deliveryMode, setDeliveryMode] = useState("emporter");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryLat, setDeliveryLat] = useState<number | undefined>(undefined);
  const [deliveryLng, setDeliveryLng] = useState<number | undefined>(undefined);
  const [mapPickerOpen, setMapPickerOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);

  const PLATFORM_SERVICE_FEE = 200; // 200 FCFA frais de service plateforme
  const deliveryFee = deliveryOptions.find((d) => d.id === deliveryMode)?.price || 0;
  const finalTotal = Math.max(0, total + deliveryFee + PLATFORM_SERVICE_FEE - discount);

  const [isCheckout, setIsCheckout] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Payment Modal States
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<any>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'MTN_MONEY' | 'MOOV_MONEY' | 'CELTIIS_MONEY' | 'ORANGE_MONEY' | 'WAVE' | 'CARD' | 'CASH'>('MTN_MONEY');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [pollingActive, setPollingActive] = useState(false);
  const [providerLink, setProviderLink] = useState<string | null>(null);
  const [paymentFeedback, setPaymentFeedback] = useState<string | null>(null);

  const { isAuthenticated, accessToken, user } = useAuthStore();
  const isRestaurantAccount = isAuthenticated && (user?.role === "MANAGER" || user?.role === "STAFF");

  const handleCheckout = async () => {
    if (isRestaurantAccount) {
      alert("Les comptes restaurant ne sont pas autorisés à passer des commandes. Veuillez utiliser un compte client ou vous déconnecter.");
      return;
    }

    // Demander l'auth si non connecté
    if (!isAuthenticated || !accessToken) {
      setAuthModalOpen(true);
      return;
    }

    if (deliveryMode === "livraison" && !deliveryAddress.trim()) {
      alert("Veuillez renseigner votre adresse de livraison.");
      return;
    }

    setIsCheckout(true);
    try {
      const data = await api.post<{ order: { id: string; orderNumber: string } }>(`/restaurants/${slug}/orders`, {
        customerId: user?.id,
        customerName: user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Client',
        items: items.map(i => ({ ...i, note: i.note || undefined })),
        totalAmount: finalTotal,
        orderMode: deliveryMode,
        deliveryAddress: deliveryMode === "livraison" ? deliveryAddress : undefined,
        deliveryLat: deliveryMode === "livraison" ? deliveryLat : undefined,
        deliveryLng: deliveryMode === "livraison" ? deliveryLng : undefined,
        paymentMethod: selectedPaymentMethod,
      });

      if (data.order?.orderNumber) {
        if (selectedPaymentMethod === 'CASH') {
          clearCart();
          setOrderNumber(data.order.orderNumber);
          setCheckoutSuccess(true);
        } else {
          setCreatedOrder(data.order);
          setOrderNumber(data.order.orderNumber);
          setPaymentPhone((user as any)?.phone || '');
          setPaymentModalOpen(true);
        }
      } else {
        alert("Erreur lors de la validation de la commande");
      }
    } catch (e: any) {
      alert(e.message || "Erreur réseau");
    } finally {
      setIsCheckout(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!createdOrder) return;
    setPaymentLoading(true);
    setPaymentFeedback(null);
    setProviderLink(null);

    try {
      const res = await api.post<any>('/payment/init', {
        orderId: createdOrder.id,
        amount: finalTotal,
        method: selectedPaymentMethod,
        phoneNumber: paymentPhone || (user as any)?.phone || '',
      });

      if (res.providerLink) {
        setProviderLink(res.providerLink);
        window.open(res.providerLink, '_blank');
      }

      setPaymentFeedback(res.message || 'Demande de paiement envoyée. Validez la transaction sur votre téléphone.');

      if (selectedPaymentMethod === 'CASH') {
        clearCart();
        setTimeout(() => {
          setPaymentModalOpen(false);
          router.push('/compte/commandes');
        }, 1500);
        return;
      }

      // Auto-poll verification every 3s for up to 45s
      setPollingActive(true);
      let attempts = 0;
      const interval = setInterval(async () => {
        attempts++;
        try {
          const verifyRes = await api.get<any>(`/payment/verify/${createdOrder.id}`);
          if (verifyRes.status === 'PAID' || verifyRes.status === 'APPROVED') {
            clearInterval(interval);
            setPollingActive(false);
            setPaymentFeedback('✓ Paiement validé avec succès ! Redirection...');
            clearCart();
            setTimeout(() => {
              setPaymentModalOpen(false);
              router.push('/compte/commandes');
            }, 1800);
          } else if (verifyRes.status === 'FAILED') {
            clearInterval(interval);
            setPollingActive(false);
            setPaymentFeedback('❌ Le paiement a été refusé ou a échoué. Vous pouvez réessayer.');
          } else if (attempts >= 15) {
            clearInterval(interval);
            setPollingActive(false);
            setPaymentFeedback('⏳ Demande en attente. Suivez son évolution sur votre Dashboard.');
          }
        } catch (err) {
          if (attempts >= 15) {
            clearInterval(interval);
            setPollingActive(false);
          }
        }
      }, 3000);
    } catch (err: any) {
      setPaymentFeedback(err.message || 'Échec de la tentative de paiement.');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleWhatsAppOrder = () => {
    if (isRestaurantAccount) {
      alert("Les comptes restaurant ne sont pas autorisés à passer des commandes.");
      return;
    }

    const rawPhone =
      restaurant?.settings?.socialLinks?.whatsapp ||
      restaurant?.phone ||
      restaurant?.owner?.phone ||
      "";
    let cleanPhone = rawPhone.replace(/[^0-9]/g, "");
    if (cleanPhone.length === 10 && cleanPhone.startsWith("0")) {
      cleanPhone = "225" + cleanPhone;
    }

    if (!cleanPhone) {
      alert("Ce restaurant n'a pas encore configuré de numéro WhatsApp pour recevoir des commandes directes.");
      return;
    }

    const modeText =
      deliveryMode === "sur-place" ? "Sur place" :
      deliveryMode === "livraison" ? "Livraison à domicile" : "À emporter";

    const clientName = user?.firstName
      ? `${user.firstName} ${user.lastName || ""}`.trim()
      : "Client";

    const itemsList = items
      .map((i) => `• ${i.qty}x *${i.name}* (${(i.price * i.qty).toLocaleString("fr-FR")} FCFA)${i.note ? `\n   ↳ 📝 _Note : ${i.note}_` : ""}`)
      .join("\n");

    const text = `Bonjour *${restaurant.name}* ! 🍴\n\n` +
      `Je souhaite passer une commande via *ChopChop* :\n\n` +
      `📋 *COMMANDE :*\n${itemsList}\n\n` +
      `🛵 *Mode :* ${modeText}\n` +
      (deliveryFee > 0 ? `📦 *Frais de livraison :* ${deliveryFee.toLocaleString("fr-FR")} FCFA\n` : "") +
      (discount > 0 ? `🏷️ *Réduction appliquée :* -${discount.toLocaleString("fr-FR")} FCFA\n` : "") +
      `💰 *TOTAL ESTIMÉ :* *${finalTotal.toLocaleString("fr-FR")} FCFA*\n` +
      `👤 *Client :* ${clientName}\n\n` +
      `Merci de me confirmer la prise en compte et le délai de préparation !`;

    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank");
  };

  useEffect(() => {
    api.get<any>(`/restaurants/${slug}`)
      .then(data => {
        setRestaurant(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [slug]);

  const handlePromo = async () => {
    try {
      const result = await api.post<{ valid: boolean; discount: number; promoName: string }>(
        `/restaurants/${slug}/promo/validate`,
        { code: promoCode, subtotal: total }
      );
      if (result.valid) {
        setDiscount(result.discount);
      }
    } catch (e: any) {
      alert(e.message || "Code promo invalide");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex justify-center items-center">
        <div className="w-16 h-16 border-4 border-gray-200 rounded-full animate-spin border-t-theme" style={{ borderTopColor: 'var(--theme-primary, #E8181B)' }}></div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex flex-col justify-center items-center p-5 text-center">
        <div className="text-8xl mb-6">🤷‍♂️</div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Restaurant Introuvable</h1>
        <Link href={`/`} className="px-6 py-3 bg-gray-900 dark:bg-gray-800 text-white rounded-xl">
          <ArrowLeft className="mr-2 w-5 h-5 inline" /> Retour
        </Link>
      </div>
    );
  }

  const themeColor = restaurant.settings?.themeColor || "#E8181B";

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-[#111111]" style={{ '--theme-primary': themeColor } as any}>
      <nav className="bg-white dark:bg-[#1A1A1A] p-4 flex items-center shadow-sm sticky top-0 z-50 gap-4">
        <Link href={`/${slug}`} className="w-10 h-10 bg-gray-100 dark:bg-[#2D2D2D] hover:bg-gray-200 dark:hover:bg-[#3D3D3D] transition-colors text-gray-900 dark:text-white rounded-full flex items-center justify-center shrink-0">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="font-bold text-gray-900 dark:text-white truncate">{restaurant.name} - Panier</div>
      </nav>

      {checkoutSuccess ? (
        <section className="py-20 px-6 text-center flex-1 flex flex-col items-center justify-center animate-in fade-in zoom-in duration-500">
          <div className="max-w-[450px] mx-auto bg-white dark:bg-[#1A1A1A] p-10 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
            <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag size={48} />
            </div>
            <h1 className="font-black text-3xl text-[#1A1A1A] dark:text-white m-0 mb-3">
              Commande Validée !
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mb-2 leading-relaxed text-lg">
              Votre commande <strong style={{ color: themeColor }}>{orderNumber}</strong> a été enregistrée avec succès.
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              {selectedPaymentMethod === 'CASH'
                ? "Paiement en espèces à la livraison. Vous réglerez directement le livreur ou le restaurant à la réception de votre commande."
                : "Paiement validé avec succès. Le restaurant et le livreur ont été notifiés."}
            </p>
            <Link
              href="/compte/commandes"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 mb-3 bg-gray-900 dark:bg-white text-white dark:text-black rounded-full font-bold transition-transform hover:scale-105 w-full shadow-md text-sm"
            >
              📊 Suivre ma commande en direct
            </Link>
            <button
              onClick={() => {
                const rawPhone =
                  restaurant?.settings?.socialLinks?.whatsapp ||
                  restaurant?.phone ||
                  restaurant?.owner?.phone ||
                  "";
                let cleanPhone = rawPhone.replace(/[^0-9]/g, "");
                if (cleanPhone.length === 10 && cleanPhone.startsWith("0")) {
                  cleanPhone = "225" + cleanPhone;
                }
                if (!cleanPhone) {
                  alert("Numéro WhatsApp du restaurant non disponible.");
                  return;
                }
                const msg = `Bonjour *${restaurant.name}*, je viens de valider la commande *#${orderNumber}* sur ChopChop d'un montant de *${finalTotal.toLocaleString("fr-FR")} FCFA*. Merci !`;
                window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, "_blank");
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 mb-3 text-white rounded-full font-bold transition-transform hover:scale-105 w-full shadow-md bg-[#25D366] hover:bg-[#20bd5a]"
            >
              <MessageCircle size={18} />
              Notifier le restaurant sur WhatsApp
            </button>
            <Link href={`/${slug}`} className="inline-flex items-center justify-center gap-2 px-6 py-4 text-white rounded-full font-bold transition-transform hover:scale-105 w-full shadow-lg" style={{ backgroundColor: themeColor, boxShadow: `0 8px 24px ${themeColor}40` }}>
              Retour au menu
            </Link>
          </div>
        </section>
      ) : items.length === 0 ? (
        <section className="py-20 px-6 text-center flex-1 flex flex-col items-center justify-center">
          <div className="max-w-[400px] mx-auto bg-white dark:bg-[#1A1A1A] p-10 rounded-3xl shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
            <div className="text-[72px] mb-6">🛒</div>
            <h1 className="font-black text-3xl uppercase text-[#1A1A1A] dark:text-white m-0 mb-3">
              Votre panier est <span style={{ color: themeColor }}>vide</span>
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
              Ajoutez des plats depuis le menu de {restaurant.name} pour commencer votre commande.
            </p>
            <Link href={`/${slug}#menu`} className="inline-flex items-center justify-center gap-2 px-6 py-3 text-white rounded-full font-bold transition-transform hover:scale-105" style={{ backgroundColor: themeColor }}>
              Voir le menu <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      ) : (
        <section className="px-4 sm:px-6 pt-10 pb-20">
          <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
            {/* Left column - Cart items */}
            <div>
              <div className="flex justify-between items-center mb-6">
                <h1 className="font-black text-3xl sm:text-[40px] uppercase text-[#1A1A1A] dark:text-white m-0 tracking-tight">
                  MON <span style={{ color: themeColor }}>PANIER</span>
                </h1>
                <button
                  onClick={clearCart}
                  className="flex items-center gap-1.5 text-[13px] text-gray-500 dark:text-gray-400 bg-transparent border-none cursor-pointer transition-colors hover:text-red-500"
                >
                  <Trash2 size={15} />
                  Vider le panier
                </button>
              </div>

              {/* Delivery mode */}
              <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl p-5 mb-5 shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
                <h3 className="font-bold text-[15px] text-[#1A1A1A] dark:text-white m-0 mb-4">
                  Mode de service
                </h3>
                <div className="flex flex-col sm:flex-row gap-3">
                  {deliveryOptions.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setDeliveryMode(opt.id)}
                      className={`flex-1 p-3.5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col items-center gap-1 ${
                        deliveryMode === opt.id
                          ? "bg-opacity-5"
                          : "border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A]"
                      }`}
                      style={deliveryMode === opt.id ? { borderColor: themeColor, backgroundColor: `${themeColor}0A` } : {}}
                    >
                      <span className="text-[22px]">{opt.icon}</span>
                      <span className="font-semibold text-[13px]" style={deliveryMode === opt.id ? { color: themeColor } : {}}>
                        {opt.label}
                      </span>
                      <span className="text-[11px] text-gray-500 dark:text-gray-400">{opt.time}</span>
                      {opt.price > 0 && (
                        <span className="text-[11px] font-semibold" style={{ color: themeColor }}>+{opt.price} FCFA</span>
                      )}
                    </button>
                  ))}
                </div>

                {deliveryMode === "livraison" && (
                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-[#2D2D2D] animate-in fade-in duration-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold uppercase text-gray-700 dark:text-gray-300">
                        Adresse de livraison <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setMapPickerOpen(true)}
                        className="text-xs font-bold text-[#E8181B] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <MapPin size={14} />
                        <span>Pointer sur la carte</span>
                      </button>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Quartier, Rue, N° de maison ou point de repère précis"
                        className="flex-1 px-4 py-3 rounded-2xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm outline-none transition-colors focus:border-[#E8181B]"
                      />

                      <button
                        type="button"
                        onClick={() => setMapPickerOpen(true)}
                        className="px-4 py-3 rounded-2xl bg-red-50 dark:bg-red-950/30 text-[#E8181B] border border-red-200 dark:border-red-900/40 text-xs font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-all shrink-0 cursor-pointer"
                      >
                        <MapPin size={16} />
                        <span>🗺️ Choisir sur la carte</span>
                      </button>
                    </div>

                    {deliveryLat && deliveryLng ? (
                      <div className="flex items-center justify-between bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/40 p-2.5 rounded-xl text-xs text-green-700 dark:text-green-400">
                        <span className="flex items-center gap-1.5 font-medium truncate">
                          <span>📍</span>
                          <span>Position GPS sélectionnée ({deliveryLat.toFixed(4)}, {deliveryLng.toFixed(4)})</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setMapPickerOpen(true)}
                          className="font-bold underline ml-2 shrink-0 hover:text-green-800"
                        >
                          Modifier
                        </button>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>

              {/* Cart items */}
              <div className="flex flex-col gap-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-[#1A1A1A] rounded-3xl p-4 shadow-sm border border-gray-100 dark:border-[#2D2D2D] flex flex-col gap-3"
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <div className="flex items-center gap-4 w-full sm:w-auto">
                        <div className="w-[72px] h-[72px] rounded-xl overflow-hidden shrink-0 bg-gray-100 dark:bg-black">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="object-cover w-full h-full" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300">Pas d'image</div>
                          )}
                        </div>
                        <div className="flex-1 sm:hidden">
                          <h4 className="font-bold text-[17px] text-[#1A1A1A] dark:text-white m-0 mb-1">
                            {item.name}
                          </h4>
                          <div className="font-extrabold text-[16px]" style={{ color: themeColor }}>
                            {item.price.toLocaleString("fr-FR")} FCFA
                          </div>
                        </div>
                      </div>
                      <div className="hidden sm:block flex-1">
                        <h4 className="font-bold text-[17px] text-[#1A1A1A] dark:text-white m-0 mb-1">
                          {item.name}
                        </h4>
                        <div className="font-extrabold text-[16px]" style={{ color: themeColor }}>
                          {item.price.toLocaleString("fr-FR")} FCFA
                        </div>
                      </div>
                      {/* Qty controls */}
                      <div className="flex items-center justify-between w-full sm:w-auto mt-2 sm:mt-0 gap-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => updateQty(item.id, item.qty - 1)}
                            className="w-8 h-8 rounded-full border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#2D2D2D] flex items-center justify-center cursor-pointer transition-colors hover:border-theme text-[#1A1A1A] dark:text-white"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="font-extrabold text-[18px] min-w-[20px] text-center text-[#1A1A1A] dark:text-white">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => updateQty(item.id, item.qty + 1)}
                            className="w-8 h-8 rounded-full border-none flex items-center justify-center cursor-pointer transition-transform hover:scale-110 text-white"
                            style={{ backgroundColor: themeColor }}
                          >
                            <Plus size={14} strokeWidth={2.5} />
                          </button>
                        </div>
                        <div className="font-extrabold text-[17px] text-[#1A1A1A] dark:text-white sm:min-w-[90px] text-right">
                          {(item.price * item.qty).toLocaleString("fr-FR")} FCFA
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="w-9 h-9 rounded-full bg-red-500/10 border-none flex items-center justify-center cursor-pointer transition-colors hover:bg-red-500/20 text-red-500"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Note section per item */}
                    <div className="border-t border-gray-100 dark:border-[#2D2D2D] pt-3">
                      {openNoteId === item.id ? (
                        <div className="animate-in slide-in-from-top-1 duration-150">
                          <textarea
                            rows={2}
                            value={item.note || ""}
                            onChange={(e) => updateNote(item.id, e.target.value)}
                            placeholder="Instructions spéciales (sans oignons, bien cuit...)"
                            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-800 dark:text-white text-sm focus:outline-none resize-none transition-colors"
                            style={{ borderColor: item.note ? themeColor : undefined }}
                            onFocus={(e) => { e.currentTarget.style.borderColor = themeColor; }}
                            onBlur={(e) => { if (!item.note) e.currentTarget.style.borderColor = ''; }}
                            autoFocus
                          />
                          <button
                            onClick={() => setOpenNoteId(null)}
                            className="mt-1.5 text-xs font-semibold text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                          >
                            Fermer
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setOpenNoteId(item.id)}
                          className="flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                        >
                          <MessageSquare size={12} />
                          {item.note ? (
                            <span className="italic text-gray-600 dark:text-gray-300 truncate max-w-[260px]">📝 {item.note}</span>
                          ) : (
                            <span>Ajouter des instructions spéciales</span>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right column - Summary */}
            <div className="sticky top-[90px] w-full">
              <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl p-7 shadow-sm border border-gray-100 dark:border-[#2D2D2D]">
                <h3 className="font-black text-[24px] uppercase text-[#1A1A1A] dark:text-white m-0 mb-6 tracking-tight">
                  Récapitulatif
                </h3>

                <div className="mb-6">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
                      <input
                        type="text"
                        placeholder="Code promo"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="w-full py-2.5 pr-3 pl-9 rounded-full border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-[#1A1A1A] dark:text-white text-[13px] outline-none transition-colors"
                      />
                    </div>
                    <button
                      onClick={handlePromo}
                      className="py-2.5 px-4 rounded-full bg-[#1A1A1A] dark:bg-white text-white dark:text-[#1A1A1A] border-none cursor-pointer font-semibold text-[13px] transition-colors"
                    >
                      Appliquer
                    </button>
                  </div>
                  {discount > 0 && (
                    <p className="text-[12px] text-[#10B981] mt-2">
                      ✓ Code promo appliqué — -{discount.toLocaleString("fr-FR")} FCFA
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 mb-6">
                  {[
                    { label: `Sous-total (${items.length} article${items.length > 1 ? "s" : ""})`, value: total, color: "text-[#2D2D2D] dark:text-gray-300" },
                    { label: "Frais de service plateforme", value: PLATFORM_SERVICE_FEE, color: "text-[#2D2D2D] dark:text-gray-300" },
                    { label: "Livraison", value: deliveryFee, color: "text-[#2D2D2D] dark:text-gray-300" },
                    ...(discount > 0 ? [{ label: "Réduction", value: -discount, color: "text-[#10B981]" }] : []),
                  ].map((line, idx) => (
                    <div key={idx} className="flex justify-between items-center">
                      <span className="text-sm text-gray-500 dark:text-gray-400">{line.label}</span>
                      <span className={`font-bold text-base ${line.color}`}>
                        {line.value === 0 ? "Gratuit" : `${line.value > 0 ? "" : "-"}${Math.abs(line.value).toLocaleString("fr-FR")} FCFA`}
                      </span>
                    </div>
                  ))}
                  <div className="border-t-2 border-gray-100 dark:border-[#2D2D2D] pt-3 flex justify-between items-center">
                    <span className="font-bold text-base text-[#1A1A1A] dark:text-white">Total</span>
                    <span className="font-black text-2xl" style={{ color: themeColor }}>
                      {finalTotal.toLocaleString("fr-FR")} FCFA
                    </span>
                  </div>
                </div>

                {/* Choix du mode de paiement */}
                <div className="mb-5">
                  <label className="block text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-2">
                    Mode de règlement
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPaymentMethod("MTN_MONEY")}
                      className={`p-3 rounded-2xl border-2 text-left transition-all flex flex-col gap-0.5 cursor-pointer ${
                        selectedPaymentMethod !== "CASH"
                          ? "border-[#E8181B] bg-red-50/50 dark:bg-red-950/20 text-[#E8181B]"
                          : "border-gray-200 dark:border-[#2D2D2D] text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <span className="text-xl">📱</span>
                      <span className="font-bold text-xs">Mobile Money / Carte</span>
                      <span className="text-[10px] text-gray-400">Payer en ligne</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPaymentMethod("CASH")}
                      className={`p-3 rounded-2xl border-2 text-left transition-all flex flex-col gap-0.5 cursor-pointer ${
                        selectedPaymentMethod === "CASH"
                          ? "border-[#E8181B] bg-red-50/50 dark:bg-red-950/20 text-[#E8181B]"
                          : "border-gray-200 dark:border-[#2D2D2D] text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <span className="text-xl">💵</span>
                      <span className="font-bold text-xs">Espèces (Cash)</span>
                      <span className="text-[10px] text-gray-400">À la réception</span>
                    </button>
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
                  onClick={handleCheckout}
                  disabled={isCheckout || isRestaurantAccount}
                  className={`w-full flex items-center justify-center gap-2 p-4 text-white rounded-full font-bold text-[15px] border-none transition-all shadow-lg ${
                    isRestaurantAccount
                      ? "bg-gray-400 cursor-not-allowed opacity-75 shadow-none hover:scale-100"
                      : "cursor-pointer hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
                  }`}
                  style={!isRestaurantAccount ? { backgroundColor: themeColor, boxShadow: `0 8px 24px ${themeColor}50` } : {}}
                >
                  {isRestaurantAccount ? (
                    <span>Commande indisponible (compte restaurant)</span>
                  ) : isCheckout ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <ShoppingBag size={18} />
                      {!isAuthenticated
                        ? "Se connecter pour commander"
                        : selectedPaymentMethod === "CASH"
                        ? `Valider la commande (${finalTotal.toLocaleString("fr-FR")} FCFA 💵)`
                        : `Valider et Payer en ligne (${finalTotal.toLocaleString("fr-FR")} FCFA 💳)`}
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

                {/* Direct WhatsApp Ordering */}
                {!isRestaurantAccount && (
                  <>
                    <div className="relative flex py-3 items-center">
                      <div className="flex-grow border-t border-gray-100 dark:border-[#2D2D2D]"></div>
                      <span className="flex-shrink mx-3 text-[11px] uppercase font-bold text-gray-400">ou</span>
                      <div className="flex-grow border-t border-gray-100 dark:border-[#2D2D2D]"></div>
                    </div>

                    <button
                      type="button"
                      onClick={handleWhatsAppOrder}
                      className="w-full flex items-center justify-center gap-2 p-3.5 text-white rounded-full font-bold text-[14px] border-none cursor-pointer transition-all hover:scale-[1.02] shadow-md bg-[#25D366] hover:bg-[#20bd5a]"
                      title="Commander directement via WhatsApp avec les articles pré-remplis"
                    >
                      <MessageCircle size={18} />
                      Commander via WhatsApp
                    </button>
                  </>
                )}

                <AuthModal
                  isOpen={authModalOpen}
                  onClose={() => setAuthModalOpen(false)}
                  onSuccess={() => setAuthModalOpen(false)}
                  reason="Connectez-vous pour valider votre commande"
                />

                {/* SebPay Payment Modal */}
                {paymentModalOpen && createdOrder && (
                  <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
                    <div className="bg-white dark:bg-[#161618] rounded-[28px] max-w-lg w-full p-5 sm:p-7 shadow-2xl border border-gray-100 dark:border-[#2C2C30] relative animate-in fade-in zoom-in-95 duration-200 my-auto">
                      {/* Close button */}
                      <button
                        onClick={() => setPaymentModalOpen(false)}
                        className="absolute top-5 right-5 w-9 h-9 rounded-full bg-gray-100 dark:bg-[#222226] hover:bg-gray-200 dark:hover:bg-[#2C2C30] text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white flex items-center justify-center transition-colors"
                        aria-label="Fermer"
                      >
                        <X size={18} />
                      </button>

                      {/* Security pill & Title */}
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1 rounded-full w-fit mb-3 border border-emerald-200 dark:border-emerald-800/40">
                        <Shield size={13} className="shrink-0" />
                        <span>Paiement 100% sécurisé · SSL 256-bit</span>
                      </div>

                      <h3 className="font-['Barlow_Condensed',sans-serif] font-black text-2xl sm:text-3xl uppercase tracking-tight text-gray-900 dark:text-white mb-1">
                        Régler votre commande
                      </h3>

                      {/* Order & Total Recap Banner */}
                      <div className="bg-gradient-to-r from-gray-50 to-gray-100/70 dark:from-[#1E1E22] dark:to-[#25252A] rounded-2xl p-4 my-4 border border-gray-200/80 dark:border-[#2E2E34] flex items-center justify-between">
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                            Commande ChopChop
                          </div>
                          <div className="font-mono font-bold text-sm text-gray-900 dark:text-white mt-0.5">
                            #{createdOrder.orderNumber}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                            Total à payer
                          </div>
                          <div className="font-['Barlow_Condensed',sans-serif] font-black text-2xl text-[#E8181B] leading-none mt-0.5">
                            {finalTotal.toLocaleString("fr-FR")} <span className="text-sm font-bold text-gray-700 dark:text-gray-300">FCFA</span>
                          </div>
                        </div>
                      </div>

                      {/* Feedback banner */}
                      {paymentFeedback && (
                        <div className={`p-3.5 mb-4 rounded-2xl text-xs font-semibold flex items-start gap-2.5 ${
                          paymentFeedback.includes('échec') || paymentFeedback.includes('Erreur') || paymentFeedback.includes('refusé')
                            ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 border border-red-200 dark:border-red-900/50'
                            : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50'
                        }`}>
                          <div className="w-2 h-2 rounded-full bg-current mt-1 shrink-0 animate-ping" />
                          <div className="flex-1">{paymentFeedback}</div>
                        </div>
                      )}

                      {/* Provider External Link if applicable (e.g. Wave / 3D-Secure) */}
                      {providerLink && (
                        <a
                          href={providerLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 w-full py-3 mb-4 text-center font-bold text-xs sm:text-sm bg-[#1DC3F4] hover:bg-[#18a8d2] text-white rounded-2xl shadow-md transition-colors"
                        >
                          <ExternalLink size={16} />
                          <span>Ouvrir l&apos;application pour valider ({selectedPaymentMethod})</span>
                        </a>
                      )}

                      {/* Payment Method Grid */}
                      <div className="space-y-2 mb-4">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                          Sélectionnez le moyen de paiement
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {[
                            {
                              id: 'MTN_MONEY',
                              label: 'MTN MoMo',
                              country: 'BJ · CI',
                              color: '#FFCC00',
                              badgeBg: 'bg-[#FFCC00] text-black',
                              icon: '📱',
                            },
                            {
                              id: 'MOOV_MONEY',
                              label: 'Moov Money',
                              country: 'BJ · CI · TG',
                              color: '#005BAC',
                              badgeBg: 'bg-[#005BAC] text-white',
                              icon: '📱',
                            },
                            {
                              id: 'CELTIIS_MONEY',
                              label: 'Celtiis Cash',
                              country: 'Bénin',
                              color: '#008444',
                              badgeBg: 'bg-[#008444] text-white',
                              icon: '📱',
                            },
                            {
                              id: 'WAVE',
                              label: 'Wave',
                              country: 'SN · CI',
                              color: '#1DC3F4',
                              badgeBg: 'bg-[#1DC3F4] text-white',
                              icon: '🌊',
                            },
                            {
                              id: 'ORANGE_MONEY',
                              label: 'Orange Money',
                              country: 'CI · SN',
                              color: '#FF7900',
                              badgeBg: 'bg-[#FF7900] text-white',
                              icon: '📱',
                            },
                            {
                              id: 'CARD',
                              label: 'Carte Bancaire',
                              country: 'Visa / MC',
                              color: '#2563EB',
                              badgeBg: 'bg-[#2563EB] text-white',
                              icon: '💳',
                            },
                            {
                              id: 'CASH',
                              label: 'Espèces',
                              country: 'À la livraison',
                              color: '#16A34A',
                              badgeBg: 'bg-[#16A34A] text-white',
                              icon: '💵',
                            },
                          ].map((m) => {
                            const isSelected = selectedPaymentMethod === m.id;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setSelectedPaymentMethod(m.id as any)}
                                className={`relative p-3 rounded-2xl border-2 text-left transition-all duration-150 flex flex-col justify-between min-h-[64px] ${
                                  isSelected
                                    ? 'border-[#E8181B] bg-red-50/60 dark:bg-red-950/30 text-gray-900 dark:text-white shadow-sm ring-2 ring-[#E8181B]/20'
                                    : 'border-gray-200/90 dark:border-[#2C2C30] hover:border-gray-300 dark:hover:border-[#3C3C40] bg-gray-50/50 dark:bg-[#1E1E22]/50 text-gray-700 dark:text-gray-300'
                                }`}
                              >
                                {isSelected && (
                                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#E8181B] text-white flex items-center justify-center">
                                    <Check size={10} strokeWidth={3} />
                                  </div>
                                )}
                                <div className="flex items-center gap-1.5">
                                  <span className="text-base leading-none">{m.icon}</span>
                                  <span className="font-bold text-xs truncate">{m.label}</span>
                                </div>
                                <div className="text-[10px] text-gray-500 dark:text-gray-400 font-medium truncate mt-1">
                                  {m.country}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Smart Phone Field or Method Guidance */}
                      {selectedPaymentMethod === 'CASH' ? (
                        <div className="p-4 mb-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                          <Banknote size={18} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-bold mb-0.5">Paiement en espèces à la livraison / réception</div>
                            <div className="text-[11px] text-amber-800/90 dark:text-amber-300/80">
                              Vous réglerez la somme exacte de <strong>{finalTotal.toLocaleString("fr-FR")} FCFA</strong> directement au livreur ou au comptoir.
                            </div>
                          </div>
                        </div>
                      ) : selectedPaymentMethod === 'CARD' ? (
                        <div className="p-4 mb-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/40 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2.5">
                          <CreditCard size={18} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-bold mb-0.5">Paiement sécurisé par Carte Bancaire</div>
                            <div className="text-[11px] text-blue-800/90 dark:text-blue-300/80">
                              Cartes Visa, Mastercard acceptées via la passerelle certifiée PCI-DSS SebPay.
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="mb-4">
                          <PaymentPhoneInput
                            value={paymentPhone}
                            defaultCountryCode={
                              restaurant?.city?.toLowerCase().includes("abidjan") ? "CI" : "BJ"
                            }
                            selectedMethod={selectedPaymentMethod}
                            onSelectMethod={(m) => setSelectedPaymentMethod(m as any)}
                            onChange={(data) => {
                              setPaymentPhone(data.fullNumber);
                            }}
                          />
                        </div>
                      )}

                      {/* CTA Buttons */}
                      <div className="space-y-2.5 mt-5">
                        <button
                          onClick={handleConfirmPayment}
                          disabled={paymentLoading || pollingActive}
                          className="w-full py-4 text-white rounded-2xl font-black text-sm uppercase tracking-wider shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                          style={{
                            backgroundColor: '#E8181B',
                            boxShadow: '0 8px 24px rgba(232,24,27,0.3)',
                          }}
                        >
                          {paymentLoading || pollingActive ? (
                            <>
                              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              <span>
                                {pollingActive
                                  ? "Validation en cours sur votre téléphone..."
                                  : "Connexion sécurisée en cours..."}
                              </span>
                            </>
                          ) : selectedPaymentMethod === 'CASH' ? (
                            `Confirmer la commande (${finalTotal.toLocaleString("fr-FR")} FCFA)`
                          ) : (
                            `Payer ${finalTotal.toLocaleString("fr-FR")} FCFA`
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setPaymentModalOpen(false);
                            clearCart();
                            router.push('/compte/commandes');
                          }}
                          className="w-full py-3 bg-gray-100 hover:bg-gray-200 dark:bg-[#222226] dark:hover:bg-[#2C2C30] text-gray-700 dark:text-gray-300 rounded-2xl font-bold text-xs transition-colors flex items-center justify-center gap-2"
                        >
                          <span>📊 Suivre la commande sur mon espace client</span>
                        </button>
                      </div>

                      <div className="text-[11px] text-gray-400 dark:text-gray-500 text-center mt-4 flex items-center justify-center gap-1.5">
                        <Shield size={12} className="text-emerald-500" />
                        <span>Transactions protégées et chiffrées de bout en bout · ChopChop</span>
                      </div>
                    </div>
                  </div>
                )}

                <p className="text-[12px] text-gray-500 dark:text-gray-400 text-center mt-3">
                  🔒 Paiement sécurisé · Mobile Money · Carte
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      <AddressPickerModal
        isOpen={mapPickerOpen}
        onClose={() => setMapPickerOpen(false)}
        initialAddress={deliveryAddress}
        initialLat={deliveryLat || restaurant?.latitude || 6.3654}
        initialLng={deliveryLng || restaurant?.longitude || 2.4183}
        onSelectAddress={(loc) => {
          setDeliveryAddress(loc.address);
          setDeliveryLat(loc.lat);
          setDeliveryLng(loc.lng);
        }}
      />
    </main>
  );
}
