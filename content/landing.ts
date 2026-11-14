export interface NavItem {
  id: string;
  href: string;
  labelKey: string;
}

export interface HeroContent {
  badgeKey: string;
  headlineLine1Key: string;
  headlineLine2Key: string;
  headlineLine3Key: string;
  headlineLine4Key: string;
  descriptionKey: string;
  ctaOrderKey: string;
  ctaRestoKey: string;
  paymentLabelKey: string;
  pillDeliveryKey: string;
  waTitleKey: string;
  waSubtitleKey: string;
  receipt: {
    titleKey: string;
    numberKey: string;
    tableKey: string;
    items: Array<{ nameKey: string; priceKey: string }>;
    totalLabelKey: string;
    totalAmount: number;
    paymentBadgeKey: string;
    statusKey: string;
  };
}

export interface MarqueeItem {
  id: string;
  labelKey: string;
}

export interface StepItem {
  number: string;
  titleKey: string;
  descKey: string;
}

export interface HowItWorksContent {
  badgeKey: string;
  titleKey: string;
  subtitleKey: string;
  clients: {
    tabKey: string;
    ticketTagKey: string;
    ctaKey: string;
    ctaHref: string;
    steps: StepItem[];
  };
  restaurants: {
    tabKey: string;
    ticketTagKey: string;
    ctaKey: string;
    ctaHref: string;
    steps: StepItem[];
  };
}

export interface AboutStat {
  id: string;
  valueKey: string;
  numericTarget?: number;
  prefix?: string;
  suffix?: string;
  labelKey: string;
}

export interface AboutContent {
  badgeKey: string;
  titleKey: string;
  line1Key: string;
  line2Key: string;
  line3Key: string;
  line4Key: string;
  paragraphs: string[];
  stats: AboutStat[];
}

export interface QrTableFeature {
  icon: "smartphone" | "bolt";
  titleKey: string;
  descKey: string;
}

export interface QrTableContent {
  badgeKey: string;
  titleKey: string;
  line1Key: string;
  line2Key: string;
  subtitleKey: string;
  bannerNoteKey: string;
  features: QrTableFeature[];
  phone: {
    headerKey: string;
    tableKey: string;
    tableSubtitleKey: string;
    scanningKey: string;
    validatedKey: string;
    item1NameKey: string;
    item1PriceKey: string;
    item2NameKey: string;
    item2PriceKey: string;
    sentBadgeKey: string;
  };
}

export interface AfricaBentoContent {
  badgeKey: string;
  titleKey: string;
  line1Key: string;
  line2Key: string;
  tile1: {
    tagKey: string;
    titleKey: string;
    descKey: string;
    ticketConfirmKey: string;
    ticketAmountKey: string;
    ticketMetaKey: string;
    chat1Key: string;
    chat2Key: string;
    chat3Key: string;
  };
  tile2: {
    tagKey: string;
    titleKey: string;
    descKey: string;
  };
  tile3: {
    tagKey: string;
    titleKey: string;
    descKey: string;
  };
  tile4: {
    tagKey: string;
    titleKey: string;
    descKey: string;
  };
  tile5: {
    tagKey: string;
    titleKey: string;
    descKey: string;
  };
  tile6: {
    tagKey: string;
    titleKey: string;
    descKey: string;
    restoKey: string;
    clientKey: string;
  };
}

export interface DashboardMetric {
  id: string;
  valueKey: string;
  numericTarget: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  labelKey: string;
  subKey: string;
  subPositive?: boolean;
}

export interface DashboardOrderItem {
  id: string;
  channel: string;
  items: string;
  price: string;
  status: "received" | "preparing" | "ready";
  btnKey: string;
  hasRedBorder?: boolean;
}

