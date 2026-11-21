export interface ContactSubject {
  id: string;
  labelKey: string;
}

export interface ContactInfoItem {
  id: string;
  icon: "map-pin" | "phone" | "mail" | "clock";
  titleKey: string;
  lines: string[];
  actionKey: string;
  actionHref: string;
  statusBadgeKey?: string;
}

export interface ScheduleDay {
  day: string;
  height: number; // percentage or px
  active?: boolean;
}

export interface ContactFaqItem {
  num: string;
  questionKey: string;
  answerKey: string;
  highlighted?: boolean;
}

export const CONTACT_SUBJECTS: ContactSubject[] = [
  { id: "partnership", labelKey: "subject_partnership" },
  { id: "support", labelKey: "subject_support" },
  { id: "press", labelKey: "subject_press" },
  { id: "other", labelKey: "subject_other" },
];

export const CONTACT_INFO_ITEMS: ContactInfoItem[] = [
  {
    id: "address",
    icon: "map-pin",
    titleKey: "info_address_title",
    lines: ["Plateau, Avenue Chardy", "Abidjan, Côte d'Ivoire"],
    actionKey: "action_directions",
    actionHref: "https://maps.google.com/?q=Plateau,+Avenue+Chardy,+Abidjan,+Côte+d'Ivoire",
  },
  {
    id: "phone",
    icon: "phone",
    titleKey: "info_phone_title",
    lines: ["+225 07 00 00 00 00", "+225 05 00 00 00 00"],
    actionKey: "action_call",
    actionHref: "tel:+2250700000000",
  },
  {
    id: "email",
    icon: "mail",
    titleKey: "info_email_title",
    lines: ["hello@chopchop.africa", "support@chopchop.africa"],
    actionKey: "action_write",
    actionHref: "mailto:hello@chopchop.africa",
  },
  {
    id: "hours",
    icon: "clock",
    titleKey: "info_hours_title",
    lines: ["Lun - Ven : 8h - 20h", "Sam - Dim : 10h - 18h"],
    actionKey: "",
    actionHref: "",
    statusBadgeKey: "status_open_20h",
  },
];

export const CONTACT_SCHEDULE_DAYS: ScheduleDay[] = [
  { day: "L", height: 50 },
  { day: "M", height: 85, active: true },
  { day: "M", height: 55 },
  { day: "J", height: 65 },
  { day: "V", height: 75 },
  { day: "S", height: 45 },
  { day: "D", height: 35 },
];

export const CONTACT_FAQ_ITEMS: ContactFaqItem[] = [
  {
    num: "01",
    questionKey: "faq_q1",
    answerKey: "faq_a1",
    highlighted: true,
  },
  {
    num: "02",
    questionKey: "faq_q2",
    answerKey: "faq_a2",
    highlighted: false,
  },
  {
    num: "03",
    questionKey: "faq_q3",
    answerKey: "faq_a3",
    highlighted: false,
  },
];
