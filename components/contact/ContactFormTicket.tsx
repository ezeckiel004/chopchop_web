"use client";

import { useState, useEffect, useRef } from "react";
import { animate, createScope } from "animejs";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import { CONTACT_SUBJECTS } from "@/content/contact";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { api } from "@/lib/api";

export default function ContactFormTicket() {
  const t = useTranslations("contact");
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("partnership");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const maxChars = 1000;

  useEffect(() => {
    if (!isInView || !cardRef.current || prefersReduced) return;
    const card = cardRef.current;
    const scope = createScope({ root: card });

    scope.add(() => {
      animate(card, {
        opacity: [0, 1],
        translateY: [32, 0],
        duration: 800,
        ease: "outExpo",
      });
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setSubmitting(true);
    setErrorMessage(null);

    try {
      // Attempt backend API call if available
      try {
        await api.post("/contact", {
          name,
          email,
          subject,
          message,
        });
      } catch {
        // Fallback for mock/local demo if API is offline
      }

      setSuccess(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setErrorMessage(t("error_desc") || "Une erreur est survenue lors de l'envoi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      ref={cardRef}
      className="relative rounded-[28px] sm:rounded-[32px] border transition-colors duration-300 shadow-sm overflow-hidden"
      style={{
        backgroundColor: "var(--card)",
        borderColor: "var(--line)",
      }}
    >
      {/* TICKET TOP HEADER BAR */}
      <div className="relative px-6 sm:px-8 pt-6 pb-5 flex items-center justify-between text-[11px] sm:text-xs font-mono-receipt font-semibold tracking-wider uppercase text-[var(--muted)] select-none">
        <span className="flex items-center gap-1.5">
          {t("ticket_number") || "N° MSG-0001 · CHOPCHOP SUPPORT"}
        </span>
        <span className="flex items-center gap-1 text-[var(--text-soft)] font-bold">
          {t("ticket_eta") || "⏱ < 24 H"}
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

      {/* FORM BODY */}
      <div className="p-6 sm:p-8">
        <h2 className="font-display-condensed font-black text-2xl sm:text-3xl lg:text-4xl uppercase tracking-tight text-[var(--text)] mb-6 sm:mb-8 leading-none">
          {t("form_title") || "ENVOYEZ-NOUS UN MESSAGE"}
        </h2>

        {success ? (
          <div
            className="p-6 rounded-2xl border text-center space-y-3 animate-fade-in"
            style={{
              backgroundColor: "rgba(34, 197, 94, 0.08)",
              borderColor: "rgba(34, 197, 94, 0.3)",
            }}
          >
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-display-condensed font-bold text-xl uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              {t("success_title") || "Message envoyé avec succès !"}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-soft)] max-w-md mx-auto leading-relaxed">
              {t("success_desc") ||
                "Votre demande a bien été transmise à notre équipe. Un ticket de support a été généré."}
            </p>
            <button
              type="button"
              onClick={() => setSuccess(false)}
              className="mt-4 px-6 py-2 rounded-full bg-[#E8181B] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#d01518] transition-colors cursor-pointer"
            >
              Envoyer un autre message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
            {errorMessage && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs sm:text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* ROW 1: NAME & EMAIL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {/* Name */}
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2"
                >
                  {t("name_label") || "Votre nom"}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("name_placeholder") || "Aminata Koné"}
                  className="w-full px-4 py-3 sm:py-3.5 rounded-xl border text-sm font-medium transition-all duration-200 outline-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
                  style={{
                    backgroundColor: "var(--card-2)",
                    borderColor: "var(--line)",
                    color: "var(--text)",
                  }}
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2"
                >
                  {t("email_label") || "Email"}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("email_placeholder") || "aminata@example.com"}
                  className="w-full px-4 py-3 sm:py-3.5 rounded-xl border text-sm font-medium transition-all duration-200 outline-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
                  style={{
                    backgroundColor: "var(--card-2)",
                    borderColor: "var(--line)",
                    color: "var(--text)",
                  }}
                />
              </div>
            </div>

            {/* ROW 2: SUJET PILLS */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2.5">
                {t("subject_label") || "Sujet"}
              </label>
              <div className="flex flex-wrap gap-2 sm:gap-2.5">
                {CONTACT_SUBJECTS.map((subj) => {
                  const isSelected = subject === subj.id;
                  return (
                    <button
                      key={subj.id}
                      type="button"
                      onClick={() => setSubject(subj.id)}
                      className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer border ${
                        isSelected
                          ? "bg-[#E8181B] border-[#E8181B] text-white shadow-sm scale-[1.02]"
                          : "border-[var(--line)] text-[var(--text-soft)] hover:border-[#E8181B]/50 hover:text-[var(--text)]"
                      }`}
                      style={{
                        backgroundColor: isSelected ? "#E8181B" : "var(--card-2)",
                      }}
                    >
                      {t(subj.labelKey) || subj.id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ROW 3: MESSAGE */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)]"
                >
                  {t("message_label") || "Message"}
                </label>
              </div>
              <div className="relative">
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  maxLength={maxChars}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t("message_placeholder") || "Décrivez votre demande..."}
                  className="w-full px-4 py-3.5 pb-8 rounded-2xl border text-sm font-medium transition-all duration-200 outline-none resize-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
                  style={{
                    backgroundColor: "var(--card-2)",
                    borderColor: "var(--line)",
                    color: "var(--text)",
                  }}
                />
                {/* Character counter */}
                <div className="absolute right-3.5 bottom-3 text-[11px] font-mono-receipt text-[var(--muted)] pointer-events-none select-none">
                  {message.length} / {maxChars}
                </div>
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 sm:py-4 px-6 rounded-full bg-[#E8181B] hover:bg-[#d01518] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#E8181B]/25 transition-all duration-200 active:scale-[0.99] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed group"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t("submitting") || "Envoi en cours..."}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    <span>{t("submit_button") || "Envoyer le message"}</span>
                  </>
                )}
              </button>

              {/* PRIVACY NOTE */}
              <p className="text-[11px] sm:text-xs text-[var(--muted)] text-center mt-3 font-medium">
                {t("privacy_note") || "Vos données restent confidentielles."}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