export interface DashboardContent {
  tagKey: string;
  titleKey: string;
  subtitleKey: string;
  alert: {
    titleKey: string;
    subKey: string;
  };
  brandKey: string;
  restaurantKey: string;
  statusOpenKey: string;
  newOrderBtnKey: string;
  navItems: Array<{ id: string; labelKey: string; active?: boolean }>;
  metrics: DashboardMetric[];
  orders: {
    received: DashboardOrderItem[];
    preparing: DashboardOrderItem[];
    ready: DashboardOrderItem[];
  };
  chartTitleKey: string;
  hourlyBars: Array<{ label?: string; heightPercent: number; isPeak?: boolean }>;
}

export interface PricingPlan {
  id: string;
  isPopular?: boolean;
  badgeKey?: string;
  titleKey: string;
  priceKey: string;
  periodKey: string;
  targetKey: string;
  features: string[];
  ctaKey: string;
  ctaHref: string;
}

export interface PricingContent {
  tagKey: string;
  titleLine1Key: string;
  titleLine2Key: string;
  subtitleKey: string;
  plans: PricingPlan[];
}

export interface TestimonialItem {
  id: string;
  initials: string;
  nameKey: string;
  roleKey: string;
  quoteKey: string;
  rating: number;
  tiltDeg: number;
}

export interface TestimonialsContent {
  badgeKey: string;
  titleKey: string;
  items: TestimonialItem[];
}

export interface GalleryPhoto {
  id: string;
  src: string;
  altKey: string;
}

export interface GalleryContent {
  tagKey: string;
  titleKey: string;
  instagramCtaKey: string;
  instagramUrl: string;
  cardHandleKey: string;
  cardDescKey: string;
  col1Tall: GalleryPhoto;
  col2Top: GalleryPhoto;
  col3Top: GalleryPhoto;
  col4Top: GalleryPhoto;
  col23Bottom: GalleryPhoto;
}

export interface CtaBandContent {
  titleKey: string;
  subtitleKey: string;
  btnPartnerKey: string;
  btnOrderKey: string;
}

export interface FooterColumn {
  titleKey: string;
  links: Array<{ labelKey: string; href: string }>;
}

export interface FooterContent {
  taglineKey: string;
  columns: FooterColumn[];
  copyrightKey: string;
  backToTopKey: string;
}

export const HEADER_NAV_ITEMS: NavItem[] = [
  { id: "home", href: "/", labelKey: "nav.home" },
  { id: "restaurants", href: "/restaurants", labelKey: "nav.restaurants" },
  { id: "partner", href: "/register", labelKey: "nav.becomePartner" },
  { id: "about", href: "/a-propos", labelKey: "nav.about" },
  { id: "contact", href: "/contact", labelKey: "nav.contact" },
];

export const HERO_CONTENT: HeroContent = {
  badgeKey: "hero.badge",
  headlineLine1Key: "hero.headlineLine1",
  headlineLine2Key: "hero.headlineLine2",
  headlineLine3Key: "hero.headlineLine3",
  headlineLine4Key: "hero.headlineLine4",
  descriptionKey: "hero.description",
  ctaOrderKey: "hero.ctaOrder",
  ctaRestoKey: "hero.ctaResto",
  paymentLabelKey: "hero.paymentLabel",
  pillDeliveryKey: "hero.pillDelivery",
  waTitleKey: "hero.waTitle",
  waSubtitleKey: "hero.waSubtitle",
  receipt: {
    titleKey: "hero.receipt.title",
    numberKey: "hero.receipt.number",
    tableKey: "hero.receipt.table",
    items: [
      { nameKey: "hero.receipt.item1", priceKey: "hero.receipt.price1" },
      { nameKey: "hero.receipt.item2", priceKey: "hero.receipt.price2" },
      { nameKey: "hero.receipt.item3", priceKey: "hero.receipt.price3" },
      { nameKey: "hero.receipt.item4", priceKey: "hero.receipt.price4" },
    ],
    totalLabelKey: "hero.receipt.totalLabel",
    totalAmount: 7000,
    paymentBadgeKey: "hero.receipt.paymentBadge",
    statusKey: "hero.receipt.status",
  },
};

