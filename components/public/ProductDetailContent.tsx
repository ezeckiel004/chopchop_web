"use client";

import Image from "next/image";
import { useState } from "react";
import { Star, Clock, Flame, Info, Minus, Plus, ShoppingBag } from "lucide-react";

export default function ProductDetailContent({ slug }: { slug: string }) {
  const [quantity, setQuantity] = useState(1);
  
  // Dummy data
  const product = {
    name: "Classic Smash Burger",
    price: 4500,
    rating: 4.8,
    reviews: 124,
    prepTime: "15 min",
    calories: "650 kcal",
    description: "Double steak haché façon smash, cheddar affiné, cornichons maison, oignons caramélisés et notre fameuse sauce secrète, servis dans un potato bun brioché ultra moelleux. Une explosion de saveurs en bouche.",
    ingredients: ["Bœuf 100% frais", "Cheddar", "Oignons", "Cornichons", "Pain Brioché", "Sauce Signature"],
    image: "/food_plate1_1783116969107.jpg"
  };

  const handleAddToCart = () => {
    // Ideally calls zustand store, but omitting for brevity here
    alert(`Ajouté au panier: ${quantity}x ${product.name}`);
  };

  return (
    <section className="pt-[120px] pb-20 px-6">
      <div className="product-detail-grid max-w-[1100px] mx-auto grid grid-cols-2 gap-[clamp(24px,5vw,60px)] items-center">
        
        {/* Left: Image */}
        <div className="relative w-full aspect-square rounded-[32px] overflow-hidden shadow-[0_24px_48px_rgba(0,0,0,0.12)] border border-gray-100 dark:border-[#2D2D2D]">
          <Image src={product.image} alt={product.name} fill className="object-cover" />
          <div className="absolute top-6 left-6 bg-white dark:bg-[#1A1A1A] py-2 px-4 rounded-full flex items-center gap-1.5 font-bold text-sm font-inter shadow-[0_4px_12px_rgba(0,0,0,0.08)] text-[#1A1A1A] dark:text-white border border-gray-100 dark:border-[#2D2D2D]">
            <Star size={16} className="text-[#F59E0B] fill-[#F59E0B]" />
            {product.rating} ({product.reviews})
          </div>
        </div>

        {/* Right: Details */}
        <div className="product-detail-right">
          <div className="flex gap-3 mb-5">
            <div className="flex items-center gap-1.5 bg-[#E8181B]/10 text-[#E8181B] py-1.5 px-3 rounded-full text-[13px] font-semibold font-inter">
              <Clock size={14} />
              {product.prepTime}
            </div>
            <div className="flex items-center gap-1.5 bg-[#F59E0B]/10 text-[#F59E0B] py-1.5 px-3 rounded-full text-[13px] font-semibold font-inter">
              <Flame size={14} />
              {product.calories}
            </div>
          </div>

          <h1 className="font-['Barlow_Condensed'] font-black text-[clamp(40px,5vw,56px)] uppercase text-[#1A1A1A] dark:text-white leading-none m-0 mb-4">
            {product.name}
          </h1>
          
          <div className="font-['Barlow_Condensed'] font-extrabold text-[36px] text-[#E8181B] m-0 mb-6">
            {product.price.toLocaleString("fr-FR")} FCFA
          </div>

          <p className="text-base text-gray-500 dark:text-gray-400 leading-relaxed font-inter mb-8">
            {product.description}
          </p>

          <div className="mb-8">
            <h3 className="flex items-center gap-2 font-inter font-bold text-base text-[#1A1A1A] dark:text-white m-0 mb-3">
              <Info size={18} className="text-[#E8181B]" />
              Ingrédients principaux
            </h3>
            <div className="flex flex-wrap gap-2">
              {product.ingredients.map((ing, i) => (
                <span key={i} className="bg-white dark:bg-[#1A1A1A] border-2 border-gray-200 dark:border-[#2D2D2D] py-2 px-4 rounded-full text-[13px] text-gray-600 dark:text-gray-300 font-medium font-inter">
                  {ing}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-5 mt-10 p-6 bg-white dark:bg-[#1A1A1A] rounded-[24px] shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-gray-100 dark:border-[#2D2D2D]">
            <div className="flex items-center bg-gray-100 dark:bg-[#1A1A1A] rounded-full p-1">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 rounded-full bg-white dark:bg-[#2D2D2D] border-none flex items-center justify-center cursor-pointer shadow-[0_2px_8px_rgba(0,0,0,0.05)] text-gray-700 dark:text-gray-300 transition-transform hover:scale-105"><Minus size={16} /></button>
              <span className="w-10 text-center font-inter font-bold text-base text-[#1A1A1A] dark:text-white">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 rounded-full bg-white dark:bg-[#2D2D2D] border-none flex items-center justify-center cursor-pointer shadow-[0_2px_8px_rgba(0,0,0,0.05)] text-gray-700 dark:text-gray-300 transition-transform hover:scale-105"><Plus size={16} /></button>
            </div>
            
            <button 
              onClick={handleAddToCart}
              className="flex-1 p-4 rounded-full bg-gradient-to-br from-[#E8181B] to-[#FF6B35] text-white border-none font-inter font-bold text-base flex items-center justify-center gap-3 cursor-pointer shadow-[0_8px_24px_rgba(232,24,27,0.3)] transition-transform hover:scale-[1.02]"
            >
              <ShoppingBag size={20} />
              Ajouter au panier
            </button>
          </div>
        </div>

        <style>{`
          @media (max-width: 768px) {
            .product-detail-grid {
              grid-template-columns: 1fr !important;
            }
            .product-detail-grid > div:first-child {
              max-width: 400px !important;
              margin: 0 auto !important;
            }
          }
        `}</style>
      </div>
    </section>
  );
}
