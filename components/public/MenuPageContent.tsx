"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Star, Clock, Search, SlidersHorizontal } from "lucide-react";
import { useCartStore } from "@/store/cart";

const categories = [
  { id: "all", label: "Tout", icon: "🍽️" },
  { id: "burgers", label: "Burgers", icon: "🍔" },
  { id: "jollof", label: "Jollof", icon: "🍛" },
  { id: "brochettes", label: "Suya", icon: "🥩" },
  { id: "plantains", label: "Alloco", icon: "🍌" },
  { id: "desserts", label: "Desserts", icon: "🍩" },
  { id: "boissons", label: "Boissons", icon: "🥤" },
];

const allProducts = [
  { id: "1", name: "Burger Diallo Spécial", category: "burgers", price: 3500, rating: 4.9, prepTime: "15-20 min", image: "/hero_burger_1783116934740.jpg", tags: ["Best seller"], description: "Steak bœuf 180g, cheddar fondu, salade, tomates, sauce maison" },
  { id: "2", name: "Jollof Rice Royal", category: "jollof", price: 2800, rating: 4.8, prepTime: "20-25 min", image: "/food_plate1_1783116969107.jpg", tags: ["Traditionnel"], description: "Riz jollof sauce tomate avec poulet grillé et légumes sautés" },
  { id: "3", name: "Alloco Croustillant", category: "plantains", price: 1500, rating: 4.7, prepTime: "10-15 min", image: "/food_plate2_1783117008418.jpg", tags: ["Végétarien"], description: "Bananes plantains frites à la perfection, sauce pimentée" },
  { id: "4", name: "Suya Royale", category: "brochettes", price: 4200, rating: 5.0, prepTime: "25-30 min", image: "/food_plate3_1783117052655.jpg", tags: ["Top Chef"], description: "Brochettes de bœuf marinées aux épices suya" },
  { id: "5", name: "Puff Puff Maison", category: "desserts", price: 1200, rating: 4.6, prepTime: "10-15 min", image: "/food_plate4_1783117192682.jpg", tags: ["Sucré"], description: "Beignets moelleux traditionnels au sucre et à la vanille" },
  { id: "6", name: "Bowl Tropical", category: "desserts", price: 2200, rating: 4.8, prepTime: "5-10 min", image: "/food_plate5_1783117621160.jpg", tags: ["Sain"], description: "Bowl de fruits tropicaux, mangue et noix de coco" },
  { id: "7", name: "Pepper Soup Royale", category: "brochettes", price: 3800, rating: 4.9, prepTime: "20-25 min", image: "/food_plate6_1783118028352.jpg", tags: ["Épicé"], description: "Soupe pimentée traditionnelle nigériane au poisson" },
  { id: "8", name: "Double Cheeseburger", category: "burgers", price: 4800, rating: 4.7, prepTime: "15-20 min", image: "/hero_burger_1783116934740.jpg", tags: ["XL"], description: "Double steak, double cheddar, sauce BBQ maison" },
  { id: "9", name: "Jus de Gingembre", category: "boissons", price: 800, rating: 4.5, prepTime: "5 min", image: "/food_plate5_1783117621160.jpg", tags: ["Frais"], description: "Jus de gingembre frais pressé, citron et miel" },
];

export default function MenuPageContent() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("popular");
  const addItem = useCartStore((s) => s.addItem);

  const filtered = allProducts.filter((p) => {
    const matchCat = activeCategory === "all" || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  }).sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    if (sortBy === "rating") return b.rating - a.rating;
    return 0;
  });

  return (
    <section className="px-6 pt-10 pb-20">
      <div className="max-w-7xl mx-auto">
        {/* Hero banner */}
        <div className="bg-gradient-to-br from-[#E8181B] via-[#C41114] to-[#FF6B35] rounded-3xl py-10 px-12 mb-10 relative overflow-hidden">
          <div className="absolute -top-[60px] -right-[60px] w-[250px] h-[250px] rounded-full border-2 border-white/10" />
          <h1 className="font-['Barlow_Condensed'] font-black text-[clamp(40px,6vw,64px)] text-white uppercase tracking-tight mb-2 leading-none">
            NOTRE <span className="text-white/70">MENU</span>
          </h1>
          <p className="text-white/85 text-base font-inter m-0">
            {allProducts.length} plats disponibles • Livraison ~25 min
          </p>
        </div>

        {/* Search + Sort bar */}
        <div className="menu-toolbar flex flex-wrap gap-3 mb-7">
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
          <div className="menu-sort-group flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-gray-500 dark:text-gray-400" />
            <select
              id="menu-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="py-3 px-4 rounded-full border-2 border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-[#1A1A1A] dark:text-white font-inter text-sm outline-none cursor-pointer max-w-[180px] focus:border-[#E8181B] dark:focus:border-[#E8181B] transition-colors"
            >
              <option value="popular">Populaires</option>
              <option value="rating">Mieux notés</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
            </select>
          </div>

          <style>{`
            @media (max-width: 600px) {
              .menu-toolbar {
                flex-direction: column !important;
              }
              .menu-sort-group {
                width: 100% !important;
              }
              .menu-sort-group select {
                max-width: 100% !important;
                width: 100% !important;
              }
            }
          `}</style>
        </div>

        {/* Category filters */}
        <div className="menu-categories flex gap-2.5 overflow-x-auto pb-4 mb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [-webkit-overflow-scrolling:touch]">
          {categories.map((cat) => (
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

        {/* Products grid */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6">
          {filtered.map((product) => (
            <div key={product.id} className="card bg-white dark:bg-[#1A1A1A] rounded-2xl shadow-sm border border-gray-100 dark:border-[#2D2D2D] overflow-hidden flex flex-col">
              <div className="relative h-[200px] overflow-hidden rounded-t-2xl shrink-0">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
                {product.tags.map((tag) => (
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
                  <span className="text-[13px] font-semibold text-[#1A1A1A] dark:text-white">{product.rating}</span>
                  <span className="text-gray-200 dark:text-gray-700">·</span>
                  <Clock size={12} className="text-gray-500 dark:text-gray-400" />
                  <span className="text-[12px] text-gray-500 dark:text-gray-400">{product.prepTime}</span>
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
                      {product.price.toLocaleString("fr-FR")}
                    </span>
                    <span className="text-[12px] text-gray-500 dark:text-gray-400 ml-0.5">FCFA</span>
                  </div>
                  <button
                    id={`menu-add-${product.id}`}
                    onClick={() => addItem({ id: product.id, name: product.name, price: product.price, image: product.image, qty: 1 })}
                    className="w-[38px] h-[38px] rounded-full bg-[#E8181B] border-none flex items-center justify-center cursor-pointer shadow-[0_4px_12px_rgba(232,24,27,0.3)] transition-transform hover:scale-110 shrink-0"
                  >
                    <Plus size={18} color="white" strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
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
