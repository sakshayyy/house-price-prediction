import { motion } from 'framer-motion';
import { Compass, Layers, Sparkles, Building2 } from 'lucide-react';

const PILLARS = [
  {
    icon: Compass,
    title: 'Focused Utility',
    description: 'Every silhouette prioritizes clean pocket access and intuitive day-to-day function for clinical teams.',
  },
  {
    icon: Layers,
    title: 'Unified Aesthetics',
    description: 'Scrubs, coats and accessories share a restrained tonal palette for polished individual or hospital-wide consistency.',
  },
  {
    icon: Sparkles,
    title: 'Custom Personalization',
    description: 'Support for optional chest embroidery lets clinicians and departments tailor uniforms directly during selection.',
  },
  {
    icon: Building2,
    title: 'Clinic & Group Ready',
    description: 'Built to scale from single orders to department inquiries, residency cohorts and institutional uniform planning.',
  },
];

export const WhyTanmeds = () => {
  return (
    <section className="relative py-24 sm:py-28 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <div>
          <p className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#7BE4DC] mb-3">
            Why TANMEDS
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-medium text-[#F1F5F6] leading-[1.03]">
            Thoughtful by <span className="italic text-[#DFD0B8]">design.</span>
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-white/[0.08]">
        {PILLARS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: idx * 0.06 }}
              className="border-r border-b border-white/[0.08] p-7 sm:p-8 bg-[#06181A]/40 hover:bg-[#0A2528]/45 transition-colors"
            >
              <Icon className="h-5 w-5 text-[#7BE4DC] mb-6" strokeWidth={1.4} />
              <h3 className="text-[16px] font-medium text-[#F1F5F6] mb-2.5">{item.title}</h3>
              <p className="text-[13.5px] text-[#F1F5F6]/62 leading-relaxed">{item.description}</p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
