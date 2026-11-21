import type { Metadata } from "next";
import Header from "@/components/sections/Header";
import Footer from "@/components/sections/Footer";
import BackgroundIcons from "@/components/restaurants/BackgroundIcons";
import ContactHero from "@/components/contact/ContactHero";
import ContactFormTicket from "@/components/contact/ContactFormTicket";
import ContactInfoCards from "@/components/contact/ContactInfoCards";
import WhatsAppCtaBand from "@/components/contact/WhatsAppCtaBand";
import ContactFaqSection from "@/components/contact/ContactFaqSection";
import { BreadcrumbSchema } from "@/components/seo/SchemaMarkup";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";

export const metadata: Metadata = {
  title: "Contact | Parlons Ensemble — ChopChop Africa",
  description:
    "Une question, un partenariat ou une demande de support ? Contactez l'équipe ChopChop. Réponse garantie en moins de 24 h.",
  alternates: {
    canonical: `${BASE_URL}/contact`,
  },
  openGraph: {
    title: "Contact | Parlons Ensemble — ChopChop",
    description:
      "Une question, un partenariat ou une demande de support ? Contactez l'équipe ChopChop. On vous répond en moins de 24 h.",
    url: `${BASE_URL}/contact`,
    siteName: "ChopChop Africa",
    type: "website",
    images: [
      {
        url: `${BASE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Contactez ChopChop",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact | Parlons Ensemble — ChopChop",
    description:
      "Une question, un partenariat ou une demande de support ? On vous répond en moins de 24 h.",
    images: [`${BASE_URL}/og-image.png`],
  },
};

export default function ContactPage() {
  const breadcrumbs = [
    { name: "Accueil", url: "/" },
    { name: "Contact", url: "/contact" },
  ];

  return (
    <>
      <BreadcrumbSchema items={breadcrumbs} />
      <div
        className="relative min-h-screen overflow-x-hidden selection:bg-[#E8181B] selection:text-white transition-colors duration-300"
        style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
      >
        {/* Floating Background Icons */}
        <BackgroundIcons />

        {/* Global Navigation Header */}
        <Header />

        {/* Contact Page Main Content */}
        <main className="relative z-10">
          {/* Hero Section */}
          <ContactHero />

          {/* Form & Info Section (2 Columns Grid) */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Perforated Ticket Contact Form */}
              <div className="lg:col-span-7">
                <ContactFormTicket />
              </div>

              {/* Right Column: 4 Info Cards + WhatsApp CTA Banner */}
              <div className="lg:col-span-5 space-y-5">
                <ContactInfoCards />
                <WhatsAppCtaBand />
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <ContactFaqSection />
        </main>

        {/* Global Footer */}
        <Footer />
      </div>
    </>
  );
}
