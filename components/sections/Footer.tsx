"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { FOOTER_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function Footer() {
  const t = useTranslations("landing");
  const footerRef = useRef<HTMLElement>(null);
  const backToTopRef = useRef<HTMLButtonElement>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const isInView = useInView(footerRef, { threshold: 0.1, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  // Scroll listener for back to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 600);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Back to top appearance animation
  useEffect(() => {
    if (!backToTopRef.current || prefersReduced) return;
    if (showBackToTop) {
      animate(backToTopRef.current, {
        opacity: [0, 1],
        translateY: [10, 0],
        duration: 300,
        ease: "outQuad",
      });
    }
  }, [showBackToTop, prefersReduced]);

  // Cascading columns animation
  useEffect(() => {
    if (!isInView || !footerRef.current || prefersReduced) return;

    const root = footerRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      const columns = root.querySelectorAll(".footer-column");
      if (columns.length > 0) {
        animate(columns, {
          opacity: [0, 1],
          translateY: [20, 0],
          duration: 600,
          delay: stagger(50),
          ease: "outExpo",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer
      ref={footerRef}
      className="relative pt-20 pb-12 border-t"
      style={{
        backgroundColor: "var(--card)",
        borderColor: "var(--line)",
        color: "var(--text)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b" style={{ borderColor: "var(--line)" }}>
          {/* BRAND COLUMN */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="inline-block" aria-label="ChopChop Home">
              <div className="relative w-40 h-10">
                <Image
                  src="/chopchop_logo_1783116873430.png"
                  alt="ChopChop Logo"
                  fill
                  className="object-contain"
                />
              </div>
            </Link>

            <p className="text-sm font-sans leading-relaxed max-w-sm" style={{ color: "var(--text-soft)" }}>
              {t(FOOTER_CONTENT.taglineKey)}
            </p>

            {/* SOCIAL ICONS */}
            <div className="flex items-center gap-3 pt-2">
              {["instagram", "whatsapp", "twitter", "facebook", "linkedin"].map((soc) => (
                <a
                  key={soc}
                  href={`#${soc}`}
                  aria-label={soc}
                  className="w-9 h-9 rounded-full border flex items-center justify-center transition-colors hover:border-[#E8181B] hover:text-[#E8181B]"
                  style={{
                    borderColor: "var(--line)",
                    backgroundColor: "var(--bg)",
                    color: "var(--muted)",
                  }}
                >
                  <span className="font-mono-receipt text-xs font-bold uppercase">
                    {soc[0]}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* 4 NAVIGATION COLUMNS */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_CONTENT.columns.map((col, idx) => (
              <div key={idx} className="footer-column space-y-4 opacity-0">
                <h4 className="font-display-condensed text-lg font-bold tracking-wider uppercase text-[#E8181B]">
                  {t(col.titleKey)}
                </h4>
                <ul className="space-y-2.5 font-sans text-sm">
                  {col.links.map((link, lIdx) => (
                    <li key={lIdx}>
                      <Link
                        href={link.href}
                        className="transition-colors hover:text-[#E8181B]"
                        style={{ color: "var(--text-soft)" }}
                      >
                        {t(link.labelKey)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* BOTTOM COPYRIGHT & METADATA */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-receipt text-xs" style={{ color: "var(--muted)" }}>
          <div>{t(FOOTER_CONTENT.copyrightKey)}</div>

          <div className="flex items-center gap-6">
            <span>DAKAR • ABIDJAN • ACCRA • LAGOS</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>SERVEURS OPÉRATIONNELS</span>
          </div>
        </div>
      </div>

      {/* FLOATING BACK TO TOP BUTTON */}
      {showBackToTop && (
        <button
          ref={backToTopRef}
          type="button"
          onClick={scrollToTop}
          aria-label={t(FOOTER_CONTENT.backToTopKey)}
          className="fixed bottom-6 right-6 z-40 p-3.5 rounded-full shadow-2xl border flex items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer"
          style={{
            backgroundColor: "var(--card)",
            borderColor: "var(--line)",
            color: "var(--text)",
          }}
        >
          <svg className="w-5 h-5 text-[#E8181B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      )}
    </footer>
  );
}
