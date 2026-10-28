import React from "react";

export interface BusinessHourDay {
  day: string;
  open: string;
  close: string;
  active: boolean;
}

export type TemplateLanguage = "fr" | "en";

export interface TemplateTranslations {
  navHome: string;
  navMenu: string;
  navInfo: string;
  navReviews: string;
  navHours: string;
  navContact: string;
  navReservation: string;
  
  menuTitle: string;
  menuSubtitle: string;
  discoverMenu: string;
  allCategories: string;
  allDishes: string;
  dishesCount: (count: number) => string;
  
  searchPlaceholder: string;
  searchLabel: string;
  searchResultsFor: (query: string) => string;
  noDishesFoundFor: (query: string) => string;
  noDishesFoundDesc: string;
  seeAllDishes: string;
  
  add: string;
  added: string;
  choose: string;
  selectOption: string;
  inCart: string;
  customize: string;
  removeOne: string;
  addOne: string;
  viewCart: string;
  myCart: string;
  cart: string;
  articlesCount: (count: number) => string;
  currency: string;
  formatPrice: (amount: number | string) => string;
  
  openStatus: {
    open: string;
    closed: string;
    openWithHours: (hours: string) => string;
    closedToday: string;
    closedOpensAt: (time: string) => string;
  };
  
  hoursAndInfo: string;
  openingHours: string;
  openingHoursSubtitle: string;
  schedule: string;
  closed: string;
  open: string;
  today: string;
  
  days: Record<string, string>;
  
  acceptedPayments: string;
  acceptedPaymentsSubtitle: string;
  
  locationAndHours: string;
  findUs: string;
  findUsSubtitle: string;
  address: string;
  phone: string;
  contactUs: string;
  followUs: string;
  followUsSubtitle: string;
  orderOnWhatsapp: string;
  viewOnMap: string;
  viewOnGoogleMaps: string;
  
  reservationTitle: string;
  reservationSubtitle: string;
  bookATable: string;
  bookOnline: string;
  maxPartySize: string;
  maxGuestsDesc: (max: number) => string;
  timeSlot: string;
  timeSlotDesc: (minutes: number) => string;
  tablesCount: string;
  tablesCountDesc: (count: number) => string;
  
  reviewsTitle: string;
  reviewsSubtitle: string;
  customerReviews: string;
  verifiedFeedback: string;
  noReviewsYet: string;
  noReviewsDesc: string;
  ratingOutOfFive: (rating: string | number) => string;
  
  faqTitle: string;
  faqSubtitle: string;
  
  newsTitle: string;
  newsSubtitle: string;
  readArticle: string;
  gazette: string;
  guests: string;
  guestSingular: string;
  guestPlural: string;
  date: string;
  time: string;
  bookThisTable: string;
  bookMyTable: string;
  openReservations: string;
  wantATable: string;
  wantATableDesc: string;
  directions: string;
  defaultDishDescription: string;
  defaultPayments: string;
  openNow: string;
  closedForNow: string;
  noDishesFound: string;
  tryAnotherSearch: string;
  heroDefaultDescription: string;
  orderNow: string;
  verifiedCustomer: string;
  ordersAndInquiries: string;
  notSpecified: string;
  addressNotSpecified: string;
  usualHours: string;
  practicalInfoTitle: string;
  guestReviews: string;
  guestReviewsSubtitle: string;
  
  legalMentions: string;
  privacyPolicy: string;
  poweredBy: string;
  allRightsReserved: string;
  
  productDrawer: {
    specialInstructions: string;
    instructionsPlaceholder: string;
    leaveReview: string;
    yourRating: string;
    yourName: string;
    namePlaceholder: string;
    yourComment: string;
    commentPlaceholder: string;
    sendReview: string;
    sending: string;
    reviewSuccess: string;
    noReviews: string;
    addToCart: string;
    updateCart: string;
    close: string;
    ingredientsOrDesc: string;
  };
}

