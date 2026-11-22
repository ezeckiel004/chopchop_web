"use client";

import { useEffect, useRef } from "react";
import { animate, createScope, svg } from "animejs";
import { QrCode, Check } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import ZigzagEdge from "@/components/ui/ZigzagEdge";

export interface PartnerTicketPreviewProps {
  role: "restaurant" | "livreur";
  step?: number;
  managerName?: string;
  restaurantName?: string;
  docCount?: number;
}

export default function PartnerTicketPreview({
  role,
  step = 1,
  managerName = "",
  restaurantName = "",
  docCount = 0,
}: PartnerTicketPreviewProps) {
  const t = useTranslations("partner");
  const ticketRef = useRef<HTMLDivElement>(null);
  const routePathRef = useRef<SVGPathElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  const isRestaurant = role === "restaurant";

  useEffect(() => {
    if (!ticketRef.current || prefersReduced) return;
    const ticket = ticketRef.current;
    const scope = createScope({ root: ticket });

    scope.add(() => {
      // Entrance tilt & rise
      animate(ticket, {
        opacity: [0, 1],
        translateY: [35, 0],
        rotate: [-8, -3],
        duration: 850,
        ease: "outExpo",
      });

      // Dotted courier route drawing
      if (routePathRef.current) {
        try {
          const drawable = svg.createDrawable(routePathRef.current);
          animate(drawable, {
            draw: ["0 0", "0 1"],
            duration: 1000,
            delay: 400,
            ease: "outExpo",
          });
        } catch {
          if (routePathRef.current) {
            routePathRef.current.style.opacity = "1";
          }
        }
      }
    });

    return () => {
      scope.revert();
    };
  }, [role, prefersReduced]);

  const displayManager = managerName.trim()
    ? managerName.split(" ").map((w, i) => (i === 0 ? w : `${w[0]}.`)).join(" ")
    : "Jean K.";

  const displayResto = restaurantName.trim() ? restaurantName : "—";
  const displayDocs = docCount > 0 ? `${docCount} reçu${docCount > 1 ? "s" : ""}` : "—";

  return (
    <div
      ref={ticketRef}
      className="hidden md:block w-72 lg:w-80 rounded-t-[20px] p-5 pb-6 border-t border-x relative shadow-xl transition-all duration-300 origin-bottom-left select-none will-change-transform"
      style={{
        backgroundColor: "var(--card)",
        borderColor: "var(--line)",
        transform: "rotate(-3deg)",
      }}
    >
      {isRestaurant ? (
        /* RESTAURANT LIVE TICKET */
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between text-[11px] font-mono-receipt font-bold tracking-wider uppercase">
            <span className="text-[var(--muted)]">FICHE PARTENAIRE · N° 0001</span>
            <span className="text-[#E8181B]">EN COURS</span>
          </div>

          <div className="border-b border-dashed" style={{ borderColor: "var(--line)" }} />

          {/* Rows */}
          <div className="space-y-2.5 text-xs font-mono-receipt">
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted)]">Manager</span>
              <span className="font-bold text-[var(--text)]">{displayManager}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted)]">Restaurant</span>
              <span className="font-bold text-[var(--text)]">{displayResto}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted)]">Documents</span>
              <span className="font-bold text-[var(--text)]">{displayDocs}</span>
            </div>
          </div>

          <div className="border-b border-dashed" style={{ borderColor: "var(--line)" }} />

          {/* Bottom Stamp + QR Code */}
          <div className="flex items-center justify-between pt-1">
            <div className="px-3 py-1.5 rounded-lg border border-[#E8181B] text-[#E8181B] text-[11px] font-mono-receipt font-black uppercase tracking-wider bg-[rgba(232,24,27,0.05)]">
              ÉTAPE {step} SUR 3
            </div>
            <div className="w-9 h-9 rounded-md bg-[var(--card-2)] border border-[var(--line)] flex items-center justify-center text-[var(--text)]">
              <QrCode className="w-6 h-6 text-[var(--text)]" />
            </div>
          </div>
        </div>
      ) : (
        /* COURIER SAMPLE COURSE TICKET */
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between text-[11px] font-mono-receipt font-bold tracking-wider uppercase">
            <span className="text-[var(--muted)]">BON DE COURSE · EXEMPLE</span>
            <span className="text-[#E8181B]">#1042</span>
          </div>

          {/* Dotted Route Graphic */}
          <div className="py-2">
            <div className="relative h-14 flex items-center justify-between px-2">
              <svg
                className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
                viewBox="0 0 240 50"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  ref={routePathRef}
                  d="M15 35 Q 70 5, 120 28 T 225 22"
                  stroke="#E8181B"
                  strokeWidth="2.5"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                  style={{ opacity: prefersReduced ? 1 : 0 }}
                />
              </svg>

              {/* Point A: Resto */}
              <div className="relative z-10 flex flex-col items-center">
                <span className="w-3.5 h-3.5 rounded-full bg-[var(--text)] border-2 border-[var(--card)] shadow-xs" />
                <span className="text-[10px] font-mono-receipt text-[var(--muted)] mt-1">Resto</span>
              </div>

              {/* Point B: Client */}
              <div className="relative z-10 flex flex-col items-center">
                <span className="w-3.5 h-3.5 rounded-full bg-[#E8181B] border-2 border-white shadow-xs" />
                <span className="text-[10px] font-mono-receipt text-[var(--muted)] mt-1">
                  Client · 2,4 km
                </span>
              </div>
            </div>
          </div>

          <div className="border-b border-dashed" style={{ borderColor: "var(--line)" }} />

          {/* Bottom: Gain + Wallet button */}
          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="block text-[10px] font-mono-receipt uppercase tracking-wider text-[var(--muted)]">
                GAIN
              </span>
              <span className="font-display-condensed font-black text-2xl text-[var(--text)]">
                +1 200 F
              </span>
            </div>

            <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#E8181B]/40 text-[#E8181B] text-[11px] font-mono-receipt font-bold uppercase bg-[rgba(232,24,27,0.06)]">
              <span>WALLET</span>
              <Check className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      )}

      {/* TORN ZIGZAG BOTTOM EDGE */}
      <div className="absolute -bottom-[8px] left-0 right-0 w-full overflow-hidden leading-none">
        <ZigzagEdge
          position="bottom"
          toothWidth={16}
          toothHeight={8}
          color="var(--card)"
        />
      </div>
    </div>
  );
}
