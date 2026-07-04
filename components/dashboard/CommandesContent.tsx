"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Search,
  Bell,
  Heart,
  User,
  Plus,
  Minus,
  Trash2,
  Star,
  Clock,
  ChevronDown,
  Menu as MenuIcon,
  X
} from "lucide-react";

// --- DATA ---
const categories = [
  { id: "all", label: "Tout", icon: "🍽️" },
  { id: "burgers", label: "Burgers", icon: "🍔" },
  { id: "jollof", label: "Jollof", icon: "🍛" },
  { id: "brochettes", label: "Suya", icon: "🥩" },
  { id: "plantains", label: "Alloco", icon: "🍌" },
  { id: "desserts", label: "Desserts", icon: "🍩" },
  { id: "boissons", label: "Boissons", icon: "🥤" },
];

const products = [
  { id: "1", name: "Burger Diallo Spécial", category: "burgers", price: 3500, rating: 4.9, prepTime: "15 min", image: "/hero_burger_1783116934740.jpg", tags: ["BURGER", "BŒUF"] },
  { id: "2", name: "Jollof Rice Royal", category: "jollof", price: 2800, rating: 4.8, prepTime: "20 min", image: "/food_plate1_1783116969107.jpg", tags: ["RIZ", "POULET"] },
  { id: "3", name: "Alloco Croustillant", category: "plantains", price: 1500, rating: 4.7, prepTime: "10 min", image: "/food_plate2_1783117008418.jpg", tags: ["VÉGÉ", "FRIT"] },
  { id: "4", name: "Suya Royale", category: "brochettes", price: 4200, rating: 5.0, prepTime: "25 min", image: "/food_plate3_1783117052655.jpg", tags: ["BŒUF", "ÉPICÉ"] },
  { id: "5", name: "Puff Puff Maison", category: "desserts", price: 1200, rating: 4.6, prepTime: "10 min", image: "/food_plate4_1783117192682.jpg", tags: ["SUCRÉ", "MAISON"] },
  { id: "6", name: "Bowl Tropical", category: "desserts", price: 2200, rating: 4.8, prepTime: "5 min", image: "/food_plate5_1783117621160.jpg", tags: ["FRAIS", "SAIN"] },
  { id: "7", name: "Pepper Soup", category: "brochettes", price: 3800, rating: 4.9, prepTime: "20 min", image: "/food_plate6_1783118028352.jpg", tags: ["ÉPICÉ", "SOUPE"] },
  { id: "8", name: "Double Cheese", category: "burgers", price: 4800, rating: 4.7, prepTime: "15 min", image: "/hero_burger_1783116934740.jpg", tags: ["BURGER", "XL"] },
];

interface OrderItem {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
}

const STATUS_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  pending: { bg: "bg-amber-100", text: "text-amber-600", label: "En attente" },
  preparing: { bg: "bg-blue-100", text: "text-blue-600", label: "En préparation" },
  ready: { bg: "bg-emerald-100", text: "text-emerald-600", label: "Prêt" },
  delivered: { bg: "bg-gray-100 dark:bg-[#2D2D2D]", text: "text-gray-600 dark:text-gray-400", label: "Livré" },
};

