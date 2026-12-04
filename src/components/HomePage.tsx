import { Anchor, ArrowRight, CheckCircle2, FileCheck2, Plane, ShieldAlert, Tag } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { FALLBACK_FLEET_LISTINGS, FALLBACK_VISA_SERVICES } from '../data/catalog.ts';
import type { FleetListing, VisaService } from '../types/index.ts';
import { ProductCard } from './ProductCard.tsx';

const HERO_IMG = '/src/assets/images/hero_aviation_maritime_1796397882930.jpg';
const VISA_IMG = '/src/assets/images/visa_global_passport_1796397143181.jpg';

const DESTINATIONS = [
  { city: 'Paris', code: 'CDG', country: 'France (Schengen)', visaNote: '10–15 Days' },
  { city: 'Dubai', code: 'DXB', country: 'United Arab Emirates', visaNote: '3–5 Days' },
  { city: 'London', code: 'LHR', country: 'United Kingdom', visaNote: '15 Days' },
  { city: 'Montreal', code: 'YUL', country: 'Canada', visaNote: '20–35 Days' },
  { city: 'Tokyo', code: 'HND', country: 'Japan', visaNote: '5–8 Days' },
  { city: 'Singapore', code: 'SIN', country: 'Singapore', visaNote: '3–5 Days' },
];

const TESTIMONIALS = [
  {
    name: 'Captain Henri Delacroix',
    role: 'Chief Pilot · EuroJet Aviation Charter',
    quote:
      'TRAVELTECH MARKET coordinated our Farnborough Gulfstream pre-buy inspection, logbook audit, and crew Schengen business visas in one unified portal.',
    metric: 'G650ER airframe dossier & 4 crew visas cleared',
  },
  {
    name: 'Sami Al-Harbi',
    role: 'Fleet Principal · Red Sea Maritime Holdings',
    quote:
      'Acquiring our Azimut Grande 36M included full hull sea-trial telemetry, marina positioning to Dubai, and zero-friction flight schedules for our survey engineers.',
    metric: '100% escrow-verified Mediterranean delivery',
  },
  {
    name: 'Amélie Laurent',
    role: 'Charter Operations Lead · Côte d’Azur Yachting',
    quote:
      'Having both commercial flights for seasonal crew rotations and inspected Lagoon catamarans under a single international desk streamlined our summer launch.',
    metric: '2 Lagoon catamarans + 8 crew itineraries managed',
  },
];

