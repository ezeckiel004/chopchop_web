"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

const testimonials = [
  {
    id: 1,
    name: "Aminata Koné",
    role: "Fidèle cliente depuis 2023",
    avatar: "/avatar_customer1_1783116873430.jpg",
    rating: 5,
    comment:
      "ChopChop a révolutionné ma façon de commander. Livraison ultra rapide, les plats arrivent toujours bien chauds. Je recommande à tous mes amis !",
  },
  {
    id: 2,
    name: "Kwame Mensah",
    role: "Manager chez TechHub Accra",
    avatar: "/avatar_customer2_1783117565805.jpg",
    rating: 5,
    comment:
      "On commande pour toute notre équipe via ChopChop. Le tableau de bord restaurant est incroyablement bien pensé. Service client au top !",
  },
  {
    id: 3,
    name: "Fatou Diallo",
    role: "Restauratrice — Lagos",
    avatar: "/avatar_customer3_1783118103268.jpg",
    rating: 5,
    comment:
      "Depuis que j'ai rejoint ChopChop, mes commandes ont augmenté de 40%. La plateforme est simple, efficace et mes clients l'adorent.",
  },
];

export default function TestimonialsSection() {
  const [current, setCurrent] = useState(0);

  // Section is always visible — no need for IntersectionObserver

  const prev = () => setCurrent((c) => (c - 1 + testimonials.length) % testimonials.length);
  const next = () => setCurrent((c) => (c + 1) % testimonials.length);

  const visible = [
    testimonials[current],
    testimonials[(current + 1) % testimonials.length],
    testimonials[(current + 2) % testimonials.length],
  ];

  return (
    <section className="bg-[#E8181B] dark:bg-[#111111] py-[80px] px-[24px] relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-100px] right-[-100px] w-[400px] h-[400px] rounded-full border-2 border-white/8 dark:border-white/5" />
      <div className="absolute bottom-[-60px] left-[-80px] w-[300px] h-[300px] rounded-full bg-white/3 dark:bg-white/5" />

      <div className="reveal max-w-[1280px] mx-auto">
        {/* Header */}
        <div className="flex justify-between items-end mb-[40px] flex-wrap gap-[16px]">
          <div>
            <div className="inline-block bg-white/15 dark:bg-white/10 text-white text-[12px] font-bold tracking-[2px] uppercase py-[6px] px-[14px] rounded-full mb-[12px] font-['Inter',sans-serif]">
              Témoignages
            </div>
            <h2 className="font-['Barlow_Condensed',sans-serif] font-black text-[clamp(36px,5vw,52px)] uppercase text-white leading-[1.05] m-0 tracking-[-0.5px]">
              CE QUE{" "}
              <span className="bg-white/20 dark:bg-white/10 px-[10px] rounded-[8px] inline-block">
                NOS CLIENTS
              </span>
              <br />
              EN DISENT
            </h2>
          </div>
          {/* Navigation */}
          <div className="flex gap-[12px]">
            <button
              id="testimonials-prev"
              onClick={prev}
              className="w-[48px] h-[48px] rounded-full border-2 border-white/30 dark:border-white/20 bg-transparent flex items-center justify-center cursor-pointer text-white transition-all duration-200 ease hover:bg-white/15 dark:hover:bg-white/10"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              id="testimonials-next"
              onClick={next}
              className="w-[48px] h-[48px] rounded-full border-2 border-white/30 dark:border-white/20 bg-white/10 dark:bg-white/5 flex items-center justify-center cursor-pointer text-white transition-all duration-200 ease hover:bg-white/25 dark:hover:bg-white/15"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        </div>

        {/* Testimonial cards */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-[20px]">
          {visible.map((testimonial, idx) => (
            <div
              key={testimonial.id}
              className="bg-white dark:bg-[#1A1A1A] rounded-[20px] p-[28px] shadow-[0_8px_30px_rgba(0,0,0,0.15)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] flex flex-col gap-[16px] transition-all duration-300 ease"
              style={{
                opacity: idx === 0 ? 1 : 0.85,
                transform: `scale(${idx === 0 ? 1 : 0.98})`,
              }}
            >
              {/* Stars */}
              <div className="flex gap-[3px]">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star key={i} size={16} color="#F59E0B" fill="#F59E0B" />
                ))}
              </div>

              {/* Quote */}
              <p className="font-['Inter',sans-serif] text-[15px] leading-[1.7] text-[#2D2D2D] dark:text-[#E5E7EB] m-0 flex-1">
                &ldquo;{testimonial.comment}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center gap-[12px]">
                <div className="w-[48px] h-[48px] rounded-full overflow-hidden shrink-0 border-2 border-[#E5E7EB] dark:border-[#333333]">
                  <Image
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    width={48}
                    height={48}
                    className="object-cover w-full h-full"
                  />
                </div>
                <div>
                  <div className="font-['Inter',sans-serif] font-bold text-[15px] text-[#1A1A1A] dark:text-white">
                    {testimonial.name}
                  </div>
                  <div className="text-[12px] text-[#6B7280] dark:text-[#9CA3AF]">{testimonial.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-[8px] mt-[32px]">
          {testimonials.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrent(idx)}
              className="h-[8px] rounded-full border-none cursor-pointer transition-all duration-300 ease p-0"
              style={{
                width: idx === current ? "24px" : "8px",
                background: idx === current ? "white" : "rgba(255,255,255,0.4)",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
