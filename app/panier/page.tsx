import type { Metadata } from "next";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import CartPageContent from "@/components/public/CartPageContent";

export const metadata: Metadata = {
  title: "Mon panier — ChopChop",
  description: "Votre panier ChopChop - Vérifiez votre commande et passez à la caisse.",
};

export default function CartPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111]">
      <Header />
      <div style={{ paddingTop: "72px" }}>
        <CartPageContent />
      </div>
      <Footer />
    </main>
  );
}
