"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Plus, Star, Clock, Search, SlidersHorizontal } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { api } from "@/lib/api";

export default function MenuPageContent() {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("popular");
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    api.get<any[]>("/restaurants")
      .then(data => {
        setRestaurants(data);
        if (data.length > 0) {
          setSelectedSlug(data[0].slug);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError("Impossible de charger les restaurants.");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!selectedSlug) return;
    setLoadingMenu(true);
    setError(null);
    api.get<any>(`/restaurants/${selectedSlug}`)
      .then(data => {
        setRestaurant(data);
        setActiveCategory("all");
        setLoadingMenu(false);
      })
      .catch(err => {
        console.error(err);
        setError("Impossible de charger le menu.");
        setLoadingMenu(false);
      });
  }, [selectedSlug]);

  const categories = restaurant?.categories || [];
  const allProducts = categories.flatMap((c: any) => c.products || []);
  const categoryList = [
    { id: "all", label: "Tout", icon: "🍽️" },
    ...categories.map((c: any) => ({ id: c.id, label: c.name, icon: c.icon || "📦" })),
  ];

  const filtered = allProducts.filter((p: any) => {
    const matchCat = activeCategory === "all" || p.categoryId === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  }).sort((a: any, b: any) => {
    if (sortBy === "price-asc") return a.basePrice - b.basePrice;
    if (sortBy === "price-desc") return b.basePrice - a.basePrice;
    const aRating = a.reviews?.length ? a.reviews.reduce((s: number, r: any) => s + r.rating, 0) / a.reviews.length : 0;
    const bRating = b.reviews?.length ? b.reviews.reduce((s: number, r: any) => s + r.rating, 0) / b.reviews.length : 0;
    if (sortBy === "rating") return bRating - aRating;
    return 0;
  });

  if (loading) {
    return (
      <section className="px-6 pt-10 pb-20">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-br from-[#E8181B] via-[#C41114] to-[#FF6B35] rounded-3xl py-16 px-12 mb-10 text-center">
            <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4" />
            <p className="text-white/85 text-base font-inter">Chargement des restaurants...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error && restaurants.length === 0) {
    return (
      <section className="px-6 pt-10 pb-20">
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-br from-[#E8181B] via-[#C41114] to-[#FF6B35] rounded-3xl py-16 px-12 mb-10 text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="font-['Barlow_Condensed'] font-black text-[clamp(28px,4vw,40px)] text-white uppercase mb-2">Erreur</h2>
            <p className="text-white/85 text-base font-inter">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  const totalProducts = restaurant ? categories.reduce((s: number, c: any) => s + (c.products?.length || 0), 0) : 0;

  return (
    <section className="px-6 pt-10 pb-20">
      <div className="max-w-7xl mx-auto">
        {/* Hero banner */}
        <div className="bg-gradient-to-br from-[#E8181B] via-[#C41114] to-[#FF6B35] rounded-3xl py-10 px-12 mb-10 relative overflow-hidden">
          <div className="absolute -top-[60px] -right-[60px] w-[250px] h-[250px] rounded-full border-2 border-white/10" />
          <h1 className="font-['Barlow_Condensed'] font-black text-[clamp(40px,6vw,64px)] text-white uppercase tracking-tight mb-2 leading-none">
            NOTRE <span className="text-white/70">MENU</span>
          </h1>
          <p className="text-white/85 text-base font-inter m-0 mb-4">
            {restaurant ? `${restaurant.name} • ${totalProducts} plats disponibles` : "Chargement..."}
          </p>
          {/* Restaurant selector */}
          <div className="flex flex-wrap gap-2">
            {restaurants.map((r: any) => (
              <button
                key={r.slug}
                onClick={() => setSelectedSlug(r.slug)}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                  selectedSlug === r.slug
                    ? "bg-white text-[#E8181B] shadow-lg"
                    : "bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm"
                }`}
              >
                {r.name}
              </button>
            ))}
          </div>
        </div>

        {/* Search + Sort bar */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-7">
          <div className="flex-1 min-w-[200px] relative flex items-center">
            <Search
              size={18}
              className="absolute left-4 z-10 pointer-events-none text-gray-500 dark:text-gray-400"
            />
            <input
              id="menu-search-input"
              type="text"
              placeholder="Rechercher un plat..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full py-3 pr-4 pl-[46px] rounded-full border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] font-inter text-sm outline-none transition-colors box-border focus:border-[#E8181B] dark:focus:border-[#E8181B] text-[#1A1A1A] dark:text-white"
            />
          </div>
          <div className="flex items-center gap-2 max-sm:w-full">
            <SlidersHorizontal size={16} className="text-gray-500 dark:text-gray-400" />
            <select
              id="menu-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="py-3 px-4 rounded-full border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-[#1A1A1A] dark:text-white font-inter text-sm outline-none cursor-pointer max-w-[180px] max-sm:max-w-full max-sm:w-full focus:border-[#E8181B] dark:focus:border-[#E8181B] transition-colors"
            >
              <option value="popular">Populaires</option>
              <option value="rating">Mieux notés</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
            </select>
          </div>


        </div>

        {/* Category filters */}
        <div className="menu-categories flex gap-2.5 overflow-x-auto pb-4 mb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [-webkit-overflow-scrolling:touch]">
          {categoryList.map((cat: any) => (
            <button
              key={cat.id}
              id={`menu-cat-${cat.id}`}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 py-2.5 px-4 rounded-full border-2 cursor-pointer transition-all whitespace-nowrap font-inter text-[13px] font-semibold ${
                activeCategory === cat.id
                  ? "border-[#E8181B] bg-[#E8181B] text-white shadow-[0_4px_12px_rgba(232,24,27,0.3)]"
                  : "border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 shadow-none"
              }`}
            >
              <span className="text-lg">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results count */}
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 font-inter">
          {filtered.length} plat{filtered.length > 1 ? "s" : ""} trouvé{filtered.length > 1 ? "s" : ""}
        </p>

        {/* Loading overlay for menu */}
      {loadingMenu && (
        <div className="flex justify-center py-12">
          <div className="w-10 h-10 border-4 border-gray-200 rounded-full animate-spin border-t-[#E8181B]" />
        </div>
      )}

      {!loadingMenu && error && (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">⚠️</div>
          <h3 className="font-['Barlow_Condensed'] text-[28px] text-[#1A1A1A] dark:text-white m-0 mb-2">Erreur de chargement</h3>
          <p className="text-gray-500 dark:text-gray-400 font-inter">{error}</p>
        </div>
      )}

      {!loadingMenu && !error && filtered.length > 0 && (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6">
        {filtered.map((product: any) => {
          const avgRating = product.reviews?.length > 0
            ? (product.reviews.reduce((s: number, r: any) => s + r.rating, 0) / product.reviews.length).toFixed(1)
            : null;
          const prepTime = product.preparationTimeMinutes ? `${product.preparationTimeMinutes} min` : null;
          const tags: string[] = product.tags || [];
          const imageUrl = product.imageUrl || "/hero_burger_1783116934740.jpg";

          return (
            <div key={product.id} className="card bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] overflow-hidden flex flex-col">
              <div className="relative h-[200px] overflow-hidden rounded-t-2xl shrink-0">
                <Image
                  src={imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
                {tags.slice(0, 2).map((tag: string) => (
                  <span
                    key={tag}
                    className="absolute top-2.5 left-2.5 bg-[#E8181B] text-white text-[11px] font-bold py-[3px] px-2 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="p-4 flex flex-col gap-2 flex-1">
                <div className="flex items-center gap-1.5">
                  <Star size={13} className="text-[#F59E0B] fill-[#F59E0B]" />
                  <span className="text-[13px] font-semibold text-[#1A1A1A] dark:text-white">{avgRating || "—"}</span>
                  {prepTime && (
                    <>
                      <span className="text-gray-200 dark:text-gray-700">·</span>
                      <Clock size={12} className="text-gray-500 dark:text-gray-400" />
                      <span className="text-[12px] text-gray-500 dark:text-gray-400">{prepTime}</span>
                    </>
                  )}
                </div>
                <h3 className="font-['Barlow_Condensed'] font-bold text-[19px] text-[#1A1A1A] dark:text-white m-0">
                  {product.name}
                </h3>
                <p className="text-[13px] text-gray-500 dark:text-gray-400 m-0 leading-relaxed flex-1">
                  {product.description}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <span className="font-['Barlow_Condensed'] font-extrabold text-[22px] text-[#1A1A1A] dark:text-white">
                      {Number(product.basePrice).toLocaleString("fr-FR")}
                    </span>
                    <span className="text-[12px] text-gray-500 dark:text-gray-400 ml-0.5">FCFA</span>
                  </div>
                  <button
                    id={`menu-add-${product.id}`}
                    onClick={() => addItem({ id: product.id, name: product.name, price: Number(product.basePrice), image: imageUrl, qty: 1 })}
                    className="w-[38px] h-[38px] rounded-full bg-[#E8181B] border-none flex items-center justify-center cursor-pointer shadow-[0_4px_12px_rgba(232,24,27,0.3)] transition-transform hover:scale-110 shrink-0"
                  >
                    <Plus size={18} color="white" strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {!loadingMenu && !error && filtered.length === 0 && restaurant && (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="font-['Barlow_Condensed'] text-[28px] text-[#1A1A1A] dark:text-white m-0 mb-2">
            Aucun plat trouvé
          </h3>
          <p className="text-gray-500 dark:text-gray-400 font-inter">
            Essayez un autre terme de recherche ou une autre catégorie.
          </p>
        </div>
      )}
      </div>
    </section>
  );
}
