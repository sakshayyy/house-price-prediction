import { motion } from 'framer-motion';

const DETAILS = [
  {
    number: '01',
    title: 'Tailored Silhouette',
    description:
      'Structured shoulders and clean vertical seams eliminate excess bulk so tops, joggers and lab coats sit crisply through long shifts.',
  },
  {
    number: '02',
    title: 'Purposeful Pocket Geometry',
    description:
      'Chest welt pockets, utility channels and deep lower storage keep pens, notes and everyday pocket instruments organized without clutter.',
  },
  {
    number: '03',
    title: 'Cohesive Layering System',
    description:
      'Collar lines, cuff widths and tonal palettes across scrubs and doctor coats are proportioned to wear together seamlessly.',
  },
  {
    number: '04',
    title: 'Material Specification Ready',
    description:
      'Exact fabric composition, GSM weight and garment-care symbols remain configurable in `src/data/products.js` to match verified mill sheets.',
  },
];

export const FabricComfort = () => {
  return (
    <section className="relative py-24 sm:py-28 border-t border-white/[0.06] surface-deep">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Visual Study */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#7BE4DC] mb-3">
              Design &amp; Construction
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium text-[#F1F5F6] leading-[1.04] mb-6">
              Built around <span className="italic text-[#DFD0B8]">motion</span> and poise.
            </h2>

            <div className="relative aspect-[4/5] overflow-hidden border border-white/[0.09] bg-[#040F11]">
              <img
                src="/products/labcoat-short-640.webp"
                srcSet="/products/labcoat-short-320.webp 320w, /products/labcoat-short-640.webp 640w, /products/labcoat-short-864.webp 864w"
                sizes="(min-width: 1024px) 38vw, 92vw"
                width={864}
                height={1152}
                alt="TANMEDS Consultation Jacket Tailoring Detail"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#040F11]/70 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-[11px] font-mono text-[#DFD0B8]/90 uppercase tracking-[0.18em]">
                <span>Mandarin Jacket</span>
                <span>Tailoring Focus</span>
              </div>
            </div>
          </div>

          {/* Right Feature List */}
          <div className="lg:col-span-7 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {DETAILS.map((item, idx) => (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: idx * 0.06 }}
                className="py-8 sm:py-10 grid grid-cols-1 sm:grid-cols-12 gap-4"
              >
                <span className="sm:col-span-2 font-mono text-[11px] tracking-[0.22em] text-[#7BE4DC]">
                  {item.number}
                </span>
                <div className="sm:col-span-10">
                  <h3 className="font-serif text-2xl sm:text-3xl text-[#F1F5F6] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[14px] text-[#F1F5F6]/65 leading-relaxed max-w-xl">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
