import type { Metadata } from "next";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import Image from "next/image";

export const metadata: Metadata = {
  title: "À propos — ChopChop | Notre histoire",
  description: "Découvrez l'histoire de ChopChop, la plateforme qui connecte les restaurants africains avec leurs clients.",
};

export default function AProposPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111]">
      <Header />
      <section style={{ paddingTop: "120px", paddingBottom: "80px" }}>
        {/* Hero */}
        <div style={{ background: "#E8181B", padding: "80px 24px", marginBottom: "80px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "-80px", right: "-80px", width: "300px", height: "300px", borderRadius: "9999px", border: "2px solid rgba(255,255,255,0.1)" }} />
          <div style={{ maxWidth: "700px", margin: "0 auto", position: "relative", zIndex: 1 }}>
            <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 900, fontSize: "clamp(48px, 7vw, 80px)", textTransform: "uppercase", color: "white", lineHeight: 1, margin: "0 0 16px 0", letterSpacing: "-1px" }}>
              NOTRE <span style={{ color: "rgba(255,255,255,0.6)" }}>HISTOIRE</span>
            </h1>
            <p style={{ fontSize: "18px", color: "rgba(255,255,255,0.85)", lineHeight: 1.7, fontFamily: "'Inter', sans-serif", margin: 0 }}>
              ChopChop est né d'une simple conviction : la cuisine africaine mérite une technologie à la hauteur de sa richesse.
            </p>
          </div>
        </div>

        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 24px" }}>
          {/* Mission */}
          <div className="mission-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "clamp(24px, 5vw, 60px)", alignItems: "center", marginBottom: "80px" }}>
            <div>
              <div style={{ display: "inline-block", background: "rgba(232,24,27,0.08)", color: "#E8181B", fontSize: "12px", fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", padding: "6px 14px", borderRadius: "9999px", marginBottom: "16px" }}>
                Notre mission
              </div>
              <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 900, fontSize: "clamp(36px, 5vw, 52px)", textTransform: "uppercase", color: "#1A1A1A", lineHeight: 1.05, margin: "0 0 16px 0" }}>
                CONNECTER CHAQUE RESTAURANT<br /><span style={{ color: "#E8181B" }}>À SES CLIENTS</span>
              </h2>
              <p style={{ fontSize: "16px", color: "#6B7280", lineHeight: 1.8, fontFamily: "'Inter', sans-serif", margin: 0 }}>
                ChopChop est une plateforme SaaS multi-restaurants pensée pour l&apos;Afrique. Nous donnons aux restaurateurs les outils numériques pour gérer leur activité en ligne, et aux clients une expérience de commande moderne et fluide.
              </p>
            </div>
            <div style={{ borderRadius: "24px", overflow: "hidden", height: "360px", position: "relative" }}>
              <Image src="/restaurant_moments_1783117423032.jpg" alt="Moments ChopChop" fill style={{ objectFit: "cover" }} />
            </div>
          </div>

          {/* Values */}
          <div style={{ marginBottom: "80px" }}>
            <div style={{ textAlign: "center", marginBottom: "40px" }}>
              <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 900, fontSize: "clamp(32px, 4vw, 48px)", textTransform: "uppercase", color: "#1A1A1A", margin: 0, letterSpacing: "-0.5px" }}>
                NOS <span style={{ color: "#E8181B" }}>VALEURS</span>
              </h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "16px" }}>
              {[
                { icon: "⚡", title: "Rapidité", desc: "Livraison en moins de 30 min. On ne plaisante pas avec votre faim." },
                { icon: "🌍", title: "Africain", desc: "Pensé pour et par les Africains. Notre technologie s'adapte à nos réalités." },
                { icon: "🤝", title: "Partenariat", desc: "Les restaurants sont nos partenaires. Leur succès est le nôtre." },
                { icon: "✨", title: "Simplicité", desc: "Technologie puissante, expérience simple. Pour tous." },
              ].map((val, idx) => (
                <div key={idx} className="dash-card" style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "40px", marginBottom: "12px" }}>{val.icon}</div>
                  <h3 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: "22px", color: "#1A1A1A", margin: "0 0 8px 0", textTransform: "uppercase" }}>{val.title}</h3>
                  <p style={{ fontSize: "14px", color: "#6B7280", lineHeight: 1.6, margin: 0, fontFamily: "'Inter', sans-serif" }}>{val.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 768px) {
          .mission-grid {
            grid-template-columns: 1fr !important;
          }
          .mission-grid > div:first-child {
            order: 1;
          }
          .mission-grid > div:last-child {
            order: 0;
          }
        }
      `}</style>

      <Footer />
    </main>
  );
}
