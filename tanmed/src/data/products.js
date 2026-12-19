export const TOTAL_FRAMES = 240;

// Mobile reduced keyframe list (61 frames: 1, 5, 9, ..., 237, 240)
export const MOBILE_FRAMES = Array.from({ length: TOTAL_FRAMES }, (_, idx) => idx + 1).filter(
  (n) => n === 1 || n === TOTAL_FRAMES || (n - 1) % 4 === 0
);

export const getFramePath = (frameNumber, mode = 'desktop') => {
  const clamped = Math.max(1, Math.min(TOTAL_FRAMES, Math.round(frameNumber)));
  if (mode === 'mobile') {
    return `/frames-mobile/frame_${String(clamped).padStart(5, '0')}.webp`;
  }
  return `/frames-webp/frame_${String(clamped).padStart(5, '0')}.webp`;
};

export const SCROLL_CHAPTERS = [
  {
    id: 'opening',
    indexLabel: '01',
    eyebrow: 'PREMIUM MEDICAL APPAREL',
    headline: 'Designed for Those Who Care.',
    supporting: 'Elevate Your Everyday Wear.',
    description:
      'Discover premium medical scrubs, tailored lab coats and essential clinical accessories designed for comfort, confidence and everyday performance.',
    range: [0.0, 0.25],
    anchorFrame: 18,
    align: 'left',
    isHeroOpening: true,
  },
  {
    id: 'labcoats',
    indexLabel: '02',
    eyebrow: 'TAILORED LAB COATS',
    headline: 'Quiet authority in every seam.',
    supporting: 'Structured silhouettes built for clinical rounds.',
    description:
      'Clean architectural lapels, balanced pocket placement and effortless layering over your everyday scrubs.',
    ctaLabel: 'Explore Lab Coats',
    targetCategory: 'labcoats',
    range: [0.28, 0.51],
    anchorFrame: 88,
    align: 'bottom-left',
  },
  {
    id: 'accessories',
    indexLabel: '03',
    eyebrow: 'CLINICAL ACCESSORIES',
    headline: 'Considered tools for daily practice.',
    supporting: 'Precision instruments paired with refined form.',
    description:
      'Stethoscopes, diagnostic penlights and clinical pocket essentials curated to complement the TANMEDS uniform.',
    ctaLabel: 'Explore Accessories',
    targetCategory: 'accessories',
    range: [0.54, 0.76],
    anchorFrame: 156,
    align: 'left',
  },
  {
    id: 'ensemble',
    indexLabel: '04',
    eyebrow: 'THE TANMEDS SYSTEM',
    headline: 'One cohesive standard of dress.',
    supporting: 'Scrubs, coats and essentials in harmony.',
    description:
      'Move effortlessly from consultation rooms to extended shifts with a unified wardrobe tailored for healthcare professionals.',
    ctaLabel: 'Shop Full Collection',
    targetCategory: 'all',
    range: [0.79, 1.0],
    anchorFrame: 238,
    align: 'bottom-center',
  },
];

export const CATEGORY_SHOWCASE = [
  {
    id: 'scrubs',
    number: '01',
    label: 'CATEGORY 01',
    title: 'Medical Scrubs',
    subtitle: 'Premium medical uniforms for everyday clinical performance.',
    details: 'Men’s Scrubs · Women’s Scrubs · Nursing Uniforms',
    cta: 'Shop Scrubs',
    image: '/products/scrub-navy.jpg',
    secondaryImage: '/products/scrub-emerald.jpg',
  },
  {
    id: 'labcoats',
    number: '02',
    label: 'CATEGORY 02',
    title: 'Lab Coats',
    subtitle: 'Modern tailoring for doctors, researchers and medical professionals.',
    details: 'Full-Length Doctor Coats · Short Consultation Jackets',
    cta: 'Shop Lab Coats',
    image: '/products/labcoat-classic.jpg',
    secondaryImage: '/products/labcoat-short.jpg',
  },
  {
    id: 'accessories',
    number: '03',
    label: 'CATEGORY 03',
    title: 'Medical Accessories',
    subtitle: 'Essential tools and accessories for everyday clinical needs.',
    details: 'Stethoscopes · Diagnostic Penlights · Pocket Kits',
    cta: 'Shop Accessories',
    image: '/products/acc-stethoscope.jpg',
    secondaryImage: '/products/acc-kit.jpg',
  },
];

/**
 * Product catalogue preview.
 * Names, SKUs, prices, descriptions, specifications, sizes, and stock status
 * are configurable preview values pending verified store & mill records.
 * No fake ratings, reviews, warranties, or medical certifications are claimed.
 */
