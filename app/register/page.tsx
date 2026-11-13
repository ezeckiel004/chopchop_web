import type { Metadata } from "next";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import RegisterContent from "@/components/auth/RegisterContent";

export const metadata: Metadata = {
  title: "Devenir Partenaire — ChopChop",
  description: "Inscrivez votre restaurant sur ChopChop et développez votre clientèle.",
};

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111] flex flex-col justify-between">
      <Header />
      <div className="pt-28 pb-16 px-4 flex items-center justify-center relative overflow-hidden flex-1">
        {/* Decorative background blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-red-500/5 blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-orange-500/5 blur-[100px] pointer-events-none"></div>

        <div className="relative z-10 w-full max-w-2xl">
          <RegisterContent />
        </div>
      </div>
      <Footer />
    </main>
  );
}
