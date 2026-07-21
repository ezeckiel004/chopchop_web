"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Store, LayoutDashboard, BarChart3, ArrowRight } from "lucide-react";
import { animate, stagger } from "animejs";

const steps = [
  {
    icon: Store,
    number: "01",
    title: "Créez votre restaurant",
    description:
      "Inscrivez-vous en 2 minutes. Ajoutez votre nom, votre logo et vos informations. Votre espace restaurant est prêt.",
  },
  {
    icon: LayoutDashboard,
    number: "02",
    title: "Personnalisez votre menu",
    description:
      "Ajoutez vos plats, catégories, prix et photos. Gérez les disponibilités et les temps de préparation en temps réel.",
  },
  {
    icon: BarChart3,
    number: "03",
    title: "Recevez des commandes",
    description:
      "Les clients commandent via QR code ou en ligne. Suivez tout en direct — commandes, ventes, et avis clients.",
  },
];

export default function HowItWorksSection() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && sectionRef.current) {
          try {
            const items = sectionRef.current.querySelectorAll(".step-card");
            items.forEach((el) => {
              (el as HTMLElement).style.opacity = "0";
            });
            animate(".step-card", {
              translateY: [40, 0],
              opacity: [0, 1],
              easing: "easeOutExpo",
              duration: 800,
              delay: stagger(200),
            });
          } catch {
            const items = sectionRef.current!.querySelectorAll(".step-card");
            items.forEach((el) => {
              (el as HTMLElement).style.opacity = "1";
            });
          }
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-24 bg-[#FAFAF8] dark:bg-[#111111] overflow-hidden">
      <div ref={sectionRef} className="max-w-[1100px] mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 mb-5 bg-red-50 dark:bg-red-900/20 text-[#E8181B] px-4 py-2 rounded-full font-bold text-sm uppercase tracking-wider font-['Inter',sans-serif]">
            Simple et rapide
          </div>
          <h2 className="font-['Barlow_Condensed',sans-serif] font-black text-[clamp(32px,5vw,52px)] uppercase text-[#1A1A1A] dark:text-white leading-[0.95] m-0 mb-5 tracking-[-0.5px]">
            COMMENT ÇA <span className="text-[#E8181B]">MARCHE</span>
          </h2>
          <p className="font-['Inter',sans-serif] text-base text-[#6B7280] dark:text-gray-400 max-w-[500px] mx-auto leading-relaxed">
            De l&apos;inscription à votre première commande, tout se passe en 3 étapes simples.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="step-card relative bg-white dark:bg-[#1A1A1A] border border-[#F3F4F6] dark:border-[#2D2D2D] rounded-2xl p-8 shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-none transition-shadow duration-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)] dark:hover:shadow-none group"
              >
                {/* Step number watermark */}
                <span className="absolute top-4 right-6 font-['Barlow_Condensed',sans-serif] font-black text-[64px] leading-none text-[#E8181B]/[0.06] dark:text-[#E8181B]/[0.08] select-none pointer-events-none">
                  {step.number}
                </span>

                <div className="w-14 h-14 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[#E8181B] group-hover:text-white transition-colors duration-300">
                  <Icon
                    size={26}
                    className="text-[#E8181B] group-hover:text-white transition-colors duration-300"
                  />
                </div>

                <h3 className="font-['Barlow_Condensed',sans-serif] font-bold text-xl uppercase text-[#1A1A1A] dark:text-white mb-3 tracking-[-0.3px]">
                  {step.title}
                </h3>

                <p className="font-['Inter',sans-serif] text-[14px] text-[#6B7280] dark:text-gray-400 leading-[1.7] m-0">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-[#E8181B] text-white font-['Inter',sans-serif] font-bold text-[15px] py-4 px-8 rounded-full hover:bg-[#c91517] transition-colors duration-200 shadow-[0_4px_16px_rgba(232,24,27,0.25)] hover:shadow-[0_8px_24px_rgba(232,24,27,0.35)]"
          >
            Commencer maintenant
            <ArrowRight size={18} strokeWidth={2.5} />
          </Link>
        </div>
      </div>
    </section>
  );
}
