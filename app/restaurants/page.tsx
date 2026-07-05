import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import RestaurantsPageContent from "@/components/public/RestaurantsPageContent";

export const metadata = {
  title: "Restaurants | ChopChop",
  description: "Découvrez tous nos restaurants partenaires",
};

export default function RestaurantsPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-[#111111] pt-24">
      <Header />
      <RestaurantsPageContent />
      <Footer />
    </main>
  );
}
