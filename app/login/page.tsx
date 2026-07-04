import type { Metadata } from "next";
import LoginContent from "@/components/auth/LoginContent";

export const metadata: Metadata = {
  title: "Connexion — ChopChop",
  description: "Connectez-vous à votre espace ChopChop.",
};

export default function LoginPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#F5F5F5", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <LoginContent />
    </main>
  );
}
