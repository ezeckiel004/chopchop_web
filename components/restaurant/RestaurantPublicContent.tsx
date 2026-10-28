"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { api } from "@/lib/api";
import { getFontById } from "@/lib/fontRegistry";
import ProductDrawer from "@/components/restaurant/ProductDrawer";

import TemplateModernBistro from "./templates/TemplateModernBistro";
import TemplateImmersiveNoir from "./templates/TemplateImmersiveNoir";
import TemplateGourmetLuxe from "./templates/TemplateGourmetLuxe";
import TemplatePopGourmand from "./templates/TemplatePopGourmand";
import TemplateStreetBold from "./templates/TemplateStreetBold";
import TemplateCarteBistrot from "./templates/TemplateCarteBistrot";
import TemplateZenMinimal from "./templates/TemplateZenMinimal";

export default function RestaurantPublicContent({ slug }: { slug: string }) {
  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const cartStore = useCartStore();
  const cartCount = cartStore.items.reduce((acc, i) => acc + i.qty, 0);

  useEffect(() => {
    api.get<any>(`/restaurants/${slug}`)
      .then(data => {
        setRestaurant(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex justify-center items-center">
        <div className="w-16 h-16 border-4 border-gray-200 rounded-full animate-spin border-t-[#E8181B]" />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111111] flex flex-col justify-center items-center p-5 text-center">
        <div className="text-8xl mb-6">🤷‍♂️</div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Restaurant Introuvable</h1>
        <p className="text-gray-500 mb-8 max-w-md">Ce restaurant n'existe pas ou n'est plus disponible sur notre plateforme.</p>
        <Link href="/restaurants" className="btn-primary">
          <ArrowLeft className="mr-2 w-5 h-5" /> Retour aux restaurants
        </Link>
      </div>
    );
  }

  const allProducts = restaurant.categories?.flatMap((c: any) => c.products) || [];
  const displayedProducts = activeCategory === "all"
    ? allProducts
    : restaurant.categories?.find((c: any) => c.id === activeCategory)?.products || [];

  const themeColor = restaurant.settings?.themeColor || "#E8181B";
  const fontFamily = restaurant.settings?.fontFamily || "Inter";
  const socialLinks = restaurant.settings?.socialLinks || {};
  const language = ((restaurant.settings?.language || socialLinks?.language || "fr").toLowerCase().startsWith("en") ? "en" : "fr") as "fr" | "en";

  // Template selection
  const templateId =
    restaurant.settings?.template ||
    socialLinks?.template ||
    "modern-bistro";

  const templateProps = {
    restaurant,
    slug,
    activeCategory,
    setActiveCategory,
    displayedProducts,
    allProducts,
    selectedProduct,
    setSelectedProduct,
    openFaq,
    setOpenFaq,
    scrolled,
    themeColor,
    fontFamily,
    socialLinks,
    cartStore,
    cartCount,
    language,
  };

  const fontObj = getFontById(fontFamily);

  return (
    <main
      className="min-h-screen"
      style={{ fontFamily: fontObj.family }}
    >
      <style>{`
        @import url('${fontObj.googleFontUrl}');
        :root {
          --theme-primary: ${themeColor};
          --restaurant-font: ${fontObj.family};
        }
        .font-display, .font-zen {
          font-family: var(--restaurant-font) !important;
        }
      `}</style>

      {/* Product Drawer (Shared across all templates) */}
      {selectedProduct && (
        <ProductDrawer
          product={selectedProduct}
          restaurant={restaurant}
          themeColor={themeColor}
          language={language}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {/* Render Selected Template */}
      {(() => {
        switch (templateId) {
          case "gourmet-luxe":
          case "pop-gourmand":
            return <TemplatePopGourmand {...templateProps} />;
          case "street-bold":
          case "carte-bistrot":
            return <TemplateCarteBistrot {...templateProps} />;
          case "zen-minimal":
            return <TemplateZenMinimal {...templateProps} />;
          case "immersive-noir":
          case "modern-bistro":
          default:
            return <TemplateImmersiveNoir {...templateProps} />;
        }
      })()}
    </main>
  );
}
