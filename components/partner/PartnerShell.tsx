"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { animate, createScope } from "animejs";
import PartnerIntro from "./PartnerIntro";
import PartnerTicketPreview from "./PartnerTicketPreview";
import RoleSwitch from "./RoleSwitch";
import RestaurantWizard from "./RestaurantWizard";
import CourierForm from "./CourierForm";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function PartnerShell() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const prefersReduced = usePrefersReducedMotion();

  // Read initial type from URL (?type=restaurant | livreur)
  const initialType = searchParams.get("type");
  const [role, setRole] = useState<"restaurant" | "livreur">(
    initialType === "livreur" || initialType === "driver" || initialType === "courier"
      ? "livreur"
      : "restaurant"
  );

  // Live ticket state for restaurant
  const [ticketState, setTicketState] = useState({
    managerName: "Jean K.",
    restaurantName: "",
    docCount: 0,
    step: 1,
  });

  const rightColRef = useRef<HTMLDivElement>(null);

  const handleRoleChange = (newRole: "restaurant" | "livreur") => {
    if (newRole === role) return;
    setRole(newRole);

    // Update URL query parameter smoothly
    const url = new URL(window.location.href);
    url.searchParams.set("type", newRole);
    window.history.replaceState({}, "", url.toString());

    // Animate right column entry
    if (rightColRef.current && !prefersReduced) {
      animate(rightColRef.current, {
        opacity: [0.3, 1],
        translateY: [20, 0],
        duration: 400,
        ease: "outExpo",
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-20 sm:pb-28">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* LEFT COLUMN: INTRO + TILTED PREVIEW TICKET (Sticky on desktop) */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8">
          <PartnerIntro role={role} />

          <PartnerTicketPreview
            role={role}
            step={ticketState.step}
            managerName={ticketState.managerName}
            restaurantName={ticketState.restaurantName}
            docCount={ticketState.docCount}
          />
        </div>

        {/* RIGHT COLUMN: SWITCHER + WIZARD / FORM */}
        <div ref={rightColRef} className="lg:col-span-7 space-y-6">
          {/* Top Role Switcher Pill */}
          <div className="flex justify-center sm:justify-end w-full">
            <RoleSwitch role={role} onChange={handleRoleChange} />
          </div>

          {/* Active Partner Flow */}
          {role === "restaurant" ? (
            <RestaurantWizard
              onDataChange={(data) => {
                setTicketState({
                  managerName: data.managerName || "Jean K.",
                  restaurantName: data.restaurantName,
                  docCount: data.docCount,
                  step: data.step,
                });
              }}
            />
          ) : (
            <CourierForm />
          )}
        </div>
      </div>
    </div>
  );
}
