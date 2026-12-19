import { MessageSquarePlus } from 'lucide-react';

/**
 * Intentionally contains no fabricated customer identities or synthetic reviews.
 * Connect your verified review source (e.g., Judge.me, Google Reviews, or backend API)
 * to populate real clinician testimonials here.
 */
export const TestimonialsSection = ({ onOpenContact }) => {
  return (
    <section className="relative py-20 sm:py-24 px-5 sm:px-8 border-t border-white/[0.06] bg-[#040F11]">
      <div className="max-w-5xl mx-auto text-center">
        <p className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#7BE4DC] mb-4">
          Customer Reviews
        </p>
        <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#F1F5F6] leading-[1.08] mb-5">
          No verified reviews yet.
        </h2>
        <p className="text-[14px] text-[#F1F5F6]/60 max-w-xl mx-auto leading-relaxed mb-8">
          This storefront preview has no verified customer reviews. We will not display testimonials until the review source and permission to publish are confirmed.
        </p>
        <button
          type="button"
          onClick={onOpenContact}
          className="inline-flex items-center gap-2 rounded-full border border-white/[0.16] px-6 py-2.5 text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#DFD0B8] hover:border-[#DFD0B8] hover:bg-[#DFD0B8]/10 transition-colors"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" />
          View Demo Inquiry Form
        </button>
      </div>
    </section>
  );
};
