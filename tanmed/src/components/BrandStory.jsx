import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export const BrandStory = ({ onExploreCollection }) => {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['-5%', '5%']);

  return (
    <section
      ref={ref}
      id="story"
      className="relative py-24 sm:py-32 px-5 sm:px-8 max-w-7xl mx-auto scroll-mt-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Editorial Copy */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <p className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#7BE4DC] mb-4">
            Our Philosophy
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-medium text-[#F1F5F6] leading-[1.04] mb-6">
            More Than Uniforms.{' '}
            <span className="italic text-[#DFD0B8]">A Standard of Care.</span>
          </h2>
          <div className="space-y-4 text-[14.5px] text-[#F1F5F6]/70 leading-relaxed mb-8">
            <p>
              Healthcare professionals spend more hours in clinical wear than almost anywhere else. Yet medical apparel has historically asked you to choose between function and refinement.
            </p>
            <p>
              TANMEDS is envisioned around a quieter, sharper alternative: balanced proportions, uncluttered utility and cohesive palettes that bring calm confidence to every room you step into.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 py-6 border-y border-white/[0.08] mb-8">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7BE4DC] mb-1">
                Wardrobe
              </p>
              <p className="text-[13.5px] text-[#F1F5F6]/88">
                Scrubs, Doctor Coats, Lab Coats &amp; Essentials
              </p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7BE4DC] mb-1">
                Approach
              </p>
              <p className="text-[13.5px] text-[#F1F5F6]/88">
                Tailored Simplicity &amp; Everyday Durability
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onExploreCollection}
            className="group inline-flex items-center gap-2.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#DFD0B8] hover:text-[#7BE4DC] transition-colors"
          >
            Explore the Collection
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </motion.div>

        {/* Clip-path Revealed Editorial Imagery */}
        <motion.div
          initial={{ clipPath: 'inset(10% 0% 10% 0%)', opacity: 0.4 }}
          whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7 relative aspect-[16/10] overflow-hidden border border-white/[0.09] bg-[#06181A]"
        >
          <motion.img
            src="/frames-webp/frame_00120.webp"
            width={1280}
            height={720}
            loading="lazy"
            decoding="async"
            alt="TANMEDS Tailored Scrubs and Lab Coat Study"
            style={{ y: imgY }}
            className="absolute inset-[-6%] h-[112%] w-[112%] object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040F11]/65 via-transparent to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 h-[34%] w-[26%]"
            style={{
              background:
                'radial-gradient(circle at 62% 52%, #06181A 0%, rgba(6, 24, 26, 0.88) 28%, transparent 68%)',
            }}
          />
          <p className="absolute bottom-5 left-6 font-mono text-[10px] uppercase tracking-[0.24em] text-[#DFD0B8]/90">
            Campaign Study · Scrubs &amp; Lab Coat Layering
          </p>
        </motion.div>
      </div>
    </section>
  );
};
