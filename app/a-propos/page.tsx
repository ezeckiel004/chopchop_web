"use client";

import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import Image from "next/image";
import { useTranslations } from "@/lib/i18n";

export default function AProposPage() {
  const t = useTranslations("about");
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111]">
      <Header />
      <section style={{ paddingTop: "120px", paddingBottom: "80px" }}>
        {/* Hero */}
        <div style={{ background: "#E8181B", padding: "80px 24px", marginBottom: "80px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "-80px", right: "-80px", width: "300px", height: "300px", borderRadius: "9999px", border: "2px solid rgba(255,255,255,0.1)" }} />
          <div style={{ maxWidth: "700px", margin: "0 auto", position: "relative", zIndex: 1 }}>
            <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 900, fontSize: "clamp(48px, 7vw, 80px)", textTransform: "uppercase", color: "white", lineHeight: 1, margin: "0 0 16px 0", letterSpacing: "-1px" }}>
              {t("heroHeadline")}
            </h1>
            <p style={{ fontSize: "18px", color: "rgba(255,255,255,0.85)", lineHeight: 1.7, fontFamily: "'Inter', sans-serif", margin: 0 }}>
              {t("heroDescription")}
            </p>
          </div>
        </div>

        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 24px" }}>
          {/* Mission */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[clamp(24px,5vw,60px)] items-center mb-20">
            <div className="max-md:order-1">
              <div style={{ display: "inline-block", background: "rgba(232,24,27,0.08)", color: "#E8181B", fontSize: "12px", fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase", padding: "6px 14px", borderRadius: "9999px", marginBottom: "16px" }}>
                {t("missionBadge")}
              </div>
              <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 900, fontSize: "clamp(36px, 5vw, 52px)", textTransform: "uppercase", color: "#1A1A1A", lineHeight: 1.05, margin: "0 0 16px 0" }}>
                {t("missionHeadline")}
              </h2>
              <p style={{ fontSize: "16px", color: "#6B7280", lineHeight: 1.8, fontFamily: "'Inter', sans-serif", margin: 0 }}>
                {t("missionDescription")}
              </p>
            </div>
            <div className="max-md:order-0" style={{ borderRadius: "24px", overflow: "hidden", height: "360px", position: "relative" }}>
              <Image src="/restaurant_moments_1783117423032.jpg" alt="Moments ChopChop" fill style={{ objectFit: "cover" }} />
            </div>
          </div>

          {/* Values */}
          <div style={{ marginBottom: "80px" }}>
            <div style={{ textAlign: "center", marginBottom: "40px" }}>
              <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 900, fontSize: "clamp(32px, 4vw, 48px)", textTransform: "uppercase", color: "#1A1A1A", margin: 0, letterSpacing: "-0.5px" }}>
                {t("valuesHeadline")}
              </h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "16px" }}>
              {[
                { icon: "⚡", titleKey: "value1Title", descKey: "value1Desc" },
                { icon: "🌍", titleKey: "value2Title", descKey: "value2Desc" },
                { icon: "🤝", titleKey: "value3Title", descKey: "value3Desc" },
                { icon: "✨", titleKey: "value4Title", descKey: "value4Desc" },
              ].map((val, idx) => (
                <div key={idx} className="dash-card" style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "40px", marginBottom: "12px" }}>{val.icon}</div>
                  <h3 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: "22px", color: "#1A1A1A", margin: "0 0 8px 0", textTransform: "uppercase" }}>{t(val.titleKey)}</h3>
                  <p style={{ fontSize: "14px", color: "#6B7280", lineHeight: 1.6, margin: 0, fontFamily: "'Inter', sans-serif" }}>{t(val.descKey)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
