import { useState } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { STORE_CONFIG } from '../config/storeConfig';
import { useDialogA11y } from '../hooks/useDialogA11y';

const LEGAL_COPY = {
  privacy: {
    title: 'Privacy Notice · Storefront Preview',
    body: `This is a frontend demonstration, not a complete legal privacy policy.

The shopping bag and saved-pieces list are stored in this browser's local storage so they can remain available after a reload. You can remove them by clearing this site's browser storage.

Newsletter and inquiry forms only show an on-page preview confirmation. The details entered there are not sent to or stored by this storefront. Checkout-preview address details remain in page memory and are not submitted or saved.

Web fonts are requested from Google Fonts. Do not enter sensitive personal or payment information in this preview. A complete privacy policy must be published before collecting customer data.`,
  },
  terms: {
    title: 'Storefront Preview Notice',
    body: `This site is a visual and interaction preview only. Product names, images, descriptions, specifications, sizes, prices, and availability have not been verified against final business or manufacturer records.

The displayed promotion is a demonstration. Shipping fees, delivery regions and estimates, GST, returns, exchanges, refunds, cancellations, warranties, and embroidery terms have not been confirmed.

The cart does not reserve stock. Checkout does not create an order or process payment, and no delivery or fulfillment is offered through this preview. Do not treat preview content or a demo confirmation as an accepted order or a purchase guarantee.

Final seller identity, product information, and customer terms must be confirmed and published before this storefront is used for sales.`,
  },
};

export const Footer = ({ onNavigateCategory, onScrollToSection }) => {
  const [legalKey, setLegalKey] = useState(null);
  const legalDialogRef = useDialogA11y(Boolean(legalKey), () => setLegalKey(null));

  return (
    <>
      <footer className="relative border-t border-white/[0.08] bg-[#030B0D] pt-20 pb-12 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-white/[0.07]">
            {/* Brand */}
            <div className="md:col-span-4">
              <div className="flex items-center gap-3 mb-5">
                <span className="relative flex h-8 w-8 items-center justify-center border border-[#DFD0B8]/35 bg-[#06181A]">
                  <span className="block h-3.5 w-[1.5px] bg-[#DFD0B8]" />
                  <span className="absolute block h-[1.5px] w-3.5 bg-[#7BE4DC]" />
                </span>
                <span className="font-semibold tracking-[0.28em] text-[14px] text-[#F1F5F6]">
                  {STORE_CONFIG.brandName}
                </span>
              </div>
              <p className="font-serif text-2xl text-[#F1F5F6]/88 leading-snug max-w-xs mb-5">
                Designed for those who care. Tailored for every shift.
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F1F5F6]/45">
                {STORE_CONFIG.contact.location || 'Business address not yet provided'}
              </p>
            </div>

            {/* Categories */}
            <div className="md:col-span-2 md:col-start-6">
              <h4 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#DFD0B8] mb-4">
                Collections
              </h4>
              <ul className="space-y-2.5 text-[13px] text-[#F1F5F6]/62">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateCategory('scrubs')}
                    className="hover:text-[#7BE4DC] transition-colors"
                  >
                    Medical Scrubs
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateCategory('labcoats')}
                    className="hover:text-[#7BE4DC] transition-colors"
                  >
                    Lab &amp; Doctor Coats
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateCategory('accessories')}
                    className="hover:text-[#7BE4DC] transition-colors"
                  >
                    Medical Accessories
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateCategory('all')}
                    className="hover:text-[#7BE4DC] transition-colors"
                  >
                    View All Products
                  </button>
                </li>
              </ul>
            </div>

            {/* Brand Links */}
            <div className="md:col-span-2">
              <h4 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#DFD0B8] mb-4">
                Company
              </h4>
              <ul className="space-y-2.5 text-[13px] text-[#F1F5F6]/62">
                <li>
                  <button
                    type="button"
                    onClick={() => onScrollToSection('story')}
                    className="hover:text-[#7BE4DC] transition-colors"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onScrollToSection('contact')}
                    className="hover:text-[#7BE4DC] transition-colors"
                  >
                    Contact &amp; Bulk Orders
                  </button>
                </li>
              </ul>
            </div>

            {/* Support & Social */}
            <div className="md:col-span-3">
              <h4 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#DFD0B8] mb-4">
                Contact Details
              </h4>
              <ul className="space-y-2 text-[13px] text-[#F1F5F6]/62 mb-5">
                <li>{STORE_CONFIG.contact.email || 'Support email not yet verified'}</li>
                <li className="font-mono text-[12px]">
                  {STORE_CONFIG.contact.phone || 'Support phone not yet verified'}
                </li>
                <li>{STORE_CONFIG.contact.hours || 'Support hours not yet published'}</li>
              </ul>
              {STORE_CONFIG.social.length > 0 && (
                <div className="flex flex-wrap gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[#7BE4DC]/80">
                  {STORE_CONFIG.social.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      className="hover:text-[#DFD0B8] transition-colors"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-[#F1F5F6]/45">
            <p>
              © {new Date().getFullYear()} {STORE_CONFIG.brandName} · Storefront preview
            </p>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setLegalKey('privacy')}
                className="hover:text-[#DFD0B8] transition-colors"
              >
                Preview Privacy Notice
              </button>
              <button
                type="button"
                onClick={() => setLegalKey('terms')}
                className="hover:text-[#DFD0B8] transition-colors"
              >
                Storefront Preview Terms
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Lightweight Policy Modal (no dead links) */}
      <AnimatePresence>
        {legalKey && (
          <div
            className="fixed inset-0 z-[110] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={LEGAL_COPY[legalKey].title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLegalKey(null)}
              className="absolute inset-0 bg-[#02080A]/80 backdrop-blur-sm"
            />
            <motion.div
              ref={legalDialogRef}
              tabIndex={-1}
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              className="relative z-10 w-full max-w-lg border border-white/[0.14] bg-[#06181A] p-7 sm:p-8 outline-none"
            >
              <button
                type="button"
                onClick={() => setLegalKey(null)}
                className="absolute top-4 right-4 text-[#F1F5F6]/65 hover:text-[#7BE4DC]"
                aria-label="Close policy dialog"
              >
                <X className="h-4 w-4" />
              </button>
              <h3 className="font-serif text-2xl text-[#F1F5F6] mb-3">
                {LEGAL_COPY[legalKey].title}
              </h3>
              <p className="text-[13.5px] text-[#F1F5F6]/68 leading-relaxed whitespace-pre-line max-h-[65vh] overflow-y-auto">
                {LEGAL_COPY[legalKey].body}
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