export const MARQUEE_ITEMS: MarqueeItem[] = [
  { id: "1", labelKey: "marquee.item1" },
  { id: "2", labelKey: "marquee.item2" },
  { id: "3", labelKey: "marquee.item3" },
  { id: "4", labelKey: "marquee.item4" },
  { id: "5", labelKey: "marquee.item5" },
];

export const HOW_IT_WORKS_CONTENT: HowItWorksContent = {
  badgeKey: "howItWorks.badge",
  titleKey: "howItWorks.title",
  subtitleKey: "howItWorks.subtitle",
  clients: {
    tabKey: "howItWorks.tabClients",
    ticketTagKey: "howItWorks.ticketClientsTag",
    ctaKey: "howItWorks.ctaOrder",
    ctaHref: "/restaurants",
    steps: [
      { number: "01", titleKey: "howItWorks.stepClient1Title", descKey: "howItWorks.stepClient1Desc" },
      { number: "02", titleKey: "howItWorks.stepClient2Title", descKey: "howItWorks.stepClient2Desc" },
      { number: "03", titleKey: "howItWorks.stepClient3Title", descKey: "howItWorks.stepClient3Desc" },
    ],
  },
  restaurants: {
    tabKey: "howItWorks.tabRestaurants",
    ticketTagKey: "howItWorks.ticketRestaurantsTag",
    ctaKey: "howItWorks.ctaResto",
    ctaHref: "/register",
    steps: [
      { number: "01", titleKey: "howItWorks.stepResto1Title", descKey: "howItWorks.stepResto1Desc" },
      { number: "02", titleKey: "howItWorks.stepResto2Title", descKey: "howItWorks.stepResto2Desc" },
      { number: "03", titleKey: "howItWorks.stepResto3Title", descKey: "howItWorks.stepResto3Desc" },
    ],
  },
};

export const ABOUT_CONTENT: AboutContent = {
  badgeKey: "about.badge",
  titleKey: "about.title",
  line1Key: "about.line1",
  line2Key: "about.line2",
  line3Key: "about.line3",
  line4Key: "about.line4",
  paragraphs: ["about.p1"],
  stats: [
    { id: "stat-1", valueKey: "about.stat1Value", labelKey: "about.stat1Label" },
    { id: "stat-2", valueKey: "about.stat2Value", numericTarget: 15, prefix: "< ", suffix: " min", labelKey: "about.stat2Label" },
    { id: "stat-3", valueKey: "about.stat3Value", numericTarget: 0, suffix: " F", labelKey: "about.stat3Label" },
    { id: "stat-4", valueKey: "about.stat4Value", labelKey: "about.stat4Label" },
  ],
};

export const QR_TABLE_CONTENT: QrTableContent = {
  badgeKey: "qrTable.badge",
  titleKey: "qrTable.title",
  line1Key: "qrTable.line1",
  line2Key: "qrTable.line2",
  subtitleKey: "qrTable.subtitle",
  bannerNoteKey: "qrTable.bannerNote",
  features: [
    { icon: "smartphone", titleKey: "qrTable.feature1Title", descKey: "qrTable.feature1Desc" },
    { icon: "bolt", titleKey: "qrTable.feature2Title", descKey: "qrTable.feature2Desc" },
  ],
  phone: {
    headerKey: "qrTable.phoneHeader",
    tableKey: "qrTable.phoneTable",
    tableSubtitleKey: "qrTable.phoneTableSubtitle",
    scanningKey: "qrTable.phoneScanning",
    validatedKey: "qrTable.phoneTableValidated",
    item1NameKey: "qrTable.item1Name",
    item1PriceKey: "qrTable.item1Price",
    item2NameKey: "qrTable.item2Name",
    item2PriceKey: "qrTable.item2Price",
    sentBadgeKey: "qrTable.phoneSentBadge",
  },
};

