import type { Metadata } from "next";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import ContactContent from "@/components/public/ContactContent";

export const metadata: Metadata = {
  title: "Contact — ChopChop",
  description: "Contactez ChopChop - Nous sommes là pour vous aider.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111]">
      <Header />
      <ContactContent />
      <Footer />
    </main>
  );
}
