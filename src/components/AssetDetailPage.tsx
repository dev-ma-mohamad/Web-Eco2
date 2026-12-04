import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { FALLBACK_FLEET_LISTINGS } from '../data/catalog.ts';
import type { FleetListing, FleetReview } from '../types/index.ts';

export function AssetDetailPage() {
  const {
    t,
    selectedAssetId,
    navigate,
    addToCart,
    wishlistIds,
    toggleWishlist,
    firebaseUser,
    getAuthHeaders,
    showToast,
  } = useApp();

  const [listing, setListing] = useState<FleetListing | null>(null);
  const [reviews, setReviews] = useState<FleetReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadListing = async (id: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/fleet/${id}`);
      if (!res.ok) throw new Error('Not found');
      const data = (await res.json()) as { listing: FleetListing; reviews: FleetReview[] };
      setListing(data.listing);
      setReviews(data.reviews || []);
    } catch {
      const fallback = FALLBACK_FLEET_LISTINGS.find((item) => item.id === id);
      if (fallback) {
        setListing(fallback);
        setReviews([]);
      } else {
        showToast('Unable to load aircraft or vessel details.', 'error');
        navigate('fleet');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedAssetId) {
      navigate('fleet');
      return;
    }
    loadListing(selectedAssetId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAssetId]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing) return;
    if (!firebaseUser) {
      showToast('Sign in to publish an operator or surveyor review.', 'info');
      navigate('account');
      return;
    }

    setSubmittingReview(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/fleet/${listing.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          rating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      const data = (await res.json()) as { review?: FleetReview; error?: string };
      if (!res.ok || !data.review) {
        showToast(data.error || 'Could not post review.', 'error');
        return;
      }
      setReviews((prev) => [data.review!, ...prev]);
      setReviewTitle('');
      setReviewComment('');
      showToast('Thank you! Your inspection review has been published.', 'success');
    } catch {
      showToast('Unable to publish review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading || !listing) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-[460px] animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
      </div>
    );
  }

  const isSaved = wishlistIds.includes(listing.id);
  const isBoat = listing.domain === 'Boats';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <button
        type="button"
        onClick={() => navigate('fleet')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Planes &amp; Boats Marketplace</span>
      </button>

      {/* Two-Column Contiguous Asset Detail View */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Gallery & Technical Dossier */}
        <div className="space-y-8 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
            <img
              src={listing.imageUrl}
              alt={listing.name}
              referrerPolicy="no-referrer"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1A2F]">
            <h2 className="font-display text-lg font-bold text-[#0A192F] dark:text-white">
              {isBoat ? 'Naval & Marine Specifications' : 'Airframe & Avionics Specifications'}
            </h2>
            <dl className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
              {[
                ['Builder & Class', `${listing.manufacturer} · ${listing.category} (${listing.domain})`],
                ['Build Year', String(listing.yearBuilt)],
                ['Propulsion / Engines', listing.engines],
                ['Operational Range', listing.rangeNm],
                ['Passenger / Guest Capacity', listing.capacity],
                ['Cruise / Max Speed', listing.speed],
                [isBoat ? 'Hull Dimensions (LOA / Beam)' : 'Airframe Wingspan', listing.lengthOrWingspan],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between gap-4 py-3">
                  <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
                  <dd className="text-end font-medium text-slate-900 dark:text-white">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Right Sticky Acquisition Module */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0D1A2F]">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold uppercase tracking-wider">
                  {listing.manufacturer} · {listing.category}
                </span>
                <span className="font-mono-num inline-flex items-center gap-1 text-slate-700 dark:text-slate-200">
                  <Star className="h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]" />
                  {listing.rating} ({listing.reviewCount} reviews)
                </span>
              </div>
              <h1 className="font-display mt-2 text-2xl font-bold text-[#0A192F] sm:text-3xl dark:text-white">
                {listing.name}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {listing.description}
              </p>
            </div>

            <div className="border-y border-slate-100 py-4 dark:border-slate-800">
              <div className="flex items-baseline gap-3">
                <span className="font-mono-num text-3xl font-bold text-[#0A192F] dark:text-white">
                  ${listing.price.toLocaleString()}
                </span>
                {listing.discountPercent > 0 && (
                  <>
                    <span className="font-mono-num text-base text-slate-400 line-through">
                      ${listing.originalPrice.toLocaleString()}
                    </span>
                    <span className="font-mono-num text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      -{listing.discountPercent}%
                    </span>
                  </>
                )}
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-slate-600 dark:text-slate-300">
                  {listing.stock > 0
                    ? `${listing.stock} hull/airframe slot(s) verified & ready for delivery`
                    : t.store.outOfStock}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-mono-num px-4 text-sm font-semibold text-slate-900 dark:text-white">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(listing.stock || 1, q + 1))}
                  className="p-2.5 text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={listing.stock <= 0}
                onClick={() => addToCart(listing, qty)}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0A192F] py-3 text-sm font-semibold text-white hover:bg-[#132C50] disabled:opacity-40 dark:bg-[#D4AF37] dark:text-[#081224]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{t.store.addToCart}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(listing.id)}
                aria-label="Toggle Saved Fleet"
                className={`rounded-lg border p-3 transition-colors ${
                  isSaved
                    ? 'border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-400'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Heart className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3.5 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#B48A3E]" />
              <span>
                {isBoat
                  ? 'Includes independent marine hull & propulsion survey coordination, flag registration clearance, and escrow transfer.'
                  : 'Includes FAA/EASA airworthiness logbook verification, borescope inspection support, and international ferry desk coordination.'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Operator & Surveyor Reviews */}
      <section className="grid grid-cols-1 gap-8 border-t border-slate-200 pt-10 lg:grid-cols-12 dark:border-slate-800">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-[#0A192F] dark:text-white">
            Operator &amp; Survey Reports ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No written inspection reports yet for this unit. Submit an operator or surveyor note below.
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1A2F]"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {rev.title}
                    </div>
                    <div className="font-mono-num flex items-center gap-1 text-xs font-semibold text-[#B48A3E]">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {rev.rating}.0
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    {rev.comment}
                  </p>
                  <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    {rev.authorName} · {rev.verifiedPurchase ? 'Verified Operator' : 'Surveyor'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0D1A2F]"
        >
          <h3 className="font-display text-lg font-bold text-[#0A192F] dark:text-white">
            Submit an Operator / Survey Review
          </h3>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Rating
            </label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value={5}>5 — Exceptional</option>
              <option value={4}>4 — Very Good</option>
              <option value={3}>3 — Solid</option>
              <option value={2}>2 — Fair</option>
              <option value={1}>1 — Poor</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Headline
            </label>
            <input
              type="text"
              required
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Range performance & cabin acoustics on Atlantic crossing..."
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Inspection / Ownership Notes
            </label>
            <textarea
              rows={3}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={submittingReview}
            className="w-full rounded-lg bg-[#0A192F] py-2.5 text-xs font-semibold text-white hover:bg-[#132C50] dark:bg-sky-500 dark:text-slate-950"
          >
            {submittingReview ? 'Publishing...' : 'Submit Review'}
          </button>
        </form>
      </section>
    </div>
  );
}
