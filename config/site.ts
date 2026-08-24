export const siteConfig = {
  name: "LINTA",
  tagline: "Care for What You Wear",
  description:
    "Premium laundry and garment care tools. Defuzzers, folding boards, shoe care, lint removers, and travel laundry kits.",
  url: "https://linta.com",
  email: "support@linta.com",
  phone: "+1 (800) 555-0142",
  address: {
    line1: "3245 Ironwood Drive",
    line2: "Suite 200",
    city: "Wilmington",
    state: "DE",
    zip: "19801",
    country: "United States",
  },
  shipping: {
    freeThreshold: 35,
    standardRate: 4.99,
    expeditedRate: 14.99,
    processingDays: "1-2 business days",
    standardDays: "3-5 business days",
    expeditedDays: "1-2 business days",
  },
  legal: {
    returnsWindowDays: 7,
    warrantyYears: 1,
    stateOfIncorporation: "Delaware",
    entityName: "LINTA LLC",
    arbitrationBody: "JAMS",
    arbitrationRules: "JAMS Streamlined Arbitration Rules",
    liabilityCap: "Amount paid for the product(s)",
  },
  social: {
    instagram: "https://instagram.com/linta",
    facebook: "https://facebook.com/linta",
    tiktok: "https://tiktok.com/@linta",
    pinterest: "https://pinterest.com/linta",
  },
};

export interface Category {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  image: string;
}

export const categories: Category[] = [
  {
    id: "cat-1",
    slug: "sweater-defuzzers",
    name: "Sweater Defuzzers",
    shortName: "Defuzzers",
    description: "Remove pilling and fuzz from sweaters, blankets, and upholstery in seconds.",
    icon: "Sparkles",
    image: "",
  },
  {
    id: "cat-2",
    slug: "folding-boards",
    name: "Folding Boards & Organizers",
    shortName: "Folding Boards",
    description: "Uniform folds every time. Folding boards for shirts, pants, towels, and more.",
    icon: "LayoutGrid",
    image: "",
  },
  {
    id: "cat-3",
    slug: "shoe-care",
    name: "Shoe Care & Cleaning Tools",
    shortName: "Shoe Care",
    description: "Brushes, cleaners, and kits to keep sneakers, leather, and suede looking new.",
    icon: "Footprints",
    image: "",
  },
  {
    id: "cat-4",
    slug: "lint-removers",
    name: "Pet Hair & Lint Removers",
    shortName: "Lint Removers",
    description: "Rollers, brushes, and reusable hair removers for clothes, furniture, and car seats.",
    icon: "Brush",
    image: "",
  },
  {
    id: "cat-5",
    slug: "travel-kits",
    name: "Travel Laundry Kits",
    shortName: "Travel Kits",
    description: "Portable wash bags, travel detergents, and compact care kits for life on the go.",
    icon: "Plane",
    image: "",
  },
];

export const navLinks = [
  { label: "Shop All", href: "/shop" },
  { label: "Defuzzers", href: "/shop?cat=sweater-defuzzers" },
  { label: "Folding", href: "/shop?cat=folding-boards" },
  { label: "Shoe Care", href: "/shop?cat=shoe-care" },
  { label: "Lint Removers", href: "/shop?cat=lint-removers" },
  { label: "Travel Kits", href: "/shop?cat=travel-kits" },
  { label: "About", href: "/about" },
];