"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { animate } from "animejs";

export default function StatsSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && sectionRef.current) {
        try {
          animate(sectionRef.current, {
            translateY: [60, 0],
            opacity: [0, 1],
            easing: 'easeOutExpo',
            duration: 1000,
            
          });
          
          const counters = sectionRef.current.querySelectorAll('.stat-number');
          counters.forEach((el) => {
            const target = parseFloat(el.getAttribute('data-target') || "0");
            animate(el, {
              innerHTML: [0, target],
              round: 1,
              easing: 'linear',
              duration: 1500,
            });
          });
        } catch(e) {
          sectionRef.current.style.opacity = "1";
          sectionRef.current.style.transform = "translateY(0)";
        }
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    
    if (sectionRef.current) {
      sectionRef.current.style.opacity = "0";
      observer.observe(sectionRef.current);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative z-1 -mt-[120px] pb-[160px] bg-white dark:bg-[#111111] overflow-hidden">
      {/* The massive red block */}
      <div 
        ref={sectionRef}
        className="w-[95%] m-0 bg-[#E8181B] text-white relative shadow-[0_20px_40px_rgba(232,24,27,0.15)] rounded-tr-[clamp(40px,6vw,80px)] rounded-br-[clamp(40px,6vw,80px)] p-[clamp(80px,10vw,160px)_24px_80px_clamp(5%,10%,10%)]"
      >
        {/* Background decorative leaf */}
        <div className="absolute top-[100px] left-[20%] opacity-10 text-[180px] -rotate-20">
          🍃
        </div>

        <div className="max-w-[1200px] mx-auto relative z-2">
          
          {/* Top Row: Two Columns of Text */}
          <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-[clamp(24px,5vw,60px)] items-start max-md:grid-cols-1 max-md:gap-0">
            
            {/* Left Col */}
            <div>
              <div className="inline-flex items-center gap-2 mb-6 bg-white/15 px-4 py-[6px] rounded-full">
                <span className="text-sm">🎯</span>
                <span className="text-xs font-bold font-['Inter',_sans-serif] tracking-[1px] uppercase">
                  À propos de ChopChop
                </span>
              </div>
              
              <h2 className="font-['Barlow_Condensed',_sans-serif] font-black text-[clamp(36px,6vw,72px)] leading-[0.95] uppercase m-0 mb-6 tracking-[-1px]">
                NOUS N&apos;AVONS PAS INVENTÉ LA LIVRAISON. NOUS L&apos;AVONS REMPLACÉE.
              </h2>
              
              <p className="font-['Inter',_sans-serif] text-base leading-[1.6] opacity-90">
                ChopChop est né d&apos;une mission simple : prouver que manger vite peut rimer avec manger bien.
              </p>
            </div>

            {/* Right Col */}
            <div className="pt-[clamp(0px,5vw,60px)] max-md:pt-0">
              <p className="font-['Inter',_sans-serif] text-[15px] leading-[1.7] opacity-90 mb-6">
                En 2023, nous avons ouvert notre première cuisine avec une conviction : le monde n&apos;avait pas besoin d&apos;une énième chaîne de fast-food. Il avait besoin d&apos;une meilleure alternative.
              </p>
              <p className="font-['Inter',_sans-serif] text-[15px] leading-[1.7] opacity-90 mb-6">
                Nous servons des milliers de repas chaque jour. Sain sans être ennuyeux, savoureux sans être lourd, authentique et rapide. Nous croyons que de tels repas transforment nos journées et, indirectement, notre productivité.
              </p>
              <p className="font-['Inter',_sans-serif] text-[15px] leading-[1.7] opacity-90">
                Chaque décision chez ChopChop commence par une question : &ldquo;Est-ce vraiment bon pour nos clients ?&rdquo; Pas seulement bon en bouche. Vraiment bon pour la santé, pour l&apos;artisan restaurateur et pour la planète.
              </p>
            </div>

          </div>

          {/* Bottom Row: Stats & Sandwich */}
          <div className="flex justify-between items-end mt-[60px] flex-wrap gap-8 relative max-md:mt-10 max-md:flex-col max-md:items-start max-md:gap-6">
            
            {/* Left Stat */}
            <div>
              <div className="font-['Barlow_Condensed',_sans-serif] font-black text-[clamp(40px,8vw,80px)] leading-none">
                <span className="stat-number" data-target="1.2">0</span>M+
              </div>
              <div className="font-['Inter',_sans-serif] text-[15px] font-semibold opacity-90">Clients Satisfaits</div>
            </div>

            {/* Center Sandwich - becomes relative on mobile */}
            <div className="absolute left-1/2 -translate-x-1/2 -bottom-[220px] w-[min(70%,600px)] max-w-[800px] z-10 bg-white dark:bg-[#1A1A1A] p-[clamp(8px,2vw,16px)] rounded-[clamp(16px,3vw,32px)] shadow-[0_24px_60px_rgba(0,0,0,0.25)] max-md:relative max-md:left-auto max-md:transform-none max-md:-bottom-[120px] max-md:w-[90%] max-md:mx-auto">
              <Image 
                src="/submarine_sandwich.jpg" 
                alt="Submarine Sandwich" 
                width={1000} height={400} 
                className="w-full h-auto rounded-[clamp(12px,2vw,20px)] object-cover" 
              />
            </div>

            {/* Right Stat */}
            <div className="text-right max-md:text-left">
              <div className="font-['Barlow_Condensed',_sans-serif] font-black text-[clamp(40px,8vw,80px)] leading-none">
                <span className="stat-number" data-target="98">0</span>%
              </div>
              <div className="font-['Inter',_sans-serif] text-[15px] font-semibold opacity-90">Commanderaient à nouveau</div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
