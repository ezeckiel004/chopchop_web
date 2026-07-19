"use client";

import Image from "next/image";

export default function SplashScreen() {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-chopchop-red via-chopchop-red-dark to-[#8B0000] dark:from-[#111111] dark:via-[#1A1A1A] dark:to-[#0A0A0A]">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-white blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-chopchop-orange blur-3xl" />
      </div>

      {/* Logo container */}
      <div className="relative animate-splash-pulse">
        <Image
          src="/chopchop_logo_1783116873430.png"
          alt="ChopChop"
          width={160}
          height={160}
          className="drop-shadow-2xl"
          priority
        />
      </div>

      {/* Brand name */}
      <h1 className="mt-6 text-4xl font-bold tracking-tight text-white font-display">
        ChopChop
      </h1>

      {/* Loading indicator */}
      <div className="mt-8 flex items-center gap-2">
        <div className="h-1 w-8 rounded-full bg-white/80 animate-splash-bar-1" />
        <div className="h-1 w-12 rounded-full bg-white animate-splash-bar-2" />
        <div className="h-1 w-8 rounded-full bg-white/80 animate-splash-bar-3" />
      </div>
    </div>
  );
}
