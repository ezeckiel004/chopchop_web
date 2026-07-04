import type { Metadata } from "next";
import LoginContent from "@/components/auth/LoginContent";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "Connexion — ChopChop",
  description: "Connectez-vous à votre espace ChopChop.",
};

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111] flex items-center justify-center relative">
      {/* Decorative background blobs to match inscription */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-red-500/5 blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-orange-500/5 blur-[100px] pointer-events-none"></div>
      
      <div className="absolute top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full flex justify-center">
        <LoginContent />
      </div>
    </main>
  );
}
