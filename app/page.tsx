"use client";

import Header from "@/components/public/Header";
import HeroSection from "@/components/public/HeroSection";
import StatsSection from "@/components/public/StatsSection";
import QrFeatureSection from "@/components/public/QrFeatureSection";
import HowItWorksSection from "@/components/public/HowItWorksSection";
import TestimonialsSection from "@/components/public/TestimonialsSection";
import MomentsGallery from "@/components/public/MomentsGallery";
import Footer from "@/components/public/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111] overflow-x-hidden w-full">
      <Header />
      <HeroSection />
      <StatsSection />
      <QrFeatureSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <MomentsGallery />
      <Footer />
    </main>
  );
}
