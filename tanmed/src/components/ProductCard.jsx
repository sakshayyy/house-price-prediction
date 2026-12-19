import { useState } from 'react';
import { Eye, Plus, Check, Heart } from 'lucide-react';
import { TiltCard3D } from './TiltCard3D';
import { formatPrice } from '../config/storeConfig';
import { AVAILABILITY_LABELS } from '../data/products';
import { getProductImageSet } from '../utils/media';

export const ProductCard = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onQuickView,
  onQuickAdd,
  onOpenProductPage,
}) => {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [addedFlash, setAddedFlash] = useState(false);

  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];
  const rawImage = activeColor?.image ?? product.image;
  const media = getProductImageSet(rawImage);
  const defaultSize = product.sizes[Math.min(2, product.sizes.length - 1)] ?? product.sizes[0];
  const productHref = `/products/${product.slug}`;

  const handleQuickAdd = (size) => {
    onQuickAdd(product, activeColor.name, size, rawImage);
    setAddedFlash(true);
    window.setTimeout(() => setAddedFlash(false), 1200);
  };

  const handleProductLink = (e) => {
    if (onOpenProductPage) {
      e.preventDefault();
      onOpenProductPage(product);
    }
  };

  return (
    <TiltCard3D
      maxTilt={4.5}
      className="group flex flex-col border border-white/[0.08] bg-[#06181A]/90 overflow-hidden transition-colors duration-300 hover:border-[#DFD0B8]/35"
    >
      {/* Product Image Stage */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#040F11]">
        <a
          href={productHref}
          onClick={handleProductLink}
          className="block h-full w-full focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#7BE4DC]"
          aria-label={`View ${product.name}`}
        >
          <img
            src={media.src}
            srcSet={media.srcSet}
            sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 90vw"
            width={media.width}
            height={media.height}
            alt={`${product.name} — ${activeColor.name}`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        </a>

        {/* Top Bar: Minimal Label & Wishlist */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          {product.badge ? (
            <span className="bg-[#040F11]/85 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#DFD0B8] backdrop-blur-md border border-white/[0.1]">
              {product.badge}
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            aria-pressed={isWishlisted}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC] ${
              isWishlisted
                ? 'border-[#DFD0B8]/80 bg-[#DFD0B8]/20 text-[#DFD0B8]'
                : 'border-white/[0.2] bg-[#040F11]/70 text-[#F1F5F6]/90 hover:border-[#DFD0B8]/60 hover:text-[#DFD0B8]'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isWishlisted ? 'fill-[#DFD0B8]' : ''}`}
              strokeWidth={1.7}
            />
          </button>
        </div>

        {/* Touch-friendly Quick-Select Bar (always visible on mobile, reveals smoothly on desktop hover/focus) */}
        <div className="absolute inset-x-3 bottom-3 flex flex-col gap-2 opacity-100 translate-y-0 transition-all duration-300 md:opacity-0 md:translate-y-2.5 md:group-hover:opacity-100 md:group-hover:translate-y-0 md:focus-within:opacity-100 md:focus-within:translate-y-0">
          {product.sizes.length > 1 && (
            <div className="hidden sm:flex flex-wrap justify-center gap-1 bg-[#040F11]/92 p-1.5 backdrop-blur-md border border-white/[0.12]">
              {product.sizes.slice(0, 6).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleQuickAdd(size)}
                  className="px-2.5 py-1.5 font-mono text-[10px] font-medium text-[#F1F5F6]/90 hover:bg-[#DFD0B8] hover:text-[#040F11] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC]"
                >
                  {size}
                </button>
              ))}
            </div>
          )}

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickAdd(defaultSize)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#F1F5F6] px-3 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#040F11] hover:bg-[#DFD0B8] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC]"
            >
              {addedFlash ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  Add to Bag
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="inline-flex h-10 w-10 items-center justify-center border border-white/[0.22] bg-[#040F11]/92 text-[#F1F5F6] hover:border-[#7BE4DC] hover:text-[#7BE4DC] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC]"
              aria-label={`Quick view ${product.name}`}
            >
              <Eye className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3 mb-1.5">
          <p className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#7BE4DC]">
            {product.sku}
          </p>
          <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#F1F5F6]/62">
            {AVAILABILITY_LABELS[product.availability] === 'Preview · Unverified Stock'
              ? product.collectionTag
              : AVAILABILITY_LABELS[product.availability]}
          </p>
        </div>

        <a
          href={productHref}
          onClick={handleProductLink}
          className="text-left focus:outline-none focus-visible:underline mb-1"
        >
          <h3 className="text-[15.5px] font-medium text-[#F1F5F6] tracking-tight leading-snug group-hover:text-[#DFD0B8] transition-colors">
            {product.name}
          </h3>
        </a>

        <p className="text-[12.5px] text-[#F1F5F6]/68 mb-4 leading-snug">{product.subtitle}</p>

        {/* Bottom Pricing & Swatch Bar */}
        <div className="mt-auto flex items-center justify-between pt-3.5 border-t border-white/[0.1]">
          <div className="flex items-center gap-2">
            {product.colors.map((color, idx) => (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColorIdx(idx)}
                title={color.name}
                aria-label={`Select color ${color.name}`}
                aria-pressed={idx === selectedColorIdx}
                className={`h-4 w-4 rounded-full border transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7BE4DC] ${
                  idx === selectedColorIdx
                    ? 'border-[#7BE4DC] ring-2 ring-[#7BE4DC]/35 scale-110'
                    : 'border-white/30 hover:scale-105'
                }`}
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>

          <div className="flex items-baseline gap-2">
            {product.compareAtPrice && (
              <span className="font-mono text-[11px] text-[#F1F5F6]/52 line-through tabular-nums">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
            <span className="font-mono text-[14.5px] font-medium text-[#DFD0B8] tabular-nums">
              {formatPrice(product.price)}
            </span>
          </div>
        </div>
      </div>
    </TiltCard3D>
  );
};
