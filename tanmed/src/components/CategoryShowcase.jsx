import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { TiltCard3D } from './TiltCard3D';
import { CATEGORY_SHOWCASE } from '../data/products';
import { getProductImageSet } from '../utils/media';

export const CategoryShowcase = ({ onSelectCategory }) => {
  return (
    <section
      id="categories"
      className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-24 sm:pt-32 pb-16"
    >
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 border-b border-white/[0.08] pb-8">
        <div>
          <p className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#7BE4DC] mb-3">
            Collections
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-medium text-[#F1F5F6] leading-[1.03]">
            Three disciplines.{' '}
            <span className="italic text-[#DFD0B8]">One uniform.</span>
          </h2>
        </div>
        <p className="text-[14px] text-[#F1F5F6]/62 max-w-sm leading-relaxed">
          From men’s and women’s scrubs to tailored doctor coats and clinical essentials—crafted as a single cohesive wardrobe.
        </p>
      </div>

      {/* Asymmetric 3-Column Editorial Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {CATEGORY_SHOWCASE.map((cat, idx) => {
          const primary = getProductImageSet(cat.image);
          const secondary = getProductImageSet(cat.secondaryImage);
          return (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
            className={idx === 1 ? 'md:mt-10' : ''}
          >
            <TiltCard3D maxTilt={5} className="h-full">
              <button
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className="group relative flex h-full w-full flex-col overflow-hidden border border-white/[0.09] bg-[#06181A] text-left focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC] hover:border-[#DFD0B8]/40 transition-colors duration-500"
              >
                {/* Image Container */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#040F11]">
                  <img
                    src={primary.src}
                    srcSet={primary.srcSet}
                    sizes="(min-width: 768px) 31vw, 94vw"
                    width={primary.width}
                    height={primary.height}
                    alt={cat.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.05] group-hover:opacity-0"
                  />
                  <img
                    src={secondary.src}
                    srcSet={secondary.srcSet}
                    sizes="(min-width: 768px) 31vw, 94vw"
                    width={secondary.width}
                    height={secondary.height}
                    alt={`${cat.title} alternate view`}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover opacity-0 scale-[1.04] transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-100"
                  />

                  {/* Subtle gradient for floating index & readability */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040F11] via-[#040F11]/20 to-transparent" />

                  {/* Floating Category Number */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-5 right-5 font-serif text-5xl font-normal text-[#F1F5F6]/20 transition-colors duration-500 group-hover:text-[#DFD0B8]/55 leading-none"
                  >
                    {cat.number}
                  </span>

                  <span className="absolute top-6 left-6 font-mono text-[10px] tracking-[0.24em] uppercase text-[#DFD0B8]">
                    {cat.label}
                  </span>
                </div>

                {/* Editorial Copy */}
                <div className="flex flex-1 flex-col p-6 lg:p-7">
                  <h3 className="font-serif text-3xl text-[#F1F5F6] tracking-tight mb-2 group-hover:text-[#DFD0B8] transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-[13.5px] text-[#F1F5F6]/68 leading-relaxed mb-4">
                    {cat.subtitle}
                  </p>
                  <p className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#7BE4DC]/75 mb-6">
                    {cat.details}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-4 border-t border-white/[0.08]">
                    <span className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#F1F5F6] group-hover:text-[#DFD0B8] transition-colors">
                      {cat.cta}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#DFD0B8] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </button>
            </TiltCard3D>
          </motion.div>
          );
        })}
      </div>
    </section>
  );
};
