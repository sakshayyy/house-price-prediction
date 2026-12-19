import { useEffect, useState } from 'react';
import { X, Check, Heart, Sparkles, Ruler, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatPrice, STORE_CONFIG } from '../config/storeConfig';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { getProductImageSet, sanitizeText } from '../utils/media';

export const ProductQuickView = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onClose,
  onAddToCart,
  onOpenProductPage,
}) => {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [embroidery, setEmbroidery] = useState('');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [added, setAdded] = useState(false);

  const dialogRef = useDialogA11y(Boolean(product), onClose);

  useEffect(() => {
    if (product) {
      setSelectedColorIdx(0);
      setActiveImageIdx(0);
      setSelectedSize(
        product.sizes[Math.min(2, product.sizes.length - 1)] ?? product.sizes[0]
      );
      setEmbroidery('');
      setShowSizeGuide(false);
      setAdded(false);
    }
  }, [product]);

  const gallery = product
    ? product.gallery?.length
      ? product.gallery
      : [product.image]
    : [];

  const activeMedia = product
    ? getProductImageSet(gallery[activeImageIdx] ?? product.image)
    : null;

  const handleSelectColor = (idx) => {
    setSelectedColorIdx(idx);
    const chosenImg = product?.colors[idx]?.image;
    if (chosenImg) {
      const foundIdx = gallery.indexOf(chosenImg);
      if (foundIdx !== -1) setActiveImageIdx(foundIdx);
    }
  };

  const handleAdd = () => {
    if (!product) return;
    const color = product.colors[selectedColorIdx] ?? product.colors[0];
    const cleanEmb = sanitizeText(embroidery, 32);
    onAddToCart(
      product,
      color.name,
      selectedSize,
      color.image ?? product.image,
      cleanEmb || undefined
    );
    setAdded(true);
    window.setTimeout(() => {
      onClose();
    }, 580);
  };

  return (
    <AnimatePresence>
      {product && activeMedia && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quickview-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#02080A]/85 backdrop-blur-md"
          />

          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-5xl max-h-[92vh] overflow-y-auto border border-white/[0.14] bg-[#06181A] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] grid grid-cols-1 lg:grid-cols-12 outline-none"
          >
            <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                aria-pressed={isWishlisted}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC] ${
                  isWishlisted
                    ? 'border-[#DFD0B8] bg-[#DFD0B8]/20 text-[#DFD0B8]'
                    : 'border-white/[0.2] bg-[#040F11]/85 text-[#F1F5F6] hover:border-[#DFD0B8]/60 hover:text-[#DFD0B8]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-[#DFD0B8]' : ''}`} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.2] bg-[#040F11]/85 text-[#F1F5F6] hover:border-[#7BE4DC] hover:text-[#7BE4DC] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC]"
                aria-label="Close product quick view"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Left Gallery Column */}
            <div className="lg:col-span-6 relative flex flex-col bg-[#040F11]">
              <div className="relative aspect-[3/4] lg:aspect-auto lg:flex-1 lg:min-h-[520px] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeMedia.large}
                    src={activeMedia.large}
                    srcSet={activeMedia.srcSet}
                    sizes="(min-width: 1024px) 46vw, 94vw"
                    width={activeMedia.width}
                    height={activeMedia.height}
                    alt={`${product.name} preview ${activeImageIdx + 1}`}
                    initial={{ opacity: 0.25 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.28 }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
                {product.badge && (
                  <span className="absolute top-5 left-5 border border-[#DFD0B8]/35 bg-[#040F11]/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#DFD0B8] backdrop-blur-md">
                    {product.badge}
                  </span>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="flex gap-2 p-3 border-t border-white/[0.08] bg-[#040F11]">
                  {gallery.map((img, i) => {
                    const thumb = getProductImageSet(img);
                    return (
                      <button
                        key={`${img}-${i}`}
                        type="button"
                        onClick={() => setActiveImageIdx(i)}
                        aria-label={`View image ${i + 1} of ${product.name}`}
                        aria-current={i === activeImageIdx ? 'true' : undefined}
                        className={`relative h-16 w-14 overflow-hidden border transition-all ${
                          i === activeImageIdx
                            ? 'border-[#7BE4DC] opacity-100'
                            : 'border-white/[0.14] opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={thumb.thumb}
                          width={56}
                          height={64}
                          loading="lazy"
                          alt={`${product.name} thumbnail ${i + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Detail Column */}
            <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col">
              <div className="flex items-center gap-3 mb-2">
                <span className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-[#7BE4DC]">
                  {product.sku}
                </span>
                <span aria-hidden="true" className="h-[1px] w-4 bg-white/25" />
                <span className="font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#F1F5F6]/70">
                  {product.collectionTag}
                </span>
              </div>

              <h2
                id="quickview-title"
                className="font-serif text-3xl sm:text-4xl font-medium text-[#F1F5F6] leading-tight mb-1"
              >
                {product.name}
              </h2>
              <p className="text-[13.5px] text-[#F1F5F6]/70 mb-4">{product.subtitle}</p>

              <div className="flex items-baseline gap-3 mb-1">
                <span className="font-mono text-2xl font-medium text-[#DFD0B8] tabular-nums">
                  {formatPrice(product.price)}
                </span>
                {product.compareAtPrice && (
                  <span className="font-mono text-sm text-[#F1F5F6]/52 line-through tabular-nums">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}
              </div>
              {STORE_CONFIG.currency.showDemoNote && (
                <p className="font-mono text-[10px] text-[#F1F5F6]/62 mb-5">
                  Preview information only — price and product details are not manufacturer-verified.
                </p>
              )}

              <p className="text-[14px] text-[#F1F5F6]/80 leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Color Selection */}
              <div className="mb-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F1F5F6]/70 mb-2.5">
                  Color:{' '}
                  <span className="text-[#F1F5F6]">
                    {(product.colors[selectedColorIdx] ?? product.colors[0]).name}
                  </span>
                </p>
                <div className="flex items-center gap-2.5">
                  {product.colors.map((c, idx) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => handleSelectColor(idx)}
                      aria-label={`Select color ${c.name}`}
                      aria-pressed={idx === selectedColorIdx}
                      className={`h-7 w-7 rounded-full border-2 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC] ${
                        idx === selectedColorIdx
                          ? 'border-[#7BE4DC] ring-2 ring-[#7BE4DC]/30 scale-105'
                          : 'border-white/30 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Size Selection */}
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F1F5F6]/70">
                    Size / Option: <span className="text-[#F1F5F6]">{selectedSize}</span>
                  </p>
                  {product.sizes.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setShowSizeGuide((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#7BE4DC] hover:text-[#DFD0B8] transition-colors"
                    >
                      <Ruler className="h-3 w-3" />
                      Size Note
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={selectedSize === size}
                      className={`min-w-[52px] border px-3.5 py-2 font-mono text-[12px] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC] ${
                        selectedSize === size
                          ? 'border-[#DFD0B8] bg-[#DFD0B8]/18 text-[#F1F5F6]'
                          : 'border-white/[0.16] bg-[#040F11]/60 text-[#F1F5F6]/80 hover:border-white/40'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                <AnimatePresence>
                  {showSizeGuide && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden mt-3 text-[12px] text-[#F1F5F6]/72 border-l-2 border-[#7BE4DC]/60 pl-3 leading-relaxed"
                    >
                      A verified measurement chart is not available for this preview. Confirm garment measurements before purchase.
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {product.allowEmbroidery && (
                <div className="mb-6">
                  <label
                    htmlFor="qv-embroidery"
                    className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#DFD0B8] mb-2"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3" />
                      Custom Chest Embroidery
                    </span>
                    <span className="text-[#7BE4DC]">Optional</span>
                  </label>
                  <input
                    id="qv-embroidery"
                    type="text"
                    maxLength={32}
                    value={embroidery}
                    onChange={(e) => setEmbroidery(e.target.value)}
                    placeholder="e.g., Dr. Name, MD · Department"
                    className="w-full border border-white/[0.18] bg-[#040F11]/80 px-4 py-2.5 text-sm text-[#F1F5F6] placeholder:text-[#F1F5F6]/45 focus:border-[#7BE4DC] focus:outline-none"
                  />
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 mb-6">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 rounded-full bg-[#F1F5F6] py-3.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#040F11] hover:bg-[#DFD0B8] transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC]"
                >
                  {added ? (
                    <>
                      <Check className="h-4 w-4" />
                      Added to Bag
                    </>
                  ) : (
                    <>Add to Bag — {formatPrice(product.price)}</>
                  )}
                </button>
                {onOpenProductPage && (
                  <a
                    href={`/products/${product.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onClose();
                      onOpenProductPage(product);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/[0.2] px-5 py-3 text-[11px] font-mono uppercase tracking-[0.14em] text-[#DFD0B8] hover:border-[#DFD0B8] transition-colors"
                  >
                    Full Page
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-white/[0.1] pt-5 mb-3">
                {product.specs.map((spec) => (
                  <div key={spec.label}>
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#7BE4DC]">
                      {spec.label}
                    </p>
                    <p className="text-[12.5px] text-[#F1F5F6]/88 mt-0.5">{spec.value}</p>
                  </div>
                ))}
              </div>
              <p className="font-mono text-[10px] text-[#F1F5F6]/58 mb-3">
                Product details are preview copy pending manufacturer verification.
              </p>

              <ul className="space-y-1.5 text-[12.5px] text-[#F1F5F6]/70">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <span className="mt-2 h-1 w-1 rounded-full bg-[#DFD0B8] shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
