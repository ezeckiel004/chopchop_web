"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { animate, stagger } from "animejs";
import { useCartStore } from "@/store/cart";

const products = [
  {
    id: "1",
    name: "Burger Diallo Spécial",
    price: 3500,
    calories: "550 kcal",
    weight: "250g",
    protein: "35g",
    image: "/hero_burger_1783116934740.jpg",
    description: "Steak bœuf 180g, cheddar fondu, salade, tomates, sauce maison.",
  },
  {
    id: "2",
    name: "Jollof Rice Royal",
    price: 2800,
    calories: "600 kcal",
    weight: "300g",
    protein: "40g",
    image: "/food_plate1_1783116969107.jpg",
    description: "Riz jollof sauce tomate avec poulet grillé et légumes sautés.",
  },
  {
    id: "3",
    name: "Alloco Croustillant",
    price: 1500,
    calories: "300 kcal",
    weight: "150g",
    protein: "18g",
    image: "/food_plate2_1783117008418.jpg",
    description: "Bananes plantains frites à la perfection, sauce pimentée.",
  },
];

function ProductRow({ product }: { product: typeof products[0] }) {
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem({ id: product.id, name: product.name, price: product.price, image: product.image, qty: 1 });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="product-row flex flex-wrap sm:flex-nowrap items-center bg-white dark:bg-[#1A1A1A] border border-[#F3F4F6] dark:border-[#2D2D2D] rounded-2xl p-4 gap-3 sm:gap-4 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow duration-200 ease-out hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-none dark:hover:shadow-none">
      {/* Left Image */}
      <div className="relative shrink-0 w-[clamp(60px,10vw,80px)] h-[clamp(60px,10vw,80px)]">
        <Image src={product.image} alt={product.name} fill className="object-contain" />
      </div>

      {/* Middle Text */}
      <div className="flex-1 min-w-[100px]">
        <div className="text-[11px] font-bold text-[#6B7280] dark:text-gray-400 uppercase tracking-[1px] mb-1">
          Premium
        </div>
        <h3 className="[font-family:'Inter',sans-serif] font-bold text-[clamp(15px,2vw,18px)] text-[#1A1A1A] dark:text-white m-0 mb-1">
          {product.name}
        </h3>
        <p className="product-desc hidden sm:block text-[13px] text-[#6B7280] dark:text-gray-400 m-0 max-w-[300px] leading-relaxed">
          {product.description}
        </p>
      </div>

      {/* Stats (Calories/Protein) */}
      <div className="md-flex hidden sm:flex items-center gap-4 border-l border-[#F3F4F6] dark:border-[#2D2D2D] pl-6">
        <div>
          <div className="text-[11px] text-[#9CA3AF] dark:text-gray-500">Energy</div>
          <div className="text-[13px] font-semibold text-[#4B5563] dark:text-gray-300">{product.calories}</div>
        </div>
        <div>
          <div className="text-[11px] text-[#9CA3AF] dark:text-gray-500">Weight</div>
          <div className="text-[13px] font-semibold text-[#4B5563] dark:text-gray-300">{product.weight}</div>
        </div>
        <div>
          <div className="text-[11px] text-[#9CA3AF] dark:text-gray-500">Protein</div>
          <div className="text-[13px] font-semibold text-[#4B5563] dark:text-gray-300">{product.protein}</div>
        </div>
      </div>

      {/* Right Price & Add */}
      <div className="product-actions flex flex-row sm:flex-col items-center sm:items-end w-full sm:w-auto justify-between sm:justify-start pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F3F4F6] dark:border-[#2D2D2D] sm:border-l sm:pl-[clamp(12px,2vw,24px)] gap-3 shrink-0">
        <div className="[font-family:'Inter',sans-serif] font-extrabold text-[clamp(16px,2.5vw,20px)] text-[#1A1A1A] dark:text-white whitespace-nowrap">
          {product.price.toLocaleString("fr-FR")} FCFA
        </div>
        <button
          onClick={handleAdd}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full [font-family:'Inter',sans-serif] font-semibold text-[12px] cursor-pointer transition-all duration-200 whitespace-nowrap ${
            added 
              ? "bg-[#10B981] border-[1.5px] border-[#10B981] text-white" 
              : "bg-white dark:bg-[#1A1A1A] border-[1.5px] border-[#E5E7EB] dark:border-[#2D2D2D] text-[#E8181B] dark:text-red-500"
          }`}
        >
          {added ? "Ajouté!" : <><span className="text-[16px]">+</span> Au panier</>}
        </button>
      </div>
    </div>
  );
}

export default function ProductsGrid() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        try {
          const rows = document.querySelectorAll('.product-row');
          rows.forEach((r) => { (r as HTMLElement).style.opacity = "0"; });
          animate('.product-row', {
            translateY: [30, 0],
            opacity: [0, 1],
            easing: 'easeOutExpo',
            duration: 800,
            delay: stagger(150)
          });
        } catch (e) {
          const rows = document.querySelectorAll('.product-row');
          rows.forEach((r) => { (r as HTMLElement).style.opacity = "1"; });
        }
        observer.disconnect();
      }
    }, { threshold: 0.1 });

    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="px-6 pb-20 bg-white dark:bg-[#111111]">
      <div ref={containerRef} className="max-w-[1000px] mx-auto flex flex-col gap-3">
        {products.map((p) => (
          <ProductRow key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
