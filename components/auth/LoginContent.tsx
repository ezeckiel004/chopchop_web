"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { Lock, Mail, ArrowRight, Loader2 } from "lucide-react";

export default function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const success = await login(email, password);
    
    if (success) {
      const user = useAuthStore.getState().user;
      if (user?.role === "superadmin") {
        router.push("/admin/restaurants");
      } else {
        router.push("/dashboard/commandes");
      }
    } else {
      setError("Identifiants incorrects. Veuillez réessayer.");
      setLoading(false);
    }
  };

  return (
    <div style={{ width: "100%", maxWidth: "440px", padding: "24px" }}>
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <div
          style={{
            width: "56px",
            height: "56px",
            background: "linear-gradient(135deg, #E8181B, #FF6B35)",
            borderRadius: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "24px",
            fontWeight: 900,
            color: "white",
            fontFamily: "'Barlow Condensed', sans-serif",
            margin: "0 auto 16px",
            boxShadow: "0 8px 24px rgba(232,24,27,0.3)",
          }}
        >
          CC
        </div>
        <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 900, fontSize: "32px", textTransform: "uppercase", color: "#1A1A1A", margin: "0 0 8px 0" }}>
          Bon retour sur <span style={{ color: "#E8181B" }}>ChopChop</span>
        </h1>
        <p style={{ fontSize: "14px", color: "#6B7280", fontFamily: "'Inter', sans-serif", margin: 0 }}>
          Connectez-vous à votre espace de gestion.
        </p>
      </div>

      <div style={{ background: "white", borderRadius: "24px", padding: "32px", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" }}>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          
          {error && (
            <div style={{ background: "rgba(239,68,68,0.1)", color: "#EF4444", padding: "12px", borderRadius: "12px", fontSize: "13px", fontWeight: 500, textAlign: "center" }}>
              {error}
            </div>
          )}

          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: 600, color: "#1A1A1A", marginBottom: "6px", fontFamily: "'Inter', sans-serif" }}>
              Adresse Email
            </label>
            <div style={{ position: "relative" }}>
              <Mail size={18} color="#6B7280" style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@chopchop.africa"
                style={{ width: "100%", padding: "12px 14px 12px 42px", borderRadius: "12px", border: "1.5px solid #E5E7EB", fontFamily: "'Inter', sans-serif", fontSize: "14px", outline: "none", transition: "border-color 0.2s ease", boxSizing: "border-box" }}
                onFocus={(e) => (e.target.style.borderColor = "#E8181B")}
                onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
              />
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#1A1A1A", fontFamily: "'Inter', sans-serif" }}>
                Mot de passe
              </label>
              <a href="#" style={{ fontSize: "12px", color: "#E8181B", textDecoration: "none", fontWeight: 600 }}>Mot de passe oublié ?</a>
            </div>
            <div style={{ position: "relative" }}>
              <Lock size={18} color="#6B7280" style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)" }} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ width: "100%", padding: "12px 14px 12px 42px", borderRadius: "12px", border: "1.5px solid #E5E7EB", fontFamily: "'Inter', sans-serif", fontSize: "14px", outline: "none", transition: "border-color 0.2s ease", boxSizing: "border-box" }}
                onFocus={(e) => (e.target.style.borderColor = "#E8181B")}
                onBlur={(e) => (e.target.style.borderColor = "#E5E7EB")}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: "12px",
              background: loading ? "#F3F4F6" : "linear-gradient(135deg, #E8181B, #FF6B35)",
              color: loading ? "#9CA3AF" : "white",
              border: "none",
              fontFamily: "'Inter', sans-serif",
              fontWeight: 700,
              fontSize: "15px",
              cursor: loading ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              boxShadow: loading ? "none" : "0 4px 14px rgba(232,24,27,0.35)",
              marginTop: "8px",
              transition: "all 0.2s ease"
            }}
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : (
              <>
                Se connecter
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Helper text for the prompt */}
      <div style={{ marginTop: "24px", textAlign: "center", fontSize: "12px", color: "#6B7280", fontFamily: "'Inter', sans-serif", background: "white", padding: "12px", borderRadius: "12px", border: "1px dashed #E5E7EB" }}>
        <p style={{ margin: "0 0 4px 0", fontWeight: 600 }}>Comptes de test :</p>
        <p style={{ margin: "2px 0" }}>Super Admin: <code>admin@chopchop.africa</code> / <code>admin</code></p>
        <p style={{ margin: "2px 0" }}>Manager: <code>manager@restaurant.ci</code> / <code>manager</code></p>
      </div>
    </div>
  );
}
