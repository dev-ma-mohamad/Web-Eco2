import { Anchor, Heart, Plane, ShoppingBag, Star } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type { FleetListing } from '../types/index.ts';

export function ProductCard({ listing }: { listing: FleetListing }) {
  const { t, navigate, addToCart, wishlistIds, toggleWishlist } = useApp();
  const [imgError, setImgError] = useState(false);
  const isSaved = wishlistIds.includes(listing.id);
  const isBoat = listing.domain === 'Boats';

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-[#0D1A2F]">
      {/* 4:3 Image Container with CSS fallback */}
      <div
        onClick={() => navigate('asset', { assetId: listing.id })}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-slate-100 dark:bg-slate-900"
      >
        {!imgError ? (
          <img
            src={listing.imageUrl}
            alt={listing.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0A192F] to-[#1E3A5F] p-4 text-center text-white">
            {isBoat ? (
              <Anchor className="h-10 w-10 text-[#D4AF37]" />
            ) : (
              <Plane className="h-10 w-10 text-[#D4AF37]" />
            )}
            <span className="mt-2 text-xs font-medium text-slate-200">{listing.name}</span>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(listing.id);
          }}
          aria-label={isSaved ? 'Remove from saved fleet' : 'Save to fleet shortlist'}
          className={`absolute top-3 end-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 backdrop-blur-xs transition-colors dark:bg-slate-900/90 ${
            isSaved
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-slate-600 hover:text-rose-600 dark:text-slate-300'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {/* Clean Unboxed Metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="truncate font-medium uppercase tracking-wider">
            {listing.manufacturer} · {listing.category} · {listing.yearBuilt}
          </span>
          <span className="font-mono-num inline-flex items-center gap-1 shrink-0 text-slate-700 dark:text-slate-300">
            <Star className="h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]" />
            {listing.rating}
          </span>
        </div>

        <h3
          onClick={() => navigate('asset', { assetId: listing.id })}
          className="font-display mt-2 cursor-pointer text-base font-semibold text-slate-900 line-clamp-1 group-hover:text-sky-700 dark:text-white dark:group-hover:text-sky-300"
        >
          {listing.name}
        </h3>

        <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 dark:text-slate-400">
          {listing.engines} · {listing.rangeNm} · {listing.capacity} · {listing.lengthOrWingspan}
        </p>

        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="font-mono-num text-lg font-bold text-[#0A192F] dark:text-white truncate">
                ${listing.price.toLocaleString()}
              </span>
              {listing.discountPercent > 0 && (
                <span className="font-mono-num text-xs text-slate-400 line-through shrink-0">
                  ${listing.originalPrice.toLocaleString()}
                </span>
              )}
            </div>
            <span
              className={`text-xs font-medium shrink-0 ${
                listing.stock > 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {listing.stock > 0 ? `${listing.stock} ${t.store.available}` : t.store.outOfStock}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => navigate('asset', { assetId: listing.id })}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {t.store.viewDetails}
            </button>
            <button
              type="button"
              disabled={listing.stock <= 0}
              onClick={() => addToCart(listing, 1)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0A192F] px-3 py-2 text-xs font-semibold text-white hover:bg-[#132C50] disabled:opacity-40 transition-colors whitespace-nowrap dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{t.store.addToCart}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
