"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { animate, createScope, stagger } from "animejs";
import { useTranslations, useLocale, Locale } from "@/lib/i18n";
import { HEADER_NAV_ITEMS } from "@/content/landing";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";

export default function Header() {
  const pathname = usePathname();
  const t = useTranslations("landing.header");
  const locale = useLocale();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  const cartItems = useCartStore((s) => s.items);
  const cartCount = mounted ? cartItems.reduce((acc, i) => acc + (i.qty || 1), 0) : 0;
  const { isAuthenticated, user, logout } = useAuthStore();

  const getNavLabel = (key: string) => {
    const cleanKey = key.replace(/^(landing\.)?(header\.)?/, "");
    const val = t(cleanKey);
    if (!val || val === `landing.header.${cleanKey}` || val.includes("landing.")) {
      if (cleanKey.includes("home")) return locale === "en" ? "Home" : locale === "pt" ? "Início" : "Accueil";
      if (cleanKey.includes("restaurants")) return locale === "pt" ? "Restaurantes" : "Restaurants";
      if (cleanKey.includes("becomePartner")) return locale === "en" ? "Become a partner" : locale === "pt" ? "Tornar-se parceiro" : "Devenir partenaire";
      if (cleanKey.includes("about")) return locale === "en" ? "About" : locale === "pt" ? "Sobre nós" : "À propos";
      if (cleanKey.includes("contact")) return locale === "pt" ? "Contato" : "Contact";
    }
    return val;
  };

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open to prevent page bleed through
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Mobile menu animation with anime.js v4
  useEffect(() => {
    if (!mobileMenuRef.current || prefersReduced) return;

    if (mobileMenuOpen && mobileMenuRef.current) {
      const menuEl = mobileMenuRef.current;
      const scope = createScope({ root: menuEl });
      scope.add(() => {
        animate(menuEl, {
          opacity: [0, 1],
          translateY: ["-10px", "0px"],
          duration: 300,
          ease: "outQuad",
        });
        const links = menuEl.querySelectorAll(".mobile-nav-link");
        if (links && links.length > 0) {
          animate(links, {
            opacity: [0, 1],
            translateX: [-15, 0],
            delay: stagger(60, { start: 100 }),
            duration: 350,
            ease: "outExpo",
          });
        }
      });
      return () => scope.revert();
    }
  }, [mobileMenuOpen, prefersReduced]);

  const toggleTheme = () => {
    const current = resolvedTheme || theme;
    setTheme(current === "dark" ? "light" : "dark");
  };

  const handleLanguageChange = (newLocale: Locale) => {
    document.cookie = `CHOPCHOP_LOCALE=${newLocale}; path=/; max-age=31536000`;
    if (document.documentElement) {
      document.documentElement.lang = newLocale;
    }
    window.location.reload();
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 border-b ${
        isScrolled || mobileMenuOpen
          ? "h-16 bg-[#FFF4E6] dark:bg-[#141415] border-[#D7C8B9] dark:border-[#383840] shadow-md"
          : "h-20 bg-transparent border-transparent"
      }`}
      style={{
        backgroundColor: (isScrolled || mobileMenuOpen)
          ? "var(--bg)"
          : "transparent",
        borderColor: (isScrolled || mobileMenuOpen) ? "var(--line)" : "transparent",
      }}
    >
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* LOGO */}
        <Link href="/" className="flex items-center gap-3 group shrink-0" aria-label="ChopChop Home">
          <div className="relative w-36 h-10 transition-transform duration-200 group-hover:scale-105">
            <Image
              src="/chopchop_logo.png"
              alt="ChopChop Africa"
              fill
              className="object-contain object-left"
              priority
            />
          </div>
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Navigation principale">
          {HEADER_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href === "/restaurants" && pathname?.startsWith("/restaurants")) ||
              (item.href === "/register" && (pathname?.startsWith("/register") || pathname?.startsWith("/devenir-partenaire")));

            return (
              <Link
                key={item.id}
                href={item.href}
                className="relative text-sm font-medium tracking-wide transition-colors duration-150 py-1 group"
                style={{
                  color: isActive ? "#E8181B" : "var(--text-soft)",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.color = "var(--text)";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.color = "var(--text-soft)";
                }}
              >
                {getNavLabel(item.labelKey)}
                <span
                  className={`absolute bottom-0 left-0 h-[2px] bg-[#E8181B] transition-all duration-300 rounded-full ${
                    isActive ? "w-full" : "w-0 group-hover:w-full"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* RIGHT CONTROLS: THEME + LANG + CART + CTA */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* THEME TOGGLE */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={t("themeDark")}
            className="p-2 rounded-full border transition-colors flex items-center justify-center cursor-pointer"
            style={{
              borderColor: "var(--line)",
              backgroundColor: "var(--card)",
              color: "var(--text)",
            }}
          >
            {mounted && (resolvedTheme === "light" || theme === "light") ? (
              // Sun icon
              <svg className="w-4 h-4 text-[#FF5A2B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            ) : (
              // Moon icon
              <svg className="w-4 h-4 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
            )}
          </button>

          {/* LANGUAGE SELECTOR */}
          <div
            className="flex items-center rounded-full p-0.5 border text-xs font-mono-receipt uppercase"
            style={{ borderColor: "var(--line)", backgroundColor: "var(--card)" }}
          >
            {(["fr", "en", "pt"] as Locale[]).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => handleLanguageChange(loc)}
                className={`px-2 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                  locale === loc
                    ? "bg-[#E8181B] text-white shadow-sm"
                    : "hover:text-[#E8181B]"
                }`}
                style={{
                  color: locale === loc ? "#FFFFFF" : "var(--muted)",
                }}
              >
                {loc}
              </button>
            ))}
          </div>

          {/* USER / AUTH LINK */}
          {mounted && isAuthenticated ? (
            <Link
              href={user?.role === "MANAGER" || user?.role === "SUPERADMIN" ? "/dashboard" : "/compte"}
              aria-label="Mon compte"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono-receipt transition-colors hover:border-[#E8181B]"
              style={{
                borderColor: "var(--line)",
                backgroundColor: "var(--card)",
                color: "var(--text)",
              }}
            >
              <svg className="w-3.5 h-3.5 text-[#E8181B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="font-semibold truncate max-w-[85px]">{user?.firstName || "Compte"}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden lg:inline-flex items-center text-xs font-semibold px-3 py-1.5 rounded-full transition-colors hover:text-[#E8181B]"
              style={{ color: "var(--text-soft)" }}
            >
              {t("login") || "Connexion"}
            </Link>
          )}

          {/* CART BUTTON WITH REAL STORE BADGE */}
          <Link
            href="/panier"
            aria-label={t("cartAria")}
            className="relative p-2 rounded-full border transition-colors flex items-center justify-center cursor-pointer"
            style={{
              borderColor: "var(--line)",
              backgroundColor: "var(--card)",
              color: "var(--text)",
            }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#E8181B] text-white text-[10px] font-bold flex items-center justify-center font-mono-receipt">
                {cartCount}
              </span>
            )}
          </Link>

          {/* ORDER CTA */}
          <Link
            href="/restaurants"
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm tracking-wide text-white transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-[#E8181B]/20"
            style={{ background: "var(--grad-cta)" }}
          >
            <span>{t("order")}</span>
            <svg
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>

          {/* MOBILE BURGER BUTTON */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? t("menuClose") : t("menuOpen")}
            className="md:hidden p-2 rounded-lg border transition-colors"
            style={{
              borderColor: "var(--line)",
              backgroundColor: "var(--card)",
              color: "var(--text)",
            }}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* MOBILE FULL-SCREEN / EXPANDABLE MENU */}
      {mobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          className="md:hidden fixed top-16 left-0 right-0 bottom-0 z-40 p-6 flex flex-col justify-between overflow-y-auto bg-[#FFF4E6] dark:bg-[#141415] border-t shadow-2xl"
          style={{
            backgroundColor: "var(--bg)",
            borderColor: "var(--line)",
          }}
        >
          <div className="flex flex-col gap-4 pt-2">
            {HEADER_NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href === "/restaurants" && pathname?.startsWith("/restaurants")) ||
                (item.href === "/register" && (pathname?.startsWith("/register") || pathname?.startsWith("/devenir-partenaire")));
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="mobile-nav-link text-2xl font-display-condensed tracking-wider py-2.5 border-b transition-colors flex items-center justify-between"
                  style={{
                    color: isActive ? "#E8181B" : "var(--text)",
                    borderColor: "var(--line)",
                  }}
                >
                  <span>{getNavLabel(item.labelKey)}</span>
                  {isActive && (
                    <span className="w-2 h-2 rounded-full bg-[#E8181B]" />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 pt-6 pb-6 mt-auto">
            {/* USER / AUTH BUTTON */}
            {mounted && isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  href={user?.role === "MANAGER" || user?.role === "SUPERADMIN" ? "/dashboard" : "/compte"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full p-3.5 rounded-2xl border transition-all flex items-center justify-between shadow-xs hover:border-[#E8181B]"
                  style={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--line)",
                    color: "var(--text)",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#E8181B]/10 text-[#E8181B] flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-[#E8181B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <span className="text-[11px] font-mono-receipt font-semibold text-[var(--text-soft)] uppercase block">
                        {user?.role === "MANAGER" || user?.role === "SUPERADMIN" ? "Tableau de bord" : "Mon compte"}
                      </span>
                      <span className="font-bold text-sm text-[var(--text)] truncate max-w-[180px] block">
                        {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : "Profil client"}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-mono-receipt font-bold text-[#E8181B] shrink-0">
                    Accéder →
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2 text-xs font-mono-receipt text-[var(--text-soft)] hover:text-[#E8181B] transition-colors text-center cursor-pointer"
                >
                  Se déconnecter
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3.5 px-4 rounded-xl text-center font-bold text-sm tracking-wide border transition-all flex items-center justify-center gap-2 hover:border-[#E8181B]"
                style={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--line)",
                  color: "var(--text)",
                }}
              >
                <svg className="w-4 h-4 text-[#E8181B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>{t("login") || "Connexion"}</span>
              </Link>
            )}

            {/* ORDER CTA */}
            <Link
              href="/restaurants"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3.5 rounded-xl text-center font-bold text-white tracking-wide font-display-condensed text-lg shadow-lg flex items-center justify-center gap-2 active:scale-[0.99] transition-transform"
              style={{ background: "var(--grad-cta)" }}
            >
              <span>{t("order")}</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
