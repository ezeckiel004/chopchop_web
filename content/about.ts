export interface PromiseMetric {
  id: string;
  metric: string;
  num?: number;
  prefix?: string;
  suffix?: string;
  labelKey: string;
}

export interface ValueItem {
  id: string;
  num: string;
  titleKey: string;
  descKey: string;
  tagKey: string;
  icon: "lightning" | "globe" | "rings" | "sparkle";
  tilt: number;
}

export const ABOUT_PROMISE_METRICS: PromiseMetric[] = [
  {
    id: "commission",
    metric: "2–4 %",
    prefix: "",
    suffix: " %",
    labelKey: "promise_commission",
  },
  {
    id: "speed",
    metric: "< 15 min",
    prefix: "< ",
    suffix: " min",
    labelKey: "promise_speed",
  },
  {
    id: "countries",
    metric: "5 PAYS",
    prefix: "",
    suffix: " PAYS",
    labelKey: "promise_countries",
  },
  {
    id: "network",
    metric: "2G · 3G",
    labelKey: "promise_network",
  },
];

export const ABOUT_VALUES: ValueItem[] = [
  {
    id: "speed",
    num: "01",
    titleKey: "value1Title",
    descKey: "value1Desc",
    tagKey: "valeur_01",
    icon: "lightning",
    tilt: -1.2,
  },
  {
    id: "africa",
    num: "02",
    titleKey: "value2Title",
    descKey: "value2Desc",
    tagKey: "valeur_02",
    icon: "globe",
    tilt: 1.0,
  },
  {
    id: "partners",
    num: "03",
    titleKey: "value3Title",
    descKey: "value3Desc",
    tagKey: "valeur_03",
    icon: "rings",
    tilt: -1.0,
  },
  {
    id: "simple",
    num: "04",
    titleKey: "value4Title",
    descKey: "value4Desc",
    tagKey: "valeur_04",
    icon: "sparkle",
    tilt: 1.2,
  },
];

export const NETWORK_COUNTRY_CODES = ["BJ", "CI", "SN", "GH", "NG"];