export function HomePage() {
  const { t, lang, navigate, flightPreset, setFlightPreset, showToast } = useApp();
  const [featuredFleet, setFeaturedFleet] = useState<FleetListing[]>([]);
  const [featuredVisas, setFeaturedVisas] = useState<VisaService[]>([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const [origin, setOrigin] = useState(flightPreset.origin);
  const [destination, setDestination] = useState(flightPreset.destination);
  const [departureDate, setDepartureDate] = useState(flightPreset.departureDate);
  const [returnDate, setReturnDate] = useState(flightPreset.returnDate);
  const [passengers, setPassengers] = useState(flightPreset.passengers);
  const [cabinClass, setCabinClass] = useState<'Economy' | 'Business' | 'First Class'>(
    flightPreset.cabinClass,
  );

  useEffect(() => {
    const applyFallback = () => {
      setFeaturedFleet(FALLBACK_FLEET_LISTINGS.filter((item) => item.featured).slice(0, 6));
      setFeaturedVisas(FALLBACK_VISA_SERVICES.slice(0, 8));
    };
    fetch('/api/bootstrap')
      .then((res) => {
        if (!res.ok) throw new Error('Bootstrap error');
        return res.json();
      })
      .then((data: { featuredFleet?: FleetListing[]; featuredVisas?: VisaService[] }) => {
        const fleet = data.featuredFleet || [];
        const visas = data.featuredVisas || [];
        setFeaturedFleet(
          fleet.length > 0
            ? fleet
            : FALLBACK_FLEET_LISTINGS.filter((item) => item.featured).slice(0, 6),
        );
        setFeaturedVisas(visas.length > 0 ? visas : FALLBACK_VISA_SERVICES.slice(0, 8));
      })
      .catch(applyFallback)
      .finally(() => setLoading(false));
  }, []);

  const handleFlightSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFlightPreset({
      origin,
      destination,
      departureDate,
      returnDate,
      passengers,
      cabinClass,
    });
    navigate('flights');
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail, language: lang }),
      });
      const data = (await res.json()) as { subscribed?: boolean; error?: string };
      if (!res.ok) {
        showToast(data.error || 'Subscription failed.', 'error');
        return;
      }
      setSubscribed(true);
      setNewsletterEmail('');
      showToast(t.sections.subscribedSuccess, 'success');
    } catch {
      showToast('Unable to subscribe right now.', 'error');
    }
  };

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Architectural Hero + Integrated Flight Search Strip */}
      <section className="relative overflow-hidden bg-[#0A192F] text-white">
        <div className="absolute inset-0">
          <img
            src={HERO_IMG}
            alt="Private business jet on coastal apron beside luxury marina yacht"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071326]/95 via-[#0A192F]/85 to-[#0A192F]/50" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="max-w-2xl"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
              {t.hero.kicker}
            </p>
            <h1 className="font-display text-balance mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
              {t.hero.headline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {t.hero.subheadline}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('fleet', { domain: 'Aircraft' })}
                className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#081224] hover:bg-[#E2BE4C] transition-colors whitespace-nowrap"
              >
                <Plane className="h-4 w-4" />
                <span>{t.store.aircraftDomain}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('fleet', { domain: 'Boats' })}
                className="inline-flex items-center gap-2 rounded-lg bg-white/15 border border-white/25 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/25 transition-colors whitespace-nowrap"
              >
                <Anchor className="h-4 w-4 text-[#D4AF37]" />
                <span>{t.store.boatsDomain}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('visas')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-transparent px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <FileCheck2 className="h-4 w-4" />
                <span>{t.hero.ctaVisas}</span>
              </button>
            </div>
          </motion.div>

          {/* Integrated Flight Search Bar */}
          <form
            onSubmit={handleFlightSearch}
            className="mt-12 rounded-xl border border-white/15 bg-white p-5 text-slate-900 shadow-xl dark:border-slate-700 dark:bg-[#0B172B] dark:text-white"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0A192F] dark:text-[#D4AF37]">
                <Plane className="h-4 w-4" />
                <span>{t.hero.flightWidgetTitle}</span>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Economy · Business · First Class
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.hero.from}
                </label>
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  required
                  placeholder="Paris"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.hero.to}
                </label>
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  required
                  placeholder="Dubai"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.hero.depart}
                </label>
                <input
                  type="date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  required
                  className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t.hero.returnLabel}
                </label>
                <input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {t.hero.passengers}
                  </label>
                  <select
                    value={passengers}
                    onChange={(e) => setPassengers(Number(e.target.value))}
                    className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {t.hero.cabin}
                  </label>
                  <select
                    value={cabinClass}
                    onChange={(e) =>
                      setCabinClass(e.target.value as 'Economy' | 'Business' | 'First Class')
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="Economy">Economy</option>
                    <option value="Business">Business</option>
                    <option value="First Class">First Class</option>
                  </select>
                </div>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#0A192F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132C50] transition-colors whitespace-nowrap dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                >
                  {t.hero.searchFlights}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* 2. Featured Aircraft & Boats Marketplace */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0A192F] sm:text-3xl dark:text-white">
              {t.sections.fleetTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              {t.sections.fleetSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('fleet', { domain: 'All' })}
            className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-900 whitespace-nowrap dark:text-sky-400 dark:hover:text-sky-300"
          >
            <span>{t.sections.browseAllFleet}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-96 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredFleet.slice(0, 6).map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>

      {/* 3. Visa Services Spotlight (Balanced 2-column stretch) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-12 dark:border-slate-800 dark:bg-[#0D1A2F]">
          <div className="lg:col-span-5">
            <img
              src={VISA_IMG}
              alt="Travel passport folio and boarding documents"
              referrerPolicy="no-referrer"
              className="h-64 w-full object-cover lg:h-full"
            />
          </div>
          <div className="flex flex-col justify-between p-8 lg:col-span-7 lg:p-10">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0A192F] sm:text-3xl dark:text-white">
                {t.sections.visaTitle}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t.sections.visaSubtitle}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {featuredVisas.slice(0, 6).map((visa) => (
                  <button
                    key={visa.id}
                    type="button"
                    onClick={() => navigate('visas')}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-3 text-start hover:border-sky-400 transition-colors dark:border-slate-700 dark:hover:border-sky-500"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {visa.countryName}
                      </div>
                      <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {visa.visaType} · {visa.processingDays}
                      </div>
                    </div>
                    <div className="shrink-0 text-end">
                      <div className="font-mono-num text-sm font-bold text-[#0A192F] dark:text-[#D4AF37]">
                        ${visa.serviceFee + visa.governmentFee}
                      </div>
                      <div className="font-mono-num text-[10px] text-slate-400">
                        ${visa.serviceFee} + ${visa.governmentFee}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
              <div className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B48A3E]" />
                <span>
                  Visa approvals are determined strictly by sovereign embassies and government immigration authorities.
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate('visas')}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#0A192F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#132C50] transition-colors whitespace-nowrap dark:bg-[#D4AF37] dark:text-[#081224]"
              >
                <span>{t.sections.exploreVisas}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Priority Destinations & Brokerage Offers */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Destinations */}
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[#0A192F] dark:text-white">
              {t.sections.destinationsTitle}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {t.sections.destinationsSubtitle}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {DESTINATIONS.map((dest) => (
                <button
                  key={dest.code}
                  type="button"
                  onClick={() => {
                    setFlightPreset({
                      ...flightPreset,
                      destination: dest.city,
                    });
                    navigate('flights');
                  }}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-start hover:border-sky-500 transition-colors dark:border-slate-800 dark:bg-[#0D1A2F]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {dest.code}
                    </span>
                    <Plane className="h-3.5 w-3.5 text-slate-400 group-hover:text-sky-600 transition-colors" />
                  </div>
                  <div className="mt-4">
                    <div className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {dest.city}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {dest.country} · {dest.visaNote}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Special Brokerage Incentives */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-[#0A192F] dark:text-white">
              {t.sections.offersTitle}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {t.sections.offersSubtitle}
            </p>
            <div className="mt-6 space-y-3">
              {[
                {
                  code: 'WELCOME10',
                  label: '10% Commission Rebate ($100k+)',
                  note: 'Active on aircraft & boats',
                },
                {
                  code: 'FLEET5',
                  label: '5% Fleet Rebate on $5M+ Acquisitions',
                  note: 'Jets & ocean superyachts',
                },
                {
                  code: 'MARITIME8',
                  label: '8% Seasonal Yacht & Catamaran Credit',
                  note: 'Vessels over $500k',
                },
              ].map((offer) => (
                <div
                  key={offer.code}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1A2F]"
                >
                  <div className="flex items-start gap-3">
                    <Tag className="mt-0.5 h-4 w-4 shrink-0 text-[#B48A3E]" />
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {offer.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{offer.note}</div>
                    </div>
                  </div>
                  <span className="font-mono-num rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[#0A192F] dark:border-slate-700 dark:bg-slate-900 dark:text-[#D4AF37]">
                    {offer.code}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Customer Testimonials & Newsletter */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold text-[#0A192F] dark:text-white">
          {t.sections.testimonialsTitle}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.name}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1A2F]"
            >
              <div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  “{item.quote}”
                </p>
              </div>
              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{item.role}</div>
                <div className="mt-1.5 text-xs font-medium text-sky-700 dark:text-sky-400">
                  {item.metric}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Newsletter Bar */}
        <div className="mt-12 rounded-2xl border border-slate-200 bg-[#0A192F] p-8 text-white sm:p-10 dark:border-slate-800">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                {t.sections.newsletterTitle}
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">
                {t.sections.newsletterSubtitle}
              </p>
            </div>
            {subscribed ? (
              <div className="flex items-center gap-2 text-sm font-medium text-[#D4AF37]">
                <CheckCircle2 className="h-5 w-5" />
                <span>{t.sections.subscribedSuccess}</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletter} className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={t.sections.newsletterPlaceholder}
                  className="flex-1 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#D4AF37] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#081224] hover:bg-[#E2BE4C] transition-colors whitespace-nowrap"
                >
                  {t.sections.subscribe}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
