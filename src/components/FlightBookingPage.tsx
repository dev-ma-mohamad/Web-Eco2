import {
  ArrowLeft,
  CheckCircle2,
  Info,
  Luggage,
  Plane,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type { FlightBooking, FlightOffer, FlightPassenger } from '../types/index.ts';

const CABIN_IMG = '/src/assets/images/flight_business_cabin_1796397143049.jpg';

export function FlightBookingPage() {
  const {
    t,
    flightPreset,
    setFlightPreset,
    firebaseUser,
    dbUser,
    getAuthHeaders,
    navigate,
    showToast,
  } = useApp();

  const [origin, setOrigin] = useState(flightPreset.origin);
  const [destination, setDestination] = useState(flightPreset.destination);
  const [departureDate, setDepartureDate] = useState(flightPreset.departureDate);
  const [returnDate, setReturnDate] = useState(flightPreset.returnDate);
  const [passengersCount, setPassengersCount] = useState(flightPreset.passengers);
  const [cabinClass, setCabinClass] = useState<'Economy' | 'Business' | 'First Class'>(
    flightPreset.cabinClass,
  );

  const [offers, setOffers] = useState<FlightOffer[]>([]);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [stopsFilter, setStopsFilter] = useState<'all' | 'nonstop'>('all');

  const [selectedOffer, setSelectedOffer] = useState<FlightOffer | null>(null);
  const [passengerForm, setPassengerForm] = useState<FlightPassenger[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<FlightBooking | null>(null);

  const runSearch = useCallback(async () => {
    setLoading(true);
    setSelectedOffer(null);
    setConfirmedBooking(null);
    try {
      const params = new URLSearchParams({
        origin,
        destination,
        departureDate,
        returnDate,
        passengers: String(passengersCount),
        cabinClass,
      });
      const res = await fetch(`/api/flights/search?${params.toString()}`);
      const data = (await res.json()) as { offers?: FlightOffer[]; notice?: string };
      setOffers(data.offers || []);
      setNotice(data.notice || '');
    } catch {
      showToast('Unable to fetch flight schedules.', 'error');
    } finally {
      setLoading(false);
    }
  }, [origin, destination, departureDate, returnDate, passengersCount, cabinClass, showToast]);

  useEffect(() => {
    runSearch();
  }, [runSearch]);

  const handleSelectOffer = (offer: FlightOffer) => {
    setSelectedOffer(offer);
    const list: FlightPassenger[] = Array.from({ length: passengersCount }, (_, idx) => ({
      fullName: idx === 0 && dbUser?.fullName ? dbUser.fullName : '',
      passportNumber: idx === 0 && dbUser?.passportNumber ? dbUser.passportNumber : '',
      nationality: idx === 0 && dbUser?.country ? dbUser.country : '',
      dateOfBirth: '1992-05-14',
    }));
    setPassengerForm(list);
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOffer) return;
    if (!firebaseUser) {
      showToast('Please sign in to submit a flight reservation request.', 'info');
      navigate('account');
      return;
    }

    setSubmitting(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/flights/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          flightNumber: selectedOffer.flightNumber,
          airlineName: selectedOffer.airlineName,
          airlineCode: selectedOffer.airlineCode,
          originCity: selectedOffer.originCity,
          originCode: selectedOffer.originCode,
          destinationCity: selectedOffer.destinationCity,
          destinationCode: selectedOffer.destinationCode,
          departureDate: selectedOffer.departureDate,
          returnDate: selectedOffer.returnDate,
          departureTime: selectedOffer.departureTime,
          arrivalTime: selectedOffer.arrivalTime,
          duration: selectedOffer.duration,
          stops: selectedOffer.stops,
          cabinClass: selectedOffer.cabinClass,
          pricePerPassenger: selectedOffer.pricePerPassenger,
          passengers: passengerForm,
        }),
      });
      const data = (await res.json()) as { booking?: FlightBooking; error?: string };
      if (!res.ok || !data.booking) {
        showToast(data.error || 'Reservation failed.', 'error');
        return;
      }
      setConfirmedBooking(data.booking);
      setSelectedOffer(null);
      showToast(`Reservation ${data.booking.bookingRef} recorded.`, 'success');
    } catch {
      showToast('Unable to submit flight reservation.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const visibleOffers =
    stopsFilter === 'nonstop' ? offers.filter((o) => o.stops === 0) : offers;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#0A192F] sm:text-4xl dark:text-white">
          {t.flights.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {t.flights.subtitle}
        </p>
      </div>

      {/* Explicit Demo Data Disclosure */}
      <div className="flex items-start gap-3 rounded-xl border border-sky-300/70 bg-sky-50/70 p-4 text-xs leading-relaxed text-sky-950 dark:border-sky-800 dark:bg-sky-950/30 dark:text-sky-200">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
        <p>{notice || t.flights.demoBanner}</p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setFlightPreset({
            origin,
            destination,
            departureDate,
            returnDate,
            passengers: passengersCount,
            cabinClass,
          });
          runSearch();
        }}
        className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-6 dark:border-slate-800 dark:bg-[#0D1A2F]"
      >
        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t.hero.from}
          </label>
          <input
            type="text"
            required
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t.hero.to}
          </label>
          <input
            type="text"
            required
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {t.hero.depart}
          </label>
          <input
            type="date"
            required
            value={departureDate}
            onChange={(e) => setDepartureDate(e.target.value)}
            className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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
            className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t.hero.passengers}
            </label>
            <select
              value={passengersCount}
              onChange={(e) => setPassengersCount(Number(e.target.value))}
              className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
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
            className="w-full rounded-lg bg-[#0A192F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132C50] dark:bg-sky-500 dark:text-slate-950"
          >
            {t.hero.searchFlights}
          </button>
        </div>
      </form>

      {/* Confirmation State */}
      {confirmedBooking && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0D1A2F]">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div className="flex-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {confirmedBooking.status}
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold text-[#0A192F] dark:text-white">
                Reference: <span className="font-mono-num">{confirmedBooking.bookingRef}</span>
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {confirmedBooking.airlineName} ({confirmedBooking.flightNumber}) ·{' '}
                {confirmedBooking.originCity} ({confirmedBooking.originCode}) →{' '}
                {confirmedBooking.destinationCity} ({confirmedBooking.destinationCode}) ·{' '}
                {confirmedBooking.departureDate} · {confirmedBooking.cabinClass}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Demo Reservation Note: This request is saved in your account history and awaits authorized GDS ticketing confirmation.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('account')}
                  className="rounded-lg bg-[#0A192F] px-5 py-2.5 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#081224]"
                >
                  Manage in My Account
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="rounded-lg border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  Search Another Route
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected Flight Details + Passenger Manifest */}
      {selectedOffer && !confirmedBooking && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <button
              type="button"
              onClick={() => setSelectedOffer(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.flights.backToResults}</span>
            </button>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1A2F]">
              <img
                src={CABIN_IMG}
                alt="International cabin seating"
                referrerPolicy="no-referrer"
                className="aspect-video w-full object-cover"
              />
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Demo Quote · {selectedOffer.cabinClass}
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#0A192F] dark:text-white">
                      {selectedOffer.airlineName} · {selectedOffer.flightNumber}
                    </h2>
                  </div>
                  <span className="font-mono-num rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#0A192F] dark:bg-slate-800 dark:text-sky-300">
                    {selectedOffer.airlineCode}
                  </span>
                </div>

                <div className="grid grid-cols-3 items-center border-y border-slate-100 py-4 text-center dark:border-slate-800">
                  <div>
                    <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                      {selectedOffer.departureTime}
                    </div>
                    <div className="text-xs text-slate-500">{selectedOffer.originCode}</div>
                  </div>
                  <div className="text-xs text-slate-500">
                    <div className="font-mono-num">{selectedOffer.duration}</div>
                    <div>
                      {selectedOffer.stops === 0
                        ? t.flights.direct
                        : `${selectedOffer.stops} ${t.flights.stop} (${selectedOffer.stopCity})`}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                      {selectedOffer.arrivalTime}
                    </div>
                    <div className="text-xs text-slate-500">{selectedOffer.destinationCode}</div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <Plane className="h-4 w-4 text-sky-600" />
                    <span>Aircraft: {selectedOffer.aircraft}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Luggage className="h-4 w-4 text-sky-600" />
                    <span>{selectedOffer.baggage}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-sky-600" />
                    <span>{passengersCount} Passenger(s)</span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    {t.flights.totalFare}
                  </span>
                  <span className="font-mono-num text-2xl font-bold text-[#0A192F] dark:text-[#D4AF37]">
                    ${(selectedOffer.pricePerPassenger * passengersCount).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Passenger Form */}
          <form
            onSubmit={handleSubmitBooking}
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-[#0D1A2F]"
          >
            <h3 className="font-display text-xl font-bold text-[#0A192F] dark:text-white">
              {t.flights.passengerDetails}
            </h3>

            {passengerForm.map((p, idx) => (
              <div
                key={idx}
                className="space-y-3 border-b border-slate-100 pb-5 last:border-b-0 dark:border-slate-800"
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  Passenger {idx + 1}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-slate-400">
                      Full Name (matching passport)
                    </label>
                    <input
                      type="text"
                      required
                      value={p.fullName}
                      onChange={(e) => {
                        const next = [...passengerForm];
                        next[idx] = { ...next[idx], fullName: e.target.value };
                        setPassengerForm(next);
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-slate-400">
                      Passport Number
                    </label>
                    <input
                      type="text"
                      required
                      value={p.passportNumber}
                      onChange={(e) => {
                        const next = [...passengerForm];
                        next[idx] = { ...next[idx], passportNumber: e.target.value };
                        setPassengerForm(next);
                      }}
                      className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm uppercase text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-slate-400">
                      Nationality
                    </label>
                    <input
                      type="text"
                      required
                      value={p.nationality}
                      onChange={(e) => {
                        const next = [...passengerForm];
                        next[idx] = { ...next[idx], nationality: e.target.value };
                        setPassengerForm(next);
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-slate-400">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      required
                      value={p.dateOfBirth}
                      onChange={(e) => {
                        const next = [...passengerForm];
                        next[idx] = { ...next[idx], dateOfBirth: e.target.value };
                        setPassengerForm(next);
                      }}
                      className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-[#0A192F] py-3 text-sm font-semibold text-white hover:bg-[#132C50] disabled:opacity-50 dark:bg-[#D4AF37] dark:text-[#081224]"
            >
              {submitting ? 'Recording Request...' : t.flights.confirmReservation}
            </button>
          </form>
        </div>
      )}

      {/* Flight Results List */}
      {!selectedOffer && !confirmedBooking && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {visibleOffers.length} demo routes · {cabinClass}
            </p>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setStopsFilter('all')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  stopsFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                All Routes
              </button>
              <button
                type="button"
                onClick={() => setStopsFilter('nonstop')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  stopsFilter === 'nonstop'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.flights.direct}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {visibleOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="flex flex-col justify-between gap-5 rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-sky-400 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0D1A2F]"
                >
                  <div className="flex items-center gap-4">
                    <div className="font-mono-num flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#0A192F] text-sm font-bold text-[#D4AF37]">
                      {offer.airlineCode}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {offer.airlineName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {offer.flightNumber} · {offer.aircraft} · Demo Schedule
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div>
                      <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                        {offer.departureTime}
                      </div>
                      <div className="text-xs text-slate-500">{offer.originCode}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-mono-num text-xs font-medium text-slate-600 dark:text-slate-300">
                        {offer.duration}
                      </div>
                      <div className="my-1 h-px w-20 bg-slate-300 dark:bg-slate-700" />
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {offer.stops === 0
                          ? t.flights.direct
                          : `${offer.stops} ${t.flights.stop} (${offer.stopCity})`}
                      </div>
                    </div>
                    <div>
                      <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                        {offer.arrivalTime}
                      </div>
                      <div className="text-xs text-slate-500">{offer.destinationCode}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0 dark:border-slate-800">
                    <div className="text-end">
                      <div className="font-mono-num text-xl font-bold text-[#0A192F] dark:text-[#D4AF37]">
                        ${(offer.pricePerPassenger * passengersCount).toLocaleString()}
                      </div>
                      <div className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                        ${offer.pricePerPassenger} {t.flights.perPassenger}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectOffer(offer)}
                      className="rounded-lg bg-[#0A192F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#132C50] whitespace-nowrap dark:bg-sky-500 dark:text-slate-950"
                    >
                      {t.flights.selectFlight}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
