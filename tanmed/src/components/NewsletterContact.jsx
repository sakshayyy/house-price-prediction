import { useState } from 'react';
import { ArrowRight, Check, Mail, Phone, MapPin } from 'lucide-react';
import { STORE_CONFIG } from '../config/storeConfig';

export const NewsletterContact = () => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    city: '',
    inquiryType: 'Hospital / Bulk Order',
    message: '',
  });
  const [inquiryDone, setInquiryDone] = useState(false);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterDone(true);
    setNewsletterEmail('');
  };

  const handleInquiry = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    setInquiryDone(true);
    setForm({
      name: '',
      phone: '',
      city: '',
      inquiryType: 'Hospital / Bulk Order',
      message: '',
    });
  };

  return (
    <section
      id="contact"
      className="relative py-24 sm:py-32 px-5 sm:px-8 border-t border-white/[0.06] surface-editorial scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16">
        {/* Newsletter & Contact Details */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <p className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#7BE4DC] mb-3">
              Stay Connected
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium text-[#F1F5F6] leading-[1.04] mb-4">
              Dispatches from <span className="italic text-[#DFD0B8]">TANMEDS.</span>
            </h2>
            <p className="text-[14px] text-[#F1F5F6]/62 leading-relaxed mb-8 max-w-md">
              Explore the storefront preview. Newsletter and inquiry forms demonstrate the interface only; submitted details are not sent or saved.
            </p>

            <form onSubmit={handleNewsletter} className="max-w-md mb-12">
              <div className="flex items-center border-b border-white/[0.2] focus-within:border-[#7BE4DC] transition-colors pb-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterDone) setNewsletterDone(false);
                  }}
                  placeholder="Enter your email address"
                  aria-label="Email address for newsletter"
                  className="flex-1 bg-transparent text-[14px] text-[#F1F5F6] placeholder:text-[#F1F5F6]/38 focus:outline-none py-1.5"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DFD0B8] hover:text-[#7BE4DC] transition-colors"
                >
                  {newsletterDone ? (
                    <>
                      <Check className="h-4 w-4 text-[#7BE4DC]" />
                      Previewed
                    </>
                  ) : (
                    <>
                      Join
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
              {newsletterDone && (
                <p className="mt-2 font-mono text-[10.5px] text-[#7BE4DC]">
                  Preview only — this address was not sent or saved.
                </p>
              )}
            </form>
          </div>

          <div className="space-y-3 text-[13.5px] text-[#F1F5F6]/70 border-t border-white/[0.08] pt-7">
            <p className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-[#7BE4DC]" strokeWidth={1.5} />
              <span>{STORE_CONFIG.contact.email || 'Support email not yet verified'}</span>
            </p>
            <p className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-[#7BE4DC]" strokeWidth={1.5} />
              <span className="font-mono text-[13px]">
                {STORE_CONFIG.contact.phone || 'Support phone not yet verified'}
              </span>
            </p>
            <p className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-[#7BE4DC]" strokeWidth={1.5} />
              <span>{STORE_CONFIG.contact.location || 'Business address not yet provided'}</span>
            </p>
          </div>
        </div>

        {/* India-Ready Contact / Bulk Inquiry Form */}
        <div className="lg:col-span-7 border border-white/[0.1] bg-[#06181A]/65 p-7 sm:p-10">
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#DFD0B8] mb-2">
            Inquiry Form Preview
          </p>
          <h3 className="font-serif text-3xl text-[#F1F5F6] mb-6">
            Start a conversation.
          </h3>

          <form onSubmit={handleInquiry} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#F1F5F6]/55 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    if (inquiryDone) setInquiryDone(false);
                  }}
                  placeholder="Dr. / Name"
                  className="w-full border border-white/[0.12] bg-[#040F11]/80 px-4 py-3 text-[13.5px] text-[#F1F5F6] placeholder:text-[#F1F5F6]/32 focus:border-[#7BE4DC] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#F1F5F6]/55 mb-2">
                  Phone (India) *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => {
                    setForm({ ...form, phone: e.target.value });
                    if (inquiryDone) setInquiryDone(false);
                  }}
                  placeholder="+91 98765 43210"
                  className="w-full border border-white/[0.12] bg-[#040F11]/80 px-4 py-3 text-[13.5px] text-[#F1F5F6] placeholder:text-[#F1F5F6]/32 focus:border-[#7BE4DC] focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#F1F5F6]/55 mb-2">
                  City / State
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => {
                    setForm({ ...form, city: e.target.value });
                    if (inquiryDone) setInquiryDone(false);
                  }}
                  placeholder="e.g., Bengaluru, Karnataka"
                  className="w-full border border-white/[0.12] bg-[#040F11]/80 px-4 py-3 text-[13.5px] text-[#F1F5F6] placeholder:text-[#F1F5F6]/32 focus:border-[#7BE4DC] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#F1F5F6]/55 mb-2">
                  Inquiry Type
                </label>
                <select
                  value={form.inquiryType}
                  onChange={(e) => {
                    setForm({ ...form, inquiryType: e.target.value });
                    if (inquiryDone) setInquiryDone(false);
                  }}
                  className="w-full border border-white/[0.12] bg-[#040F11]/80 px-4 py-3 text-[13.5px] text-[#F1F5F6] focus:border-[#7BE4DC] focus:outline-none"
                >
                  <option>Hospital / Bulk Order</option>
                  <option>Custom Embroidery</option>
                  <option>Individual Sizing Help</option>
                  <option>General Feedback</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#F1F5F6]/55 mb-2">
                Message
              </label>
              <textarea
                rows={3}
                value={form.message}
                onChange={(e) => {
                  setForm({ ...form, message: e.target.value });
                  if (inquiryDone) setInquiryDone(false);
                }}
                placeholder="Tell us about your team size, garment preferences or question..."
                className="w-full border border-white/[0.12] bg-[#040F11]/80 px-4 py-3 text-[13.5px] text-[#F1F5F6] placeholder:text-[#F1F5F6]/32 focus:border-[#7BE4DC] focus:outline-none resize-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                className="rounded-full bg-[#F1F5F6] px-7 py-3 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#040F11] hover:bg-[#DFD0B8] transition-colors inline-flex items-center justify-center gap-2"
              >
                {inquiryDone ? (
                  <>
                    <Check className="h-4 w-4" />
                    Preview Complete
                  </>
                ) : (
                  <>
                    Preview Inquiry Form
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
              <span className="font-mono text-[10px] text-[#F1F5F6]/42">
                Preview only — details are not sent or saved.
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
