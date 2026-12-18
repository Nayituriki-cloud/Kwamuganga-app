import { useState } from 'react';
import { Check, Globe, Languages, Plus, ShieldCheck, UserCheck } from 'lucide-react';
import type {
  AuditLogEntry,
  CountryConfig,
  HealthcareProvider,
  LanguageConfig,
} from '../types/healthcare';

interface GlobalAdminSectionProps {
  countries: CountryConfig[];
  onToggleCountryStatus: (countryCode: string, status: CountryConfig['activationStatus']) => void;
  onToggleCountryTelemed: (countryCode: string) => void;
  providers: HealthcareProvider[];
  onUpdateProviderStatus: (providerId: string, status: HealthcareProvider['verificationStatus']) => void;
  languages: LanguageConfig[];
  onToggleLanguage: (code: string) => void;
  onAddLanguage: (lang: LanguageConfig) => void;
  auditLogs: AuditLogEntry[];
}

export function GlobalAdminSection({
  countries,
  onToggleCountryStatus,
  onToggleCountryTelemed,
  providers,
  onUpdateProviderStatus,
  languages,
  onToggleLanguage,
  onAddLanguage,
  auditLogs,
}: GlobalAdminSectionProps) {
  const [adminTab, setAdminTab] = useState<'countries' | 'providers' | 'languages' | 'compliance'>('countries');
  const [newLangCode, setNewLangCode] = useState('');
  const [newLangName, setNewLangName] = useState('');
  const [newLangNative, setNewLangNative] = useState('');
  const [newLangDir, setNewLangDir] = useState<'ltr' | 'rtl'>('ltr');

  const activeCountriesCount = countries.filter((c) => c.activationStatus === 'active').length;
  const verifiedProvidersCount = providers.filter((p) => p.verificationStatus === 'verified').length;
  const pendingProvidersCount = providers.filter((p) => p.verificationStatus === 'pending_review').length;

  const handleAddLanguageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = newLangCode.trim().toLowerCase().slice(0, 5);
    if (!code || !newLangName.trim() || !newLangNative.trim()) return;
    if (languages.some((l) => l.code === code)) return;
    onAddLanguage({
      code,
      name: newLangName.trim(),
      nativeName: newLangNative.trim(),
      speechLocale: `${code}-${code.toUpperCase()}`,
      dir: newLangDir,
      regionLabel: 'Custom Language Module',
      enabled: true,
    });
    setNewLangCode('');
    setNewLangName('');
    setNewLangNative('');
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Global Administration &amp; Regulatory Control
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Country activation, jurisdiction-specific clinician credentialing, dynamic language packs, and audit monitoring.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {[
            { id: 'countries' as const, label: 'Country Activation' },
            { id: 'providers' as const, label: 'Provider Verification' },
            { id: 'languages' as const, label: 'Language Modules' },
            { id: 'compliance' as const, label: 'Audit & Business' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAdminTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                adminTab === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs text-slate-500">Active Countries</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {activeCountriesCount} / {countries.length}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-500">Verified Providers</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-teal-800">
            {verifiedProvidersCount}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-500">Pending Credential Audit</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-amber-700">
            {pendingProvidersCount}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-slate-500">Active Languages</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {languages.filter((l) => l.enabled).length}
          </div>
        </div>
      </div>

      {adminTab === 'countries' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-3 px-4 font-semibold">Country</th>
                <th className="py-3 px-4 font-semibold">Phase</th>
                <th className="py-3 px-4 font-semibold">Currency &amp; Emergency</th>
                <th className="py-3 px-4 font-semibold">Regulatory Framework &amp; Residency</th>
                <th className="py-3 px-4 font-semibold">Telemedicine</th>
                <th className="py-3 px-4 font-semibold text-right">Market Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {countries.map((c) => (
                <tr key={c.code} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    {c.name} <span className="font-mono text-slate-500">({c.code})</span>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-700">Phase {c.launchPhase}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                    {c.currencyCode} · Tel {c.emergencyNumber}
                  </td>
                  <td className="py-3 px-4 text-slate-600 max-w-xs">
                    <div className="font-medium text-slate-800">{c.regulatoryFramework}</div>
                    <div className="text-[11px] text-slate-500">{c.dataResidencyRegion}</div>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => onToggleCountryTelemed(c.code)}
                      className={`px-2.5 py-1 rounded-md font-medium cursor-pointer ${
                        c.telemedicinePermitted
                          ? 'bg-teal-50 text-teal-800 border border-teal-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {c.telemedicinePermitted ? 'Permitted' : 'Restricted'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <select
                      value={c.activationStatus}
                      onChange={(e) =>
                        onToggleCountryStatus(c.code, e.target.value as CountryConfig['activationStatus'])
                      }
                      className="px-2.5 py-1 bg-white border border-slate-300 rounded-md font-medium text-slate-800"
                    >
                      <option value="active">Active</option>
                      <option value="pilot">Pilot</option>
                      <option value="regulatory_review">Regulatory Review</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {adminTab === 'providers' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-teal-700" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Jurisdiction Licensing &amp; Verification Queue
            </h2>
          </div>
          <p className="text-xs text-slate-600">
            Authorization in one country never automatically grants practice permissions in another. Verify each clinician&apos;s license against their local medical council.
          </p>
          <div className="divide-y divide-slate-200">
            {providers.map((p) => (
              <div key={p.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="font-bold text-sm text-slate-900">
                    {p.name} · <span className="font-normal text-slate-600">{p.category}</span>
                  </div>
                  <div className="text-slate-600">
                    License <span className="font-mono">{p.verifiedLicense}</span> · {p.licensingJurisdiction}
                  </div>
                  <div className="text-slate-500">
                    Telemed Jurisdictions: {p.telemedicineEligibleCountries.join(', ')}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={p.verificationStatus}
                    onChange={(e) =>
                      onUpdateProviderStatus(p.id, e.target.value as HealthcareProvider['verificationStatus'])
                    }
                    className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-medium text-slate-800"
                  >
                    <option value="verified">Verified</option>
                    <option value="pending_review">Pending Review</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {adminTab === 'languages' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Languages className="w-5 h-5 text-teal-700" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Extensible Global Language Registry
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {languages.map((lang) => (
                <div
                  key={lang.code}
                  className="border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {lang.nativeName} · <span className="font-normal text-slate-600">{lang.name}</span>
                    </div>
                    <div className="text-slate-500 font-mono">
                      {lang.code.toUpperCase()} · {lang.dir.toUpperCase()} · {lang.regionLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleLanguage(lang.code)}
                    className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                      lang.enabled
                        ? 'bg-teal-50 text-teal-800 border border-teal-200'
                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                    }`}
                  >
                    {lang.enabled ? 'Active' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAddLanguageSubmit}
            className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-teal-700" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Add Language Without Rebuilding
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              Register any written world language or regional dialect dynamically. AI assistant &amp; medical translation adapt immediately.
            </p>
            <div className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={newLangCode}
                onChange={(e) => setNewLangCode(e.target.value)}
                placeholder="ISO Code (e.g. yo, zu, ur, bn)"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                required
                value={newLangName}
                onChange={(e) => setNewLangName(e.target.value)}
                placeholder="English Name (e.g. Yoruba)"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                required
                value={newLangNative}
                onChange={(e) => setNewLangNative(e.target.value)}
                placeholder="Native Script Name (e.g. Èdè Yorùbá)"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
              <select
                value={newLangDir}
                onChange={(e) => setNewLangDir(e.target.value as 'ltr' | 'rtl')}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              >
                <option value="ltr">Left-to-Right (LTR)</option>
                <option value="rtl">Right-to-Left (RTL)</option>
              </select>
              <button
                type="submit"
                className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register Language Module</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {adminTab === 'compliance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-teal-700" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Security, Consent &amp; Jurisdiction Audit Trail
              </h2>
            </div>
            <div className="divide-y divide-slate-200">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-slate-900">{log.action}</strong>
                    <span className="font-mono text-slate-500">{log.timestampIso}</span>
                  </div>
                  <div className="text-slate-600">
                    {log.actor} · Jurisdiction: <span className="font-mono">{log.jurisdiction}</span>
                  </div>
                  <p className="text-slate-500">{log.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              International Business &amp; Access Model
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Essential public health navigation and emergency guidance remain affordable and accessible worldwide, sustained through enterprise healthcare infrastructure:
            </p>
            <ul className="space-y-2.5 text-xs text-slate-700">
              {[
                'Healthcare provider & specialist directory subscriptions',
                'Hospital, clinic & laboratory SaaS licensing',
                'Approved appointment & cross-border telemedicine coordination fees',
                'Pharmacy dispensing & diagnostic lab integrations',
                'International insurer & medical travel partnerships',
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
