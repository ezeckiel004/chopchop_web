"use client";

import { useEffect, useRef } from "react";
import { QrCode, Smartphone, Zap, Clock, Check } from "lucide-react";
import { animate } from "animejs";

export default function QrFeatureSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && sectionRef.current) {
        try {
          animate(sectionRef.current, {
            translateY: [40, 0],
            opacity: [0, 1],
            easing: 'easeOutCubic',
            duration: 800,
          });
        } catch(e) {
          sectionRef.current.style.opacity = "1";
          sectionRef.current.style.transform = "translateY(0)";
        }
        observer.disconnect();
      }
    }, { threshold: 0.2 });
    
    if (sectionRef.current) {
      sectionRef.current.style.opacity = "0";
      observer.observe(sectionRef.current);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-24 bg-white dark:bg-[#111111] overflow-hidden">
      <div 
        ref={sectionRef}
        className="max-w-[1200px] mx-auto px-6"
      >
        <div className="bg-gray-50 dark:bg-[#1A1A1A] rounded-[32px] p-8 md:p-16 flex flex-col lg:flex-row items-center gap-12 border border-gray-100 dark:border-[#2D2D2D] relative overflow-hidden">
          
          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-bl from-red-500/10 to-transparent rounded-bl-full pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-[300px] h-[300px] bg-gradient-to-tr from-orange-500/10 to-transparent rounded-full pointer-events-none blur-3xl" />

          <div className="flex-1 z-10">
            <div className="inline-flex items-center gap-2 mb-6 bg-red-100 dark:bg-red-900/30 text-[#E8181B] px-4 py-2 rounded-full font-bold text-sm uppercase tracking-wider">
              <QrCode size={18} />
              Nouveau
            </div>
            
            <h2 className="font-['Barlow_Condensed',_sans-serif] font-black text-4xl md:text-5xl lg:text-6xl text-gray-900 dark:text-white uppercase leading-[0.95] mb-6">
              Ne cherchez plus le <span className="text-[#E8181B]">serveur</span>.
            </h2>
            
            <p className="font-['Inter',_sans-serif] text-gray-600 dark:text-gray-400 text-lg mb-8 max-w-xl leading-relaxed">
              Désormais, chaque table possède son propre menu interactif. Scannez simplement le QR Code posé devant vous avec votre smartphone pour commander instantanément et payer sans attendre.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white dark:bg-[#2D2D2D] rounded-2xl flex items-center justify-center text-gray-900 dark:text-white shrink-0 shadow-sm">
                  <Smartphone size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-1 font-['Inter',_sans-serif]">Menu sur Smartphone</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Accédez au menu avec photos et descriptions en 1 seconde.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-white dark:bg-[#2D2D2D] rounded-2xl flex items-center justify-center text-gray-900 dark:text-white shrink-0 shadow-sm">
                  <Clock size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-1 font-['Inter',_sans-serif]">Zéro attente</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Votre commande part directement en cuisine.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Image / Mockup area */}
          <div className="flex-1 w-full max-w-md lg:max-w-none relative z-10 flex justify-center">
            <div className="relative w-full aspect-square max-w-[400px]">
              {/* Phone Mockup Frame */}
              <div className="absolute inset-0 bg-gray-900 dark:bg-black rounded-[48px] border-[8px] border-gray-800 shadow-2xl overflow-hidden flex flex-col">
                {/* Screen top */}
                <div className="bg-[#E8181B] pt-8 px-6 pb-6 relative text-white">
                  <h3 className="font-['Barlow_Condensed',_sans-serif] font-bold text-2xl uppercase tracking-wider text-center">Scanner la table</h3>
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-b-xl" />
                </div>
                {/* Scanner View */}
                <div className="flex-1 bg-gray-800 relative flex items-center justify-center p-8">
                  {/* Scanner overlay */}
                  <div className="absolute inset-0 bg-black/60" />
                  <div className="relative w-48 h-48 border-2 border-[#E8181B] rounded-2xl flex items-center justify-center overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-[#E8181B] shadow-[0_0_15px_5px_rgba(232,24,27,0.5)] animate-[scan_2s_ease-in-out_infinite]" />
                    <QrCode size={100} className="text-white/50" />
                  </div>
                </div>
              </div>

              {/* Floating badges */}
              <div className="absolute -right-6 top-1/4 bg-white dark:bg-[#2D2D2D] p-4 rounded-2xl shadow-xl flex items-center gap-3 animate-bounce" style={{ animationDuration: '3s' }}>
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-green-600 dark:text-green-400">
                  <Check size={16} strokeWidth={3} />
                </div>
                <span className="font-bold text-gray-900 dark:text-white text-sm">Table #12</span>
              </div>
              
              <div className="absolute -left-8 bottom-1/4 bg-white dark:bg-[#2D2D2D] p-4 rounded-2xl shadow-xl flex items-center gap-3 animate-bounce" style={{ animationDuration: '4s' }}>
                <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center text-orange-600 dark:text-orange-400">
                  <Zap size={16} />
                </div>
                <span className="font-bold text-gray-900 dark:text-white text-sm">Commande envoyée</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scan {
          0%, 100% { top: 0%; }
          50% { top: 100%; }
        }
      `}} />
    </section>
  );
}
