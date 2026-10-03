"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Menu, X, ArrowRight, User } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { useAuthStore } from "@/store/auth";
import { ThemeToggle } from "@/components/ThemeToggle";
import LanguageToggle from "@/components/LanguageToggle";
import { useTranslations } from "@/lib/i18n";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const cartCount = useCartStore((s) => s.items.reduce((acc, i) => acc + i.qty, 0));
  const { isAuthenticated, user } = useAuthStore();
  const t = useTranslations("header");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const navLinks = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.restaurants"), href: "/restaurants" },
    { label: t("nav.becomePartner"), href: "/register" },
    { label: t("nav.about"), href: "/a-propos" },
    { label: t("nav.contact"), href: "/contact" },
  ];

  const toggleMobile = () => setMobileOpen((prev) => !prev);
  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-300 ${scrolled ? "bg-white dark:bg-[#1A1A1A] shadow-md py-3" : "bg-white dark:bg-[#1A1A1A] py-4"
          }`}
      >
        <div className="w-full max-w-[1300px] mx-auto px-5 flex items-center justify-between">
          <Link href="/" className="flex-shrink-0 flex items-center" onClick={closeMobile}>
            <Image
              src="/chopchop_logo_1783116873430.png"
              alt="ChopChop Logo"
              width={180}
              height={60}
              className="h-12 md:h-16 w-auto object-contain"
              priority
            />
          </Link>

          <nav className="hidden lg:flex items-center space-x-8 xl:space-x-10">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-body font-semibold text-[15px] text-[#1A1A1A] dark:text-white hover:text-[#E8181B] transition-colors"
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <Link
                href={
                  user?.role === "SUPERADMIN" ? "/admin/restaurants" :
                  user?.role === "CLIENT" ? "/compte/commandes" :
                  user?.role === "DRIVER" ? "/livreur" :
                  "/dashboard"
                }
                className="font-body font-semibold text-[15px] text-[#E8181B] flex items-center gap-1.5 hover:text-[#C41114] transition-colors"
              >
                <User size={18} /> {user?.role === "CLIENT" ? t("nav.myAccount") : t("nav.dashboard")}
              </Link>
            ) : (
              <Link
                href="/login"
                className="font-body font-semibold text-[15px] text-[#1A1A1A] dark:text-white flex items-center gap-1.5 hover:text-[#E8181B] transition-colors"
              >
                <User size={18} /> {t("nav.login")}
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-3 sm:gap-4 md:gap-6">
            <ThemeToggle />
            <LanguageToggle />
            <Link
              href="/panier"
              className="relative flex items-center p-2 text-[#1A1A1A] dark:text-white hover:text-[#E8181B] transition-colors shrink-0"
              aria-label={t("cart.ariaLabel")}
              onClick={closeMobile}
            >
              <ShoppingCart size={24} strokeWidth={2.5} />
              {cartCount > 0 && (
                <span className="absolute top-0 -right-1 bg-[#E8181B] text-white text-[10px] font-extrabold w-[18px] h-[18px] rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link href="/restaurants" className="hidden sm:flex shrink-0" onClick={closeMobile}>
              <button className="btn-primary">
                {t("cta.order")} <ArrowRight size={16} strokeWidth={3} />
              </button>
            </Link>

            <div className="h-6 w-[1px] bg-[#E5E7EB] lg:hidden"></div>

            <button
              onClick={toggleMobile}
              className="lg:hidden p-2 text-[#1A1A1A] dark:text-white hover:text-[#E8181B] transition-colors focus:outline-none shrink-0"
              aria-label={mobileOpen ? t("mobile.closeAriaLabel") : t("mobile.openAriaLabel")}
            >
              {mobileOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </header>

      <div
        className={`fixed inset-0 bg-black/50 z-[990] lg:hidden transition-opacity duration-300 ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
        onClick={closeMobile}
      />

      <div
        className={`fixed top-0 right-0 w-[85%] sm:w-[350px] h-full bg-white dark:bg-[#1A1A1A] shadow-2xl z-[995] lg:hidden flex flex-col pt-[80px] pb-6 px-6 transition-transform duration-300 transform ${mobileOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="flex flex-col gap-2 flex-grow overflow-y-auto">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMobile}
              className="font-body font-semibold text-[17px] text-[#1A1A1A] dark:text-white hover:text-[#E8181B] hover:bg-[#F3F4F6] dark:bg-[#2D2D2D] p-3 rounded-xl transition-colors block"
            >
              {link.label}
            </Link>
          ))}

          <div className="h-[1px] bg-[#E5E7EB] my-4" />

          {isAuthenticated ? (
            <Link
              href={
                user?.role === "SUPERADMIN" ? "/admin/restaurants" :
                user?.role === "CLIENT" ? "/compte/commandes" :
                user?.role === "DRIVER" ? "/livreur" :
                "/dashboard"
              }
              onClick={closeMobile}
              className="font-body font-semibold text-[17px] text-[#E8181B] hover:bg-red-50 p-3 rounded-xl flex items-center gap-3 transition-colors"
            >
              <User size={20} /> {user?.role === "CLIENT" ? t("nav.myAccount") : t("nav.dashboard")}
            </Link>
          ) : (
            <Link
              href="/login"
              onClick={closeMobile}
              className="font-body font-semibold text-[17px] text-[#1A1A1A] dark:text-white hover:bg-[#F3F4F6] dark:bg-[#2D2D2D] p-3 rounded-xl flex items-center gap-3 transition-colors"
            >
              <User size={20} /> {t("nav.login")}
            </Link>
          )}
        </div>

        <div className="mt-auto pt-6 border-t border-[#E5E7EB] dark:border-[#2D2D2D]">
          <Link
            href="/restaurants"
            onClick={closeMobile}
            className="btn-primary w-full justify-center text-lg py-4 mt-2 shadow-[0_4px_14px_rgba(232,24,27,0.35)] block text-center"
          >
            {t("mobile.orderNow")}
          </Link>
        </div>
      </div>
    </>
  );
}
