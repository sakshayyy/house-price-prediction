import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import { ProductCard } from './ProductCard';

export const BestsellersRail = ({
  products,
  wishlistIds,
  onToggleWishlist,
  onQuickView,
  onQuickAdd,
  onOpenProductPage,
}) => {
  const railRef = useRef(null);

  const scrollByAmount = (direction) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.min(420, el.clientWidth * 0.8);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section className="relative py-20 sm:py-24 border-y border-white/[0.06] bg-[#040F11]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#7BE4DC] mb-3">
              Selected Highlights
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium text-[#F1F5F6] leading-[1.03]">
              Core <span className="italic text-[#DFD0B8]">signatures.</span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label="Scroll highlights left"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.16] text-[#F1F5F6]/85 hover:border-[#DFD0B8] hover:text-[#DFD0B8] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label="Scroll highlights right"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.16] text-[#F1F5F6]/85 hover:border-[#DFD0B8] hover:text-[#DFD0B8] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={railRef}
          className="no-scrollbar flex gap-6 overflow-x-auto snap-x snap-mandatory pb-2"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="snap-start shrink-0 w-[82vw] sm:w-[46vw] lg:w-[29%]"
            >
              <ProductCard
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onQuickView={onQuickView}
                onQuickAdd={onQuickAdd}
                onOpenProductPage={onOpenProductPage}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
