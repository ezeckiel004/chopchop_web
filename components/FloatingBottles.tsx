"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const HIDDEN_PREFIXES = ["/admin", "/dashboard"];

const ICONS = [
  { type: "image", src: "https://cdn-icons-png.flaticon.com/512/6201/6201416.png", alt: "Bouteille", size: 45, opacity: "opacity-[0.08]" },
  { type: "emoji", content: "🍅", size: 60, opacity: "opacity-[0.06]" },
  { type: "emoji", content: "🍋", size: 55, opacity: "opacity-[0.07]" },
  { type: "emoji", content: "🥑", size: 50, opacity: "opacity-[0.05]" },
  { type: "image", src: "https://cdn-icons-png.flaticon.com/512/6201/6201416.png", alt: "Bouteille", size: 35, opacity: "opacity-[0.08]" },
  { type: "emoji", content: "🍉", size: 65, opacity: "opacity-[0.05]" },
  { type: "emoji", content: "🍅", size: 40, opacity: "opacity-[0.07]" },
];

export default function FloatingBottles() {
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  
  const isHidden = HIDDEN_PREFIXES.some((prefix) => pathname?.startsWith(prefix));

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isHidden) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Icon 1 - Bouteille */}
      {ICONS[0].type === "image" ? (
        <img src={ICONS[0].src} alt="" className={`absolute top-[15%] left-[5%] w-[${ICONS[0].size}px] ${ICONS[0].opacity} animate-float-slow -rotate-12`} style={{ animationDelay: '0s' }} />
      ) : (
        <div className={`absolute top-[15%] left-[5%] text-[${ICONS[0].size}px] ${ICONS[0].opacity} animate-float-slow -rotate-12 grayscale-[0.2]`} style={{ animationDelay: '0s' }}>{ICONS[0].content}</div>
      )}

      {/* Icon 2 - Tomate */}
      <div className={`absolute top-[40%] right-[8%] text-[60px] opacity-[0.06] animate-float-medium rotate-12 grayscale-[0.2]`} style={{ animationDelay: '2s' }}>
        🍅
      </div>

      {/* Icon 3 - Citron */}
      <div className={`absolute bottom-[20%] left-[10%] text-[55px] opacity-[0.05] animate-float-slow rotate-45 grayscale-[0.2]`} style={{ animationDelay: '1s' }}>
        🍋
      </div>

      {/* Icon 4 - Avocat */}
      <div className={`absolute top-[75%] right-[25%] text-[50px] opacity-[0.06] animate-float-fast -rotate-6 grayscale-[0.2]`} style={{ animationDelay: '3s' }}>
        🥑
      </div>

      {/* Icon 5 - Petite bouteille */}
      <img src="https://cdn-icons-png.flaticon.com/512/6201/6201416.png" alt="" className={`absolute top-[5%] right-[30%] w-[35px] opacity-[0.08] animate-float-medium rotate-[-20deg]`} style={{ animationDelay: '1.5s' }} />
      
      {/* Icon 6 - Pastèque */}
      <div className={`absolute bottom-[10%] right-[45%] text-[65px] opacity-[0.04] animate-float-slow rotate-[15deg] grayscale-[0.2]`} style={{ animationDelay: '0.5s' }}>
        🍉
      </div>

      {/* Icon 7 - Petite Tomate */}
      <div className={`absolute top-[50%] left-[25%] text-[40px] opacity-[0.05] animate-float-fast rotate-[-15deg] grayscale-[0.2]`} style={{ animationDelay: '2.5s' }}>
        🍅
      </div>
    </div>
  );
}
