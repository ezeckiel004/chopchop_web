"use client";

import { ReactNode } from "react";

export interface FormTicketProps {
  leftMeta: string;
  rightMeta: string;
  children: ReactNode;
}

export default function FormTicket({ leftMeta, rightMeta, children }: FormTicketProps) {
  return (
    <div
      className="relative rounded-[28px] sm:rounded-[32px] border transition-colors duration-300 shadow-sm overflow-hidden"
      style={{
        backgroundColor: "var(--card)",
        borderColor: "var(--line)",
      }}
    >
      {/* TICKET TOP HEADER BAR */}
      <div className="relative px-6 sm:px-8 pt-6 pb-5 flex items-center justify-between text-[11px] sm:text-xs font-mono-receipt font-semibold tracking-wider uppercase text-[var(--muted)] select-none">
        <span className="flex items-center gap-1.5 text-[#E8181B] font-bold">
          {leftMeta}
        </span>
        <span className="flex items-center gap-1 text-[var(--text-soft)]">
          {rightMeta}
        </span>
      </div>

      {/* PERFORATION LINE WITH AUTHENTIC CUTOUT NOTCHES */}
      <div className="relative w-full">
        {/* Left notch */}
        <div
          className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border border-r-[var(--line)] border-transparent z-10"
          style={{ backgroundColor: "var(--bg)" }}
          aria-hidden="true"
        />
        {/* Dashed perforation border line */}
        <div
          className="w-full border-b border-dashed"
          style={{ borderColor: "var(--line)" }}
          aria-hidden="true"
        />
        {/* Right notch */}
        <div
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border border-l-[var(--line)] border-transparent z-10"
          style={{ backgroundColor: "var(--bg)" }}
          aria-hidden="true"
        />
      </div>

      {/* TICKET BODY */}
      <div className="p-6 sm:p-8">{children}</div>
    </div>
  );
}
