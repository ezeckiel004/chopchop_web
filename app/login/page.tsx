import type { Metadata } from "next";
import LoginContent from "@/components/auth/LoginContent";
import BackgroundIcons from "@/components/restaurants/BackgroundIcons";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "Connexion — ChopChop",
  description: "Connectez-vous à votre espace ChopChop.",
};

export default function LoginPage() {
  return (
    <main
      className="min-h-screen flex items-center justify-center relative p-4 transition-colors duration-300 selection:bg-[#E8181B] selection:text-white"
      style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
    >
      {/* Floating background culinary icons */}
      <BackgroundIcons />

      {/* Decorative background blobs to match inscription */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-red-500/5 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-orange-500/5 blur-[100px] pointer-events-none" />
      
      <div className="absolute top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full flex justify-center">
        <LoginContent />
      </div>
    </main>
  );
}
