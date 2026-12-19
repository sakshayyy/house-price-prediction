const FAQ_ITEMS = [
  {
    question: 'What products does TANMEDS offer?',
    answer:
      'TANMEDS features medical scrub sets, doctor and lab coats, and clinical accessories for healthcare professionals.',
  },
  {
    question: 'Does TANMEDS offer custom chest embroidery?',
    answer:
      'The storefront preview supports an optional embroidery text field for eligible scrub sets and lab coats. Final embroidery pricing and production details should be confirmed before launch.',
  },
  {
    question: 'What sizes are available?',
    answer:
      'Available apparel sizes range from XS through 2XL depending on the garment. Each product quick view displays the specific size options configured for that item.',
  },
  {
    question: 'Is checkout currently available?',
    answer:
      'Checkout is available only as a frontend demonstration. The preview does not accept payments or submit real orders.',
  },
  {
    question: 'Can hospitals or clinics place bulk orders?',
    answer:
      'The website includes a hospital and bulk-order inquiry interface. Final submissions require a connected inquiry or sales system.',
  },
  {
    question: 'Where can I confirm pricing, tax and delivery details?',
    answer:
      'Product prices are configurable preview values in INR. Shipping, GST and delivery terms must be verified and configured before the storefront goes live.',
  },
  {
    question: 'What is the delivery estimate?',
    answer:
      'Delivery regions, costs, and estimated dates have not been confirmed. No delivery estimate or guarantee is available in this preview.',
  },
  {
    question: 'What is the return or exchange policy?',
    answer:
      'Return, exchange, refund, and cancellation terms have not been provided. This preview does not accept orders.',
  },
  {
    question: 'How can I contact the business?',
    answer:
      'Verified support contact details and business address have not been provided for this storefront preview.',
  },
  {
    question: 'Are the product materials and specifications verified?',
    answer:
      'Manufacturer documentation and verified garment measurement charts are not available in this preview. Product details should not be treated as confirmed specifications.',
  },
];

export const FAQSection = () => (
  <section
    id="faq"
    className="relative px-5 sm:px-8 py-20 sm:py-24 border-t border-white/[0.06] surface-deep scroll-mt-20"
  >
    <div className="max-w-5xl mx-auto">
      <p className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#7BE4DC] mb-3">
        Frequently Asked Questions
      </p>
      <h2 className="font-serif text-3xl sm:text-5xl font-medium text-[#F1F5F6] leading-[1.08] mb-8">
        Answers for <span className="italic text-[#DFD0B8]">clinicians and teams.</span>
      </h2>
      <div className="border-t border-white/[0.08]">
        {FAQ_ITEMS.map((item) => (
          <details
            key={item.question}
            className="group border-b border-white/[0.08]"
          >
            <summary className="cursor-pointer list-none py-5 flex items-center justify-between gap-4 text-[14.5px] font-medium text-[#F1F5F6]">
              <span>{item.question}</span>
              <span
                aria-hidden="true"
                className="text-[#7BE4DC] font-mono text-xl transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="max-w-3xl pb-5 pr-8 text-[13.5px] leading-relaxed text-[#F1F5F6]/65">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </div>
  </section>
);