export const TEMPLATE_TRANSLATIONS: Record<TemplateLanguage, TemplateTranslations> = {
  fr: {
    navHome: "Maison",
    navMenu: "La Carte",
    navInfo: "Infos",
    navReviews: "Avis",
    navHours: "Horaires",
    navContact: "Lieu & Contact",
    navReservation: "Réserver",

    menuTitle: "Notre Carte",
    menuSubtitle: "Découvrez notre sélection de plats faits maison et boissons d'exception.",
    discoverMenu: "Découvrir la carte",
    allCategories: "Toutes les catégories",
    allDishes: "Tous les plats",
    dishesCount: (c) => `${c} plat${c > 1 ? "s" : ""}`,

    searchPlaceholder: "Rechercher un plat, ingrédient...",
    searchLabel: "Recherche",
    searchResultsFor: (q) => `Recherche : "${q}"`,
    noDishesFoundFor: (q) => `Aucun plat trouvé pour "${q}"`,
    noDishesFoundDesc: "Essayez avec d'autres mots-clés ou consultez notre carte complète.",
    seeAllDishes: "Voir toute la carte",

    add: "Ajouter",
    added: "Ajouté",
    choose: "Choisir",
    selectOption: "Sélectionner",
    inCart: "Au panier",
    customize: "Personnaliser",
    removeOne: "Retirer un",
    addOne: "Ajouter un",
    viewCart: "Voir le panier",
    myCart: "Mon panier",
    cart: "Panier",
    articlesCount: (c) => `${c} article${c > 1 ? "s" : ""}`,
    currency: "FCFA",
    formatPrice: (amt) => `${Number(amt || 0).toLocaleString("fr-FR")} FCFA`,

    openStatus: {
      open: "Ouvert",
      closed: "Fermé",
      openWithHours: (h) => `Ouvert (${h})`,
      closedToday: "Fermé aujourd'hui",
      closedOpensAt: (t) => `Fermé actuellement (ouvre à ${t})`,
    },

    hoursAndInfo: "Horaires & Infos",
    openingHours: "Horaires d'ouverture",
    openingHoursSubtitle: "Nos portes vous sont ouvertes tout au long de la semaine.",
    schedule: "Horaires",
    closed: "Fermé",
    open: "Ouvert",
    today: "Aujourd'hui",

    days: {
      lundi: "Lundi",
      mardi: "Mardi",
      mercredi: "Mercredi",
      jeudi: "Jeudi",
      vendredi: "Vendredi",
      samedi: "Samedi",
      dimanche: "Dimanche",
    },

    acceptedPayments: "Moyens de paiement acceptés",
    acceptedPaymentsSubtitle: "Réglez en toute sécurité au comptoir, à la livraison ou en ligne.",

    locationAndHours: "Lieu & Horaires",
    findUs: "Nous trouver",
    findUsSubtitle: "Venez vivre une expérience gastronomique chaleureuse et authentique.",
    address: "Adresse",
    phone: "Téléphone",
    contactUs: "Nous contacter",
    followUs: "Suivez-nous",
    followUsSubtitle: "Retrouvez nos actualités, nos coulisses et nouveautés culinaires.",
    orderOnWhatsapp: "Commander sur WhatsApp",
    viewOnMap: "Voir sur la carte",
    viewOnGoogleMaps: "Ouvrir dans Google Maps",

    reservationTitle: "Réserver une table",
    reservationSubtitle: "Garantissez votre place en quelques secondes pour un moment inoubliable.",
    bookATable: "Réserver une table",
    bookOnline: "Réserver en ligne",
    maxPartySize: "Convives max",
    maxGuestsDesc: (m) => `Jusqu'à ${m} personnes`,
    timeSlot: "Créneau moyen",
    timeSlotDesc: (m) => `Séance de ${m} minutes`,
    tablesCount: "Capacité",
    tablesCountDesc: (t) => `${t} table${t > 1 ? "s" : ""} aménagée${t > 1 ? "s" : ""}`,

    reviewsTitle: "Avis de nos clients",
    reviewsSubtitle: "Découvrez les retours d'expérience et témoignages de nos convives.",
    customerReviews: "Avis clients",
    verifiedFeedback: "Témoignages vérifiés",
    noReviewsYet: "Aucun avis pour le moment",
    noReviewsDesc: "Soyez le premier à partager votre expérience culinaire !",
    ratingOutOfFive: (r) => `${r} / 5`,

    faqTitle: "Questions fréquentes",
    faqSubtitle: "Tout ce que vous devez savoir avant votre visite.",

    newsTitle: "Actualités",
    newsSubtitle: "Les nouvelles et suggestions de la maison.",
    readArticle: "Lire l'article",
    gazette: "La Gazette",
    guests: "Convives",
    guestSingular: "personne",
    guestPlural: "personnes",
    date: "Date",
    time: "Heure",
    bookThisTable: "Réserver cette table",
    bookMyTable: "Réserver ma table",
    openReservations: "Réservations ouvertes",
    wantATable: "Envie d'une table chez nous ?",
    wantATableDesc: "Réservez votre table en quelques clics en ligne. Accueil soigné et table garantie à votre arrivée.",
    directions: "Itinéraire",
    defaultDishDescription: "Ingrédients frais et préparation soignée.",
    defaultPayments: "Mobile Money et espèces",
    openNow: "Ouvert maintenant",
    closedForNow: "Fermé pour le moment",
    noDishesFound: "Aucun plat trouvé",
    tryAnotherSearch: "Essayez une autre recherche ou catégorie.",
    heroDefaultDescription: "Consultez la carte, choisissez vos plats et commandez en quelques clics.",
    orderNow: "Commander",
    verifiedCustomer: "Client vérifié",
    ordersAndInquiries: "Commandes et renseignements",
    notSpecified: "Non renseigné",
    addressNotSpecified: "Adresse non renseignée",
    usualHours: "Ouvert aux heures habituelles de service.",
    practicalInfoTitle: "Infos pratiques",
    guestReviews: "Avis de nos convives",
    guestReviewsSubtitle: "Ce que disent nos clients.",

    legalMentions: "Mentions Légales",
    privacyPolicy: "Politique de Confidentialité",
    poweredBy: "Propulsé par ChopChop",
    allRightsReserved: "Tous droits réservés.",

    productDrawer: {
      specialInstructions: "Instructions spéciales",
      instructionsPlaceholder: "Ex: Sans oignon, sauce à part, cuisson bien cuite...",
      leaveReview: "Laisser un avis",
      yourRating: "Votre note",
      yourName: "Votre nom",
      namePlaceholder: "Votre prénom et nom",
      yourComment: "Votre commentaire",
      commentPlaceholder: "Partagez votre avis sur ce plat...",
      sendReview: "Publier mon avis",
      sending: "Envoi en cours...",
      reviewSuccess: "Merci pour votre avis !",
      noReviews: "Aucun avis client pour le moment.",
      addToCart: "Ajouter au panier",
      updateCart: "Mettre à jour le panier",
      close: "Fermer",
      ingredientsOrDesc: "Description & Ingrédients",
    },
  },

  en: {
    navHome: "Home",
    navMenu: "The Menu",
    navInfo: "Info",
    navReviews: "Reviews",
    navHours: "Hours",
    navContact: "Location & Contact",
    navReservation: "Book a Table",

    menuTitle: "Our Menu",
    menuSubtitle: "Discover our freshly prepared homemade dishes and signature beverages.",
    discoverMenu: "Explore the menu",
    allCategories: "All Categories",
    allDishes: "All Dishes",
    dishesCount: (c) => `${c} dish${c > 1 ? "es" : ""}`,

    searchPlaceholder: "Search for a dish, ingredient...",
    searchLabel: "Search",
    searchResultsFor: (q) => `Search: "${q}"`,
    noDishesFoundFor: (q) => `No dishes found for "${q}"`,
    noDishesFoundDesc: "Try with other keywords or browse our full menu.",
    seeAllDishes: "Browse full menu",

    add: "Add",
    added: "Added",
    choose: "Select",
    selectOption: "Choose",
    inCart: "In cart",
    customize: "Customize",
    removeOne: "Remove one",
    addOne: "Add one",
    viewCart: "View Cart",
    myCart: "My Cart",
    cart: "Cart",
    articlesCount: (c) => `${c} item${c > 1 ? "s" : ""}`,
    currency: "FCFA",
    formatPrice: (amt) => `${Number(amt || 0).toLocaleString("en-US")} FCFA`,

    openStatus: {
      open: "Open",
      closed: "Closed",
      openWithHours: (h) => `Open (${h})`,
      closedToday: "Closed today",
      closedOpensAt: (t) => `Currently closed (opens at ${t})`,
    },

    hoursAndInfo: "Hours & Info",
    openingHours: "Opening Hours",
    openingHoursSubtitle: "Our doors are open throughout the week to welcome you.",
    schedule: "Schedule",
    closed: "Closed",
    open: "Open",
    today: "Today",

    days: {
      lundi: "Monday",
      mardi: "Tuesday",
      mercredi: "Wednesday",
      jeudi: "Thursday",
      vendredi: "Friday",
      samedi: "Saturday",
      dimanche: "Sunday",
    },

    acceptedPayments: "Accepted Payment Methods",
    acceptedPaymentsSubtitle: "Pay securely at the counter, upon delivery or online.",

    locationAndHours: "Location & Hours",
    findUs: "Find Us",
    findUsSubtitle: "Visit us for an authentic and heartwarming culinary experience.",
    address: "Address",
    phone: "Phone",
    contactUs: "Contact Us",
    followUs: "Follow Us",
    followUsSubtitle: "Catch up with our latest news, behind the scenes, and culinary creations.",
    orderOnWhatsapp: "Order via WhatsApp",
    viewOnMap: "View on Map",
    viewOnGoogleMaps: "Open in Google Maps",

    reservationTitle: "Book a Table",
    reservationSubtitle: "Reserve your spot in seconds for a memorable dining experience.",
    bookATable: "Book a table",
    bookOnline: "Book online",
    maxPartySize: "Max Party Size",
    maxGuestsDesc: (m) => `Up to ${m} guests`,
    timeSlot: "Average Slot",
    timeSlotDesc: (m) => `${m}-minute dining slot`,
    tablesCount: "Capacity",
    tablesCountDesc: (t) => `${t} arranged table${t > 1 ? "s" : ""}`,

    reviewsTitle: "Customer Reviews",
    reviewsSubtitle: "Read honest feedback and reviews from our valued guests.",
    customerReviews: "Customer Reviews",
    verifiedFeedback: "Verified Reviews",
    noReviewsYet: "No reviews yet",
    noReviewsDesc: "Be the first to share your dining experience with us!",
    ratingOutOfFive: (r) => `${r} / 5`,

    faqTitle: "Frequently Asked Questions",
    faqSubtitle: "Everything you need to know ahead of your visit.",

    newsTitle: "Latest News",
    newsSubtitle: "Latest news and seasonal kitchen specials.",
    readArticle: "Read article",
    gazette: "The Gazette",
    guests: "Guests",
    guestSingular: "guest",
    guestPlural: "guests",
    date: "Date",
    time: "Time",
    bookThisTable: "Book this table",
    bookMyTable: "Book my table",
    openReservations: "Reservations open",
    wantATable: "Looking to dine with us?",
    wantATableDesc: "Book your table online in seconds. Warm hospitality and your table ready upon arrival.",
    directions: "Directions",
    defaultDishDescription: "Fresh ingredients, carefully prepared.",
    defaultPayments: "Mobile Money & Cash",
    openNow: "Open now",
    closedForNow: "Closed for now",
    noDishesFound: "No dishes found",
    tryAnotherSearch: "Try another search or category.",
    heroDefaultDescription: "Browse the menu, choose your dishes, and order in just a few clicks.",
    orderNow: "Order now",
    verifiedCustomer: "Verified guest",
    ordersAndInquiries: "Orders & Inquiries",
    notSpecified: "Not specified",
    addressNotSpecified: "Address not specified",
    usualHours: "Open during regular service hours.",
    practicalInfoTitle: "Practical Information",
    guestReviews: "Guest Reviews",
    guestReviewsSubtitle: "What our guests say about us.",

    legalMentions: "Legal Mentions",
    privacyPolicy: "Privacy Policy",
    poweredBy: "Powered by ChopChop",
    allRightsReserved: "All rights reserved.",

    productDrawer: {
      specialInstructions: "Special Instructions",
      instructionsPlaceholder: "E.g.: No onions, dressing on the side, well done...",
      leaveReview: "Leave a Review",
      yourRating: "Your Rating",
      yourName: "Your Name",
      namePlaceholder: "Your full name",
      yourComment: "Your Comment",
      commentPlaceholder: "Share your thoughts about this dish...",
      sendReview: "Submit Review",
      sending: "Submitting...",
      reviewSuccess: "Thank you for your review!",
      noReviews: "No customer reviews yet.",
      addToCart: "Add to Cart",
      updateCart: "Update Cart",
      close: "Close",
      ingredientsOrDesc: "Description & Ingredients",
    },
  },
};

