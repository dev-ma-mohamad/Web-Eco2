import {
  CreditCard,
  FileText,
  Heart,
  LogOut,
  Package,
  Plane,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type {
  FleetListing,
  FlightBooking,
  OrderRecord,
  TransactionRecord,
  VisaApplication,
} from '../types/index.ts';
import { ProductCard } from './ProductCard.tsx';

type AccountTab = 'profile' | 'orders' | 'visas' | 'flights' | 'wishlist' | 'transactions';

export function AccountPage() {
  const {
    t,
    firebaseUser,
    dbUser,
    authLoading,
    stripeConfigured,
    signInWithGoogle,
    logout,
    getAuthHeaders,
    refreshUserProfile,
    navigate,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<AccountTab>('profile');
  const [loading, setLoading] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [visas, setVisas] = useState<VisaApplication[]>([]);
  const [flights, setFlights] = useState<FlightBooking[]>([]);
  const [wishlist, setWishlist] = useState<FleetListing[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/account/dashboard', { headers });
      if (res.ok) {
        const data = (await res.json()) as {
          orders: OrderRecord[];
          visaApplications: VisaApplication[];
          flightBookings: FlightBooking[];
          wishlist: FleetListing[];
          transactions: TransactionRecord[];
        };
        setOrders(data.orders || []);
        setVisas(data.visaApplications || []);
        setFlights(data.flightBookings || []);
        setWishlist(data.wishlist || []);
        setTransactions(data.transactions || []);
      }
    } catch {
      showToast('Unable to load account history.', 'error');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser, getAuthHeaders, showToast]);

  useEffect(() => {
    if (dbUser) {
      setFullName(dbUser.fullName || '');
      setPhone(dbUser.phone || '');
      setCountry(dbUser.country || '');
      setPassportNumber(dbUser.passportNumber || '');
    }
  }, [dbUser]);

  useEffect(() => {
    if (firebaseUser) {
      loadDashboard();
    }
  }, [firebaseUser, loadDashboard]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/account/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ fullName, phone, country, passportNumber }),
      });
      if (!res.ok) throw new Error('Update failed');
      await refreshUserProfile();
      showToast('Profile information saved.', 'success');
    } catch {
      showToast('Unable to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePayWithStripe = async (entityType: 'order' | 'visa' | 'flight', entityId: number) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/payments/stripe-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ entityType, entityId }),
      });
      const data = (await res.json()) as { checkoutUrl?: string; error?: string };
      if (!res.ok || !data.checkoutUrl) {
        showToast(data.error || 'Stripe checkout unavailable.', 'error');
        return;
      }
      window.location.href = data.checkoutUrl;
    } catch {
      showToast('Unable to initiate Stripe payment.', 'error');
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-900" />
      </div>
    );
  }

  if (!firebaseUser) {
    let guestFlights: FlightBooking[] = [];
    try {
      const raw = window.localStorage.getItem('ttm_guest_flight_bookings');
      guestFlights = raw ? (JSON.parse(raw) as FlightBooking[]) : [];
    } catch {
      guestFlights = [];
    }

    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 space-y-8">
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0D1A2F]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#0A192F] text-[#D4AF37]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display mt-5 text-2xl font-bold text-[#0A192F] dark:text-white">
            {t.account.signInHeading}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t.account.signInSub}
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg bg-[#0A192F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#132C50] transition-colors dark:bg-[#D4AF37] dark:text-[#081224]"
          >
            <span>{t.account.googleSignIn}</span>
          </button>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Authentication, multi-factor verification, and password recovery are secured directly through Google OAuth &amp; Firebase Identity.
          </p>
        </div>

        {guestFlights.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1A2F]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0A192F] dark:text-white">
                Saved Flight Reservations ({guestFlights.length})
              </h2>
              <button
                type="button"
                onClick={() => navigate('flights')}
                className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
              >
                Book Another Flight
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {guestFlights.map((b) => (
                <div
                  key={b.bookingRef}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center dark:border-slate-800"
                >
                  <div>
                    <div className="font-mono-num text-xs font-bold text-sky-700 dark:text-sky-400">
                      {b.bookingRef}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {b.originCity} ({b.originCode}) → {b.destinationCity} ({b.destinationCode})
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {b.airlineName} {b.flightNumber} · {b.departureDate} · {b.cabinClass}
                    </div>
                  </div>
                  <div className="text-start sm:text-end">
                    <div className="font-mono-num text-base font-bold text-[#0A192F] dark:text-[#D4AF37]">
                      ${b.totalPrice.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{b.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center dark:border-slate-800">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            {dbUser?.role === 'admin' ? 'Administrator Account' : 'Verified Client Account'}
          </div>
          <h1 className="font-display mt-1 text-2xl font-bold text-[#0A192F] sm:text-3xl dark:text-white">
            {dbUser?.fullName || firebaseUser.email}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{firebaseUser.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {dbUser?.role === 'admin' && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="rounded-lg bg-[#0A192F] px-4 py-2 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#081224]"
            >
              Open Admin Console
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.account.signOut}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['profile', t.account.profileTab, User],
            ['orders', `${t.account.ordersTab} (${orders.length})`, Package],
            ['visas', `${t.account.visasTab} (${visas.length})`, FileText],
            ['flights', `${t.account.flightsTab} (${flights.length})`, Plane],
            ['wishlist', `${t.account.wishlistTab} (${wishlist.length})`, Heart],
            ['transactions', `${t.account.transactionsTab} (${transactions.length})`, CreditCard],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === id
                ? 'bg-[#0A192F] text-white dark:bg-sky-500 dark:text-slate-950'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {loading && (
        <div className="h-48 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-900" />
      )}

      {/* Profile Tab */}
      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1A2F]"
        >
          <h2 className="font-display text-lg font-bold text-[#0A192F] dark:text-white">
            Personal &amp; Travel Identity Details
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Full Legal Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+33 6 12 34 56 78"
                className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Country / Nationality
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Passport Number (Pre-fill for Visas/Flights)
              </label>
              <input
                type="text"
                value={passportNumber}
                onChange={(e) => setPassportNumber(e.target.value)}
                className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm uppercase text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-lg bg-[#0A192F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#132C50] dark:bg-[#D4AF37] dark:text-[#081224]"
          >
            {savingProfile ? 'Saving...' : t.account.saveProfile}
          </button>
        </form>
      )}

      {/* Fleet Acquisition Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0D1A2F]">
              <p className="text-sm text-slate-500">No aircraft or boat acquisitions submitted yet.</p>
              <button
                type="button"
                onClick={() => navigate('fleet')}
                className="mt-4 rounded-lg bg-[#0A192F] px-4 py-2 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#081224]"
              >
                {t.hero.ctaFleet}
              </button>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1A2F]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <div className="font-mono-num text-sm font-bold text-[#0A192F] dark:text-white">
                      {order.orderNumber}
                    </div>
                    <div className="text-xs text-slate-500">
                      {order.city}, {order.country} · {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-end text-xs">
                      <div className="font-semibold text-sky-700 dark:text-sky-400">
                        {order.orderStatus}
                      </div>
                      <div className="text-slate-500">{order.paymentStatus}</div>
                    </div>
                    <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                      ${order.totalAmount.toLocaleString()}
                    </div>
                    {stripeConfigured &&
                      !order.paymentStatus.includes('Paid') &&
                      order.paymentMethod !== 'cod' && (
                        <button
                          type="button"
                          onClick={() => handlePayWithStripe('order', order.id)}
                          className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Pay via Stripe
                        </button>
                      )}
                  </div>
                </div>
                <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>
                        {item.quantity} × {item.manufacturer} {item.name}
                      </span>
                      <span className="font-mono-num">
                        ${(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Visas Tab */}
      {tab === 'visas' && (
        <div className="space-y-4">
          {visas.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0D1A2F]">
              <p className="text-sm text-slate-500">No visa applications submitted yet.</p>
              <button
                type="button"
                onClick={() => navigate('visas')}
                className="mt-4 rounded-lg bg-[#0A192F] px-4 py-2 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#081224]"
              >
                Explore Visa Services
              </button>
            </div>
          ) : (
            visas.map((v) => (
              <div
                key={v.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0D1A2F]"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num text-sm font-bold text-[#0A192F] dark:text-white">
                      {v.referenceCode}
                    </span>
                    <span className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {v.status}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                    {v.countryName} · {v.visaType} · Applicant: {v.applicantName}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Travel Date: {v.travelDate} · Documents attached: {v.documents.length}
                  </div>
                  {v.adminNotes && (
                    <div className="mt-1 text-xs text-amber-700 dark:text-amber-300">
                      Officer Note: {v.adminNotes}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-end">
                    <div className="font-mono-num text-base font-bold text-slate-900 dark:text-white">
                      ${v.serviceFee}
                    </div>
                    <div className="text-xs text-slate-500">{v.paymentStatus}</div>
                  </div>
                  {stripeConfigured && !v.paymentStatus.includes('Paid') && (
                    <button
                      type="button"
                      onClick={() => handlePayWithStripe('visa', v.id)}
                      className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Pay Fee
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Flights Tab */}
      {tab === 'flights' && (
        <div className="space-y-4">
          {flights.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0D1A2F]">
              <p className="text-sm text-slate-500">No flight reservation requests recorded.</p>
              <button
                type="button"
                onClick={() => navigate('flights')}
                className="mt-4 rounded-lg bg-[#0A192F] px-4 py-2 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#081224]"
              >
                Search Flights
              </button>
            </div>
          ) : (
            flights.map((f) => (
              <div
                key={f.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0D1A2F]"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num text-sm font-bold text-[#0A192F] dark:text-white">
                      {f.bookingRef}
                    </span>
                    <span className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                      {f.status}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                    {f.airlineName} ({f.flightNumber}) · {f.originCity} ({f.originCode}) →{' '}
                    {f.destinationCity} ({f.destinationCode})
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {f.departureDate} · {f.departureTime}–{f.arrivalTime} · {f.cabinClass} ·{' '}
                    {f.passengersCount} passenger(s)
                  </div>
                </div>
                <div className="text-end">
                  <div className="font-mono-num text-lg font-bold text-slate-900 dark:text-white">
                    ${f.totalPrice.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500">
                    {f.isDemoQuote ? 'Demo Reference Fare' : f.paymentStatus}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Saved Fleet Tab */}
      {tab === 'wishlist' && (
        <div>
          {wishlist.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0D1A2F]">
              <p className="text-sm text-slate-500">No saved aircraft or boats in your shortlist.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {wishlist.map((item) => (
                <ProductCard key={item.id} listing={item} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Transactions Tab */}
      {tab === 'transactions' && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1A2F]">
          <table className="w-full text-start text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">Transaction Ref</th>
                <th className="px-4 py-3 text-start font-semibold">Entity</th>
                <th className="px-4 py-3 text-start font-semibold">Provider</th>
                <th className="px-4 py-3 text-start font-semibold">Status</th>
                <th className="px-4 py-3 text-end font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {transactions.map((txn) => (
                <tr key={txn.id}>
                  <td className="font-mono-num px-4 py-3 font-semibold text-slate-900 dark:text-white">
                    {txn.transactionRef}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {txn.entityType.toUpperCase()} · {txn.entityRef}
                  </td>
                  <td className="px-4 py-3 uppercase text-slate-600 dark:text-slate-300">
                    {txn.provider}
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-200">{txn.status}</td>
                  <td className="font-mono-num px-4 py-3 text-end font-semibold text-slate-900 dark:text-white">
                    ${txn.amount.toLocaleString()} {txn.currency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
