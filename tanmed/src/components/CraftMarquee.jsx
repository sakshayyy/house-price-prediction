export const CraftMarquee = () => {
  const ITEMS = [
    'Men’s Medical Scrubs',
    'Women’s Medical Scrubs',
    'Tailored Doctor Coats',
    'Laboratory Coats',
    'Nursing Uniforms',
    'Clinical Accessories',
    'Custom Embroidery Support',
  ];
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div className="relative overflow-hidden border-y border-white/[0.07] bg-[#040F11] py-4">
      <div className="flex w-max animate-marquee items-center gap-12 pr-12">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-12 whitespace-nowrap">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.26em] text-[#F1F5F6]/70">
              {label}
            </span>
            <span className="h-1 w-1 rounded-full bg-[#DFD0B8]/50" />
          </div>
        ))}
      </div>
    </div>
  );
};
