/**
 * Responsive image helper for TANMEDS WebP assets.
 *
 * Product assets in /public/products/<stem>.jpg also have generated WebP variants:
 *   - <stem>-320.webp  (thumbnails, cart, wishlist, small mobile)
 *   - <stem>-640.webp  (product cards, tablet, category cards)
 *   - <stem>-864.webp  (product detail page, high-DPI desktop)
 */

const PRODUCT_IMG_RE = /^\/products\/([a-z0-9-]+)\.jpg$/i;
const FRAME_IMG_RE = /^\/frames\/frame_(\d{5})\.jpg$/i;

export const getProductImageSet = (src) => {
  if (!src || typeof src !== 'string') {
    return { src: '', thumb: '', srcSet: undefined, width: 864, height: 1152 };
  }

  const prodMatch = src.match(PRODUCT_IMG_RE);
  if (prodMatch) {
    const stem = prodMatch[1];
    return {
      src: `/products/${stem}-640.webp`,
      large: `/products/${stem}-864.webp`,
      thumb: `/products/${stem}-320.webp`,
      fallback: src,
      srcSet: `/products/${stem}-320.webp 320w, /products/${stem}-640.webp 640w, /products/${stem}-864.webp 864w`,
      width: 864,
      height: 1152,
    };
  }

  const frameMatch = src.match(FRAME_IMG_RE);
  if (frameMatch) {
    const frameId = frameMatch[1];
    return {
      src: `/frames-webp/frame_${frameId}.webp`,
      large: `/frames-webp/frame_${frameId}.webp`,
      thumb: `/frames-webp/frame_${frameId}.webp`,
      fallback: src,
      srcSet: undefined,
      width: 1280,
      height: 720,
    };
  }

  return {
    src,
    large: src,
    thumb: src,
    fallback: src,
    srcSet: undefined,
    width: undefined,
    height: undefined,
  };
};

export const sanitizeText = (value, maxLen = 120) => {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
};

export const isValidIndianMobile = (phone) => {
  const digits = String(phone ?? '').replace(/\D/g, '');
  const normalized = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(normalized);
};

export const isValidIndianPin = (pin) => /^[1-9]\d{5}$/.test(String(pin ?? '').trim());
