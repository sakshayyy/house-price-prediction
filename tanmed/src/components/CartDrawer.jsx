import { useState } from 'react';
import {
  X,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Tag,
  Info,
  ShieldAlert,
  ChevronDown,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatPrice, STORE_CONFIG } from '../config/storeConfig';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { getProductImageSet, isValidIndianMobile, isValidIndianPin } from '../utils/media';
import { createServerOrder, isBackendConfigured } from '../services/commerceApi';

export const CartDrawer = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [showAddress, setShowAddress] = useState(false);
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pin: '',
  });
  const [addressErrors, setAddressErrors] = useState({});
  const [checkoutStatus, setCheckoutStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    setCheckoutStatus(null);
    onClose();
  };

  const dialogRef = useDialogA11y(open, handleClose);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const promoCode = STORE_CONFIG.commerce.demoPromoCode;
  const promoPercent = STORE_CONFIG.commerce.demoPromoPercent;
  const discount = promoApplied ? Math.round((subtotal * promoPercent) / 100) : 0;
  const taxable = Math.max(0, subtotal - discount);

  const shippingEstimate =
    STORE_CONFIG.commerce.flatShippingEstimate !== null
      ? STORE_CONFIG.commerce.freeShippingThreshold !== null &&
        taxable >= STORE_CONFIG.commerce.freeShippingThreshold
        ? 0
        : STORE_CONFIG.commerce.flatShippingEstimate
      : null;

  const taxEstimate =
    STORE_CONFIG.commerce.taxRatePercent !== null
      ? Math.round((taxable * STORE_CONFIG.commerce.taxRatePercent) / 100)
      : null;

  const total = taxable + (shippingEstimate ?? 0) + (taxEstimate ?? 0);

  const handleAddressChange = (field, value) => {
    setAddress((current) => ({ ...current, [field]: value }));
    setAddressErrors((current) => ({ ...current, [field]: '' }));
  };

  const validateAddress = () => {
    const errors = {};
    if (address.fullName.trim().length < 2) errors.fullName = 'Enter the recipient name.';
    if (!isValidIndianMobile(address.phone)) {
      errors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (address.line1.trim().length < 5) {
      errors.line1 = 'Enter a complete street or delivery address.';
    }
    if (address.city.trim().length < 2) errors.city = 'Enter a city.';
    if (address.state.trim().length < 2) errors.state = 'Enter a state.';
    if (!isValidIndianPin(address.pin)) errors.pin = 'Enter a valid 6-digit PIN code.';
    setAddressErrors(errors);
    return errors;
  };

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === promoCode) {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError(`Demo preview code is ${promoCode} (${promoPercent}%).`);
    }
  };

  const handleCheckoutAction = async () => {
    setShowAddress(true);
    const errors = validateAddress();
    const firstErr = Object.keys(errors)[0];
    if (firstErr) {
      window.requestAnimationFrame(() => {
        document.getElementById(`shipping-${firstErr}`)?.focus();
      });
      return;
    }

    if (!isBackendConfigured()) {
      // Honest unconfigured boundary — NEVER simulate a real order or payment!
      setCheckoutStatus({
        kind: 'unconfigured',
        message:
          'Checkout backend and Razorpay server credentials are not configured. No payment was charged and no order was created.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = await createServerOrder({
        items,
        shippingAddress: address,
        promoCode: promoApplied ? promoCode : undefined,
      });
      if (!result.ok) {
        setCheckoutStatus({
          kind: 'error',
          message: result.message || 'Unable to create order on server.',
        });
      } else {
        setCheckoutStatus({
          kind: 'server-ready',
          message:
            'Server order initialized. Launch official Razorpay Checkout SDK and verify signature server-side.',
        });
      }
    } catch {
      setCheckoutStatus({
        kind: 'error',
        message: 'Network error while contacting the commerce server.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[105] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#02080A]/80 backdrop-blur-sm"
          />

          <motion.aside
            ref={dialogRef}
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/[0.12] bg-[#040F11] shadow-[0_0_90px_rgba(0,0,0,0.85)] outline-none"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.1] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-[#7BE4DC]" strokeWidth={1.6} />
                <h2
                  id="cart-drawer-title"
                  className="text-[12.5px] font-semibold uppercase tracking-[0.22em] text-[#F1F5F6]"
                >
                  Shopping Bag
                </h2>
                <span className="rounded-full bg-[#0A2528] px-2 py-0.5 font-mono text-[10.5px] text-[#7BE4DC] tabular-nums">
                  {items.reduce((s, i) => s + i.quantity, 0)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.18] text-[#F1F5F6]/85 hover:border-[#7BE4DC] hover:text-[#7BE4DC] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC]"
                aria-label="Close shopping bag"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Honest Commerce Mode Banner */}
            {!isBackendConfigured() && (
              <div className="flex items-start gap-2.5 border-b border-white/[0.08] bg-[#06181A]/90 px-6 py-3">
                <Info className="h-3.5 w-3.5 text-[#DFD0B8] shrink-0 mt-0.5" />
                <p className="text-[11.5px] text-[#F1F5F6]/75 leading-snug">
                  Preview mode: server-side inventory, GST, shipping, and Razorpay verification are not connected. No payments are accepted.
                </p>
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {checkoutStatus ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-8">
                  <ShieldAlert className="h-11 w-11 text-[#DFD0B8] mb-4" strokeWidth={1.4} />
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#7BE4DC] mb-2">
                    {checkoutStatus.kind === 'unconfigured'
                      ? 'Backend Not Connected'
                      : 'Checkout Status'}
                  </p>
                  <h3 className="font-serif text-3xl text-[#F1F5F6] mb-3">
                    {checkoutStatus.kind === 'unconfigured'
                      ? 'Order submission disabled.'
                      : 'Action required.'}
                  </h3>
                  <p className="text-[13.5px] text-[#F1F5F6]/72 max-w-xs leading-relaxed mb-5">
                    {checkoutStatus.message}
                  </p>
                  <div className="w-full max-w-xs border border-white/[0.1] bg-[#06181A]/70 p-4 text-left text-[12px] text-[#F1F5F6]/72 mb-6">
                    <p className="font-medium text-[#F1F5F6]">{address.fullName}</p>
                    <p className="font-mono">{address.phone}</p>
                    <p>{address.line1}</p>
                    <p>
                      {address.city}, {address.state} {address.pin}
                    </p>
                    <p className="mt-3 border-t border-white/[0.08] pt-2.5 text-[10.5px] text-[#DFD0B8]">
                      Address stays in browser memory only and is never stored in localStorage.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2.5 w-full max-w-[240px]">
                    <button
                      type="button"
                      onClick={() => setCheckoutStatus(null)}
                      className="rounded-full bg-[#F1F5F6] px-5 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#040F11] hover:bg-[#DFD0B8] transition-colors"
                    >
                      Back to Bag
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClearCart();
                        setCheckoutStatus(null);
                      }}
                      className="rounded-full border border-white/[0.18] px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] text-[#F1F5F6]/75 hover:text-[#DFD0B8] transition-colors"
                    >
                      Clear Bag
                    </button>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="flex h-14 w-14 items-center justify-center border border-white/[0.12] bg-[#06181A] mb-5">
                    <ShoppingBag className="h-6 w-6 text-[#7BE4DC]/75" strokeWidth={1.4} />
                  </div>
                  <h3 className="font-serif text-2xl text-[#F1F5F6] mb-2">Your bag is empty</h3>
                  <p className="text-[13.5px] text-[#F1F5F6]/68 max-w-xs mb-6 leading-relaxed">
                    Browse medical scrubs, tailored lab coats and clinical accessories to add items here.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-full border border-[#DFD0B8]/45 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DFD0B8] hover:bg-[#DFD0B8]/10 transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  <ul className="space-y-4">
                    <AnimatePresence initial={false}>
                      {items.map((item) => {
                        const thumb = getProductImageSet(item.image);
                        return (
                          <motion.li
                            key={item.key}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: 24 }}
                            transition={{ duration: 0.2 }}
                            className="flex gap-4 border border-white/[0.1] bg-[#06181A]/80 p-3.5"
                          >
                            <img
                              src={thumb.thumb}
                              width={80}
                              height={96}
                              loading="lazy"
                              alt={item.name}
                              className="h-24 w-20 object-cover shrink-0 bg-[#040F11]"
                            />
                            <div className="flex flex-1 flex-col min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="text-[13.5px] font-medium text-[#F1F5F6] leading-snug truncate">
                                  {item.name}
                                </h4>
                                <button
                                  type="button"
                                  onClick={() => onRemoveItem(item.key)}
                                  className="text-[#F1F5F6]/60 hover:text-[#DFD0B8] transition-colors shrink-0 p-1"
                                  aria-label={`Remove ${item.name}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <p className="text-[11.5px] text-[#F1F5F6]/68 mt-0.5">
                                {item.color} · {item.size}
                              </p>
                              {item.embroidery && (
                                <p className="text-[10.5px] font-mono text-[#7BE4DC] mt-1 truncate">
                                  Embroidery: “{item.embroidery}”
                                </p>
                              )}

                              <div className="mt-auto flex items-center justify-between pt-2.5">
                                <div className="inline-flex items-center border border-white/[0.16] bg-[#040F11]">
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(item.key, -1)}
                                    className="p-2 text-[#F1F5F6]/85 hover:text-[#7BE4DC]"
                                    aria-label={`Decrease quantity of ${item.name}`}
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="px-2.5 font-mono text-[11px] text-[#F1F5F6] tabular-nums">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(item.key, 1)}
                                    className="p-2 text-[#F1F5F6]/85 hover:text-[#7BE4DC]"
                                    aria-label={`Increase quantity of ${item.name}`}
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>

                                <span className="font-mono text-[13px] text-[#DFD0B8] tabular-nums">
                                  {formatPrice(item.price * item.quantity)}
                                </span>
                              </div>
                            </div>
                          </motion.li>
                        );
                      })}
                    </AnimatePresence>
                  </ul>

                  {/* India Delivery Address Validation Form (in-memory only!) */}
                  <div className="border border-white/[0.1] bg-[#06181A]/45">
                    <button
                      type="button"
                      onClick={() => setShowAddress((prev) => !prev)}
                      aria-expanded={showAddress}
                      className="w-full flex items-center justify-between px-4 py-3 text-left font-mono text-[10px] uppercase tracking-[0.2em] text-[#DFD0B8]"
                    >
                      <span>Delivery Address (India)</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          showAddress ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence>
                      {showAddress && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden px-4 pb-4 space-y-2.5"
                        >
                          <p className="text-[11px] text-[#F1F5F6]/62">
                            Validated locally in memory only — never stored in browser storage.
                          </p>
                          <label
                            className="block text-[10px] uppercase tracking-[0.14em] text-[#F1F5F6]/72"
                            htmlFor="shipping-fullName"
                          >
                            Recipient name
                          </label>
                          <input
                            id="shipping-fullName"
                            type="text"
                            autoComplete="name"
                            value={address.fullName}
                            aria-invalid={Boolean(addressErrors.fullName)}
                            onChange={(e) => handleAddressChange('fullName', e.target.value)}
                            className="w-full border border-white/[0.16] bg-[#040F11] px-3 py-2 text-[12.5px] text-[#F1F5F6] focus:border-[#7BE4DC] focus:outline-none"
                          />
                          {addressErrors.fullName && (
                            <p className="text-[11px] text-[#DFD0B8]" role="alert">
                              {addressErrors.fullName}
                            </p>
                          )}

                          <label
                            className="block text-[10px] uppercase tracking-[0.14em] text-[#F1F5F6]/72"
                            htmlFor="shipping-phone"
                          >
                            Indian mobile number
                          </label>
                          <input
                            id="shipping-phone"
                            type="tel"
                            autoComplete="tel"
                            inputMode="tel"
                            placeholder="+91 98765 43210"
                            value={address.phone}
                            aria-invalid={Boolean(addressErrors.phone)}
                            onChange={(e) => handleAddressChange('phone', e.target.value)}
                            className="w-full border border-white/[0.16] bg-[#040F11] px-3 py-2 text-[12.5px] font-mono text-[#F1F5F6] placeholder:text-[#F1F5F6]/42 focus:border-[#7BE4DC] focus:outline-none"
                          />
                          {addressErrors.phone && (
                            <p className="text-[11px] text-[#DFD0B8]" role="alert">
                              {addressErrors.phone}
                            </p>
                          )}

                          <label
                            className="block text-[10px] uppercase tracking-[0.14em] text-[#F1F5F6]/72"
                            htmlFor="shipping-line1"
                          >
                            Street / hospital / clinic address
                          </label>
                          <input
                            id="shipping-line1"
                            type="text"
                            autoComplete="street-address"
                            value={address.line1}
                            aria-invalid={Boolean(addressErrors.line1)}
                            onChange={(e) => handleAddressChange('line1', e.target.value)}
                            className="w-full border border-white/[0.16] bg-[#040F11] px-3 py-2 text-[12.5px] text-[#F1F5F6] focus:border-[#7BE4DC] focus:outline-none"
                          />
                          {addressErrors.line1 && (
                            <p className="text-[11px] text-[#DFD0B8]" role="alert">
                              {addressErrors.line1}
                            </p>
                          )}

                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label
                                className="block text-[10px] uppercase tracking-[0.12em] text-[#F1F5F6]/72 mb-1"
                                htmlFor="shipping-city"
                              >
                                City
                              </label>
                              <input
                                id="shipping-city"
                                type="text"
                                autoComplete="address-level2"
                                value={address.city}
                                aria-invalid={Boolean(addressErrors.city)}
                                onChange={(e) => handleAddressChange('city', e.target.value)}
                                className="w-full border border-white/[0.16] bg-[#040F11] px-2 py-2 text-[12px] text-[#F1F5F6] focus:border-[#7BE4DC] focus:outline-none"
                              />
                              {addressErrors.city && (
                                <p className="text-[10px] text-[#DFD0B8]" role="alert">
                                  {addressErrors.city}
                                </p>
                              )}
                            </div>
                            <div>
                              <label
                                className="block text-[10px] uppercase tracking-[0.12em] text-[#F1F5F6]/72 mb-1"
                                htmlFor="shipping-state"
                              >
                                State
                              </label>
                              <input
                                id="shipping-state"
                                type="text"
                                autoComplete="address-level1"
                                value={address.state}
                                aria-invalid={Boolean(addressErrors.state)}
                                onChange={(e) => handleAddressChange('state', e.target.value)}
                                className="w-full border border-white/[0.16] bg-[#040F11] px-2 py-2 text-[12px] text-[#F1F5F6] focus:border-[#7BE4DC] focus:outline-none"
                              />
                              {addressErrors.state && (
                                <p className="text-[10px] text-[#DFD0B8]" role="alert">
                                  {addressErrors.state}
                                </p>
                              )}
                            </div>
                            <div>
                              <label
                                className="block text-[10px] uppercase tracking-[0.12em] text-[#F1F5F6]/72 mb-1"
                                htmlFor="shipping-pin"
                              >
                                PIN code
                              </label>
                              <input
                                id="shipping-pin"
                                type="text"
                                autoComplete="postal-code"
                                inputMode="numeric"
                                maxLength={6}
                                value={address.pin}
                                aria-invalid={Boolean(addressErrors.pin)}
                                onChange={(e) =>
                                  handleAddressChange('pin', e.target.value.replace(/\D/g, ''))
                                }
                                className="w-full border border-white/[0.16] bg-[#040F11] px-2 py-2 text-[12px] font-mono text-[#F1F5F6] focus:border-[#7BE4DC] focus:outline-none"
                              />
                              {addressErrors.pin && (
                                <p className="text-[10px] text-[#DFD0B8]" role="alert">
                                  {addressErrors.pin}
                                </p>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Summary */}
            {!checkoutStatus && items.length > 0 && (
              <div className="border-t border-white/[0.1] bg-[#06181A]/95 px-6 py-5 space-y-4">
                <div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#7BE4DC]/80" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => {
                          setPromoInput(e.target.value);
                          setPromoApplied(false);
                          setPromoError('');
                        }}
                        placeholder={`Promo code (${promoCode})`}
                        aria-label="Promo code"
                        className="w-full border border-white/[0.16] bg-[#040F11] pl-9 pr-3 py-2 text-[12px] text-[#F1F5F6] placeholder:text-[#F1F5F6]/45 focus:border-[#7BE4DC] focus:outline-none uppercase"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={applyPromo}
                      className="border border-[#DFD0B8]/45 px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#DFD0B8] hover:bg-[#DFD0B8]/12 transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {promoApplied && (
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <p className="font-mono text-[10.5px] text-[#7BE4DC]" role="status">
                        {promoCode} applied ({promoPercent}% demo preview).
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setPromoInput('');
                          setPromoApplied(false);
                          setPromoError('');
                        }}
                        className="text-[11px] text-[#F1F5F6]/75 underline hover:text-[#F1F5F6]"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  {promoError && (
                    <p className="mt-1.5 font-mono text-[10.5px] text-[#DFD0B8]">{promoError}</p>
                  )}
                </div>

                <div className="space-y-1.5 text-[12.5px]">
                  <div className="flex justify-between text-[#F1F5F6]/75">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">{formatPrice(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#7BE4DC]">
                      <span>Preview Discount ({promoPercent}%)</span>
                      <span className="font-mono tabular-nums">-{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#F1F5F6]/68">
                    <span>Shipping</span>
                    <span className="font-mono text-[11.5px]">
                      {shippingEstimate === null
                        ? 'Server quote pending'
                        : shippingEstimate === 0
                        ? 'FREE'
                        : formatPrice(shippingEstimate)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#F1F5F6]/68">
                    <span>Tax / GST</span>
                    <span className="font-mono text-[11.5px]">
                      {taxEstimate === null ? 'Server quote pending' : formatPrice(taxEstimate)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2.5 border-t border-white/[0.1] text-[15px] font-medium text-[#F1F5F6]">
                    <span>Preview Total*</span>
                    <span className="font-mono text-[#DFD0B8] tabular-nums">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>

                <p className="text-[10.5px] leading-relaxed text-[#F1F5F6]/58">
                  *Items only. Authoritative totals, stock checks, GST, and payment verification require backend integration.
                </p>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleCheckoutAction}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#F1F5F6] py-3.5 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[#040F11] hover:bg-[#DFD0B8] transition-colors disabled:opacity-60"
                >
                  {submitting
                    ? 'Validating...'
                    : isBackendConfigured()
                    ? 'Proceed to Secure Checkout'
                    : 'Validate Address (Preview)'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
