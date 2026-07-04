import type { Metadata } from "next";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import ProductDetailContent from "@/components/public/ProductDetailContent";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  // Normally fetch product by slug to get title
  return {
    title: `Produit: ${params.slug} — ChopChop`,
    description: "Découvrez notre délicieux produit sur ChopChop.",
  };
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111]">
      <Header />
      <ProductDetailContent slug={params.slug} />
      <Footer />
    </main>
  );
}
