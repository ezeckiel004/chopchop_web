import type { Metadata } from "next";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import Image from "next/image";
import { Star } from "lucide-react";

export const metadata: Metadata = {
  title: "Avis clients — ChopChop",
  description: "Découvrez ce que nos clients pensent de ChopChop. Avis vérifiés et témoignages.",
};

const reviews = [
  { name: "Aminata Koné", role: "Cliente fidèle", avatar: "/avatar_customer1_1783116873430.jpg", rating: 5, date: "28 juin 2026", comment: "ChopChop a révolutionné ma façon de commander. Livraison ultra rapide, les plats arrivent toujours bien chauds. Je recommande à tous mes amis !", dish: "Jollof Rice Royal" },
  { name: "Kwame Mensah", role: "Manager TechHub", avatar: "/avatar_customer2_1783117565805.jpg", rating: 5, date: "15 juin 2026", comment: "On commande pour toute notre équipe via ChopChop. Le tableau de bord est incroyablement bien pensé. Service client au top !", dish: "Burger Diallo Spécial" },
  { name: "Fatou Diallo", role: "Restauratrice Lagos", avatar: "/avatar_customer3_1783118103268.jpg", rating: 5, date: "3 juin 2026", comment: "Depuis que j'ai rejoint ChopChop, mes commandes ont augmenté de 40%. La plateforme est simple, efficace et mes clients l'adorent.", dish: "Suya Royale" },
  { name: "Ibrahim Traoré", role: "Client", avatar: "/avatar_customer2_1783117565805.jpg", rating: 4, date: "22 mai 2026", comment: "Très bonne application. Les plats sont délicieux et la livraison est ponctuelle. Parfois quelques minutes de retard mais l'équipe est réactive.", dish: "Alloco Croustillant" },
  { name: "Aïcha Bamba", role: "Cliente", avatar: "/avatar_customer1_1783116873430.jpg", rating: 5, date: "11 mai 2026", comment: "Le Suya Royale est à tomber ! Jamais mangé un truc aussi bon commandé en ligne. L'app est super intuitive, j'adore.", dish: "Suya Royale" },
  { name: "Cédric Kouassi", role: "Entrepreneur", avatar: "/avatar_customer3_1783118103268.jpg", rating: 5, date: "5 mai 2026", comment: "ChopChop c'est la plateforme qu'attendait toute l'Afrique ! Simple, rapide, et les partenariats restaurants sont de qualité.", dish: "Bowl Tropical" },
];

export default function AvisPage() {
  const avgRating = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);

  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111]">
      <Header />
      <section style={{ paddingTop: "120px", paddingBottom: "80px", padding: "120px 24px 80px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: "60px" }}>
            <div style={{ display: "inline-block", background: "rgba(232,24,27,0.08)", color: "#E8181B", fontSize: "12px", fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", padding: "6px 14px", borderRadius: "9999px", marginBottom: "16px" }}>
              Avis clients
            </div>
            <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 900, fontSize: "clamp(40px, 6vw, 64px)", textTransform: "uppercase", color: "#1A1A1A", lineHeight: 1.05, margin: "0 0 20px 0" }}>
              CE QUE PENSENT<br /><span style={{ color: "#E8181B" }}>NOS CLIENTS</span>
            </h1>
            {/* Rating summary */}
            <div style={{ display: "flex", justifyContent: "center", gap: "clamp(16px, 4vw, 40px)", flexWrap: "wrap" }}>
              <div>
                <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 900, fontSize: "64px", color: "#1A1A1A", lineHeight: 1 }}>{avgRating}</div>
                <div style={{ display: "flex", gap: "4px", justifyContent: "center", marginBottom: "4px" }}>
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={18} color="#F59E0B" fill="#F59E0B" />)}
                </div>
                <div style={{ fontSize: "14px", color: "#6B7280", fontFamily: "'Inter', sans-serif" }}>{reviews.length} avis vérifiés</div>
              </div>
              {[5, 4, 3].map((stars) => {
                const count = reviews.filter(r => r.rating === stars).length;
                return (
                  <div key={stars} style={{ display: "flex", alignItems: "center", gap: "clamp(8px, 2vw, 12px)" }}>
                    <span style={{ fontSize: "14px", fontWeight: 600, color: "#1A1A1A", minWidth: "12px" }}>{stars}</span>
                    <Star size={14} color="#F59E0B" fill="#F59E0B" />
                    <div style={{ width: "clamp(80px, 15vw, 120px)", height: "8px", background: "#E5E7EB", borderRadius: "9999px" }}>
                      <div style={{ height: "100%", width: `${(count / reviews.length) * 100}%`, background: "#E8181B", borderRadius: "9999px" }} />
                    </div>
                    <span style={{ fontSize: "13px", color: "#6B7280" }}>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reviews grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
            {reviews.map((review, idx) => (
              <div key={idx} style={{ background: "white", borderRadius: "20px", padding: "28px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", display: "flex", flexDirection: "column", gap: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: "48px", height: "48px", borderRadius: "9999px", overflow: "hidden", border: "2px solid #E5E7EB" }}>
                      <Image src={review.avatar} alt={review.name} width={48} height={48} style={{ objectFit: "cover", width: "100%", height: "100%" }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "15px", color: "#1A1A1A", fontFamily: "'Inter', sans-serif" }}>{review.name}</div>
                      <div style={{ fontSize: "12px", color: "#6B7280" }}>{review.role}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "2px" }}>
                    {Array.from({ length: review.rating }).map((_, i) => <Star key={i} size={13} color="#F59E0B" fill="#F59E0B" />)}
                  </div>
                </div>
                <p style={{ fontSize: "15px", lineHeight: 1.7, color: "#2D2D2D", margin: 0, fontFamily: "'Inter', sans-serif" }}>
                  &ldquo;{review.comment}&rdquo;
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "8px", borderTop: "1px solid #F3F4F6" }}>
                  <span style={{ fontSize: "12px", color: "#6B7280", fontFamily: "'Inter', sans-serif" }}>🍽️ {review.dish}</span>
                  <span style={{ fontSize: "12px", color: "#6B7280" }}>{review.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
