/**
 * Central TANMEDS storefront configuration.
 * Update currency, pricing display, shipping rules, contact details,
 * and payment gateway settings here before production launch.
 */
export const STORE_CONFIG = {
  brandName: 'TANMEDS',
  tagline: 'Premium Medical Apparel',
  announcementText: 'Preview Storefront · Forms are demonstrations only',
  isDemoCheckout: true,

  // Currency configuration (switch to 'USD' / 'en-US' anytime)
  currency: {
    code: 'INR',
    locale: 'en-IN',
    showDemoNote: true,
    demoNoteText: 'Preview catalogue: prices, product specifications, and availability are not verified.',
  },

  // Configurable shipping & tax placeholders (set numbers once finalized)
  commerce: {
    freeShippingThreshold: null, // e.g., 3000 (INR) once confirmed
    flatShippingEstimate: null, // e.g., 150 (INR) once confirmed
    taxRatePercent: null, // e.g., 12 once GST rate per SKU is confirmed
    demoPromoCode: 'TANMEDS10',
    demoPromoPercent: 10,
  },

  // Replace with verified business contact details prior to launch
  contact: {
    email: null,
    phone: null,
    location: null,
    hours: null,
  },

  social: [],
};

export const formatPrice = (amount) => {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '—';
  try {
    return new Intl.NumberFormat(STORE_CONFIG.currency.locale, {
      style: 'currency',
      currency: STORE_CONFIG.currency.code,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${STORE_CONFIG.currency.code} ${amount}`;
  }
};
