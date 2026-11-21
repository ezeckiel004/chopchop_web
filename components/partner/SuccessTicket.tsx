"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { animate, createScope } from "animejs";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export interface SuccessTicketProps {
  role: "restaurant" | "livreur";
}

export default function SuccessTicket({ role }: SuccessTicketProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  const isRestaurant = role === "restaurant";

  useEffect(() => {
    if (!rootRef.current || prefersReduced) return;
    const root = rootRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Ticket rise
      animate(root, {
        opacity: [0, 1],
        scale: [0.95, 1],
        translateY: [20, 0],
        duration: 700,
        ease: "outExpo",
      });

      // 2. Stamp pop
      if (stampRef.current) {
        animate(stampRef.current, {
          scale: [1.8, 1],
          opacity: [0, 1],
          rotate: [-14, -6],
          duration: 650,
          delay: 300,
          ease: "outElastic(1, .6)",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [prefersReduced]);

  return (
    <div
      ref={rootRef}
      className="relative rounded-[28px] sm:rounded-[32px] border p-8 sm:p-10 text-center shadow-lg overflow-hidden"
      style={{
        backgroundColor: "var(--card)",
        borderColor: "var(--line)",
      }}
    >
      {/* STAMP REÇU */}
      <div
        ref={stampRef}
        className="inline-block px-5 py-2 rounded-xl border-3 border-[#E8181B] text-[#E8181B] font-display-condensed font-black text-2xl uppercase tracking-widest bg-[rgba(232,24,27,0.06)] shadow-sm mb-6"
        style={{ transform: "rotate(-6deg)" }}
      >
        REÇU · VALIDATION KYC
      </div>

      <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center mb-5">
        <CheckCircle2 className="w-9 h-9" />
      </div>

      <h2 className="font-display-condensed font-black text-3xl sm:text-4xl uppercase tracking-tight text-[var(--text)] mb-3">
        INSCRIPTION ENREGISTRÉE !
      </h2>

      <p className="text-sm sm:text-base text-[var(--text-soft)] max-w-md mx-auto leading-relaxed mb-8">
        {isRestaurant
          ? "Votre dossier partenaire restaurant est en cours d'examen par nos équipes. Vous recevrez une confirmation sous 24 h."
          : "Vos documents d'identité et votre dossier livreur sont en cours de vérification. Vous pourrez débuter vos livraisons dès validation."}
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          href="/login"
          className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#E8181B] hover:bg-[#d01518] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
        >
          <span>Accéder à la connexion</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/"
          className="w-full sm:w-auto px-6 py-3.5 rounded-full border text-xs font-bold uppercase tracking-wider transition-colors hover:bg-[var(--card-2)]"
          style={{
            borderColor: "var(--line)",
            color: "var(--text-soft)",
          }}
        >
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}
