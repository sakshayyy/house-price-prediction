import { useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { Plus, ArrowUpRight } from 'lucide-react';
import { LOOKBOOK_HOTSPOTS, PRODUCTS } from '../data/products';
import { formatPrice } from '../config/storeConfig';

export const LookbookSpotlight = ({ onQuickView }) => {
  const sectionRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [activeSpotId, setActiveSpotId] = useState(LOOKBOOK_HOTSPOTS[0].id);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['-4%', '4%']);

  const activeSpot = LOOKBOOK_HOTSPOTS.find((s) => s.id === activeSpotId) ?? LOOKBOOK_HOTSPOTS[0];
  const activeProduct = PRODUCTS.find((p) => p.id === activeSpot.productId);

  const handleMouseMove = (e) => {
    if (prefersReduced || !window.matchMedia('(pointer: fine)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPan({ x: nx * -14, y: ny * -10 });
  };

  const handleMouseLeave = () => setPan({ x: 0, y: 0 });

  return (
    <section
      ref={sectionRef}
      id="lookbook"
      className="relative py-24 sm:py-32 px-5 sm:px-8 max-w-7xl mx-auto"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-white/[0.08] pb-8">
        <div>
          <p className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#7BE4DC] mb-3">
            Interactive Editorial Lookbook
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-medium text-[#F1F5F6] leading-[1.03]">
            Explore the{' '}
            <span className="italic text-[#DFD0B8]">ensemble.</span>
          </h2>
        </div>
        <p className="text-[14px] text-[#F1F5F6]/62 max-w-sm leading-relaxed">
          Select any marker across the campaign frame to inspect individual pieces and open detailed sizing and specifications.
        </p>
      </div>

      {/* Editorial Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-white/[0.1] bg-[#06181A] overflow-hidden">
        {/* Interactive Visual Canvas */}
        <div
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="lg:col-span-8 relative aspect-[16/10] lg:aspect-auto lg:min-h-[520px] overflow-hidden bg-[#040F11]"
        >
          <motion.div
            style={{ y: imageParallaxY }}
            className="absolute inset-[-6%] h-[112%] w-[112%]"
          >
            <img
              src="/frames-webp/frame_00240.webp"
              width={1280}
              height={720}
              loading="lazy"
              decoding="async"
              alt="TANMEDS Campaign Lookbook Ensemble"
              className="h-full w-full object-cover transition-transform duration-500 ease-out"
              style={{
                transform: `translate3d(${pan.x.toFixed(1)}px, ${pan.y.toFixed(1)}px, 0) scale(1.03)`,
              }}
            />
          </motion.div>

          {/* Vignette & corner blend */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040F11]/60 via-transparent to-[#040F11]/20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 h-[34%] w-[26%]"
            style={{
              background:
                'radial-gradient(circle at 62% 52%, #06181A 0%, rgba(6, 24, 26, 0.88) 28%, transparent 68%)',
            }}
          />

          {/* Interactive Hotspots */}
          {LOOKBOOK_HOTSPOTS.map((spot) => {
            const isActive = spot.id === activeSpotId;
            return (
              <button
                key={spot.id}
                type="button"
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                onClick={() => setActiveSpotId(spot.id)}
                onMouseEnter={() => setActiveSpotId(spot.id)}
                aria-label={`Select ${spot.label}`}
                aria-pressed={isActive}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 ${
                  isActive
                    ? 'border-[#DFD0B8] bg-[#DFD0B8] text-[#040F11] scale-110'
                    : 'border-[#7BE4DC]/75 bg-[#040F11]/70 text-[#F1F5F6] hover:scale-110'
                }`}
              >
                {!isActive && (
                  <span className="animate-hotspot pointer-events-none absolute inset-0 rounded-full border border-[#7BE4DC]" />
                )}
                {isActive ? (
                  <span className="font-mono text-[10px] font-semibold">{spot.number}</span>
                ) : (
                  <Plus className="h-3.5 w-3.5 text-[#7BE4DC]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Synchronized Product Detail Rail */}
        <div className="lg:col-span-4 flex flex-col border-t lg:border-t-0 lg:border-l border-white/[0.08] bg-[#040F11]/95">
          {/* Selected Piece Preview */}
          <div className="flex-1 p-6 sm:p-8 flex flex-col">
            <AnimatePresence mode="wait">
              {activeProduct && (
                <motion.div
                  key={activeProduct.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col flex-1"
                >
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#7BE4DC]">
                      Look {activeSpot.number} · {activeSpot.categoryLabel}
                    </span>
                    <span className="font-mono text-[12px] text-[#DFD0B8] tabular-nums">
                      {formatPrice(activeProduct.price)}
                    </span>
                  </div>

                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#06181A] mb-5 border border-white/[0.06]">
                    <img
                      src={activeProduct.image}
                      alt={activeProduct.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <h3 className="font-serif text-2xl sm:text-3xl text-[#F1F5F6] leading-snug mb-2">
                    {activeProduct.name}
                  </h3>
                  <p className="text-[13px] text-[#F1F5F6]/62 leading-relaxed mb-6">
                    {activeProduct.description}
                  </p>

                  <button
                    type="button"
                    onClick={() => onQuickView(activeProduct)}
                    className="mt-auto w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#F1F5F6] px-5 py-3 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#040F11] hover:bg-[#DFD0B8] transition-colors"
                  >
                    Inspect Piece
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Index Selector List */}
          <div className="grid grid-cols-2 border-t border-white/[0.08] divide-x divide-y divide-white/[0.06]">
            {LOOKBOOK_HOTSPOTS.map((spot) => {
              const active = spot.id === activeSpotId;
              return (
                <button
                  key={`${spot.id}-idx`}
                  type="button"
                  onClick={() => setActiveSpotId(spot.id)}
                  className={`px-4 py-3 text-left transition-colors ${
                    active ? 'bg-[#0A2528]/70' : 'hover:bg-[#06181A]/70'
                  }`}
                >
                  <span className="font-mono text-[9.5px] text-[#7BE4DC] block">{spot.number}</span>
                  <span className="text-[11.5px] text-[#F1F5F6]/85 line-clamp-1">
                    {spot.categoryLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
