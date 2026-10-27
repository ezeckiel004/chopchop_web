import React from "react";

export interface BusinessHourDay {
  day: string;
  open: string;
  close: string;
  active: boolean;
}

export interface PaymentMethodItem {
  name: string;
  active: boolean;
}

export interface SocialLinksMap {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  tiktok?: string;
  whatsapp?: string;
}

/**
 * Standard days order in French
 */
export const DAYS_ORDER = [
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
  "Dimanche",
];

/**
 * Parses and returns the restaurant's business hours as an array of BusinessHourDay.
 */
export function getBusinessHours(settings?: any): BusinessHourDay[] {
  if (!settings?.businessHours) return [];
  const hours = settings.businessHours;
  if (!Array.isArray(hours)) return [];

  return hours.map((item: any) => ({
    day: String(item.day || ""),
    open: String(item.open || "09:00"),
    close: String(item.close || "22:00"),
    active: item.active !== false,
  }));
}

/**
 * Calculates whether the restaurant is currently open right now according to its business hours.
 */
export function getOpenStatus(settings?: any): {
  isOpen: boolean;
  todayHours: string | null;
  message: string;
} {
  const hours = getBusinessHours(settings);
  if (hours.length === 0) {
    return {
      isOpen: true,
      todayHours: null,
      message: "Ouvert",
    };
  }

  // JS getDay(): 0 is Sunday, 1 is Monday, ...
  const dayIndex = new Date().getDay();
  const dayNames = [
    "Dimanche",
    "Lundi",
    "Mardi",
    "Mercredi",
    "Jeudi",
    "Vendredi",
    "Samedi",
  ];
  const currentDayName = dayNames[dayIndex];

  const todayConfig = hours.find(
    (h) => h.day.toLowerCase() === currentDayName.toLowerCase()
  );

  if (!todayConfig || !todayConfig.active) {
    return {
      isOpen: false,
      todayHours: null,
      message: "Fermé aujourd'hui",
    };
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const [openH, openM] = (todayConfig.open || "09:00").split(":").map(Number);
  const [closeH, closeM] = (todayConfig.close || "22:00").split(":").map(Number);

  const openMinutes = (openH || 0) * 60 + (openM || 0);
  const closeMinutes = (closeH || 0) * 60 + (closeM || 0);

  const isOpen =
    closeMinutes > openMinutes
      ? currentMinutes >= openMinutes && currentMinutes <= closeMinutes
      : currentMinutes >= openMinutes || currentMinutes <= closeMinutes;

  const todayHoursFormatted = `${todayConfig.open} - ${todayConfig.close}`;

  return {
    isOpen,
    todayHours: todayHoursFormatted,
    message: isOpen ? `Ouvert (${todayHoursFormatted})` : `Fermé actuellement (ouvre à ${todayConfig.open})`,
  };
}

/**
 * Returns active payment methods from the restaurant settings.
 */
export function getActivePaymentMethods(settings?: any): string[] {
  if (!settings?.paymentMethods) return [];
  const methods = settings.paymentMethods;
  if (!Array.isArray(methods)) return [];

  return methods
    .filter((m: any) => m && m.active === true)
    .map((m: any) => String(m.name).trim())
    .filter((name: string) => name.length > 0);
}

/**
 * Returns clean social links object with only populated values.
 */
export function getCleanSocialLinks(
  settingsSocial?: any,
  restaurantSocial?: any
): SocialLinksMap {
  const merged = {
    ...(typeof restaurantSocial === "object" ? restaurantSocial : {}),
    ...(typeof settingsSocial === "object" ? settingsSocial : {}),
  };

  const clean: SocialLinksMap = {};
  if (merged.facebook && typeof merged.facebook === "string" && merged.facebook.trim()) {
    clean.facebook = merged.facebook.trim();
  }
  if (merged.instagram && typeof merged.instagram === "string" && merged.instagram.trim()) {
    clean.instagram = merged.instagram.trim();
  }
  if (merged.twitter && typeof merged.twitter === "string" && merged.twitter.trim()) {
    clean.twitter = merged.twitter.trim();
  }
  if (merged.tiktok && typeof merged.tiktok === "string" && merged.tiktok.trim()) {
    clean.tiktok = merged.tiktok.trim();
  }
  if (merged.whatsapp && typeof merged.whatsapp === "string" && merged.whatsapp.trim()) {
    clean.whatsapp = merged.whatsapp.trim();
  }

  return clean;
}

/**
 * Checks whether table reservation is explicitly enabled for this restaurant.
 */
export function isReservationEnabled(restaurant: any): boolean {
  if (restaurant?.settings?.reservationsEnabled === true) return true;
  if (restaurant?.reservationsEnabled === true) return true;
  return false;
}

/**
 * Gets reservation configuration parameters (maxPartySize, reservationSlotMinutes, tablesCount).
 */
export function getReservationConfig(restaurant: any): {
  enabled: boolean;
  maxPartySize: number;
  slotMinutes: number;
  tablesCount: number;
} {
  const settings = restaurant?.settings || {};
  return {
    enabled: isReservationEnabled(restaurant),
    maxPartySize: Number(settings.maxPartySize || restaurant.maxPartySize || 12),
    slotMinutes: Number(settings.reservationSlotMinutes || 30),
    tablesCount: Number(settings.tablesCount || 0),
  };
}

/**
 * Helper to check if HTML content has real text.
 */
export function hasTextContent(html?: string): boolean {
  if (!html) return false;
  return html.replace(/<[^>]*>/g, "").trim().length > 0;
}

/**
 * Crisp SVG brand icons
 */
export function FacebookIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
    </svg>
  );
}

export function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
    </svg>
  );
}

export function TwitterIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function TikTokIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64c.29 0 .58.04.85.12V9.4a6.33 6.33 0 00-.85-.06A6.34 6.34 0 003.15 15.7a6.34 6.34 0 0010.82 4.48c.17-.18.32-.38.45-.6.18-.32.28-.68.28-1.07V9.75a8.28 8.28 0 004.89 1.6V7.9c0-.42-.04-.83-.12-1.21z" />
    </svg>
  );
}
