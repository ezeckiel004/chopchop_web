"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingCart, Plus, Minus, ChevronLeft, ChevronRight, MessageSquare } from "lucide-react";
import { API_URL } from "@/store/auth";
import { useCartStore } from "@/store/cart";

export default function ItemDetailClient({ slug, itemId }: { slug: string, itemId: string }) {
  const [restaurant, setRestaurant] = useState<any>(null);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);
  
  const cartStore = useCartStore();
  const cartItem = cartStore.items.find((i) => i.id === itemId);

  useEffect(() => {
    fetch(`${API_URL}/restaurants/${slug}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        setRestaurant(data);
        if (data && data.categories) {
          const allProducts = data.categories.flatMap((c: any) => c.products) || [];
          const found = allProducts.find((p: any) => p.id === itemId);
          setProduct(found);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [slug, itemId]);

  // Sync local note with cart item note
  useEffect(() => {
    if (cartItem?.note !== undefined) {
      setNote(cartItem.note);
    }
  }, [cartItem?.note]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex justify-center items-center">
        <div className="w-16 h-16 border-4 border-gray-200 rounded-full animate-spin border-t-theme" style={{ borderTopColor: 'var(--theme-primary, #E8181B)' }}></div>
      </div>
    );
  }

  if (!restaurant || !product) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex flex-col justify-center items-center p-5 text-center">
        <div className="text-8xl mb-6">🤷‍♂️</div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Produit Introuvable</h1>
        <Link href={`/${slug}`} className="px-6 py-3 bg-gray-900 dark:bg-gray-800 text-white rounded-xl">
          <ArrowLeft className="mr-2 w-5 h-5 inline" /> Retour au menu
        </Link>
      </div>
    );
  }

  const themeColor = restaurant.settings?.themeColor || "#E8181B";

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
    if (note) {
      cartStore.updateNote(product.id, note);
    }
  };

  const handleNoteChange = (val: string) => {
    setNote(val);
    if (cartItem) {
      cartStore.updateNote(product.id, val);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-[#111111]" style={{ '--theme-primary': themeColor } as any}>
      <nav className="bg-white dark:bg-[#1A1A1A] p-4 flex items-center justify-between shadow-sm sticky top-0 z-50">
        <Link href={`/${slug}`} className="w-10 h-10 bg-gray-100 dark:bg-[#2D2D2D] hover:bg-gray-200 dark:hover:bg-[#3D3D3D] transition-colors text-gray-900 dark:text-white rounded-full flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="font-bold text-gray-900 dark:text-white">{restaurant.name}</div>
        <Link href={`/${slug}/panier`} className="relative p-2 text-gray-900 dark:text-white hover:text-theme transition-colors">
          <ShoppingCart className="w-6 h-6" />
          {cartStore.items.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-theme text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full" style={{ backgroundColor: themeColor }}>
              {cartStore.items.reduce((acc, i) => acc + i.qty, 0)}
            </span>
          )}
        </Link>
      </nav>

      <div className="w-full max-w-4xl mx-auto bg-white dark:bg-[#1A1A1A] min-h-[calc(100vh-72px)] shadow-2xl flex flex-col relative md:mt-8 md:rounded-t-3xl md:overflow-hidden md:min-h-fit md:pb-8">
        <div className="relative h-80 md:h-[500px] bg-gray-100 dark:bg-black w-full overflow-hidden flex items-center justify-center group">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
          ) : (
            <div className="text-gray-400">Pas d'image</div>
          )}
          
          {/* Simple overlay slider controls to mimic a slide (even for 1 image) */}
          <div className="absolute inset-y-0 left-0 flex items-center px-4">
             <button className="w-12 h-12 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/70 transition opacity-0 group-hover:opacity-100"><ChevronLeft className="w-6 h-6" /></button>
          </div>
          <div className="absolute inset-y-0 right-0 flex items-center px-4">
             <button className="w-12 h-12 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/70 transition opacity-0 group-hover:opacity-100"><ChevronRight className="w-6 h-6" /></button>
          </div>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
             <div className="w-2.5 h-2.5 rounded-full bg-white shadow-md"></div>
          </div>
        </div>
        
        <div className="p-8 flex-1 flex flex-col">
          <div className="flex justify-between items-start gap-4 mb-4">
            <h1 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white leading-tight">{product.name}</h1>
            <span className="text-2xl md:text-4xl font-black shrink-0" style={{ color: themeColor }}>{product.basePrice} FCFA</span>
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 leading-relaxed mb-8 flex-1">{product.description}</p>
          )}

          {/* Instructions de commande */}
          <div className="mb-8">
            <button
              onClick={() => setNoteOpen(!noteOpen)}
              className="flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors mb-3 group"
            >
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center border-2 border-gray-200 dark:border-[#2D2D2D] group-hover:border-gray-400 dark:group-hover:border-gray-500 transition-colors"
                style={noteOpen ? { borderColor: themeColor, color: themeColor } : {}}
              >
                <MessageSquare className="w-3.5 h-3.5" />
              </span>
              {noteOpen ? "Masquer les instructions" : "Ajouter des instructions spéciales"}
              {note && !noteOpen && (
                <span className="ml-1 px-2 py-0.5 text-xs rounded-full text-white font-bold" style={{ backgroundColor: themeColor }}>
                  1 note
                </span>
              )}
            </button>

            {noteOpen && (
              <div className="animate-in slide-in-from-top-2 duration-200">
                <div className="relative">
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => handleNoteChange(e.target.value)}
                    placeholder="Ex: sans oignons, bien cuit, sauce à part, allergie aux arachides..."
                    className="w-full px-4 py-3.5 pr-14 rounded-2xl border-2 border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-base focus:outline-none focus:ring-4 transition-all resize-none"
                    style={{ borderColor: note ? themeColor : undefined, '--tw-ring-color': `${themeColor}20` } as any}
                    onFocus={(e) => { e.currentTarget.style.borderColor = themeColor; }}
                    onBlur={(e) => { if (!note) e.currentTarget.style.borderColor = ''; }}
                  />
                  <span className="absolute bottom-3 right-4 text-xs text-gray-400 dark:text-gray-500">
                    {note.length}/200
                  </span>
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5 ml-1">
                  💡 Ces instructions seront transmises directement au cuisinier.
                </p>
              </div>
            )}
          </div>
          
          <div className="mt-auto pt-8 border-t border-gray-100 dark:border-[#2D2D2D]">
            {!cartItem ? (
              <button 
                onClick={handleAddToCart}
                className="w-full py-5 text-white font-black text-xl rounded-2xl transition-all shadow-lg hover:brightness-110 flex justify-center items-center gap-3 hover:-translate-y-1"
                style={{ backgroundColor: themeColor, boxShadow: `0 15px 30px -10px ${themeColor}80` }}
              >
                <ShoppingCart className="w-7 h-7" /> Ajouter au panier
              </button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-2xl shadow-lg" style={{ backgroundColor: themeColor }}>
                  <button 
                    onClick={() => cartStore.updateQty(product.id, cartItem.qty - 1)}
                    className="w-16 h-16 flex items-center justify-center hover:bg-black/20 rounded-xl transition-colors text-white"
                  >
                    <Minus className="w-8 h-8" />
                  </button>
                  <span className="font-black text-3xl text-white">{cartItem.qty}</span>
                  <button 
                    onClick={() => cartStore.updateQty(product.id, cartItem.qty + 1)}
                    className="w-16 h-16 flex items-center justify-center hover:bg-black/20 rounded-xl transition-colors text-white"
                  >
                    <Plus className="w-8 h-8" />
                  </button>
                </div>
                {cartItem.note && !noteOpen && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 italic px-1">
                    📝 Note : <span className="text-gray-700 dark:text-gray-300 not-italic">{cartItem.note}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
