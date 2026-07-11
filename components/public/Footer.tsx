"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Share2, MessageCircle, Globe, MapPin, Phone, Mail, ArrowUp } from "lucide-react";

const footerLinks = {
  "Plateforme": [
    { label: "Comment ça marche", href: "#" },
    { label: "Pour les restaurants", href: "/register" },
    { label: "Tarifs & abonnements", href: "#" },
    { label: "Blog", href: "#" },
  ],
  "Pour les clients": [
    { label: "Menu", href: "/menu" },
    { label: "Mes commandes", href: "#" },
    { label: "Avis clients", href: "/avis" },
    { label: "Aide & FAQ", href: "#" },
  ],
  "Légal": [
    { label: "Conditions d'utilisation", href: "#" },
    { label: "Politique de confidentialité", href: "#" },
    { label: "Cookies", href: "#" },
  ],
};

export default function Footer() {
  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const checkScrollTop = () => {
      if (!showScroll && window.scrollY > 400) {
        setShowScroll(true);
      } else if (showScroll && window.scrollY <= 400) {
        setShowScroll(false);
      }
    };
    window.addEventListener('scroll', checkScrollTop);
    return () => window.removeEventListener('scroll', checkScrollTop);
  }, [showScroll]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#1A1A1A] text-white pt-16">
      <div className="max-w-[1280px] mx-auto px-6">
        {/* CTA Register */}
        <div className="bg-gradient-to-r from-[#E8181B] to-[#FF6B35] rounded-3xl p-8 md:p-10 mb-16 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_12px_40px_rgba(232,24,27,0.2)]">
          <div className="text-white text-center md:text-left">
            <h2 className="font-display font-black text-3xl md:text-4xl uppercase mb-2">Vous êtes un restaurant ?</h2>
            <p className="font-body text-white/90 text-[15px] max-w-lg m-0">
              Rejoignez ChopChop et développez votre activité. Gagnez en visibilité et simplifiez la gestion de vos commandes.
            </p>
          </div>
          <Link href="/register" className="bg-white text-[#E8181B] font-bold font-body px-8 py-4 rounded-full hover:bg-gray-50 hover:scale-105 transition-all shadow-lg shrink-0 text-[15px]">
            Devenir partenaire
          </Link>
        </div>

        <div className="flex flex-col md:flex-row gap-8 lg:gap-24 mb-12">
          {/* Brand column */}
          <div className="flex flex-col gap-5 md:max-w-[320px]">
            <Link href="/" className="inline-flex">
              <Image
                src="/chopchop_logo_1783116873430.png"
                alt="ChopChop Logo"
                width={180}
                height={60}
                className="h-12 md:h-16 w-auto object-contain bg-white dark:bg-[#1A1A1A] p-2 rounded-xl"
              />
            </Link>

            <p className="font-body text-[14px] leading-[1.7] text-white/60">
              La plateforme SaaS multi-restaurants qui connecte les restaurants africains avec leurs clients. Rapide, simple et efficace.
            </p>

            <div className="flex flex-col gap-2.5">
              {[
                { icon: <MapPin size={15} />, text: "Abidjan, Côte d'Ivoire" },
                { icon: <Phone size={15} />, text: "+225 07 00 00 00 00" },
                { icon: <Mail size={15} />, text: "hello@chopchop.africa" },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 text-[13px] text-white/65 break-all"
                >
                  <span className="text-chopchop-red shrink-0">{item.icon}</span>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>

            {/* Social */}
            <div className="flex gap-3 mt-2">
              {[
                { icon: <Share2 size={18} />, href: "#", label: "Partager" },
                { icon: <MessageCircle size={18} />, href: "#", label: "WhatsApp" },
                { icon: <Globe size={18} />, href: "#", label: "Web" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="w-10 h-10 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:bg-chopchop-red hover:border-chopchop-red hover:text-white transition-all duration-200 shrink-0"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Links columns */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Object.entries(footerLinks).map(([title, links]) => (
              <div key={title} className="flex flex-col gap-4">
                <h3 className="font-display font-bold text-[18px] text-white uppercase tracking-[0.5px] m-0">
                  {title}
                </h3>
                <ul className="flex flex-col gap-3 m-0 p-0 list-none">
                  {links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="font-body text-[14px] text-white/60 hover:text-chopchop-red transition-colors duration-200"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex justify-between items-center py-5 flex-wrap gap-2 border-t border-white/10">
          <p className="text-[13px] text-white/40 font-body m-0">
            © 2026 ChopChop Africa. Tous droits réservés.
          </p>
          <div className="flex gap-4">
            {/* Links or empty space can go here if needed */}
          </div>
        </div>
      </div>

      {/* Floating Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-6 right-6 z-50 p-3.5 rounded-full bg-[#E8181B] text-white shadow-[0_4px_14px_rgba(232,24,27,0.4)] hover:-translate-y-1 transition-all duration-300 ${
          showScroll ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"
        }`}
        aria-label="Retour en haut"
      >
        <ArrowUp size={22} />
      </button>
    </footer>
  );
}
