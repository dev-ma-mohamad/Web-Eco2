import { Anchor, Plane, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { FALLBACK_FLEET_LISTINGS } from '../data/catalog.ts';
import type { FleetListing } from '../types/index.ts';
import { ProductCard } from './ProductCard.tsx';

const ALL_CATEGORIES = [
  'All',
  'Private Jets',
  'Commercial & Regional',
  'Turboprops',
  'Motor Yachts',
  'Catamarans',
  'Sport Boats',
];
const AIRCRAFT_CATEGORIES = ['All', 'Private Jets', 'Commercial & Regional', 'Turboprops'];
const BOAT_CATEGORIES = ['All', 'Motor Yachts', 'Catamarans', 'Sport Boats'];

const AIRCRAFT_MANUFACTURERS = [
  'Gulfstream',
  'Bombardier',
  'Dassault',
  'Cessna',
  'Embraer',
  'Airbus',
  'Boeing',
  'Pilatus',
  'HondaJet',
  'ATR',
];
const BOAT_MANUFACTURERS = [
  'Azimut',
  'Benetti',
  'Sunseeker',
  'Princess',
  'Ferretti',
  'Riva',
  'Sanlorenzo',
  'Pershing',
  'Wally',
  'Mangusta',
  'Lagoon',
  'Sunreef',
  'Fountaine Pajot',
  'Bali',
  'Catana',
  'Beneteau',
  'Boston Whaler',
];

const MAX_BUDGET_SLIDER = 85000000;

export function FleetMarketPage() {
  const { t, fleetDomainPreset, setFleetDomainPreset, showToast } = useApp();
  const [listings, setListings] = useState<FleetListing[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState('');
  const [domain, setDomain] = useState<'All' | 'Aircraft' | 'Boats'>(fleetDomainPreset);
  const [category, setCategory] = useState('All');
  const [manufacturer, setManufacturer] = useState('All');
  const [maxPrice, setMaxPrice] = useState(String(MAX_BUDGET_SLIDER));
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('popular');

  useEffect(() => {
    setDomain(fleetDomainPreset);
    setCategory('All');
    setManufacturer('All');
  }, [fleetDomainPreset]);

  const categoryOptions = useMemo(() => {
    if (domain === 'Aircraft') return AIRCRAFT_CATEGORIES;
    if (domain === 'Boats') return BOAT_CATEGORIES;
    return ALL_CATEGORIES;
  }, [domain]);

  const manufacturerOptions = useMemo(() => {
    if (domain === 'Aircraft') return ['All', ...AIRCRAFT_MANUFACTURERS];
    if (domain === 'Boats') return ['All', ...BOAT_MANUFACTURERS];
    return ['All', ...AIRCRAFT_MANUFACTURERS, ...BOAT_MANUFACTURERS];
  }, [domain]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (domain !== 'All') params.set('domain', domain);
    if (category !== 'All') params.set('category', category);
    if (manufacturer !== 'All') params.set('manufacturer', manufacturer);
    if (Number(maxPrice) < MAX_BUDGET_SLIDER) params.set('maxPrice', maxPrice);
    if (inStockOnly) params.set('inStock', 'true');
    params.set('sort', sort);

    fetch(`/api/fleet?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error('Fleet fetch failed');
        return res.json();
      })
      .then((data: { items?: FleetListing[] }) => {
        setListings(data.items || []);
      })
      .catch(() => {
        let local = [...FALLBACK_FLEET_LISTINGS];
        if (q.trim()) {
          const lower = q.trim().toLowerCase();
          local = local.filter(
            (item) =>
              item.name.toLowerCase().includes(lower) ||
              item.manufacturer.toLowerCase().includes(lower) ||
              item.engines.toLowerCase().includes(lower) ||
              item.category.toLowerCase().includes(lower),
          );
        }
        if (domain !== 'All') local = local.filter((i) => i.domain === domain);
        if (category !== 'All') local = local.filter((i) => i.category === category);
        if (manufacturer !== 'All') local = local.filter((i) => i.manufacturer === manufacturer);
        if (Number(maxPrice) < MAX_BUDGET_SLIDER) {
          local = local.filter((i) => i.price <= Number(maxPrice));
        }
        if (inStockOnly) local = local.filter((i) => i.stock > 0);
        if (sort === 'price_asc') local.sort((a, b) => a.price - b.price);
        else if (sort === 'price_desc') local.sort((a, b) => b.price - a.price);
        else if (sort === 'rating') local.sort((a, b) => Number(b.rating) - Number(a.rating));
        else if (sort === 'newest') local.sort((a, b) => b.yearBuilt - a.yearBuilt);
        else local.sort((a, b) => b.popularity - a.popularity);
        setListings(local);
      })
      .finally(() => setLoading(false));
  }, [q, domain, category, manufacturer, maxPrice, inStockOnly, sort]);

  const handleDomainSelect = (nextDomain: 'All' | 'Aircraft' | 'Boats') => {
    setDomain(nextDomain);
    setFleetDomainPreset(nextDomain);
    setCategory('All');
    setManufacturer('All');
  };

  const resetFilters = () => {
    setQ('');
    setDomain('All');
    setFleetDomainPreset('All');
    setCategory('All');
    setManufacturer('All');
    setMaxPrice(String(MAX_BUDGET_SLIDER));
    setInStockOnly(false);
    setSort('popular');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0A192F] sm:text-4xl dark:text-white">
            {t.store.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {t.store.subtitle}
          </p>
        </div>

        {/* Primary Domain Switcher: All / Planes / Boats */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#0D1A2F]">
          <button
            type="button"
            onClick={() => handleDomainSelect('All')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              domain === 'All'
                ? 'bg-[#0A192F] text-white dark:bg-[#D4AF37] dark:text-[#081224]'
                : 'text-slate-600 hover:text-[#0A192F] dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {t.store.allDomains}
          </button>
          <button
            type="button"
            onClick={() => handleDomainSelect('Aircraft')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              domain === 'Aircraft'
                ? 'bg-[#0A192F] text-white dark:bg-[#D4AF37] dark:text-[#081224]'
                : 'text-slate-600 hover:text-[#0A192F] dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Plane className="h-3.5 w-3.5" />
            <span>{t.store.aircraftDomain}</span>
          </button>
          <button
            type="button"
            onClick={() => handleDomainSelect('Boats')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              domain === 'Boats'
                ? 'bg-[#0A192F] text-white dark:bg-[#D4AF37] dark:text-[#081224]'
                : 'text-slate-600 hover:text-[#0A192F] dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Anchor className="h-3.5 w-3.5" />
            <span>{t.store.boatsDomain}</span>
          </button>
        </div>
      </div>

      {/* Category Segmented Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
        {categoryOptions.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-[#0A192F] text-white dark:bg-sky-500 dark:text-slate-950'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {cat === 'All' ? t.store.allCategories : cat}
          </button>
        ))}
      </div>

      {/* Search, Builder & Budget Filters */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D1A2F]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.store.searchPlaceholder}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 ps-9 pe-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <select
            value={manufacturer}
            onChange={(e) => setManufacturer(e.target.value)}
            aria-label="Manufacturer"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            {manufacturerOptions.map((m) => (
              <option key={m} value={m}>
                {m === 'All' ? t.store.allManufacturers : m}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort by"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="popular">{t.store.sortPopular}</option>
            <option value="price_asc">{t.store.sortPriceAsc}</option>
            <option value="price_desc">{t.store.sortPriceDesc}</option>
            <option value="rating">{t.store.sortRating}</option>
            <option value="newest">{t.store.sortNewest}</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
              <label className="text-slate-600 dark:text-slate-300">
                {t.store.maxPrice}:{' '}
                <span className="font-mono-num font-bold text-[#0A192F] dark:text-sky-300">
                  ${(Number(maxPrice) / 1_000_000).toFixed(0)}M
                </span>
              </label>
              <input
                type="range"
                min={1000000}
                max={MAX_BUDGET_SLIDER}
                step={1000000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-32 accent-[#0A192F] dark:accent-[#D4AF37]"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-slate-300 accent-[#0A192F]"
              />
              <span>{t.store.inStockOnly}</span>
            </label>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono-num text-slate-500 dark:text-slate-400">
              {listings.length} {t.store.resultsCount}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-sky-700 hover:underline dark:text-sky-400"
            >
              {t.store.resetFilters}
            </button>
          </div>
        </div>
      </div>

      {/* Fleet Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-96 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-14 text-center dark:border-slate-800 dark:bg-[#0D1A2F]">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No aircraft or vessels match your selected filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-lg bg-[#0A192F] px-5 py-2 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#081224]"
          >
            {t.store.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <ProductCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
