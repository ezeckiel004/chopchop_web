export interface TemplateProps {
  restaurant: any;
  slug: string;
  activeCategory: string;
  setActiveCategory: (catId: string) => void;
  displayedProducts: any[];
  allProducts: any[];
  selectedProduct: any;
  setSelectedProduct: (p: any) => void;
  openFaq: string | null;
  setOpenFaq: (id: string | null) => void;
  scrolled: boolean;
  themeColor: string;
  fontFamily: string;
  socialLinks: any;
  cartStore: any;
  cartCount: number;
  language?: "fr" | "en";
}