export const AFRICA_BENTO_CONTENT: AfricaBentoContent = {
  badgeKey: "africaBento.badge",
  titleKey: "africaBento.title",
  line1Key: "africaBento.line1",
  line2Key: "africaBento.line2",
  tile1: {
    tagKey: "africaBento.tile1Tag",
    titleKey: "africaBento.tile1Title",
    descKey: "africaBento.tile1Desc",
    ticketConfirmKey: "africaBento.tile1TicketConfirm",
    ticketAmountKey: "africaBento.tile1TicketAmount",
    ticketMetaKey: "africaBento.tile1TicketMeta",
    chat1Key: "africaBento.tile1Chat1",
    chat2Key: "africaBento.tile1Chat2",
    chat3Key: "africaBento.tile1Chat3",
  },
  tile2: {
    tagKey: "africaBento.tile2Tag",
    titleKey: "africaBento.tile2Title",
    descKey: "africaBento.tile2Desc",
  },
  tile3: {
    tagKey: "africaBento.tile3Tag",
    titleKey: "africaBento.tile3Title",
    descKey: "africaBento.tile3Desc",
  },
  tile4: {
    tagKey: "africaBento.tile4Tag",
    titleKey: "africaBento.tile4Title",
    descKey: "africaBento.tile4Desc",
  },
  tile5: {
    tagKey: "africaBento.tile5Tag",
    titleKey: "africaBento.tile5Title",
    descKey: "africaBento.tile5Desc",
  },
  tile6: {
    tagKey: "africaBento.tile6Tag",
    titleKey: "africaBento.tile6Title",
    descKey: "africaBento.tile6Desc",
    restoKey: "africaBento.tile6Resto",
    clientKey: "africaBento.tile6Client",
  },
};

export const DASHBOARD_CONTENT: DashboardContent = {
  tagKey: "dashboard.tag",
  titleKey: "dashboard.title",
  subtitleKey: "dashboard.subtitle",
  alert: {
    titleKey: "dashboard.alertTitle",
    subKey: "dashboard.alertSub",
  },
  brandKey: "dashboard.brand",
  restaurantKey: "dashboard.restaurant",
  statusOpenKey: "dashboard.statusOpen",
  newOrderBtnKey: "dashboard.newOrderBtn",
  navItems: [
    { id: "orders", labelKey: "dashboard.navOrders", active: true },
    { id: "menu", labelKey: "dashboard.navMenu" },
    { id: "team", labelKey: "dashboard.navTeam" },
    { id: "stats", labelKey: "dashboard.navStats" },
    { id: "settings", labelKey: "dashboard.navSettings" },
  ],
  metrics: [
    {
      id: "ca",
      valueKey: "dashboard.metricCa",
      numericTarget: 184500,
      suffix: " F",
      labelKey: "dashboard.metricCaLabel",
      subKey: "dashboard.metricCaSub",
      subPositive: true,
    },
    {
      id: "orders",
      valueKey: "dashboard.metricOrders",
      numericTarget: 37,
      labelKey: "dashboard.metricOrdersLabel",
      subKey: "dashboard.metricOrdersSub",
    },
    {
      id: "basket",
      valueKey: "dashboard.metricBasket",
      numericTarget: 4980,
      suffix: " F",
      labelKey: "dashboard.metricBasketLabel",
      subKey: "dashboard.metricBasketSub",
      subPositive: true,
    },
    {
      id: "cancel",
      valueKey: "dashboard.metricCancel",
      numericTarget: 2.1,
      decimals: 1,
      suffix: "%",
      labelKey: "dashboard.metricCancelLabel",
      subKey: "dashboard.metricCancelSub",
      subPositive: true,
    },
  ],
  orders: {
    received: [
      {
        id: "#0485",
        channel: "Table 7 · QR",
        items: "2 plats · 6 500 F",
        price: "6 500 F",
        status: "received",
        btnKey: "dashboard.btnAccept",
        hasRedBorder: true,
      },
      {
        id: "#0484",
        channel: "WhatsApp",
        items: "1 plat · 3 500 F",
        price: "3 500 F",
        status: "received",
        btnKey: "dashboard.btnAccept",
      },
    ],
    preparing: [
      {
        id: "#0483",
        channel: "Livraison",
        items: "3 plats · 11 000 F",
        price: "11 000 F",
        status: "preparing",
        btnKey: "dashboard.btnReady",
      },
      {
        id: "#0482",
        channel: "Table 12",
        items: "4 plats · 7 000 F",
        price: "7 000 F",
        status: "preparing",
        btnKey: "dashboard.btnReady",
      },
    ],
    ready: [
      {
        id: "#0481",
        channel: "À emporter",
        items: "2 plats · 5 000 F",
        price: "5 000 F",
        status: "ready",
        btnKey: "dashboard.btnDelivered",
      },
      {
        id: "#0480",
        channel: "Table 3 · QR",
        items: "1 plat · 2 500 F",
        price: "2 500 F",
        status: "ready",
        btnKey: "dashboard.btnDelivered",
      },
    ],
  },
  chartTitleKey: "dashboard.chartTitle",
  hourlyBars: [
    { label: "11H", heightPercent: 18, isPeak: false },
    { heightPercent: 24, isPeak: false },
    { label: "13H", heightPercent: 32, isPeak: false },
    { heightPercent: 82, isPeak: true },
    { heightPercent: 70, isPeak: true },
    { label: "15H", heightPercent: 30, isPeak: false },
    { heightPercent: 46, isPeak: false },
    { heightPercent: 20, isPeak: false },
    { label: "19H", heightPercent: 42, isPeak: false },
    { heightPercent: 76, isPeak: true },
    { label: "21H", heightPercent: 92, isPeak: true },
    { heightPercent: 64, isPeak: true },
    { heightPercent: 34, isPeak: false },
  ],
};

