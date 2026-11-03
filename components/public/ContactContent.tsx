"use client";

import { useState } from "react";
import { MapPin, Phone, Mail, Clock, CheckCircle2, RefreshCw } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import { api } from "@/lib/api";

export default function ContactContent() {
  const t = useTranslations("contact");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await api.post<any>("/contact", {
        name,
        email,
        subject,
        message,
      });

      setSuccessMsg(res.message || "Votre message a bien été envoyé à notre équipe. Un ticket de support a été ouvert.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err: any) {
      setErrorMsg(err.message || "Une erreur est survenue lors de l'envoi de votre message. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="pt-[120px] pb-[80px] px-[24px]">
      <div className="max-w-[1100px] mx-auto">
        {/* Header */}
        <div className="text-center mb-[60px]">
          <div className="inline-block bg-[rgba(232,24,27,0.08)] text-[#E8181B] text-[12px] font-bold tracking-[2px] uppercase py-[6px] px-[14px] rounded-full mb-[16px] dark:bg-[rgba(232,24,27,0.15)] dark:text-[#ef4444]">
            {t("badge")}
          </div>
          <h1 className="font-['Barlow_Condensed',sans-serif] font-black text-[clamp(40px,6vw,64px)] uppercase text-[#1A1A1A] dark:text-white leading-[1.05] m-0 mb-[16px] tracking-[-1px]">
            {t("headline")}
          </h1>
          <p className="text-[16px] text-[#6B7280] dark:text-[#9CA3AF] max-w-[500px] mx-auto leading-[1.7] font-['Inter',sans-serif]">
            {t("subtitle")}
          </p>
        </div>

        <div className="contact-grid grid grid-cols-1 md:grid-cols-2 gap-[40px]">
          {/* Form */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-[24px] p-[36px] shadow-[0_4px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)]">
            <h2 className="font-['Barlow_Condensed',sans-serif] font-bold text-[24px] uppercase text-[#1A1A1A] dark:text-white m-0 mb-[24px]">
              {t("formTitle")}
            </h2>

            {successMsg && (
              <div className="p-4 mb-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 size={18} />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-4 mb-4 rounded-xl bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 border border-red-200 text-sm font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-[16px]">
              <div>
                <label className="block text-[13px] font-semibold text-[#1A1A1A] dark:text-white mb-[6px] font-['Inter',sans-serif]">
                  {t("nameLabel")}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("namePlaceholder")}
                  className="w-full py-[12px] px-[16px] rounded-[12px] border-[1.5px] border-[#E5E7EB] dark:border-[#333333] dark:bg-[#222222] dark:text-white font-['Inter',sans-serif] text-[14px] outline-none transition-colors duration-200 ease box-border focus:border-[#E8181B] dark:focus:border-[#E8181B]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1A1A1A] dark:text-white mb-[6px] font-['Inter',sans-serif]">
                  {t("emailLabel")}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("emailPlaceholder")}
                  className="w-full py-[12px] px-[16px] rounded-[12px] border-[1.5px] border-[#E5E7EB] dark:border-[#333333] dark:bg-[#222222] dark:text-white font-['Inter',sans-serif] text-[14px] outline-none transition-colors duration-200 ease box-border focus:border-[#E8181B] dark:focus:border-[#E8181B]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1A1A1A] dark:text-white mb-[6px] font-['Inter',sans-serif]">
                  {t("subjectLabel")}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t("subjectPlaceholder")}
                  className="w-full py-[12px] px-[16px] rounded-[12px] border-[1.5px] border-[#E5E7EB] dark:border-[#333333] dark:bg-[#222222] dark:text-white font-['Inter',sans-serif] text-[14px] outline-none transition-colors duration-200 ease box-border focus:border-[#E8181B] dark:focus:border-[#E8181B]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1A1A1A] dark:text-white mb-[6px] font-['Inter',sans-serif]">
                  {t("messageLabel")}
                </label>
                <textarea
                  id="contact-message"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t("messagePlaceholder")}
                  rows={5}
                  className="w-full py-[12px] px-[16px] rounded-[12px] border-[1.5px] border-[#E5E7EB] dark:border-[#333333] dark:bg-[#222222] dark:text-white font-['Inter',sans-serif] text-[14px] outline-none resize-y transition-colors duration-200 ease box-border focus:border-[#E8181B] dark:focus:border-[#E8181B]"
                />
              </div>

              <button 
                id="contact-submit-btn" 
                type="submit" 
                disabled={submitting}
                className="btn-primary justify-center text-[15px] p-[14px] flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {submitting ? <RefreshCw size={18} className="animate-spin" /> : null}
                {t("submitButton")}
              </button>
            </form>
          </div>

          {/* Info cards */}
          <div className="contact-info flex flex-col gap-[20px]">
            {[
              { icon: <MapPin size={22} color="#E8181B" />, title: t("infoAddress"), lines: [t("infoAddressLine1"), t("infoAddressLine2")] },
              { icon: <Phone size={22} color="#E8181B" />, title: t("infoPhone"), lines: ["+225 07 00 00 00 00", "+225 05 00 00 00 00"] },
              { icon: <Mail size={22} color="#E8181B" />, title: t("infoEmail"), lines: ["hello@chopchop.africa", "support@chopchop.africa"] },
              { icon: <Clock size={22} color="#E8181B" />, title: t("infoHours"), lines: [t("infoHoursWeekday"), t("infoHoursWeekend")] },
            ].map((info, idx) => (
              <div key={idx} className="bg-white dark:bg-[#1A1A1A] rounded-[16px] p-[24px] shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.3)] flex gap-[16px] items-start">
                <div className="w-[48px] h-[48px] rounded-[12px] bg-[rgba(232,24,27,0.08)] dark:bg-[rgba(232,24,27,0.15)] flex items-center justify-center shrink-0">
                  {info.icon}
                </div>
                <div>
                  <h3 className="font-['Barlow_Condensed',sans-serif] font-bold text-[18px] uppercase text-[#1A1A1A] dark:text-white m-0 mb-[6px]">
                    {info.title}
                  </h3>
                  {info.lines.map((line, lIdx) => (
                    <p key={lIdx} className="text-[14px] text-[#6B7280] dark:text-[#9CA3AF] m-0 leading-[1.5] font-['Inter',sans-serif]">
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
