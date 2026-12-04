import {
  Anchor,
  BarChart3,
  Edit3,
  FileCheck2,
  Package,
  Plane,
  Plus,
  ShieldAlert,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import type {
  DiscountCodeRecord,
  FleetListing,
  FlightBooking,
  OrderRecord,
  TransactionRecord,
  UserProfile,
  VisaApplication,
} from '../types/index.ts';

type AdminTab =
  | 'analytics'
  | 'fleet'
  | 'visas'
  | 'flights'
  | 'orders'
  | 'customers'
  | 'discounts';

interface AdminOverviewData {
  stats: {
    totalRevenue: number;
    totalFleetSales: number;
    totalVisaFees: number;
    totalFlightValue: number;
    fleetCount: number;
    aircraftCount: number;
    boatCount: number;
    orderCount: number;
    visaCount: number;
    flightCount: number;
    userCount: number;
  };
  fleet: FleetListing[];
  orders: OrderRecord[];
  visaApplications: VisaApplication[];
  flightBookings: FlightBooking[];
  users: UserProfile[];
  discountCodes: DiscountCodeRecord[];
  transactions: TransactionRecord[];
}

const AIRCRAFT_CATS = ['Private Jets', 'Commercial & Regional', 'Turboprops'];
const BOAT_CATS = ['Motor Yachts', 'Catamarans', 'Sport Boats'];

export function AdminDashboardPage() {
  const { dbUser, getAuthHeaders, navigate, showToast } = useApp();
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [fleetSearch, setFleetSearch] = useState('');

  // Add / Edit Aircraft & Boat Modal
  const [fleetModalOpen, setFleetModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<FleetListing | null>(null);
  const [formDomain, setFormDomain] = useState<'Aircraft' | 'Boats'>('Aircraft');
  const [formName, setFormName] = useState('');
  const [formManufacturer, setFormManufacturer] = useState('Gulfstream');
  const [formCategory, setFormCategory] = useState('Private Jets');
  const [formPrice, setFormPrice] = useState('18500000');
  const [formOrigPrice, setFormOrigPrice] = useState('19900000');
  const [formStock, setFormStock] = useState('2');
  const [formEngines, setFormEngines] = useState('2× Honeywell HTF7500E');
  const [formRange, setFormRange] = useState('4,018 nm');
  const [formCapacity, setFormCapacity] = useState('10 Passengers');
  const [formSpeed, setFormSpeed] = useState('466 kt');
  const [formDimensions, setFormDimensions] = useState('21.5m Wingspan');
  const [formYear, setFormYear] = useState('2025');
  const [formDesc, setFormDesc] = useState('');
  const [formFeatured, setFormFeatured] = useState(false);

  // Discount Form
  const [newCode, setNewCode] = useState('');
  const [newCodeDesc, setNewCodeDesc] = useState('');
  const [newCodePct, setNewCodePct] = useState('10');
  const [newCodeMin, setNewCodeMin] = useState('100000');

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/overview', { headers });
      if (!res.ok) throw new Error('Forbidden');
      const json = (await res.json()) as AdminOverviewData;
      setData(json);
    } catch {
      showToast('Administrator access verification failed.', 'error');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders, showToast]);

  useEffect(() => {
    if (dbUser?.role === 'admin') {
      loadAdminData();
    } else {
      setLoading(false);
    }
  }, [dbUser, loadAdminData]);

  if (!dbUser || dbUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0D1A2F]">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
          <h1 className="font-display mt-4 text-xl font-bold text-slate-900 dark:text-white">
            Administrator Authorization Required
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            This management console is restricted to accounts with verified administrator privileges.
          </p>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="mt-6 rounded-lg bg-[#0A192F] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  const handleDomainSwitch = (nextDomain: 'Aircraft' | 'Boats') => {
    setFormDomain(nextDomain);
    if (nextDomain === 'Aircraft') {
      setFormCategory('Private Jets');
      setFormManufacturer('Gulfstream');
    } else {
      setFormCategory('Motor Yachts');
      setFormManufacturer('Azimut');
    }
  };

  const openNewListing = () => {
    setEditingListing(null);
    setFormDomain('Aircraft');
    setFormName('');
    setFormManufacturer('Gulfstream');
    setFormCategory('Private Jets');
    setFormPrice('18500000');
    setFormOrigPrice('19900000');
    setFormStock('2');
    setFormEngines('2× Rolls-Royce BR725');
    setFormRange('4,500 nm');
    setFormCapacity('12 Passengers');
    setFormSpeed('485 kt');
    setFormDimensions('26.3m Wingspan');
    setFormYear('2025');
    setFormDesc('Logbook-verified aircraft or maritime vessel ready for survey and escrow transfer.');
    setFormFeatured(false);
    setFleetModalOpen(true);
  };

  const openEditListing = (item: FleetListing) => {
    setEditingListing(item);
    setFormDomain(item.domain === 'Boats' ? 'Boats' : 'Aircraft');
    setFormName(item.name);
    setFormManufacturer(item.manufacturer);
    setFormCategory(item.category);
    setFormPrice(String(item.price));
    setFormOrigPrice(String(item.originalPrice));
    setFormStock(String(item.stock));
    setFormEngines(item.engines);
    setFormRange(item.rangeNm);
    setFormCapacity(item.capacity);
    setFormSpeed(item.speed);
    setFormDimensions(item.lengthOrWingspan);
    setFormYear(String(item.yearBuilt));
    setFormDesc(item.description);
    setFormFeatured(item.featured);
    setFleetModalOpen(true);
  };

  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = await getAuthHeaders();
      const payload = {
        name: formName,
        manufacturer: formManufacturer,
        domain: formDomain,
        category: formCategory,
        price: Number(formPrice),
        originalPrice: Number(formOrigPrice),
        stock: Number(formStock),
        engines: formEngines,
        rangeNm: formRange,
        capacity: formCapacity,
        speed: formSpeed,
        lengthOrWingspan: formDimensions,
        yearBuilt: Number(formYear),
        description: formDesc,
        featured: formFeatured,
      };
      const res = await fetch(
        editingListing ? `/api/admin/fleet/${editingListing.id}` : '/api/admin/fleet',
        {
          method: editingListing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json', ...headers },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) throw new Error('Save failed');
      setFleetModalOpen(false);
      showToast(
        editingListing ? 'Fleet listing updated.' : 'Aircraft/boat added to catalog.',
        'success',
      );
      await loadAdminData();
    } catch {
      showToast('Unable to save listing.', 'error');
    }
  };

  const handleDeleteListing = async (id: number) => {
    try {
      const headers = await getAuthHeaders();
      await fetch(`/api/admin/fleet/${id}`, { method: 'DELETE', headers });
      showToast('Listing removed from catalog.', 'info');
      await loadAdminData();
    } catch {
      showToast('Unable to delete listing.', 'error');
    }
  };

  const handleVisaStatus = async (id: number, status: string, adminNotes: string) => {
    try {
      const headers = await getAuthHeaders();
      await fetch(`/api/admin/visas/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ status, adminNotes }),
      });
      showToast(`Visa status updated to ${status}.`, 'success');
      await loadAdminData();
    } catch {
      showToast('Failed to update visa status.', 'error');
    }
  };

  const handleOrderStatus = async (id: number, orderStatus: string, paymentStatus: string) => {
    try {
      const headers = await getAuthHeaders();
      await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ orderStatus, paymentStatus }),
      });
      showToast('Acquisition status updated.', 'success');
      await loadAdminData();
    } catch {
      showToast('Failed to update acquisition.', 'error');
    }
  };

  const handleFlightStatus = async (id: number, status: string) => {
    try {
      const headers = await getAuthHeaders();
      await fetch(`/api/admin/flights/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ status }),
      });
      showToast('Flight booking status updated.', 'success');
      await loadAdminData();
    } catch {
      showToast('Failed to update flight booking.', 'error');
    }
  };

  const handleUserRole = async (id: number, role: string) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ role }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast(json.error || 'Role update blocked.', 'error');
        return;
      }
      showToast(`User role set to ${role}.`, 'success');
      await loadAdminData();
    } catch {
      showToast('Failed to update user role.', 'error');
    }
  };

  const handleCreateDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/discounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          code: newCode,
          description: newCodeDesc,
          discountPercent: Number(newCodePct),
          minOrderAmount: Number(newCodeMin),
        }),
      });
      if (!res.ok) throw new Error('Failed');
      setNewCode('');
      setNewCodeDesc('');
      showToast('Promo code created.', 'success');
      await loadAdminData();
    } catch {
      showToast('Unable to create discount code.', 'error');
    }
  };

  const handleToggleDiscount = async (id: number, active: boolean) => {
    try {
      const headers = await getAuthHeaders();
      await fetch(`/api/admin/discounts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ active }),
      });
      await loadAdminData();
    } catch {
      showToast('Failed to update discount.', 'error');
    }
  };

  const filteredFleet = (data?.fleet || []).filter(
    (item) =>
      !fleetSearch.trim() ||
      item.name.toLowerCase().includes(fleetSearch.toLowerCase()) ||
      item.manufacturer.toLowerCase().includes(fleetSearch.toLowerCase()) ||
      item.domain.toLowerCase().includes(fleetSearch.toLowerCase()),
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center dark:border-slate-800">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#B48A3E]">
            Operations, Fleet &amp; Mobility Control
          </div>
          <h1 className="font-display mt-1 text-2xl font-bold text-[#0A192F] sm:text-3xl dark:text-white">
            TRAVELTECH MARKET Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={openNewListing}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0A192F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#132C50] dark:bg-[#D4AF37] dark:text-[#081224]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Aircraft or Boat</span>
        </button>
      </div>

      {/* KPI Strip */}
      {data && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            ['Total Volume', `$${data.stats.totalRevenue.toLocaleString()}`],
            ['Acquisitions', String(data.stats.orderCount)],
            ['Visa Files', String(data.stats.visaCount)],
            ['Flight Requests', String(data.stats.flightCount)],
            ['Aircraft Units', String(data.stats.aircraftCount)],
            ['Boats & Yachts', String(data.stats.boatCount)],
          ].map(([label, val]) => (
            <div
              key={label}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1A2F]"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
              <div className="font-mono-num mt-1 text-xl font-bold text-[#0A192F] dark:text-white">
                {val}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['analytics', 'Analytics', BarChart3],
            ['fleet', 'Aircraft & Boats', Anchor],
            ['visas', 'Visa Applications', FileCheck2],
            ['flights', 'Flight Bookings', Plane],
            ['orders', 'Acquisitions & Escrow', Package],
            ['customers', 'Customers', Users],
            ['discounts', 'Discount Codes', Tag],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === id
                ? 'bg-[#0A192F] text-white dark:bg-sky-500 dark:text-slate-950'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {loading && (
        <div className="h-64 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-900" />
      )}

      {/* Analytics Tab */}
      {!loading && data && tab === 'analytics' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1A2F]">
            <h2 className="font-display text-base font-bold text-[#0A192F] dark:text-white">
              Fleet Distribution by Class
            </h2>
            <div className="mt-4 space-y-3">
              {[...AIRCRAFT_CATS, ...BOAT_CATS].map((cat) => {
                const count = data.fleet.filter((f) => f.category === cat).length;
                const pct = data.fleet.length
                  ? Math.round((count / data.fleet.length) * 100)
                  : 0;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {cat}
                      </span>
                      <span className="font-mono-num text-slate-500">
                        {count} listings ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full bg-[#0A192F] dark:bg-[#D4AF37]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1A2F]">
            <h2 className="font-display text-base font-bold text-[#0A192F] dark:text-white">
              Recent Transactions
            </h2>
            {data.transactions.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500">No transactions logged yet.</p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100 text-xs dark:divide-slate-800">
                {data.transactions.slice(0, 8).map((txn) => (
                  <div key={txn.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                        {txn.transactionRef}
                      </span>
                      <span className="ms-2 text-slate-500">
                        {txn.entityType} · {txn.provider}
                      </span>
                    </div>
                    <div className="font-mono-num font-bold text-[#0A192F] dark:text-[#D4AF37]">
                      ${txn.amount.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fleet Tab */}
      {!loading && data && tab === 'fleet' && (
        <div className="space-y-4">
          <input
            type="text"
            value={fleetSearch}
            onChange={(e) => setFleetSearch(e.target.value)}
            placeholder="Filter fleet by aircraft, boat, builder, or domain..."
            className="w-full max-w-sm rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1A2F]">
            <table className="w-full text-start text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 text-start">Asset</th>
                  <th className="px-4 py-3 text-start">Domain · Builder · Class</th>
                  <th className="px-4 py-3 text-end">Price</th>
                  <th className="px-4 py-3 text-end">Slots</th>
                  <th className="px-4 py-3 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredFleet.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      {item.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {item.domain} · {item.manufacturer} · {item.category}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-end font-semibold text-slate-900 dark:text-white">
                      ${item.price.toLocaleString()}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-end text-slate-700 dark:text-slate-300">
                      {item.stock}
                    </td>
                    <td className="px-4 py-3 text-end">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditListing(item)}
                          className="rounded p-1.5 text-sky-700 hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-slate-800"
                          aria-label="Edit listing"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteListing(item.id)}
                          className="rounded p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800"
                          aria-label="Delete listing"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Visas Tab */}
      {!loading && data && tab === 'visas' && (
        <div className="space-y-4">
          {data.visaApplications.length === 0 ? (
            <p className="text-sm text-slate-500">No visa applications submitted yet.</p>
          ) : (
            data.visaApplications.map((v) => (
              <div
                key={v.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center dark:border-slate-800 dark:bg-[#0D1A2F]"
              >
                <div>
                  <div className="font-mono-num text-sm font-bold text-[#0A192F] dark:text-white">
                    {v.referenceCode} · {v.countryName} ({v.visaType})
                  </div>
                  <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {v.applicantName} ({v.applicantEmail}) · Passport: {v.passportNumber} · Docs: {v.documents.length}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={v.status}
                    onChange={(e) => handleVisaStatus(v.id, e.target.value, v.adminNotes)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="More Documents Required">More Documents Required</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Flights Tab */}
      {!loading && data && tab === 'flights' && (
        <div className="space-y-4">
          {data.flightBookings.length === 0 ? (
            <p className="text-sm text-slate-500">No flight bookings recorded yet.</p>
          ) : (
            data.flightBookings.map((f) => (
              <div
                key={f.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0D1A2F]"
              >
                <div>
                  <div className="font-mono-num text-sm font-bold text-[#0A192F] dark:text-white">
                    {f.bookingRef} · {f.airlineName} ({f.flightNumber})
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {f.originCode} → {f.destinationCode} · {f.departureDate} · {f.passengersCount} pax · ${f.totalPrice}
                  </div>
                </div>
                <select
                  value={f.status}
                  onChange={(e) => handleFlightStatus(f.id, e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="Demo Reservation — Pending Authorized Ticketing">
                    Demo Reservation — Pending Authorized Ticketing
                  </option>
                  <option value="Confirmed — Itinerary Issued">Confirmed — Itinerary Issued</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {/* Acquisitions / Orders Tab */}
      {!loading && data && tab === 'orders' && (
        <div className="space-y-4">
          {data.orders.length === 0 ? (
            <p className="text-sm text-slate-500">No aircraft or boat acquisition orders placed yet.</p>
          ) : (
            data.orders.map((o) => (
              <div
                key={o.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center dark:border-slate-800 dark:bg-[#0D1A2F]"
              >
                <div>
                  <div className="font-mono-num text-sm font-bold text-[#0A192F] dark:text-white">
                    {o.orderNumber} · ${o.totalAmount.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {o.customerName} ({o.customerEmail}) · {o.city}, {o.country} · {o.paymentMethod.toUpperCase()}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={o.orderStatus}
                    onChange={(e) => handleOrderStatus(o.id, e.target.value, o.paymentStatus)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="Pending Escrow / Payment Verification">Pending Escrow / Payment Verification</option>
                    <option value="Confirmed — Pre-Delivery Inspection Scheduled">Confirmed — Pre-Delivery Inspection Scheduled</option>
                    <option value="Confirmed — Preparing Handover">Confirmed — Preparing Handover</option>
                    <option value="Ferry / Delivery In Progress">Ferry / Delivery In Progress</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Customers Tab */}
      {!loading && data && tab === 'customers' && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D1A2F]">
          <table className="w-full text-start text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 text-start">Name</th>
                <th className="px-4 py-3 text-start">Email</th>
                <th className="px-4 py-3 text-start">Country</th>
                <th className="px-4 py-3 text-end">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                    {u.fullName || '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {u.country || '—'}
                  </td>
                  <td className="px-4 py-3 text-end">
                    <select
                      value={u.role}
                      onChange={(e) => handleUserRole(u.id, e.target.value)}
                      className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      <option value="customer">customer</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Discounts Tab */}
      {!loading && data && tab === 'discounts' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateDiscount}
            className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-[#0D1A2F]"
          >
            <h2 className="font-display text-base font-bold text-[#0A192F] dark:text-white">
              Create Brokerage Rebate Code
            </h2>
            <input
              type="text"
              required
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="JETVIP5"
              className="font-mono-num w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm uppercase dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <input
              type="text"
              required
              value={newCodeDesc}
              onChange={(e) => setNewCodeDesc(e.target.value)}
              placeholder="5% Fleet Delivery Credit"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                max={80}
                value={newCodePct}
                onChange={(e) => setNewCodePct(e.target.value)}
                placeholder="% Off"
                className="font-mono-num w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="number"
                min={0}
                value={newCodeMin}
                onChange={(e) => setNewCodeMin(e.target.value)}
                placeholder="Min $"
                className="font-mono-num w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-[#0A192F] py-2.5 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#081224]"
            >
              Save Discount Code
            </button>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {data.discountCodes.map((dc) => (
              <div
                key={dc.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1A2F]"
              >
                <div>
                  <div className="font-mono-num text-sm font-bold text-[#0A192F] dark:text-[#D4AF37]">
                    {dc.code} (-{dc.discountPercent}%)
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {dc.description} · Min ${dc.minOrderAmount.toLocaleString()} · Used {dc.usedCount}/{dc.maxUses}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleDiscount(dc.id, !dc.active)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    dc.active
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                  }`}
                >
                  {dc.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Aircraft or Boat Modal */}
      {fleetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setFleetModalOpen(false)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#0B172B]">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <h2 className="font-display text-lg font-bold text-[#0A192F] dark:text-white">
                {editingListing ? 'Edit Aircraft / Boat Listing' : 'Add New Aircraft or Boat'}
              </h2>
              <button
                type="button"
                onClick={() => setFleetModalOpen(false)}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveListing} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={formDomain}
                  onChange={(e) => handleDomainSwitch(e.target.value as 'Aircraft' | 'Boats')}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="Aircraft">Aircraft (Planes)</option>
                  <option value="Boats">Boats &amp; Yachts</option>
                </select>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {(formDomain === 'Aircraft' ? AIRCRAFT_CATS : BOAT_CATS).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Model Name (e.g. Gulfstream G650ER or Azimut Grande)"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  required
                  value={formManufacturer}
                  onChange={(e) => setFormManufacturer(e.target.value)}
                  placeholder="Manufacturer / Shipyard"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  required
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  placeholder="Sale Price USD"
                  className="font-mono-num rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  required
                  value={formOrigPrice}
                  onChange={(e) => setFormOrigPrice(e.target.value)}
                  placeholder="Original Valuation USD"
                  className="font-mono-num rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  required
                  value={formStock}
                  onChange={(e) => setFormStock(e.target.value)}
                  placeholder="Available Slots"
                  className="font-mono-num rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  required
                  value={formYear}
                  onChange={(e) => setFormYear(e.target.value)}
                  placeholder="Year Built"
                  className="font-mono-num rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  required
                  value={formEngines}
                  onChange={(e) => setFormEngines(e.target.value)}
                  placeholder="Engines / Propulsion"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  required
                  value={formRange}
                  onChange={(e) => setFormRange(e.target.value)}
                  placeholder="Range (e.g. 4,500 nm)"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  required
                  value={formCapacity}
                  onChange={(e) => setFormCapacity(e.target.value)}
                  placeholder="Passenger / Guest Capacity"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  required
                  value={formSpeed}
                  onChange={(e) => setFormSpeed(e.target.value)}
                  placeholder="Cruise / Max Speed"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  required
                  value={formDimensions}
                  onChange={(e) => setFormDimensions(e.target.value)}
                  placeholder="LOA / Wingspan Dimensions"
                  className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Description & logbook highlights"
                  className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={formFeatured}
                  onChange={(e) => setFormFeatured(e.target.checked)}
                />
                <span>Feature on Homepage</span>
              </label>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFleetModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0A192F] px-5 py-2 text-xs font-semibold text-white dark:bg-[#D4AF37] dark:text-[#081224]"
                >
                  Save Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