export const PRODUCTS = [
  {
    id: 'apex-scrub-set-navy',
    slug: 'signature-v-neck-scrub-set',
    sku: 'TMS-SCR-01',
    name: 'Signature V-Neck Scrub Set',
    subtitle: 'Men’s & Women’s Fit · Midnight Navy',
    category: 'scrubs',
    audience: ['mens', 'womens'],
    collectionTag: 'Men’s & Women’s',
    price: 2499,
    compareAtPrice: 2899,
    badge: 'Featured Set',
    bestseller: true,
    isNew: true,
    availability: 'preview', // 'in-stock' | 'low-stock' | 'out-of-stock' | 'preview'
    image: '/products/scrub-navy.jpg',
    gallery: ['/products/scrub-navy.jpg', '/frames/frame_00040.jpg', '/products/scrub-emerald.jpg'],
    colors: [
      { name: 'Midnight Navy', hex: '#243750', image: '/products/scrub-navy.jpg' },
      { name: 'Deep Emerald', hex: '#144442', image: '/products/scrub-emerald.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL'],
    description:
      'Two-piece tailored medical scrub set featuring a structured V-neck top and utility trousers. Designed for clean drape, dependable pocket organization and all-day clinical ease.',
    specs: [
      { label: 'Category', value: 'Men’s / Women’s Scrub Set' },
      { label: 'Included', value: 'V-Neck Top + Cargo Trousers' },
      { label: 'Silhouette', value: 'Tailored Modern Fit' },
      { label: 'Embroidery', value: 'Supported on Chest Pocket' },
    ],
    highlights: [
      'Balanced chest and lower pocket layout',
      'Clean shoulder line built for unrestricted reach',
      'Fabric composition & GSM pending manufacturer sheet',
    ],
    allowEmbroidery: true,
  },
  {
    id: 'meridian-jogger-scrub-emerald',
    slug: 'mandarin-jogger-scrub-set',
    sku: 'TMS-SCR-02',
    name: 'Mandarin Jogger Scrub Set',
    subtitle: 'Nursing & Clinical Uniform · Forest Emerald',
    category: 'scrubs',
    audience: ['womens', 'mens'],
    collectionTag: 'Nursing Uniforms',
    price: 2699,
    badge: 'New Arrival',
    bestseller: true,
    isNew: true,
    availability: 'preview',
    image: '/products/scrub-emerald.jpg',
    gallery: ['/products/scrub-emerald.jpg', '/products/scrub-navy.jpg', '/frames/frame_00080.jpg'],
    colors: [
      { name: 'Forest Emerald', hex: '#144442', image: '/products/scrub-emerald.jpg' },
      { name: 'Midnight Navy', hex: '#243750', image: '/products/scrub-navy.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL'],
    description:
      'A sleek modern uniform pairing a mandarin-collar V-neck top with tapered jogger scrub pants. Tailored for nursing teams, residents and high-movement clinical roles.',
    specs: [
      { label: 'Category', value: 'Nursing Uniform / Scrub Set' },
      { label: 'Included', value: 'Mandarin Top + Tapered Jogger' },
      { label: 'Waistband', value: 'Elasticated Comfort Fit' },
      { label: 'Embroidery', value: 'Supported on Chest Pocket' },
    ],
    highlights: [
      'Structured collar neckline for refined poise',
      'Tapered ankle finish suited to clinical footwear',
      'Side utility pocket for quick daily access',
    ],
    allowEmbroidery: true,
  },
  {
    id: 'sovereign-doctor-lab-coat',
    slug: 'classic-tailored-doctor-coat',
    sku: 'TMS-LAB-01',
    name: 'Classic Tailored Doctor Coat',
    subtitle: 'Full-Length Lab Coat · Clinical Pearl',
    category: 'labcoats',
    audience: ['unisex'],
    collectionTag: 'Doctor Coats',
    price: 2899,
    badge: 'Signature Piece',
    bestseller: true,
    isNew: false,
    availability: 'preview',
    image: '/products/labcoat-classic.jpg',
    gallery: ['/products/labcoat-classic.jpg', '/frames/frame_00100.jpg', '/products/labcoat-short.jpg'],
    colors: [
      { name: 'Clinical Pearl', hex: '#EDF2F3', image: '/products/labcoat-classic.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL'],
    description:
      'A crisp full-length doctor and laboratory coat with notched lapels, three-button front closure and structured welt pockets designed to layer cleanly over TANMEDS scrubs.',
    specs: [
      { label: 'Category', value: 'Doctor Coat / Lab Coat' },
      { label: 'Closure', value: 'Three-Button Front Placket' },
      { label: 'Pockets', value: 'Chest Welt + Dual Lower Pockets' },
      { label: 'Embroidery', value: 'Supported Above Chest Pocket' },
    ],
    highlights: [
      'Architectural lapel framing for crisp presentation',
      'Generous pocket depth for daily notes & instruments',
      'Designed to pair with navy or emerald scrubs',
    ],
    allowEmbroidery: true,
  },
  {
    id: 'atelier-consultation-jacket',
    slug: 'mandarin-consultation-jacket',
    sku: 'TMS-LAB-02',
    name: 'Mandarin Consultation Jacket',
    subtitle: 'Cropped Lab Jacket · Clinical Pearl',
    category: 'labcoats',
    audience: ['unisex'],
    collectionTag: 'Lab Coats',
    price: 2599,
    badge: 'New Arrival',
    bestseller: false,
    isNew: true,
    availability: 'preview',
    image: '/products/labcoat-short.jpg',
    gallery: ['/products/labcoat-short.jpg', '/products/labcoat-classic.jpg'],
    colors: [
      { name: 'Clinical Pearl', hex: '#EDF2F3', image: '/products/labcoat-short.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description:
      'A modern short-cut consultation jacket featuring a minimalist mandarin collar, concealed front placket and upper sleeve pen pocket for specialists and clinic practitioners.',
    specs: [
      { label: 'Category', value: 'Short Consultation Coat' },
      { label: 'Collar', value: 'Structured Mandarin Collar' },
      { label: 'Closure', value: 'Concealed Front Placket' },
      { label: 'Detail', value: 'Sleeve Pen Pocket' },
    ],
    highlights: [
      'Clean waist-length cut for effortless mobility',
      'Minimal concealed front for contemporary styling',
      'Dedicated upper sleeve utility channel',
    ],
    allowEmbroidery: true,
  },
  {
    id: 'dual-head-stethoscope',
    slug: 'dual-head-clinical-stethoscope',
    sku: 'TMS-ACC-01',
    name: 'Dual-Head Clinical Stethoscope',
    subtitle: 'Matte Obsidian & Brushed Metal Finish',
    category: 'accessories',
    audience: ['unisex'],
    collectionTag: 'Diagnostics',
    price: 3499,
    compareAtPrice: 3999,
    badge: 'Essential Tool',
    bestseller: true,
    isNew: false,
    availability: 'preview',
    image: '/products/acc-stethoscope.jpg',
    gallery: ['/products/acc-stethoscope.jpg', '/frames/frame_00160.jpg'],
    colors: [
      { name: 'Obsidian / Brushed Metal', hex: '#2B3135', image: '/products/acc-stethoscope.jpg' },
    ],
    sizes: ['Standard'],
    description:
      'A refined matte-obsidian dual-head stethoscope designed as an everyday companion to modern clinical uniforms. Acoustic ratings and supplier specs will be updated upon verification.',
    specs: [
      { label: 'Category', value: 'Medical Accessory' },
      { label: 'Finish', value: 'Matte Obsidian & Brushed Metal' },
      { label: 'Design', value: 'Dual-Head Chestpiece' },
      { label: 'Specs Status', value: 'Pending Manufacturer Sheet' },
    ],
    highlights: [
      'Minimal monochrome clinical aesthetic',
      'Matches the TANMEDS 3D showcase palette',
      'Replace placeholder specs with verified SKU sheet',
    ],
    allowEmbroidery: false,
  },
  {
    id: 'clinical-diagnostic-kit',
    slug: 'diagnostic-essentials-trio',
    sku: 'TMS-ACC-02',
    name: 'Diagnostic Essentials Trio',
    subtitle: 'LED Penlight · Smart Band · Thermometer',
    category: 'accessories',
    audience: ['unisex'],
    collectionTag: 'Pocket Essentials',
    price: 2999,
    badge: 'Curated Kit',
    bestseller: false,
    isNew: true,
    availability: 'preview',
    image: '/products/acc-kit.jpg',
    gallery: ['/products/acc-kit.jpg', '/frames/frame_00200.jpg'],
    colors: [
      { name: 'Metal / Obsidian', hex: '#3D464B', image: '/products/acc-kit.jpg' },
    ],
    sizes: ['3-Piece Set'],
    description:
      'A cohesive everyday pocket accessory set featuring a brushed-metal penlight, sleek black wearable band and minimal thermometer form—curated to integrate seamlessly with TANMEDS uniforms.',
    specs: [
      { label: 'Category', value: 'Accessory Bundle' },
      { label: 'Included', value: 'Penlight, Wearable & Thermometer' },
      { label: 'Palette', value: 'Brushed Metal & Obsidian' },
      { label: 'Specs Status', value: 'Pending Manufacturer Sheet' },
    ],
    highlights: [
      'Unified minimal industrial design language',
      'Sized for convenient lab coat & scrub storage',
      'Ideal companion kit for medical students & interns',
    ],
    allowEmbroidery: false,
  },
  {
    id: 'mens-rotation-scrub-pack',
    slug: 'two-set-shift-rotation-pack',
    sku: 'TMS-SCR-03',
    name: 'Two-Set Shift Rotation Pack',
    subtitle: 'Midnight Navy + Forest Emerald Sets',
    category: 'scrubs',
    audience: ['mens', 'womens'],
    collectionTag: 'Value Bundle',
    price: 4699,
    compareAtPrice: 5198,
    badge: 'Bundle',
    bestseller: false,
    isNew: false,
    availability: 'preview',
    image: '/products/scrub-navy.jpg',
    gallery: ['/products/scrub-navy.jpg', '/products/scrub-emerald.jpg'],
    colors: [
      { name: 'Midnight Navy', hex: '#243750', image: '/products/scrub-navy.jpg' },
      { name: 'Deep Emerald', hex: '#144442', image: '/products/scrub-emerald.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL'],
    description:
      'Combine both core TANMEDS scrub silhouettes—Midnight Navy V-Neck Set and Forest Emerald Mandarin Jogger Set—in a convenient rotation bundle for busy clinical schedules.',
    specs: [
      { label: 'Category', value: 'Scrub Bundle' },
      { label: 'Included', value: '2 Tops + 2 Trousers' },
      { label: 'Colorways', value: 'Navy & Forest Emerald' },
      { label: 'Embroidery', value: 'Supported on Both Tops' },
    ],
    highlights: [
      'Covers alternating shift days seamlessly',
      'Consistent fit across both signature cuts',
      'Optional team/hospital bulk customization',
    ],
    allowEmbroidery: true,
  },
  {
    id: 'womens-clinical-essentials-duo',
    slug: 'uniform-and-lab-coat-pairing',
    sku: 'TMS-LAB-03',
    name: 'Uniform & Lab Coat Pairing',
    subtitle: 'Signature Scrub Set + Doctor Coat',
    category: 'labcoats',
    audience: ['womens', 'mens'],
    collectionTag: 'Complete Pairing',
    price: 4999,
    compareAtPrice: 5398,
    badge: 'Pairing',
    bestseller: false,
    isNew: false,
    availability: 'preview',
    image: '/products/labcoat-classic.jpg',
    gallery: ['/products/labcoat-classic.jpg', '/products/scrub-navy.jpg', '/frames/frame_00080.jpg'],
    colors: [
      { name: 'Clinical Pearl', hex: '#EDF2F3', image: '/products/labcoat-classic.jpg' },
      { name: 'Midnight Navy', hex: '#243750', image: '/products/scrub-navy.jpg' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL'],
    description:
      'The core TANMEDS layered uniform shown in chapter two of the 3D film: our Classic Tailored Doctor Coat paired cleanly over the Signature Midnight Navy Scrub Set.',
    specs: [
      { label: 'Category', value: 'Complete Uniform Pairing' },
      { label: 'Included', value: '1 Lab Coat + 1 Scrub Set' },
      { label: 'Fit', value: 'Engineered for Clean Layering' },
      { label: 'Embroidery', value: 'Available on Coat & Top' },
    ],
    highlights: [
      'Harmonized color contrast straight from the campaign',
      'Proportioned collar & shoulder layering',
      'Single-step outfit setup for residency or clinic',
    ],
    allowEmbroidery: true,
  },
];

export const getProductBySlug = (slug) =>
  PRODUCTS.find((p) => p.slug === slug || p.id === slug) ?? null;

export const getRelatedProducts = (product, limit = 4) => {
  if (!product) return [];
  const sameCat = PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category);
  const others = PRODUCTS.filter((p) => p.id !== product.id && p.category !== product.category);
  return [...sameCat, ...others].slice(0, limit);
};

export const AVAILABILITY_LABELS = {
  'in-stock': 'In Stock',
  'low-stock': 'Low Stock',
  'out-of-stock': 'Out of Stock',
  preview: 'Preview · Unverified Stock',
};

export const LOOKBOOK_HOTSPOTS = [
  {
    id: 'spot-labcoat',
    productId: 'sovereign-doctor-lab-coat',
    number: '01',
    label: 'Classic Tailored Doctor Coat',
    categoryLabel: 'Lab Coats',
    x: 33,
    y: 54,
  },
  {
    id: 'spot-scrubs',
    productId: 'apex-scrub-set-navy',
    number: '02',
    label: 'Signature V-Neck Scrub Set',
    categoryLabel: 'Medical Scrubs',
    x: 68,
    y: 52,
  },
  {
    id: 'spot-stethoscope',
    productId: 'dual-head-stethoscope',
    number: '03',
    label: 'Dual-Head Clinical Stethoscope',
    categoryLabel: 'Accessories',
    x: 20,
    y: 54,
  },
  {
    id: 'spot-kit',
    productId: 'clinical-diagnostic-kit',
    number: '04',
    label: 'Diagnostic Essentials Trio',
    categoryLabel: 'Accessories',
    x: 79,
    y: 66,
  },
];
