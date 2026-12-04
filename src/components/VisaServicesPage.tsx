import {
  CheckCircle2,
  Clock,
  FileText,
  Search,
  ShieldAlert,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { FALLBACK_VISA_SERVICES } from '../data/catalog.ts';
import type { VisaApplication, VisaDocumentMeta, VisaService } from '../types/index.ts';

export function VisaServicesPage() {
  const { t, firebaseUser, dbUser, getAuthHeaders, navigate, showToast } = useApp();
  const [services, setServices] = useState<VisaService[]>([]);
  const [loading, setLoading] = useState(true);
  const [countryQuery, setCountryQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [priceSort, setPriceSort] = useState<'country' | 'fee_asc' | 'fee_desc'>('country');

  // Application Modal State
  const [activeService, setActiveService] = useState<VisaService | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  const [nationality, setNationality] = useState('');
  const [travelDate, setTravelDate] = useState('2027-01-15');
  const [purposeNotes, setPurposeNotes] = useState('');
  const [documents, setDocuments] = useState<VisaDocumentMeta[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<VisaApplication | null>(null);

  // Tracker State
  const [trackRef, setTrackRef] = useState('');
  const [trackedApp, setTrackedApp] = useState<VisaApplication | null>(null);
  const [trackError, setTrackError] = useState('');
  const [tracking, setTracking] = useState(false);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (countryQuery.trim()) params.set('country', countryQuery.trim());
    if (selectedType !== 'All') params.set('visaType', selectedType);
    if (selectedRegion !== 'All') params.set('region', selectedRegion);

    fetch(`/api/visas/services?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error('Visa fetch failed');
        return res.json();
      })
      .then((data: { items?: VisaService[] }) => {
        setServices(data.items || []);
      })
      .catch(() => {
        let local = [...FALLBACK_VISA_SERVICES];
        if (countryQuery.trim()) {
          const lower = countryQuery.trim().toLowerCase();
          local = local.filter((v) => v.countryName.toLowerCase().includes(lower));
        }
        if (selectedType !== 'All') local = local.filter((v) => v.visaType === selectedType);
        if (selectedRegion !== 'All') local = local.filter((v) => v.region === selectedRegion);
        setServices(local);
      })
      .finally(() => setLoading(false));
  }, [countryQuery, selectedType, selectedRegion]);

  const sortedServices = useMemo(() => {
    const list = [...services];
    if (priceSort === 'fee_asc') {
      list.sort(
        (a, b) => a.serviceFee + a.governmentFee - (b.serviceFee + b.governmentFee),
      );
    } else if (priceSort === 'fee_desc') {
      list.sort(
        (a, b) => b.serviceFee + b.governmentFee - (a.serviceFee + a.governmentFee),
      );
    } else {
      list.sort((a, b) => a.countryName.localeCompare(b.countryName));
    }
    return list;
  }, [services, priceSort]);

  useEffect(() => {
    if (dbUser) {
      setApplicantName((prev) => prev || dbUser.fullName || '');
      setApplicantEmail((prev) => prev || dbUser.email || '');
      setPassportNumber((prev) => prev || dbUser.passportNumber || '');
      setNationality((prev) => prev || dbUser.country || '');
    }
  }, [dbUser]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const accepted: VisaDocumentMeta[] = [];
    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        showToast(`${file.name} exceeds 5MB limit.`, 'error');
        continue;
      }
      accepted.push({
        name: file.name,
        mimeType: file.type || 'application/pdf',
        sizeBytes: file.size,
      });
    }
    setDocuments((prev) => [...prev, ...accepted].slice(0, 6));
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeService) return;
    if (!firebaseUser) {
      showToast('Please sign in first to submit a visa file.', 'info');
      navigate('account');
      return;
    }

    setSubmitting(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/visas/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          serviceId: activeService.id,
          applicantName,
          applicantEmail,
          passportNumber,
          nationality,
          travelDate,
          purposeNotes,
          documents,
        }),
      });
      const data = (await res.json()) as { application?: VisaApplication; error?: string };
      if (!res.ok || !data.application) {
        showToast(data.error || 'Submission failed.', 'error');
        return;
      }
      setSubmittedApp(data.application);
      setActiveService(null);
      setDocuments([]);
      setPurposeNotes('');
      showToast(`Visa file ${data.application.referenceCode} created.`, 'success');
    } catch {
      showToast('Unable to submit visa application.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackRef.trim()) return;
    if (!firebaseUser) {
      showToast('Sign in to look up your visa application status.', 'info');
      navigate('account');
      return;
    }

    setTracking(true);
    setTrackError('');
    setTrackedApp(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/visas/track/${encodeURIComponent(trackRef.trim())}`, {
        headers,
      });
      const data = (await res.json()) as { application?: VisaApplication; error?: string };
      if (!res.ok || !data.application) {
        setTrackError(data.error || 'Application not found.');
        return;
      }
      setTrackedApp(data.application);
    } catch {
      setTrackError('Unable to check status.');
    } finally {
      setTracking(false);
    }
  };

  const getStatusStyle = (status: string) => {
    if (status === 'Approved')
      return 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800';
    if (status === 'Rejected')
      return 'text-rose-700 bg-rose-50 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800';
    if (status === 'More Documents Required')
      return 'text-amber-800 bg-amber-50 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800';
    return 'text-sky-800 bg-sky-50 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0A192F] sm:text-4xl dark:text-white">
            {t.visas.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {t.visas.subtitle}
          </p>
        </div>

        {/* Status Tracker */}
        <form onSubmit={handleTrack} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={trackRef}
            onChange={(e) => setTrackRef(e.target.value)}
            placeholder={t.visas.trackPlaceholder}
            className="font-mono-num flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={tracking}
            className="rounded-lg bg-[#0A192F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132C50] whitespace-nowrap dark:bg-[#D4AF37] dark:text-[#081224]"
          >
            {tracking ? '...' : t.visas.trackButton}
          </button>
        </form>
      </div>

      {/* Authority Disclaimer Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-300/70 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-200">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B48A3E]" />
        <p>{t.visas.authorityBanner}</p>
      </div>

      {/* Tracked Result or Recent Submission Confirmation */}
      {(trackedApp || trackError || submittedApp) && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1A2F]">
          {trackError && <p className="text-sm text-rose-600 dark:text-rose-400">{trackError}</p>}
          {(trackedApp || submittedApp) &&
            (() => {
              const app = trackedApp || submittedApp!;
              return (
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num text-sm font-bold text-[#0A192F] dark:text-white">
                        {app.referenceCode}
                      </span>
                      <span
                        className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${getStatusStyle(app.status)}`}
                      >
                        {app.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                      {app.countryName} · {app.visaType} · {app.applicantName} · Travel Date:{' '}
                      {app.travelDate}
                    </p>
                    {app.adminNotes && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Case Officer Note: {app.adminNotes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('account')}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    View in My Account
                  </button>
                </div>
              );
            })()}
        </div>
      )}

      {/* Filter Bar */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1A2F]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={countryQuery}
              onChange={(e) => setCountryQuery(e.target.value)}
              placeholder={t.visas.searchCountry}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 ps-9 pe-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            aria-label="Visa Type"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="All">{t.visas.allTypes}</option>
            <option value="Tourist">Tourist</option>
            <option value="Business">Business</option>
            <option value="Student">Student</option>
            <option value="Transit">Transit</option>
          </select>
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            aria-label="Region"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="All">{t.visas.allRegions}</option>
            <option value="Europe">Europe</option>
            <option value="Middle East">Middle East</option>
            <option value="North America">North America</option>
            <option value="Asia">Asia</option>
            <option value="Africa">Africa</option>
            <option value="Oceania">Oceania</option>
            <option value="South America">South America</option>
          </select>
          <select
            value={priceSort}
            onChange={(e) => setPriceSort(e.target.value as 'country' | 'fee_asc' | 'fee_desc')}
            aria-label="Sort Visas"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="country">Sort: Country A–Z</option>
            <option value="fee_asc">Total Fee: Low to High</option>
            <option value="fee_desc">Total Fee: High to Low</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="font-mono-num">
            Showing {sortedServices.length} visa programs with transparent assistance &amp; consular pricing
          </span>
          {(countryQuery || selectedType !== 'All' || selectedRegion !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setCountryQuery('');
                setSelectedType('All');
                setSelectedRegion('All');
              }}
              className="font-semibold text-sky-700 hover:underline dark:text-sky-400"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Visa Services Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : sortedServices.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-[#0D1A2F]">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No visa assistance packages match your current filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {sortedServices.map((service) => {
            const totalFee = service.serviceFee + service.governmentFee;
            return (
              <article
                key={service.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D1A2F]"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {service.countryCode} · {service.region} · {service.visaType}
                      </div>
                      <h2 className="font-display mt-1 text-xl font-bold text-[#0A192F] dark:text-white">
                        {service.countryName} — {service.visaType}
                      </h2>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-end shrink-0 dark:border-slate-700 dark:bg-slate-900">
                      <div className="font-mono-num text-xl font-bold text-[#0A192F] dark:text-[#D4AF37]">
                        ${totalFee}
                      </div>
                      <div className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                        ${service.serviceFee} {t.visas.serviceFee} + ${service.governmentFee}{' '}
                        {t.visas.govFee}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-y border-slate-100 py-3 text-xs dark:border-slate-800">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <Clock className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                      <span>
                        <strong>{t.visas.processing}:</strong> {service.processingDays}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <FileText className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                      <span>
                        <strong>{t.visas.validity}:</strong> {service.validity}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {t.visas.requiredDocs}
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                      {service.requiredDocuments.map((doc) => (
                        <li key={doc} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    <strong>{t.visas.eligibility}:</strong> {service.eligibilityNotes}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                    Assistance Fee:{' '}
                    <strong className="text-[#0A192F] dark:text-white">${service.serviceFee}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!firebaseUser) {
                        showToast('Please sign in to begin a visa application.', 'info');
                        navigate('account');
                        return;
                      }
                      setActiveService(service);
                    }}
                    className="rounded-lg bg-[#0A192F] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#132C50] transition-colors dark:bg-[#D4AF37] dark:text-[#081224] dark:hover:bg-[#E2BE4C]"
                  >
                    {t.visas.applyNow}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Visa Application Modal */}
      {activeService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setActiveService(null)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8 dark:border-slate-700 dark:bg-[#0B172B]">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  {activeService.countryName} · {activeService.visaType}
                </div>
                <h2 className="font-display mt-1 text-xl font-bold text-[#0A192F] dark:text-white">
                  {t.visas.submitApplication}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveService(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitApplication} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Full Name (as on passport)
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    required
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Passport Number
                  </label>
                  <input
                    type="text"
                    required
                    value={passportNumber}
                    onChange={(e) => setPassportNumber(e.target.value)}
                    className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm uppercase text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Nationality
                  </label>
                  <input
                    type="text"
                    required
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Intended Travel Date
                  </label>
                  <input
                    type="date"
                    required
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="font-mono-num mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Service Fee + Est. Gov Fee
                  </label>
                  <div className="font-mono-num mt-1 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-bold text-[#0A192F] dark:border-slate-700 dark:bg-slate-800 dark:text-[#D4AF37]">
                    ${activeService.serviceFee} + ${activeService.governmentFee} USD
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Trip Purpose / Embassy Appointment Notes
                </label>
                <textarea
                  rows={2}
                  value={purposeNotes}
                  onChange={(e) => setPurposeNotes(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              {/* Document Upload */}
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t.visas.uploadDocs}
                </label>
                <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center hover:border-sky-500 dark:border-slate-700 dark:bg-slate-900/50">
                  <Upload className="h-5 w-5 text-slate-500" />
                  <span className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                    Select passport scan, bank statement, or invitation PDF
                  </span>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={handleFilePick}
                    className="hidden"
                  />
                </label>
                {documents.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {documents.map((doc, idx) => (
                      <li
                        key={`${doc.name}-${idx}`}
                        className="flex items-center justify-between rounded-md bg-slate-100 px-3 py-1.5 text-xs dark:bg-slate-800"
                      >
                        <span className="truncate text-slate-700 dark:text-slate-200">
                          {doc.name} ({Math.round(doc.sizeBytes / 1024)} KB)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDocuments((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-rose-600 hover:underline ms-2"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {t.visas.authorityBanner}
              </p>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveService(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-[#0A192F] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#132C50] disabled:opacity-50 dark:bg-[#D4AF37] dark:text-[#081224]"
                >
                  {submitting ? 'Submitting...' : t.visas.submitApplication}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
