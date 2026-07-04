"use client";

import { useState } from "react";

const categories = [
  { id: "all", label: "Tout", icon: "🍽️" },
  { id: "burgers", label: "Burgers", icon: "🍔" },
  { id: "poulet", label: "Poulet", icon: "🍗" },
  { id: "jollof", label: "Jollof Rice", icon: "🍛" },
  { id: "brochettes", label: "Suya", icon: "🥩" },
  { id: "poisson", label: "Poisson", icon: "🐟" },
  { id: "desserts", label: "Desserts", icon: "🍩" },
  { id: "boissons", label: "Boissons", icon: "🥤" },
  { id: "plantains", label: "Alloco", icon: "🍌" },
];

export default function CategoriesSection() {
  const [activeCategory, setActiveCategory] = useState("all");

  return (
    <section className="pt-[80px] px-6 pb-[40px] bg-white dark:bg-[#111111] text-center">
      <div className="max-w-[800px] mx-auto">
        
        <div className="flex items-center justify-center gap-2 mb-4">
          <span className="text-base text-[#E8181B]">📍</span>
          <span className="text-[13px] font-bold text-[#E8181B] font-['Inter',_sans-serif]">
            Prêt à commander dans +500 lieux
          </span>
        </div>

        <h2 className="font-['Barlow_Condensed',_sans-serif] font-black text-[clamp(36px,5vw,48px)] uppercase text-[#1A1A1A] dark:text-white m-0 mb-4 tracking-[-1px]">
          FAIT POUR TOUTES VOS ENVIES
        </h2>
        
        <p className="font-['Inter',_sans-serif] text-base text-[#6B7280] dark:text-gray-400 mb-12 leading-[1.6]">
          Des plats authentiques africains aux classiques internationaux, ChopChop couvre tous vos goûts.
        </p>

        {/* Categories row (pill buttons) */}
        <div className="flex justify-center gap-3 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-5 py-2 rounded-full border-[1.5px] cursor-pointer font-['Inter',_sans-serif] font-semibold text-sm transition-all duration-200 ${
                activeCategory === cat.id 
                  ? "border-[#E8181B] text-[#E8181B] bg-white dark:bg-[#1A1A1A]" 
                  : "border-[#F3F4F6] dark:border-[#2D2D2D] text-[#4B5563] dark:text-gray-300 bg-white dark:bg-[#1A1A1A] hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              <span className="text-base">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
