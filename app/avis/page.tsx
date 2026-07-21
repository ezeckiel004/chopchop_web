"use client";

import { useState, useEffect } from "react";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import { Star } from "lucide-react";
import { api } from "@/lib/api";

export default function AvisPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<any[]>("/restaurants")
      .then(async (restaurants) => {
        const allTestimonials: any[] = [];
        for (const r of restaurants.slice(0, 3)) {
          try {
            const data = await api.get<any>(`/restaurants/${r.slug}`);
            if (data.testimonials) {
              allTestimonials.push(
                ...data.testimonials.map((t: any) => ({
                  ...t,
                  restaurantName: data.name,
                  restaurantSlug: data.slug,
                }))
              );
            }
          } catch {
            // skip failing restaurants
          }
        }
        setReviews(allTestimonials);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Impossible de charger les avis.");
        setLoading(false);
      });
  }, []);

  const avgRating = reviews.length > 0
    ? (reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length).toFixed(1)
    : "0.0";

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

            {loading && (
              <div style={{ display: "flex", justifyContent: "center", padding: "40px 0" }}>
                <div style={{ width: "40px", height: "40px", border: "4px solid #E5E7EB", borderTopColor: "#E8181B", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              </div>
            )}

            {error && (
              <div style={{ color: "#6B7280", fontSize: "15px", fontFamily: "'Inter', sans-serif", padding: "20px 0" }}>
                {error}
              </div>
            )}

            {!loading && !error && reviews.length > 0 && (
            <>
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
                const count = reviews.filter((r: any) => r.rating === stars).length;
                return (
                  <div key={stars} style={{ display: "flex", alignItems: "center", gap: "clamp(8px, 2vw, 12px)" }}>
                    <span style={{ fontSize: "14px", fontWeight: 600, color: "#1A1A1A", minWidth: "12px" }}>{stars}</span>
                    <Star size={14} color="#F59E0B" fill="#F59E0B" />
                    <div style={{ width: "clamp(80px, 15vw, 120px)", height: "8px", background: "#E5E7EB", borderRadius: "9999px" }}>
                      <div style={{ height: "100%", width: `${reviews.length > 0 ? (count / reviews.length) * 100 : 0}%`, background: "#E8181B", borderRadius: "9999px" }} />
                    </div>
                    <span style={{ fontSize: "13px", color: "#6B7280" }}>{count}</span>
                  </div>
                );
              })}
            </div>
            </>
            )}
          </div>

          {/* Reviews grid */}
          {!loading && !error && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
            {reviews.map((review: any, idx: number) => (
              <div key={review.id || idx} style={{ background: "white", borderRadius: "20px", padding: "28px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", display: "flex", flexDirection: "column", gap: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: "48px", height: "48px", borderRadius: "9999px", overflow: "hidden", border: "2px solid #E5E7EB", background: "#E8181B", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: "18px" }}>
                      {review.customerName ? review.customerName[0].toUpperCase() : "?"}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "15px", color: "#1A1A1A", fontFamily: "'Inter', sans-serif" }}>{review.customerName}</div>
                      <div style={{ fontSize: "12px", color: "#6B7280" }}>{review.restaurantName || "Client"}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "2px" }}>
                    {Array.from({ length: review.rating }).map((_: any, i: number) => <Star key={i} size={13} color="#F59E0B" fill="#F59E0B" />)}
                  </div>
                </div>
                <p style={{ fontSize: "15px", lineHeight: 1.7, color: "#2D2D2D", margin: 0, fontFamily: "'Inter', sans-serif" }}>
                  &ldquo;{review.comment}&rdquo;
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "8px", borderTop: "1px solid #F3F4F6" }}>
                  <span style={{ fontSize: "12px", color: "#6B7280", fontFamily: "'Inter', sans-serif" }}>🍽️ {review.restaurantName}</span>
                  <span style={{ fontSize: "12px", color: "#6B7280" }}>
                    {new Date(review.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                  </span>
                </div>
              </div>
            ))}
          </div>
          )}

          {!loading && !error && reviews.length === 0 && (
            <div style={{ textAlign: "center", padding: "60px 0" }}>
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>💬</div>
              <h3 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "28px", color: "#1A1A1A", margin: "0 0 8px 0" }}>
                Aucun avis pour le moment
              </h3>
              <p style={{ color: "#6B7280", fontFamily: "'Inter', sans-serif" }}>
                Les avis des clients apparaîtront ici.
              </p>
            </div>
          )}
        </div>
      </section>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <Footer />
    </main>
  );
}
