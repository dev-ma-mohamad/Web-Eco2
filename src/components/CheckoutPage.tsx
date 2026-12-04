import { Anchor, CheckCircle2, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type { OrderRecord } from '../types/index.ts';

export function CheckoutPage() {
  const {
    t,
    cart,
    cartSubtotal,
    clearCart,
    firebaseUser,
    dbUser,
    stripeConfigured,
    getAuthHeaders,
    navigate,
    showToast,
  } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const [promoInput, setPromoInput] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    percent: number;
  } | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'cod' | 'bank_invoice'>(
    stripeConfigured ? 'stripe' : 'bank_invoice',
  );
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (dbUser) {
      setCustomerName((prev) => prev || dbUser.fullName || '');
      setCustomerEmail((prev) => prev || dbUser.email || '');
      setCountry((prev) => prev || dbUser.country || '');
    }
  }, [dbUser]);

  const discountAmount = appliedDiscount
    ? Math.round((cartSubtotal * appliedDiscount.percent) / 100)
    : 0;
  const shippingFee = 0; // Ferry / positioning coordinated via brokerage desk
  const totalDue = Math.max(0, cartSubtotal - discountAmount + shippingFee);

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    try {
      const res = await fetch('/api/discounts/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoInput.trim(), subtotal: cartSubtotal }),
      });
      const data = (await res.json()) as {
        code?: string;
        discountPercent?: number;
        error?: string;
      };
      if (!res.ok || !data.code || !data.discountPercent) {
        showToast(data.error || 'Invalid brokerage code.', 'error');
        return;
      }
      setAppliedDiscount({ code: data.code, percent: data.discountPercent });
      showToast(`${data.code} applied (-${data.discountPercent}%).`, 'success');
    } catch {
      showToast('Unable to verify promo code.', 'error');
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      showToast('Please sign in to submit an acquisition order.', 'info');
      navigate('account');
      return;
    }
    if (cart.length === 0) {
      showToast('Your acquisition list is empty.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          items: cart.map((i) => ({ listingId: i.listing.id, quantity: i.quantity })),
          customerName,
          customerEmail,
          shippingAddress,
          city,
          country,
          postalCode,
          discountCode: appliedDiscount?.code || '',
          paymentMethod,
        }),
      });
      const data = (await res.json()) as {
        order?: OrderRecord;
        checkoutUrl?: string | null;
        error?: string;
      };
      if (!res.ok || !data.order) {
        showToast(data.error || 'Unable to submit acquisition order.', 'error');
        return;
      }

      clearCart();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setConfirmedOrder(data.order);
      showToast(`Acquisition ${data.order.orderNumber} recorded.`, 'success');
    } catch {
      showToast('Checkout request failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0D1A2F]">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {confirmedOrder.orderStatus}
              </div>
              <h1 className="font-display mt-1 text-2xl font-bold text-[#0A192F] dark:text-white">
                Acquisition <span className="font-mono-num">{confirmedOrder.orderNumber}</span>
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Settlement Status: <strong>{confirmedOrder.paymentStatus}</strong> · Total:{' '}
                <strong className="font-mono-num">${confirmedOrder.totalAmount.toLocaleString()}</strong>
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('account')}
                  className="rounded-lg bg-[#0A192F] px-5 py-2.5 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#081224]"
                >
                  Track Acquisition in Account
                </button>
                <button
                  type="button"
                  onClick={() => navigate('fleet')}
                  className="rounded-lg border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  Browse Planes &amp; Boats
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-[#0A192F] dark:text-white">
        {t.checkout.title}
      </h1>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#0D1A2F]">
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.checkout.emptyCart}</p>
          <button
            type="button"
            onClick={() => navigate('fleet')}
            className="mt-4 rounded-lg bg-[#0A192F] px-5 py-2.5 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#081224]"
          >
            {t.hero.ctaFleet}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmitOrder} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Delivery Airport / Marina & Settlement Method */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1A2F]">
              <h2 className="font-display text-lg font-bold text-[#0A192F] dark:text-white">
                {t.checkout.shippingDetails}
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Buyer / Holding Entity Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Email for Escrow &amp; Logbook Dossier
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Target Delivery Airport (ICAO) / Home Port Marina
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="e.g. LFPB Paris-Le Bourget Terminal or Port Hercule Monaco"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                      Registry Country
                    </label>
                    <input
                      type="text"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                      Postal / Port Code
                    </label>
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1A2F]">
              <h2 className="font-display text-lg font-bold text-[#0A192F] dark:text-white">
                {t.checkout.paymentMethod}
              </h2>

              <div className="space-y-3">
                {/* Escrow Wire Invoice */}
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    paymentMethod === 'bank_invoice'
                      ? 'border-sky-500 bg-sky-50/40 dark:bg-sky-950/30'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'bank_invoice'}
                    onChange={() => setPaymentMethod('bank_invoice')}
                    className="mt-1 accent-[#0A192F]"
                  />
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                      <ShieldCheck className="h-4 w-4 text-[#B48A3E]" />
                      <span>{t.checkout.invoiceLabel}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Acquisition remains in Pending Escrow Verification until aviation/maritime wire transfer clears.
                    </p>
                  </div>
                </label>

                {/* Handover & Pre-Buy Inspection */}
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-sky-500 bg-sky-50/40 dark:bg-sky-950/30'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 accent-[#0A192F]"
                  />
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                      <Anchor className="h-4 w-4 text-emerald-600" />
                      <span>{t.checkout.codLabel}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Reserve slot immediately and settle directly upon completion of pre-buy sea trial or test flight.
                    </p>
                  </div>
                </label>

                {/* Stripe Hosted Checkout */}
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    paymentMethod === 'stripe'
                      ? 'border-sky-500 bg-sky-50/40 dark:bg-sky-950/30'
                      : 'border-slate-200 dark:border-slate-700'
                  } ${!stripeConfigured ? 'opacity-60' : ''}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'stripe'}
                    disabled={!stripeConfigured}
                    onChange={() => setPaymentMethod('stripe')}
                    className="mt-1 accent-[#0A192F]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                      <CreditCard className="h-4 w-4 text-sky-600" />
                      <span>{t.checkout.stripeLabel}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {stripeConfigured
                        ? 'Redirects to encrypted Stripe Checkout. Card details are never stored on our servers.'
                        : t.checkout.stripeUnavailable}
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1A2F]">
              <h2 className="font-display text-lg font-bold text-[#0A192F] dark:text-white">
                Acquisition Summary
              </h2>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {cart.map(({ listing, quantity }) => (
                  <div key={listing.id} className="flex justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0">
                      <div className="truncate font-medium text-slate-900 dark:text-white">
                        {listing.name}
                      </div>
                      <div className="font-mono-num text-xs text-slate-500">
                        Qty {quantity} × ${listing.price.toLocaleString()}
                      </div>
                    </div>
                    <div className="font-mono-num font-semibold text-slate-900 dark:text-white shrink-0">
                      ${(listing.price * quantity).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="WELCOME10 / FLEET5 / MARITIME8"
                  className="font-mono-num flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs uppercase text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  {t.checkout.applyCode}
                </button>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>{t.checkout.subtotal}</span>
                  <span className="font-mono-num">${cartSubtotal.toLocaleString()}</span>
                </div>
                {appliedDiscount && (
                  <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                    <span>
                      {t.checkout.discount} ({appliedDiscount.code})
                    </span>
                    <span className="font-mono-num">-${discountAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>{t.checkout.shipping}</span>
                  <span className="font-mono-num">{t.checkout.free}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-[#0A192F] dark:border-slate-800 dark:text-white">
                  <span>{t.checkout.total}</span>
                  <span className="font-mono-num">${totalDue.toLocaleString()}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0A192F] py-3 text-sm font-semibold text-white hover:bg-[#132C50] disabled:opacity-50 dark:bg-[#D4AF37] dark:text-[#081224]"
              >
                <Lock className="h-4 w-4" />
                <span>{submitting ? 'Submitting...' : t.checkout.placeOrder}</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
