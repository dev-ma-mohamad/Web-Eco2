import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Info,
  Luggage,
  Plane,
  Printer,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { searchDemoFlights } from '../lib/flights.ts';
import type { FlightBooking, FlightOffer, FlightPassenger } from '../types/index.ts';

const CABIN_IMG = '/src/assets/images/flight_business_cabin_1796397143049.jpg';
const GUEST_BOOKINGS_KEY = 'ttm_guest_flight_bookings';

function loadSavedGuestBookings(): FlightBooking[] {
  try {
    const raw = window.localStorage.getItem(GUEST_BOOKINGS_KEY);
    return raw ? (JSON.parse(raw) as FlightBooking[]) : [];
  } catch {
    return [];
  }
}

function saveGuestBooking(booking: FlightBooking) {
  try {
    const existing = loadSavedGuestBookings().filter(
      (b) => b.bookingRef !== booking.bookingRef,
    );
    window.localStorage.setItem(
      GUEST_BOOKINGS_KEY,
      JSON.stringify([booking, ...existing].slice(0, 20)),
    );
  } catch {
    // Ignore storage quota errors
  }
}

function generateLocalBookingRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `TTM-FLT-${suffix}`;
}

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
  const [contactEmail, setContactEmail] = useState(dbUser?.email || '');
  const [passengerForm, setPassengerForm] = useState<FlightPassenger[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<FlightBooking | null>(null);
  const [savedBookings, setSavedBookings] = useState<FlightBooking[]>(() =>
    typeof window !== 'undefined' ? loadSavedGuestBookings() : [],
  );

  useEffect(() => {
    if (dbUser?.email && !contactEmail) {
      setContactEmail(dbUser.email);
    }
  }, [dbUser, contactEmail]);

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
      if (!res.ok) throw new Error('Flight search fallback');
      const data = (await res.json()) as { offers?: FlightOffer[]; notice?: string };
      setOffers(data.offers || []);
      setNotice(data.notice || '');
    } catch {
      const local = searchDemoFlights({
        origin,
        destination,
        departureDate,
        returnDate,
        passengers: passengersCount,
        cabinClass,
      });
      setOffers(local.offers);
      setNotice(local.notice);
    } finally {
      setLoading(false);
    }
  }, [origin, destination, departureDate, returnDate, passengersCount, cabinClass]);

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

    const cleanPassengers = passengerForm.map((p) => ({
      fullName: p.fullName.trim(),
      passportNumber: p.passportNumber.trim().toUpperCase(),
      nationality: p.nationality.trim() || 'International',
      dateOfBirth: p.dateOfBirth || '1990-01-01',
    }));

    if (cleanPassengers.some((p) => !p.fullName || !p.passportNumber)) {
      showToast('Please enter full name and passport number for every passenger.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const headers = firebaseUser ? await getAuthHeaders() : {};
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
          contactEmail: contactEmail.trim() || dbUser?.email || '',
          passengers: cleanPassengers,
        }),
      });

      let booking: FlightBooking | null = null;
      if (res.ok) {
        const data = (await res.json()) as { booking?: FlightBooking };
        if (data.booking) {
          booking = data.booking;
        }
      }

      if (!booking) {
        booking = {
          id: Date.now(),
          bookingRef: generateLocalBookingRef(),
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
          passengersCount: cleanPassengers.length,
          passengers: cleanPassengers,
          totalPrice: selectedOffer.pricePerPassenger * cleanPassengers.length,
          isDemoQuote: selectedOffer.isDemoQuote,
          status: 'Demo Reservation — Pending Authorized Ticketing',
          paymentStatus: 'Pending Payment',
          createdAt: new Date().toISOString(),
        };
      }

      saveGuestBooking(booking);
      setSavedBookings(loadSavedGuestBookings());
      setConfirmedBooking(booking);
      setSelectedOffer(null);
      showToast(`Reservation ${booking.bookingRef} recorded.`, 'success');
    } catch {
      const localBooking: FlightBooking = {
        id: Date.now(),
        bookingRef: generateLocalBookingRef(),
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
        passengersCount: cleanPassengers.length,
        passengers: cleanPassengers,
        totalPrice: selectedOffer.pricePerPassenger * cleanPassengers.length,
        isDemoQuote: selectedOffer.isDemoQuote,
        status: 'Demo Reservation — Pending Authorized Ticketing',
        paymentStatus: 'Pending Payment',
        createdAt: new Date().toISOString(),
      };
      saveGuestBooking(localBooking);
      setSavedBookings(loadSavedGuestBookings());
      setConfirmedBooking(localBooking);
      setSelectedOffer(null);
      showToast(`Reservation ${localBooking.bookingRef} recorded.`, 'success');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyRef = (refCode: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(refCode).catch(() => {});
      showToast(`Reference ${refCode} copied.`, 'info');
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

      {/* Confirmation Ticket Summary */}
      {confirmedBooking && (
        <div className="rounded-2xl border border-emerald-300/70 bg-white p-6 sm:p-8 dark:border-emerald-800/60 dark:bg-[#0D1A2F]">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start dark:border-slate-800">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {confirmedBooking.status}
                </div>
                <h2 className="font-display mt-1 text-2xl font-bold text-[#0A192F] dark:text-white">
                  Booking Reference:{' '}
                  <span className="font-mono-num">{confirmedBooking.bookingRef}</span>
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {confirmedBooking.airlineName} ({confirmedBooking.flightNumber}) ·{' '}
                  {confirmedBooking.originCity} ({confirmedBooking.originCode}) →{' '}
                  {confirmedBooking.destinationCity} ({confirmedBooking.destinationCode})
                </p>
              </div>
            </div>

            <div className="text-start sm:text-end">
              <div className="text-xs text-slate-500 dark:text-slate-400">Reference Fare</div>
              <div className="font-mono-num text-2xl font-bold text-[#0A192F] dark:text-[#D4AF37]">
                ${confirmedBooking.totalPrice.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {confirmedBooking.passengersCount} Passenger(s) · {confirmedBooking.cabinClass}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
              <div className="text-slate-500 dark:text-slate-400">Departure</div>
              <div className="font-mono-num mt-1 font-semibold text-slate-900 dark:text-white">
                {confirmedBooking.departureDate} · {confirmedBooking.departureTime}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
              <div className="text-slate-500 dark:text-slate-400">Arrival &amp; Duration</div>
              <div className="font-mono-num mt-1 font-semibold text-slate-900 dark:text-white">
                {confirmedBooking.arrivalTime} · {confirmedBooking.duration}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900">
              <div className="text-slate-500 dark:text-slate-400">Lead Passenger</div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-white">
                {confirmedBooking.passengers[0]?.fullName} (
                {confirmedBooking.passengers[0]?.passportNumber})
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Demo Reservation Note: This booking request is saved for review and awaits authorized airline GDS ticketing issuance before final payment.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleCopyRef(confirmedBooking.bookingRef)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Reference</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Receipt</span>
            </button>
            {firebaseUser && (
              <button
                type="button"
                onClick={() => navigate('account')}
                className="rounded-lg bg-[#0A192F] px-5 py-2 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#081224]"
              >
                Manage in My Account
              </button>
            )}
            <button
              type="button"
              onClick={() => setConfirmedBooking(null)}
              className="rounded-lg bg-sky-600 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950"
            >
              Search Another Route
            </button>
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

          {/* Passenger & Contact Form */}
          <form
            onSubmit={handleSubmitBooking}
            className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-[#0D1A2F]"
          >
            <h3 className="font-display text-xl font-bold text-[#0A192F] dark:text-white">
              {t.flights.passengerDetails}
            </h3>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                Contact Email (for itinerary &amp; reference confirmation)
              </label>
              <input
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="traveler@example.com"
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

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
                      placeholder="Karim Benali"
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 dark:text-slate-400">
                      Passport / ID Number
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
                      placeholder="AB1234567"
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
                      placeholder="Morocco"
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

      {/* Recent Flight Reservations Saved on This Device */}
      {savedBookings.length > 0 && !confirmedBooking && (
        <section className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-[#0A192F] dark:text-white">
            Your Recent Flight Reservations ({savedBookings.length})
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {savedBookings.slice(0, 4).map((b) => (
              <div
                key={b.bookingRef}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1A2F]"
              >
                <div>
                  <div className="font-mono-num text-xs font-bold text-sky-700 dark:text-sky-400">
                    {b.bookingRef}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                    {b.originCity} ({b.originCode}) → {b.destinationCity} ({b.destinationCode})
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {b.airlineName} {b.flightNumber} · {b.departureDate} · {b.cabinClass}
                  </div>
                </div>
                <div className="text-end shrink-0">
                  <div className="font-mono-num text-base font-bold text-[#0A192F] dark:text-[#D4AF37]">
                    ${b.totalPrice.toLocaleString()}
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(b)}
                    className="mt-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
                  >
                    View Ticket
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