export const PRICING_CONTENT: PricingContent = {
  tagKey: "pricing.tag",
  titleLine1Key: "pricing.titleLine1",
  titleLine2Key: "pricing.titleLine2",
  subtitleKey: "pricing.subtitle",
  plans: [
    {
      id: "starter",
      isPopular: false,
      titleKey: "pricing.starterTitle",
      priceKey: "pricing.starterPrice",
      periodKey: "pricing.starterPeriod",
      targetKey: "pricing.starterTarget",
      features: [
        "pricing.starterFeature1",
        "pricing.starterFeature2",
        "pricing.starterFeature3",
        "pricing.starterFeature4",
      ],
      ctaKey: "pricing.starterCta",
      ctaHref: "/register",
    },
    {
      id: "growth",
      isPopular: true,
      badgeKey: "pricing.growthBadge",
      titleKey: "pricing.growthTitle",
      priceKey: "pricing.growthPrice",
      periodKey: "pricing.growthPeriod",
      targetKey: "pricing.growthTarget",
      features: [
        "pricing.growthFeature1",
        "pricing.growthFeature2",
        "pricing.growthFeature3",
        "pricing.growthFeature4",
      ],
      ctaKey: "pricing.growthCta",
      ctaHref: "/register",
    },
    {
      id: "business",
      isPopular: false,
      titleKey: "pricing.businessTitle",
      priceKey: "pricing.businessPrice",
      periodKey: "pricing.businessPeriod",
      targetKey: "pricing.businessTarget",
      features: [
        "pricing.businessFeature1",
        "pricing.businessFeature2",
        "pricing.businessFeature3",
        "pricing.businessFeature4",
      ],
      ctaKey: "pricing.businessCta",
      ctaHref: "/contact",
    },
  ],
};