export function getTemplateTranslations(lang: string = "fr"): TemplateTranslations {
  const normalized = (lang || "fr").toLowerCase().startsWith("en") ? "en" : "fr";
  return TEMPLATE_TRANSLATIONS[normalized];
}

export function translateDay(dayName: string, lang: string = "fr"): string {
  if (!dayName) return "";
  const t = getTemplateTranslations(lang);
  const key = dayName.toLowerCase().trim();
  const directMatch = t.days[key];
  if (directMatch) return directMatch;
  // Also handle English day input mapped to French or vice versa
  const enToFr: Record<string, string> = {
    monday: "lundi",
    tuesday: "mardi",
    wednesday: "mercredi",
    thursday: "jeudi",
    friday: "vendredi",
    saturday: "samedi",
    sunday: "dimanche",
  };
  const mappedKey = enToFr[key] || key;
  return t.days[mappedKey] || dayName;
}

export function translatePaymentMethod(name: string, lang: string = "fr"): string {
  if (!name) return "";
  if (lang.toLowerCase().startsWith("en")) {
    const map: Record<string, string> = {
      "Espèces": "Cash",
      "Especes": "Cash",
      "Cash": "Cash",
      "Carte bancaire": "Credit Card",
      "Carte Bancaire": "Credit Card",
      "Virement": "Bank Transfer",
      "Paiement à la livraison": "Cash on Delivery",
    };
    return map[name] || name;
  }
  return name;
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
export function getOpenStatus(settings?: any, lang: string = "fr"): {
  isOpen: boolean;
  todayHours: string | null;
  message: string;
} {
  const t = getTemplateTranslations(lang);
  const hours = getBusinessHours(settings);
  if (hours.length === 0) {
    return {
      isOpen: true,
      todayHours: null,
      message: t.openStatus.open,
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
      message: t.openStatus.closedToday,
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
    message: isOpen ? t.openStatus.openWithHours(todayHoursFormatted) : t.openStatus.closedOpensAt(todayConfig.open),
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
 * Strips HTML tags, decodes HTML entities (e.g. &nbsp;, &amp;, &lt;, &gt;, &#39;, &quot;),
 * collapses whitespace, and returns a clean plain text excerpt of specified max length.
 */
export function getPlainTextSnippet(htmlOrText?: string, maxLen = 160): string {
  if (!htmlOrText) return "";

  // 1. Decode entities
  let text = String(htmlOrText)
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&rsquo;/gi, "'")
    .replace(/&lsquo;/gi, "'")
    .replace(/&ldquo;/gi, '"')
    .replace(/&rdquo;/gi, '"')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));

  // 2. Strip all HTML tags
  text = text.replace(/<[^>]*>/g, " ");

  // 3. Normalize whitespace
  text = text.replace(/\s+/g, " ").trim();

  // 4. Truncate cleanly
  if (text.length <= maxLen) return text;

  const truncated = text.slice(0, maxLen);
  const lastSpace = truncated.lastIndexOf(" ");
  if (lastSpace > maxLen * 0.7) {
    return truncated.slice(0, lastSpace) + "...";
  }
  return truncated + "...";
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
