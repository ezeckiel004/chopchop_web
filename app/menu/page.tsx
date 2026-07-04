import type { Metadata } from "next";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import MenuPageContent from "@/components/public/MenuPageContent";

export const metadata: Metadata = {
  title: "Menu — ChopChop | Tous nos plats",
  description: "Découvrez notre menu complet : burgers, jollof rice, suya, alloco et bien plus. Filtrez par catégorie et commandez en ligne.",
};

export default function MenuPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111]">
      <Header />
      <div style={{ paddingTop: "72px" }}>
        <MenuPageContent />
      </div>
      <Footer />
    </main>
  );
}
