import { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Globe,
  MapPin,
  Search,
  ShieldAlert,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import type {
  Appointment,
  CountryConfig,
  HealthcareProvider,
  InsurancePolicy,
  LanguageConfig,
  ProviderCategory,
} from '../types/healthcare';
import { convertUsdToLocal, formatCurrency } from '../data/countries';

interface DirectorySectionProps {
  providers: HealthcareProvider[];
  countries: CountryConfig[];
  selectedCountry: CountryConfig;
  languages: LanguageConfig[];
  insurancePolicies: InsurancePolicy[];
  onBookAppointment: (appointment: Appointment) => void;
}

const ALL_CATEGORIES: ProviderCategory[] = [
  'Hospital',
  'Clinic',
  'Doctor',
  'Nurse',
  'Pharmacy',
  'Laboratory',
  'Dentist',
  'Specialist',
  'Rehabilitation Centre',
  'Mental Healthcare',
  'Emergency Provider',
];

export function DirectorySection({
  providers,
  countries,
  selectedCountry,
  languages,
  insurancePolicies,
  onBookAppointment,
}: DirectorySectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [languageFilter, setLanguageFilter] = useState<string>('ALL');
  const [telemedicineOnly, setTelemedicineOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(true);

  const [bookingProvider, setBookingProvider] = useState<HealthcareProvider | null>(null);
  const [bookingMode, setBookingMode] = useState<'telemedicine_video' | 'telemedicine_audio' | 'in_person'>('telemedicine_video');
  const [bookingDate, setBookingDate] = useState('2026-12-20');
  const [bookingTime, setBookingTime] = useState('10:30');
  const [bookingReason, setBookingReason] = useState('');
  const [selectedPayment, setSelectedPayment] = useState(selectedCountry.paymentMethods[0] || 'Visa / Mastercard');
  const [selectedInsurance, setSelectedInsurance] = useState<string>('');
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  const languageMap = useMemo(() => {
    const map = new Map<string, LanguageConfig>();
    languages.forEach((l) => map.set(l.code, l));
    return map;
  }, [languages]);

  const filteredProviders = useMemo(() => {
    return providers.filter((p) => {
      if (verifiedOnly && p.verificationStatus !== 'verified') return false;
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (countryFilter !== 'ALL' && p.countryCode !== countryFilter) return false;
      if (languageFilter !== 'ALL' && !p.languages.includes(languageFilter)) return false;
      if (telemedicineOnly) {
        const eligibleInUserCountry = p.telemedicineEligibleCountries.includes(selectedCountry.code);
        if (!p.telemedicineAvailable || !eligibleInUserCountry) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${p.name} ${p.specialty} ${p.city} ${p.countryName} ${p.category} ${p.accreditation}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [providers, verifiedOnly, categoryFilter, countryFilter, languageFilter, telemedicineOnly, searchQuery, selectedCountry.code]);

  const openBookingModal = (provider: HealthcareProvider) => {
    const canTelemed =
      selectedCountry.telemedicinePermitted &&
      provider.telemedicineAvailable &&
      provider.telemedicineEligibleCountries.includes(selectedCountry.code);
    setBookingProvider(provider);
    setBookingMode(canTelemed ? 'telemedicine_video' : 'in_person');
    setSelectedPayment(selectedCountry.paymentMethods[0] || 'Visa / Mastercard');
    setSelectedInsurance(insurancePolicies[0]?.providerName || '');
    setBookingReason('');
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingProvider) return;
    const localAmount = convertUsdToLocal(bookingProvider.feeUsd, selectedCountry);
    const newApt: Appointment = {
      id: `apt-${Date.now()}`,
      providerId: bookingProvider.id,
      providerName: bookingProvider.name,
      specialty: bookingProvider.specialty,
      category: bookingProvider.category,
      mode: bookingMode,
      scheduledDate: bookingDate,
      scheduledTime: bookingTime,
      timezone: selectedCountry.timezone,
      countryCode: bookingProvider.countryCode,
      city: bookingProvider.city,
      feeUsd: bookingProvider.feeUsd,
      paidCurrency: selectedCountry.currencyCode,
      paidAmountLocal: localAmount,
      exchangeRateDate: selectedCountry.rateUpdatedAt,
      paymentMethod: selectedPayment,
      insuranceApplied: selectedInsurance || undefined,
      status: 'confirmed',
      reason: bookingReason.trim() || `${bookingProvider.category} consultation`,
    };
    onBookAppointment(newApt);
    setBookingSuccess(
      `Appointment confirmed with ${bookingProvider.name} for ${bookingDate} at ${bookingTime} (${selectedCountry.timezone}).`
    );
    setBookingProvider(null);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            International Healthcare Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Discover verified hospitals, clinics, doctors, nurses, pharmacies, laboratories, and specialists worldwide. Cross-border telemedicine requires verified licensing in your selected jurisdiction ({selectedCountry.name}).
          </p>
        </div>
        <div className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
          {filteredProviders.length} of {providers.length} providers shown
        </div>
      </div>

      {bookingSuccess && (
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-teal-900">
            <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" />
            <span>{bookingSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setBookingSuccess(null)}
            className="text-xs font-semibold text-teal-800 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Multi-Facet Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hospital, doctor, specialty, city, or accreditation..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              aria-label="Filter by Country"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
            >
              <option value="ALL">All Countries</option>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              aria-label="Filter by Language"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
            >
              <option value="ALL">All Languages</option>
              {languages
                .filter((l) => l.enabled)
                .map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} ({l.nativeName})
                  </option>
                ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-4 text-xs text-slate-700">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={telemedicineOnly}
                onChange={(e) => setTelemedicineOnly(e.target.checked)}
                className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span>Telemed eligible in {selectedCountry.code}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span>Verified</span>
            </label>
          </div>
        </div>

        {/* Category Segmented Controls */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              categoryFilter === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Categories
          </button>
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filteredProviders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-semibold text-slate-900">
            No matching healthcare providers found
          </p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Try clearing the country or telemedicine jurisdiction filter to view providers available for in-person care internationally.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('ALL');
              setCountryFilter('ALL');
              setLanguageFilter('ALL');
              setTelemedicineOnly(false);
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
          >
            Reset Directory Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProviders.map((provider) => {
            const localPrice = convertUsdToLocal(provider.feeUsd, selectedCountry);
            const eligibleInUserCountry =
              selectedCountry.telemedicinePermitted &&
              provider.telemedicineAvailable &&
              provider.telemedicineEligibleCountries.includes(selectedCountry.code);
            const spokenNames = provider.languages
              .map((code) => languageMap.get(code)?.nativeName || code.toUpperCase())
              .join(' · ');

            return (
              <article
                key={provider.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {provider.imageUrl ? (
                    <div className="h-44 bg-slate-100 overflow-hidden border-b border-slate-200">
                      <img
                        src={provider.imageUrl}
                        alt={provider.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div className="h-28 bg-gradient-to-br from-slate-100 to-slate-200/70 border-b border-slate-200 px-5 flex items-center justify-between">
                      <div className="text-xs font-mono text-slate-600">
                        {provider.verifiedLicense}
                      </div>
                      <Building2 className="w-7 h-7 text-slate-400" />
                    </div>
                  )}

                  <div className="p-5 space-y-3">
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-teal-800">{provider.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {provider.city}, {provider.countryName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{provider.rating.toFixed(1)} ({provider.reviewCount})</span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                      {provider.name}
                    </h3>

                    <p className="text-xs font-medium text-slate-700">{provider.specialty}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{provider.bio}</p>

                    <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-start gap-2">
                        <Globe className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                        <span>{spokenNames}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        {provider.verificationStatus === 'verified' ? (
                          <ShieldCheck className="w-3.5 h-3.5 text-teal-700 mt-0.5 shrink-0" />
                        ) : (
                          <ShieldAlert className="w-3.5 h-3.5 text-amber-600 mt-0.5 shrink-0" />
                        )}
                        <span>
                          {provider.verificationStatus === 'verified'
                            ? `Verified · ${provider.licensingJurisdiction}`
                            : 'Pending Credential Audit'}
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Video className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                        <span>
                          {eligibleInUserCountry
                            ? `Telemedicine eligible in ${selectedCountry.name}`
                            : `In-person only in ${provider.city} (cross-border license restricted)`}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                      {formatCurrency(localPrice, selectedCountry.currencyCode, selectedCountry.dateFormatLocale)}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                      Base ${provider.feeUsd} USD · {provider.nextAvailableSlot}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={provider.verificationStatus !== 'verified'}
                    onClick={() => openBookingModal(provider)}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Book Care
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Booking & Cross-Border Payment Modal */}
      {bookingProvider && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-medium text-teal-800">
                  {bookingProvider.category} · {bookingProvider.city}, {bookingProvider.countryName}
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                  Schedule with {bookingProvider.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBookingProvider(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmBooking} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Consultation Mode &amp; Jurisdiction Eligibility
                </label>
                {(() => {
                  const canTelemed =
                    selectedCountry.telemedicinePermitted &&
                    bookingProvider.telemedicineAvailable &&
                    bookingProvider.telemedicineEligibleCountries.includes(selectedCountry.code);
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <button
                        type="button"
                        disabled={!canTelemed}
                        onClick={() => setBookingMode('telemedicine_video')}
                        className={`p-2.5 text-xs font-medium rounded-lg border text-left transition-colors ${
                          bookingMode === 'telemedicine_video'
                            ? 'border-teal-700 bg-teal-50 text-teal-900'
                            : 'border-slate-200 text-slate-700 disabled:opacity-45 disabled:cursor-not-allowed'
                        }`}
                      >
                        Video Telemed
                      </button>
                      <button
                        type="button"
                        disabled={!canTelemed}
                        onClick={() => setBookingMode('telemedicine_audio')}
                        className={`p-2.5 text-xs font-medium rounded-lg border text-left transition-colors ${
                          bookingMode === 'telemedicine_audio'
                            ? 'border-teal-700 bg-teal-50 text-teal-900'
                            : 'border-slate-200 text-slate-700 disabled:opacity-45 disabled:cursor-not-allowed'
                        }`}
                      >
                        Audio Telemed
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingMode('in_person')}
                        className={`p-2.5 text-xs font-medium rounded-lg border text-left transition-colors ${
                          bookingMode === 'in_person'
                            ? 'border-teal-700 bg-teal-50 text-teal-900'
                            : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        In-Person ({bookingProvider.city})
                      </button>
                    </div>
                  );
                })()}
                {!bookingProvider.telemedicineEligibleCountries.includes(selectedCountry.code) && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5 flex items-start gap-2">
                    <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      This clinician&apos;s telemedicine license covers {bookingProvider.telemedicineEligibleCountries.join(', ')}. In-person care is available at their {bookingProvider.city} facility.
                    </span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Time ({selectedCountry.timezone})
                  </label>
                  <input
                    type="time"
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason for Visit
                </label>
                <textarea
                  rows={2}
                  value={bookingReason}
                  onChange={(e) => setBookingReason(e.target.value)}
                  placeholder="Describe symptoms, follow-up needs, or referral request..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Payment Method ({selectedCountry.name})
                  </label>
                  <select
                    value={selectedPayment}
                    onChange={(e) => setSelectedPayment(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    {selectedCountry.paymentMethods.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Insurance Coordination (Optional)
                  </label>
                  <select
                    value={selectedInsurance}
                    onChange={(e) => setSelectedInsurance(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    <option value="">Self-Pay (No Insurance)</option>
                    {insurancePolicies.map((pol) => (
                      <option key={pol.id} value={pol.providerName}>
                        {pol.providerName} ({pol.policyNumber})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Multi-currency disclosure */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600">Original Provider Fee</span>
                  <span className="font-mono font-semibold text-slate-900">${bookingProvider.feeUsd.toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Converted Local Total ({selectedCountry.currencyCode})</span>
                  <span className="font-mono font-bold text-teal-800">
                    {formatCurrency(
                      convertUsdToLocal(bookingProvider.feeUsd, selectedCountry),
                      selectedCountry.currencyCode,
                      selectedCountry.dateFormatLocale
                    )}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  Exchange Rate: 1 USD = {selectedCountry.usdRate} {selectedCountry.currencyCode} · Rate Date: {selectedCountry.rateUpdatedAt}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingProvider(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg inline-flex items-center gap-2 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Confirm Booking</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
