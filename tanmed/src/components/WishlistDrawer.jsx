import { X, Heart, Trash2, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatPrice } from '../config/storeConfig';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { getProductImageSet } from '../utils/media';

export const WishlistDrawer = ({
  open,
  products,
  onClose,
  onRemove,
  onInspectProduct,
}) => {
  const dialogRef = useDialogA11y(open, onClose);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[105] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wishlist-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#02080A]/80 backdrop-blur-sm"
          />

          <motion.aside
            ref={dialogRef}
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/[0.12] bg-[#040F11] shadow-[0_0_90px_rgba(0,0,0,0.85)] outline-none"
          >
            <div className="flex items-center justify-between border-b border-white/[0.1] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <Heart className="h-4 w-4 text-[#DFD0B8]" strokeWidth={1.6} />
                <h2
                  id="wishlist-drawer-title"
                  className="text-[12.5px] font-semibold uppercase tracking-[0.22em] text-[#F1F5F6]"
                >
                  Saved Pieces
                </h2>
                <span className="rounded-full bg-[#0A2528] px-2 py-0.5 font-mono text-[10.5px] text-[#DFD0B8] tabular-nums">
                  {products.length}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.18] text-[#F1F5F6]/85 hover:border-[#DFD0B8] hover:text-[#DFD0B8] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC]"
                aria-label="Close wishlist"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {products.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <Heart className="h-8 w-8 text-[#DFD0B8]/65 mb-4" strokeWidth={1.3} />
                  <h3 className="font-serif text-2xl text-[#F1F5F6] mb-2">Nothing saved yet</h3>
                  <p className="text-[13.5px] text-[#F1F5F6]/68 max-w-xs leading-relaxed">
                    Tap the heart icon on any scrub set, lab coat or accessory to keep it here for later.
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {products.map((product) => {
                    const thumb = getProductImageSet(product.image);
                    return (
                      <li
                        key={product.id}
                        className="flex gap-4 border border-white/[0.1] bg-[#06181A]/80 p-3.5"
                      >
                        <img
                          src={thumb.thumb}
                          width={80}
                          height={96}
                          loading="lazy"
                          alt={product.name}
                          className="h-24 w-20 object-cover shrink-0 bg-[#040F11]"
                        />
                        <div className="flex flex-1 flex-col min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-[13.5px] font-medium text-[#F1F5F6] leading-snug truncate">
                              {product.name}
                            </h4>
                            <button
                              type="button"
                              onClick={() => onRemove(product.id)}
                              className="text-[#F1F5F6]/60 hover:text-[#DFD0B8] transition-colors shrink-0 p-1"
                              aria-label={`Remove ${product.name} from wishlist`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="font-mono text-[12px] text-[#DFD0B8] mt-1 tabular-nums">
                            {formatPrice(product.price)}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onInspectProduct(product);
                            }}
                            className="mt-auto inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.16em] text-[#7BE4DC] hover:text-[#DFD0B8] transition-colors"
                          >
                            View Piece
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
