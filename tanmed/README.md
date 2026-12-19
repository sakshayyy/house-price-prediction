# TANMEDS — Optimized Medical Apparel E-Commerce Platform

Built with **React.js (JSX)**, **Vite**, **Tailwind CSS**, **Framer Motion**, **Lucide React**, and **HTML5 Canvas**.

## Key Optimizations & Architecture
- **Non-Blocking 3D Scroll Hero (`ScrollHero3D.jsx`)**:
  - Instant LCP poster image (`<img fetchpriority="high" decoding="sync">` in WebP: `3.0 KB`–`8.8 KB`).
  - Zero full-screen blocking loading curtain.
  - Controlled-concurrency proximity frame loader with bounded LRU decoded-image cache (`72` desktop / `28` mobile).
  - `IntersectionObserver` pauses background loading and stops `requestAnimationFrame` whenever offscreen or settled.
  - Adaptive modes: **240 WebP frames** on desktop (`3.32 MB`, 65.2% smaller than JPG), **61 WebP keyframes** on mobile (`0.36 MB`, 96.2% smaller than JPG), and **static poster** on `prefers-reduced-motion` / Save-Data / low-end hardware.
- **Responsive WebP Product Media (`src/utils/media.js`)**:
  - Every product photo converted to `320w`, `640w`, and `864w` WebP variants (`2.50 MB` JPG → `70.1 KB` across all 6 `640w` cards — **97.2% reduction**).
  - Proper `srcSet`, `sizes`, `width`, `height`, `loading="lazy"`, and `decoding="async"`.
- **Enhanced Product Discovery & SEO Pages**:
  - Search (name/SKU/subtitle/category), category tabs, audience/drop filters (Men's, Women's, New Arrivals, Bestsellers), size filter, color filter, price sort, Clear Filters, and `aria-live` product count.
  - Dedicated `/products/:slug` product detail pages (`ProductDetailPage.jsx`) with breadcrumbs, multi-image gallery, embroidery input, related products, dynamic `document.title` / canonical / Open Graph tags, and safe `Product` + `BreadcrumbList` JSON-LD (no fake ratings/offers).
- **Code Splitting & Resilience**:
  - Route/modal lazy loading (`React.lazy` + `Suspense`) for `ProductDetailPage`, `ProductQuickView`, `CartDrawer`, and `WishlistDrawer`.
  - Rollup manual vendor chunks (`react-vendor`, `motion-vendor`, `icons-vendor`) — main app bundle down to **27.05 kB gzipped**.
  - Top-level `ErrorBoundary`.
- **Accessibility (WCAG 2.2 AA)**:
  - Skip-to-main-content link, visible `:focus-visible` outlines, reusable `useDialogA11y` hook (focus trap, Escape close, body scroll lock, focus restoration) across all modals and drawers, `aria-live="polite"` cart announcements, and reduced-motion support.
- **Commerce Integration Boundary (`src/services/commerceApi.js`)**:
  - Clean integration layer for server-side cart quotes, coupon validation, order creation, and **Razorpay** HMAC-SHA256 payment verification & webhooks.
  - Zero secret keys in frontend code. Zero fake payments or simulated completed orders.
- **SEO & Production Hosting**:
  - `public/sitemap.xml`, `public/robots.txt`, `public/_headers`, `public/_redirects`, `vercel.json`, and `.env.example`.

## Commands

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Build optimized dist/ bundle
npm run preview  # Preview dist/ locally
```

## Remaining Backend / Launch Checklist
1. Configure `VITE_API_BASE_URL`, `VITE_SITE_URL`, and `VITE_RAZORPAY_KEY_ID` (and keep `RAZORPAY_KEY_SECRET` + `RAZORPAY_WEBHOOK_SECRET` **server-only**).
2. Implement backend endpoints listed in `src/services/commerceApi.js` for authoritative price/stock/GST/shipping/coupon validation and Razorpay signature verification.
3. Replace placeholder `tanmeds.example` URLs in `index.html`, `public/robots.txt`, `public/sitemap.xml`, and `.env.example` with the live production domain.
4. Populate verified contact details, social links, GST rates, shipping rules, SKU specs, fabric mill sheets, and real pricing in `src/config/storeConfig.js` and `src/data/products.js`.
5. Replace preview Privacy Notice & Terms copy in `src/components/Footer.jsx` and attach a verified review source in `src/components/TestimonialsSection.jsx`.
6. Run a live Lighthouse audit in a desktop/mobile browser against the deployed HTTPS origin (with Brotli/Gzip enabled).