export const TESTIMONIALS_CONTENT: TestimonialsContent = {
  badgeKey: "testimonials.badge",
  titleKey: "testimonials.title",
  items: [
    {
      id: "t1",
      initials: "AK",
      nameKey: "testimonials.t1Name",
      roleKey: "testimonials.t1Role",
      quoteKey: "testimonials.t1Quote",
      rating: 5,
      tiltDeg: -0.6,
    },
    {
      id: "t2",
      initials: "KM",
      nameKey: "testimonials.t2Name",
      roleKey: "testimonials.t2Role",
      quoteKey: "testimonials.t2Quote",
      rating: 5,
      tiltDeg: 0,
    },
    {
      id: "t3",
      initials: "FD",
      nameKey: "testimonials.t3Name",
      roleKey: "testimonials.t3Role",
      quoteKey: "testimonials.t3Quote",
      rating: 5,
      tiltDeg: 0.6,
    },
  ],
};

export const GALLERY_CONTENT: GalleryContent = {
  tagKey: "gallery.tag",
  titleKey: "gallery.title",
  instagramCtaKey: "gallery.instagramCta",
  instagramUrl: "https://instagram.com/chopchop.africa",
  cardHandleKey: "gallery.cardHandle",
  cardDescKey: "gallery.cardDesc",
  col1Tall: {
    id: "col1-tall",
    src: "/food_plate1_1783116969107.jpg",
    altKey: "gallery.item1Alt",
  },
  col2Top: {
    id: "col2-top",
    src: "/food_plate3_1783117052655.jpg",
    altKey: "gallery.item2Alt",
  },
  col3Top: {
    id: "col3-top",
    src: "/food_plate2_1783117008418.jpg",
    altKey: "gallery.item3Alt",
  },
  col4Top: {
    id: "col4-top",
    src: "/food_plate4_1783117192682.jpg",
    altKey: "gallery.item4Alt",
  },
  col23Bottom: {
    id: "col23-bottom",
    src: "/restaurant_moments_1783117423032.jpg",
    altKey: "gallery.item5Alt",
  },
};

export const CTA_BAND_CONTENT: CtaBandContent = {
  titleKey: "ctaBand.title",
  subtitleKey: "ctaBand.subtitle",
  btnPartnerKey: "ctaBand.btnPartner",
  btnOrderKey: "ctaBand.btnOrder",
};

export const FOOTER_CONTENT: FooterContent = {
  taglineKey: "footer.tagline",
  columns: [
    {
      titleKey: "footer.col1Title",
      links: [
        { labelKey: "footer.col1Link1", href: "#accueil" },
        { labelKey: "footer.col1Link2", href: "#comment-ca-marche" },
        { labelKey: "footer.col1Link3", href: "#tarifs" },
        { labelKey: "footer.col1Link4", href: "#a-propos" },
      ],
    },
    {
      titleKey: "footer.col2Title",
      links: [
        { labelKey: "footer.col2Link1", href: "/register" },
        { labelKey: "footer.col2Link2", href: "/dashboard" },
        { labelKey: "footer.col2Link3", href: "#qr-table" },
        { labelKey: "footer.col2Link4", href: "/guide" },
      ],
    },
    {
      titleKey: "footer.col3Title",
      links: [
        { labelKey: "footer.col3Link1", href: "/restaurants" },
        { labelKey: "footer.col3Link2", href: "/orders" },
        { labelKey: "footer.col3Link3", href: "#temoignages" },
        { labelKey: "footer.col3Link4", href: "/faq" },
      ],
    },
    {
      titleKey: "footer.col4Title",
      links: [
        { labelKey: "footer.col4Link1", href: "/legal" },
        { labelKey: "footer.col4Link2", href: "/privacy" },
        { labelKey: "footer.col4Link3", href: "/terms" },
        { labelKey: "footer.col4Link4", href: "/cookies" },
      ],
    },
  ],
  copyrightKey: "footer.copyright",
  backToTopKey: "footer.backToTop",
};