export default function CommandesContent() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [orderMode, setOrderMode] = useState<"sur-place" | "emporter">("sur-place");
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orderStatus, setOrderStatus] = useState("pending");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [mobileCartOpen, setMobileCartOpen] = useState(false);

  const filtered = products.filter((p) => {
    const matchCat = activeCategory === "all" || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const newFav = new Set(prev);
      if (newFav.has(id)) newFav.delete(id);
      else newFav.add(id);
      return newFav;
    });
  };

  const addToOrder = (product: typeof products[0]) => {
    setOrderItems((items) => {
      const existing = items.find((i) => i.id === product.id);
      if (existing) return items.map((i) => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...items, { id: product.id, name: product.name, price: product.price, image: product.image, qty: 1 }];
    });
  };

  const updateQty = (id: string, qty: number) => {
    if (qty <= 0) {
      setOrderItems((items) => items.filter((i) => i.id !== id));
    } else {
      setOrderItems((items) => items.map((i) => i.id === id ? { ...i, qty } : i));
    }
  };

  const confirmOrder = () => {
    if (orderItems.length === 0) return;
    alert("Commande confirmée !");
    setOrderItems([]);
    setOrderStatus("pending");
    setMobileCartOpen(false);
  };

  const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = orderItems.length > 0 ? 600 : 0;
  const tax = Math.floor(subtotal * 0.05);
  const total = subtotal - discount + tax;

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white font-sans">
      {/* Center area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="px-6 py-4 bg-white dark:bg-[#1A1A1A] border-b border-gray-200 dark:border-[#2D2D2D] flex justify-between items-center gap-4 sticky top-0 z-10 shadow-sm">
          <div className="flex-1 lg:flex-none">
            <h1 className="font-extrabold text-2xl lg:text-3xl uppercase text-gray-900 dark:text-white tracking-tight leading-none font-['Barlow_Condensed',_sans-serif]">
              Prise de commande
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 hidden sm:block">
              Sélectionnez les plats pour la table 12
            </p>
          </div>

          <div className="relative flex-1 max-w-md hidden sm:block">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              id="dash-search-input"
              type="text"
              placeholder="Rechercher un plat..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-full border-2 border-gray-100 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-sm focus:outline-none focus:border-red-500 focus:bg-white dark:bg-[#1A1A1A] transition-all shadow-inner"
            />
          </div>

          <div className="flex items-center gap-3">
            <button className="w-10 h-10 rounded-full bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] flex items-center justify-center relative hover:bg-gray-100 dark:bg-[#2D2D2D] transition-colors">
              <Bell size={18} className="text-gray-600 dark:text-gray-400" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white" />
            </button>
            <button className="w-10 h-10 rounded-full bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#2D2D2D] flex items-center justify-center hover:bg-gray-100 dark:bg-[#2D2D2D] transition-colors hidden sm:flex">
              <Heart size={18} className="text-gray-600 dark:text-gray-400" />
            </button>
            <button className="w-10 h-10 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center shadow-md shadow-red-500/30 hover:scale-105 transition-transform">
              <User size={18} className="text-white" />
            </button>
            
            {/* Mobile cart toggle */}
            <button 
              className="lg:hidden w-10 h-10 rounded-full bg-red-50 border border-red-100 flex items-center justify-center text-red-600 relative"
              onClick={() => setMobileCartOpen(true)}
            >
              <MenuIcon size={18} />
              {orderItems.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center border-2 border-white">
                  {orderItems.reduce((acc, i) => acc + i.qty, 0)}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <div className="p-4 bg-white dark:bg-[#1A1A1A] border-b border-gray-200 dark:border-[#2D2D2D] sm:hidden">
            <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Rechercher un plat..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2 rounded-full border-2 border-gray-100 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-sm focus:outline-none focus:border-red-500 focus:bg-white dark:bg-[#1A1A1A] transition-all"
            />
          </div>
        </div>

        {/* Category filters */}
        <div className="px-6 py-4 bg-white dark:bg-[#1A1A1A] border-b border-gray-200 dark:border-[#2D2D2D] flex gap-3 overflow-x-auto no-scrollbar shadow-sm z-0">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 whitespace-nowrap text-sm font-semibold transition-all ${
                activeCategory === cat.id
                  ? "border-red-600 bg-red-600 text-white shadow-md shadow-red-500/20"
                  : "border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-400 hover:border-gray-200 dark:border-[#2D2D2D] hover:bg-gray-50 dark:bg-[#111111]"
              }`}
            >
              <span className="text-lg">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {/* Products grid */}
        <div className="flex-1 overflow-auto p-6 bg-gray-50 dark:bg-[#111111]/50">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-bold text-lg text-gray-900 dark:text-white">Plats disponibles</h2>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400 bg-white dark:bg-[#1A1A1A] px-3 py-1 rounded-full border border-gray-200 dark:border-[#2D2D2D] shadow-sm">
              {filtered.length} résultats
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
            {filtered.map((product) => (
              <div
                key={product.id}
                onClick={() => addToOrder(product)}
                className="group bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-2 border-transparent hover:border-red-500/20 cursor-pointer flex flex-col"
              >
                {/* Image */}
                <div className="relative h-40 w-full overflow-hidden bg-gray-100 dark:bg-[#2D2D2D]">
                  <Image src={product.image} alt={product.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                  {/* Favorite */}
                  <button
                    onClick={(e) => toggleFavorite(product.id, e)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white dark:bg-[#1A1A1A]/90 backdrop-blur-sm flex items-center justify-center hover:bg-white dark:bg-[#1A1A1A] hover:scale-110 transition-all shadow-sm z-10"
                  >
                    <Heart size={14} className={favorites.has(product.id) ? "fill-red-500 text-red-500" : "text-gray-400"} />
                  </button>
                </div>

                {/* Info */}
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex gap-1.5 flex-wrap mb-2">
                    {product.tags.map((tag) => (
                      <span key={tag} className="text-[10px] font-bold text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-[#2D2D2D] px-2 py-0.5 rounded uppercase tracking-wide">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1 leading-tight font-['Barlow_Condensed',_sans-serif]">
                    {product.name}
                  </h3>

                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex items-center gap-1">
                      <Star size={12} className="fill-amber-400 text-amber-400" />
                      <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{product.rating}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={12} className="text-gray-400" />
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{product.prepTime}</span>
                    </div>
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-2 border-t border-gray-100 dark:border-[#2D2D2D]">
                    <div className="flex items-baseline gap-1">
                      <span className="font-extrabold text-xl text-gray-900 dark:text-white font-['Barlow_Condensed',_sans-serif]">
                        {product.price.toLocaleString("fr-FR")}
                      </span>
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">FCFA</span>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); addToOrder(product); }}
                      className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors shadow-sm"
                    >
                      <Plus size={16} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - Current order (Desktop) / Slide-over (Mobile) */}
      <div className={`
        fixed inset-0 z-50 lg:relative lg:z-auto bg-black/50 lg:bg-transparent transition-opacity duration-300
        ${mobileCartOpen ? "opacity-100" : "opacity-0 pointer-events-none lg:opacity-100 lg:pointer-events-auto"}
      `}>
        <div className={`
          absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white dark:bg-[#1A1A1A] border-l border-gray-200 dark:border-[#2D2D2D] flex flex-col shadow-2xl lg:shadow-none transition-transform duration-300
          ${mobileCartOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"}
        `}>
          {/* Panel header */}
          <div className="p-5 border-b border-gray-100 dark:border-[#2D2D2D]">
            <div className="flex justify-between items-center mb-4 lg:hidden">
              <h2 className="font-bold text-xl font-['Barlow_Condensed',_sans-serif] uppercase">Panier</h2>
              <button onClick={() => setMobileCartOpen(false)} className="p-2 text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-[#2D2D2D] rounded-full hover:bg-gray-200 dark:bg-[#1A1A1A]">
                <X size={18} />
              </button>
            </div>

            {/* Order mode toggle */}
            <div className="flex p-1 bg-gray-100 dark:bg-[#2D2D2D] rounded-xl mb-5 border border-gray-200 dark:border-[#2D2D2D]/50">
              {(["sur-place", "emporter"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setOrderMode(mode)}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 shadow-sm ${
                    orderMode === mode
                      ? "bg-white dark:bg-[#1A1A1A] text-gray-900 dark:text-white border-gray-200 dark:border-[#2D2D2D]/50 shadow-sm"
                      : "bg-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:bg-[#111111]/50 border-transparent"
                  }`}
                >
                  {mode === "sur-place" ? "Sur place" : "À emporter"}
                </button>
              ))}
            </div>

            <div className="flex justify-between items-center bg-gray-50 dark:bg-[#111111] p-4 rounded-xl border border-gray-100 dark:border-[#2D2D2D]">
              <div>
                <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Commande</div>
                <div className="font-extrabold text-xl text-gray-900 dark:text-white font-['Barlow_Condensed',_sans-serif]">#STB0463</div>
              </div>
              <div className="text-right">
                <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Table</div>
                <div className="font-extrabold text-xl text-red-600 font-['Barlow_Condensed',_sans-serif]">12</div>
              </div>
            </div>

            {/* Status badge */}
            <div className="relative mt-4">
              <select
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value)}
                className={`w-full appearance-none pl-4 pr-10 py-2.5 rounded-xl border-2 text-sm font-bold cursor-pointer outline-none transition-colors ${STATUS_COLORS[orderStatus].bg} ${STATUS_COLORS[orderStatus].text} border-current/20 hover:border-current/30`}
              >
                {Object.entries(STATUS_COLORS).map(([key, val]) => (
                  <option key={key} value={key}>{val.label}</option>
                ))}
              </select>
              <ChevronDown size={16} className={`absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none ${STATUS_COLORS[orderStatus].text}`} />
            </div>
          </div>

          {/* Order items */}
          <div className="flex-1 overflow-auto p-5 scroll-smooth">
            <h3 className="font-bold text-xs text-gray-400 uppercase tracking-widest mb-4">
              Articles ({orderItems.reduce((sum, item) => sum + item.qty, 0)})
            </h3>

            {orderItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-20 h-20 bg-gray-50 dark:bg-[#111111] rounded-full flex items-center justify-center mb-4 border-2 border-dashed border-gray-200 dark:border-[#2D2D2D]">
                  <span className="text-3xl opacity-50">🛒</span>
                </div>
                <p className="font-semibold text-gray-500 dark:text-gray-400">Panier vide</p>
                <p className="text-xs text-gray-400 mt-1 max-w-[200px]">Sélectionnez des plats pour commencer la commande</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {orderItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#2D2D2D] rounded-xl shadow-sm hover:border-gray-200 dark:border-[#2D2D2D] transition-colors group">
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-gray-100 dark:bg-[#2D2D2D] border border-gray-100 dark:border-[#2D2D2D]">
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-gray-900 dark:text-white truncate pr-2">{item.name}</div>
                      <div className="font-extrabold text-red-600 font-['Barlow_Condensed',_sans-serif] text-[15px]">
                        {(item.price * item.qty).toLocaleString("fr-FR")} F
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2">
                      <button
                        onClick={() => updateQty(item.id, 0)}
                        className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-md transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                      <div className="flex items-center gap-2 bg-gray-50 dark:bg-[#111111] rounded-lg p-1 border border-gray-200 dark:border-[#2D2D2D]/50">
                        <button
                          onClick={() => updateQty(item.id, item.qty - 1)}
                          className="w-6 h-6 rounded-md bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] flex items-center justify-center text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:border-[#2D2D2D] hover:text-gray-900 dark:text-white transition-colors shadow-sm"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="font-bold text-sm w-4 text-center">{item.qty}</span>
                        <button
                          onClick={() => updateQty(item.id, item.qty + 1)}
                          className="w-6 h-6 rounded-md bg-red-600 border border-red-600 flex items-center justify-center text-white hover:bg-red-700 transition-colors shadow-sm"
                        >
                          <Plus size={12} strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Panel footer - totals */}
          {orderItems.length > 0 && (
            <div className="p-5 bg-white dark:bg-[#1A1A1A] border-t border-gray-100 dark:border-[#2D2D2D] shadow-[0_-10px_30px_rgba(0,0,0,0.03)] z-10">
              <div className="flex flex-col gap-2.5 mb-5">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Sous-total</span>
                  <span className="font-bold text-gray-900 dark:text-white">{subtotal.toLocaleString("fr-FR")} F</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 dark:text-gray-400 font-medium">Réduction</span>
                    <span className="font-bold text-emerald-500">-{discount.toLocaleString("fr-FR")} F</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">Taxes (5%)</span>
                  <span className="font-bold text-gray-900 dark:text-white">{tax.toLocaleString("fr-FR")} F</span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-[#2D2D2D] mt-1">
                  <span className="font-bold text-gray-900 dark:text-white">Total</span>
                  <span className="font-extrabold text-2xl text-red-600 font-['Barlow_Condensed',_sans-serif]">
                    {total.toLocaleString("fr-FR")} F
                  </span>
                </div>
              </div>

              <button
                onClick={confirmOrder}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-bold text-[15px] hover:shadow-lg hover:shadow-red-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2"
              >
                Confirmer la commande
                <span className="bg-white dark:bg-[#1A1A1A]/20 px-2 py-0.5 rounded text-xs ml-1">
                  {orderItems.reduce((s, i) => s + i.qty, 0)} arts
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
