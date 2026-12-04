export interface FlightOffer {
  id: string;
  flightNumber: string;
  airlineName: string;
  airlineCode: string;
  originCity: string;
  originCode: string;
  destinationCity: string;
  destinationCode: string;
  departureDate: string;
  returnDate: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  stopCity: string | null;
  cabinClass: 'Economy' | 'Business' | 'First Class';
  pricePerPassenger: number;
  seatsAvailable: number;
  aircraft: string;
  baggage: string;
  isDemoQuote: boolean;
}

const CITY_AIRPORTS: Record<string, { city: string; code: string }> = {
  paris: { city: 'Paris', code: 'CDG' },
  london: { city: 'London', code: 'LHR' },
  dubai: { city: 'Dubai', code: 'DXB' },
  tokyo: { city: 'Tokyo', code: 'HND' },
  'new york': { city: 'New York', code: 'JFK' },
  montreal: { city: 'Montreal', code: 'YUL' },
  toronto: { city: 'Toronto', code: 'YYZ' },
  casablanca: { city: 'Casablanca', code: 'CMN' },
  istanbul: { city: 'Istanbul', code: 'IST' },
  frankfurt: { city: 'Frankfurt', code: 'FRA' },
  singapore: { city: 'Singapore', code: 'SIN' },
  doha: { city: 'Doha', code: 'DOH' },
  geneva: { city: 'Geneva', code: 'GVA' },
  madrid: { city: 'Madrid', code: 'MAD' },
};

function resolveAirport(input: string, fallbackCity: string, fallbackCode: string) {
  const trimmed = input.trim();
  if (!trimmed) return { city: fallbackCity, code: fallbackCode };
  const lower = trimmed.toLowerCase();
  for (const [key, val] of Object.entries(CITY_AIRPORTS)) {
    if (lower.includes(key) || lower === val.code.toLowerCase()) {
      return val;
    }
  }
  const code = trimmed
    .replace(/[^a-zA-Z]/g, '')
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, 'X');
  return {
    city: trimmed.charAt(0).toUpperCase() + trimmed.slice(1),
    code,
  };
}

const AIRLINES = [
  { name: 'Air France', code: 'AF', aircraft: 'Airbus A350-900', base: 540 },
  { name: 'Emirates', code: 'EK', aircraft: 'Boeing 777-300ER', base: 680 },
  { name: 'British Airways', code: 'BA', aircraft: 'Boeing 787-9 Dreamliner', base: 590 },
  { name: 'Qatar Airways', code: 'QR', aircraft: 'Airbus A350-1000', base: 650 },
  { name: 'Lufthansa', code: 'LH', aircraft: 'Airbus A340-600', base: 515 },
  { name: 'Singapore Airlines', code: 'SQ', aircraft: 'Airbus A350-900ULR', base: 720 },
];

export function searchDemoFlights(params: {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  passengers?: number;
  cabinClass?: string;
}): {
  providerMode: 'demo';
  isLiveApiConfigured: boolean;
  notice: string;
  offers: FlightOffer[];
} {
  const orig = resolveAirport(params.origin, 'Paris', 'CDG');
  const dest = resolveAirport(params.destination, 'Dubai', 'DXB');
  const cabin: 'Economy' | 'Business' | 'First Class' =
    params.cabinClass === 'Business' || params.cabinClass === 'First Class'
      ? params.cabinClass
      : 'Economy';

  const cabinMultiplier =
    cabin === 'First Class' ? 4.4 : cabin === 'Business' ? 2.55 : 1;
  const roundTripMultiplier = params.returnDate ? 1.78 : 1;
  const depDate = params.departureDate || '2026-12-20';
  const retDate = params.returnDate || '';

  const seedHash = (orig.code + dest.code + depDate)
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const schedules = [
    { dep: '07:45', arr: '15:10', dur: '7h 25m', stops: 0, stopCity: null },
    { dep: '10:20', arr: '19:45', dur: '9h 25m', stops: 1, stopCity: 'FRA' },
    { dep: '13:15', arr: '20:30', dur: '7h 15m', stops: 0, stopCity: null },
    { dep: '16:50', arr: '03:15+1', dur: '10h 25m', stops: 1, stopCity: 'DOH' },
    { dep: '21:10', arr: '04:40+1', dur: '7h 30m', stops: 0, stopCity: null },
    { dep: '23:30', arr: '09:50+1', dur: '10h 20m', stops: 1, stopCity: 'IST' },
  ];

  const offers: FlightOffer[] = AIRLINES.map((airline, idx) => {
    const sched = schedules[idx % schedules.length];
    const variance = ((seedHash + idx * 37) % 140) - 50;
    const stopDiscount = sched.stops > 0 ? 0.86 : 1;
    const pricePerPassenger = Math.max(
      240,
      Math.round((airline.base + variance) * cabinMultiplier * roundTripMultiplier * stopDiscount),
    );
    const flightNum = `${airline.code}${104 + ((seedHash + idx * 71) % 880)}`;

    return {
      id: `DEMO-${flightNum}-${idx}`,
      flightNumber: flightNum,
      airlineName: airline.name,
      airlineCode: airline.code,
      originCity: orig.city,
      originCode: orig.code,
      destinationCity: dest.city,
      destinationCode: dest.code,
      departureDate: depDate,
      returnDate: retDate,
      departureTime: sched.dep,
      arrivalTime: sched.arr,
      duration: sched.dur,
      stops: sched.stops,
      stopCity: sched.stopCity,
      cabinClass: cabin,
      pricePerPassenger,
      seatsAvailable: 3 + ((seedHash + idx) % 12),
      aircraft: airline.aircraft,
      baggage:
        cabin === 'First Class'
          ? '2 x 32kg Checked + Priority Lounge'
          : cabin === 'Business'
            ? '2 x 32kg Checked + Cabin Carry-on'
            : '1 x 23kg Checked + 8kg Carry-on',
      isDemoQuote: true,
    };
  }).sort((a, b) => a.pricePerPassenger - b.pricePerPassenger);

  return {
    providerMode: 'demo',
    isLiveApiConfigured: Boolean(process.env.FLIGHT_API_KEY),
    notice:
      'Demo flight schedules and reference fares are displayed because live airline GDS credentials (FLIGHT_API_KEY) are not configured. Reservations submitted here are logged as demo requests and are not live airline tickets.',
    offers,
  };
}
