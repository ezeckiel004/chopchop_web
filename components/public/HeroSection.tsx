"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { createTimeline, stagger } from "animejs";
import { ArrowRight, Play } from "lucide-react";

export default function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    try {
      const els = document.querySelectorAll('.hero-anim');
      els.forEach(el => (el as HTMLElement).style.opacity = "0");

      createTimeline()
        .add(document.querySelectorAll('.hero-anim-left'), {
          translateY: [40, 0],
          opacity: [0, 1],
          duration: 1000,
          delay: stagger(150, { start: 200 }),
          easing: 'easeOutExpo',
        })
        .add(document.querySelectorAll('.hero-anim-img'), {
          translateX: [40, 0],
          opacity: [0, 1],
          duration: 1200,
          easing: 'easeOutExpo',
        }, '-=800');
    } catch (e) {
      const els = document.querySelectorAll('.hero-anim');
      els.forEach(el => (el as HTMLElement).style.opacity = "1");
    }
  }, []);

  return (
    <section className="pt-[90px] md:pt-[110px] bg-white dark:bg-[#1A1A1A] pb-0 relative overflow-hidden">
      {/* Decorative leaf top right */}
      <img 
        src="https://cdn-icons-png.flaticon.com/512/6201/6201416.png" 
        alt="" 
        className="absolute top-[80px] right-5 w-[60px] opacity-10 -rotate-45"
      />
      
      {/* Header Widget */}
      <div className="hidden md:flex absolute top-[80px] right-6 items-center gap-3 bg-white dark:bg-[#1A1A1A] py-2 px-4 rounded-full shadow-[0_4px_16px_rgba(0,0,0,0.06)] z-20">
        <div className="flex ml-2.5">
          {[1,2,3].map((i) => (
            <div 
              key={i} 
              className="w-6 h-6 rounded-full border-2 border-white -ml-2.5"
              style={{ background: `hsl(${i*40}, 70%, 60%)` }} 
            />
          ))}
        </div>
        <div className="text-xs font-bold font-body">
          ChopChop <span className="text-chopchop-gray font-medium">4.8 (124) Avis</span>
        </div>
      </div>

      <div ref={containerRef} className="max-w-[1300px] mx-auto px-6 flex flex-wrap items-start">
        
        {/* Left Side */}
        <div className="flex-1 basis-[500px] pt-4 md:pt-8 pb-[100px] md:pb-[140px] z-[2]">
          
          <div className="hero-anim hero-anim-left inline-flex items-center gap-2 border-[1.5px] border-[#F3F4F6] dark:border-[#2D2D2D] rounded-full py-2 px-4 mb-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
            <span className="text-[#E8181B]">📍</span>
            <span className="text-[13px] font-bold text-[#4B5563] dark:text-gray-300 font-body">
              Prêt à commander dans +500 lieux
            </span>
          </div>

          <h1 className="hero-anim hero-anim-left font-display font-black text-[clamp(36px,5.5vw,75px)] leading-[0.85] text-[#1A1A1A] dark:text-white uppercase tracking-[-1px] mb-6">
            LA CUISINE <br/> AFRICAINE QUE TU <br/> <span className="text-[#E8181B]">ADORES</span>
          </h1>

          <h1 className="hero-anim hero-anim-left font-display font-black text-[clamp(36px,5.5vw,75px)] leading-[0.85] text-[#1A1A1A] dark:text-white uppercase tracking-[-1px] mb-8">
            LIVRÉE VITE.
          </h1>

          <div className="hero-anim hero-anim-left flex items-center gap-4 flex-wrap mb-6">
            <Link href="/menu" className="btn-primary py-3.5 px-7 text-[15px]">
              Commander <ArrowRight size={18} strokeWidth={2.5} />
            </Link>
            <Link href="/a-propos" className="bg-white dark:bg-[#1A1A1A] text-[#1A1A1A] dark:text-white py-3.5 px-7 rounded-full font-body font-bold text-[15px] border-2 border-[#F3F4F6] dark:border-[#2D2D2D] transition-colors hover:bg-gray-50 dark:bg-[#111111]">
              Notre Histoire
            </Link>
          </div>

          <div className="hero-anim hero-anim-left max-w-[340px]">
            <p className="font-body text-[14px] leading-[1.7] text-[#4B5563] dark:text-gray-300 m-0">
              Des ingrédients frais. Des saveurs authentiques. Livré en moins de 25 minutes. 
              ChopChop redéfinit la livraison rapide — nourrissant, délicieux et sans compromis.
            </p>
          </div>
        </div>

        {/* Right Side Image */}
        <div className="flex-1 basis-[350px] relative min-h-[300px] md:min-h-[clamp(300px,50vw,600px)] z-10 -mt-10 md:mt-0">
          <div className="hero-anim hero-anim-img relative md:absolute md:top-2.5 right-0 w-full max-w-[320px] md:max-w-[500px] mx-auto md:mx-0 bg-white dark:bg-[#1A1A1A] p-2.5 rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.12)] rotate-2">
            <Image 
              src="/hero_tall_sandwich.jpg" 
              alt="Hero Food" 
              width={600} height={800} 
              className="w-full h-auto rounded-2xl object-cover"
              priority
            />
          </div>
        </div>

      </div>
    </section>
  );
}
