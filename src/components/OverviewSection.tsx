import { ArrowRight, Globe2, Lock, Stethoscope, Video } from 'lucide-react';
import type { AppSection, CountryConfig, LanguageConfig } from '../types/healthcare';
import type { UiStrings } from '../data/languages';

interface OverviewSectionProps {
  selectedCountry: CountryConfig;
  selectedLanguage: LanguageConfig;
  countriesCount: number;
  languagesCount: number;
  providersCount: number;
  ui: UiStrings;
  onNavigate: (section: AppSection) => void;
}

const LAUNCH_PHASES = [
  {
    phase: 'Phase 1',
    title: 'Global-Ready Technical Foundation',
    detail: 'Unified multi-country architecture, extensible language registry, encrypted EHR core, and jurisdiction compliance engine.',
    status: 'Completed',
  },
  {
    phase: 'Phase 2',
    title: 'Rwanda Flagship Launch',
    detail: 'Kigali referral hospitals, Kinyarwanda/French/English/Swahili localization, MTN MoMo & Airtel Money, RSSB & Mutuelle coordination.',
    status: 'Active',
  },
  {
    phase: 'Phase 3',
    title: 'East & Pan-African Expansion',
    detail: 'Kenya, Nigeria, South Africa, Ethiopia, and Somalia with M-Pesa, Paystack, Telebirr, and regional cross-border referrals.',
    status: 'Active',
  },
  {
    phase: 'Phase 4',
    title: 'Europe, Americas & Gulf Markets',
    detail: 'Switzerland, France, Germany, UK, USA, UAE, and India operating under GDPR, HIPAA, HDS, and DHA compliance nodes.',
    status: 'Active',
  },
  {
    phase: 'Phase 5',
    title: 'Regional Healthcare Partnerships',
    detail: 'Direct hospital EHR bridges, international travel insurance clearinghouses, and accredited reference laboratory networks.',
    status: 'Rolling Out',
  },
  {
    phase: 'Phase 6',
    title: 'Worldwide Regulatory Coverage',
    detail: 'Country-by-country activation in East Asia, Latin America, and Oceania aligned with local ministry of health approvals.',
    status: 'In Progress',
  },
];

export function OverviewSection({
  selectedCountry,
  selectedLanguage,
  countriesCount,
  languagesCount,
  providersCount,
  ui,
  onNavigate,
}: OverviewSectionProps) {
  return (
    <div className="space-y-14 pb-16">
      {/* Hero Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                <span>KWAMUGANGA GLOBAL</span>
                <span aria-hidden="true">·</span>
                <span>Founded by Nayituriki Emmanuel</span>
                <span aria-hidden="true">·</span>
                <span>Active in {selectedCountry.name}</span>
              </div>

              <h1
                className="font-display font-extrabold tracking-tight text-slate-900 text-balance leading-[1.1]"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)' }}
              >
                {ui.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {ui.heroSubtitle}
              </p>

              <p className="text-xs text-slate-500 max-w-xl leading-relaxed">
                {ui.clinicalSafeguard}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('directory')}
                className="px-5 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{ui.exploreDirectory}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ai-assistant')}
                className="px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {ui.openAiAssistant}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-xl overflow-hidden border border-slate-200 bg-slate-200">
              <img
                src="/src/assets/images/hero_global_telemedicine_1797550582301.jpg"
                alt="International clinician reviewing diagnostic imaging during a multilingual consultation"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-6 text-white">
                <div className="text-xs font-medium text-teal-200 mb-1">
                  {selectedCountry.dataResidencyRegion} · {selectedLanguage.nativeName}
                </div>
                <p className="text-sm sm:text-base font-medium leading-snug max-w-lg">
                  One global architecture with country-specific regulatory, currency, and clinical modules.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-Column KPI Strip below Hero */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-5 sm:p-6">
            <div className="text-xs font-medium text-slate-500">Configured Countries</div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {countriesCount}
            </div>
            <div className="mt-1 text-xs text-slate-600">Modular national compliance rules</div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="text-xs font-medium text-slate-500">Active World Languages</div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {languagesCount}
            </div>
            <div className="mt-1 text-xs text-slate-600">LTR &amp; RTL with dynamic expansion</div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="text-xs font-medium text-slate-500">Verified Care Providers</div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {providersCount}
            </div>
            <div className="mt-1 text-xs text-slate-600">Across 11 clinical categories</div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="text-xs font-medium text-slate-500">Local Jurisdiction Currency</div>
            <div className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {selectedCountry.currencyCode}
            </div>
            <div className="mt-1 text-xs text-slate-600">
              1 USD = {selectedCountry.usdRate} {selectedCountry.currencyCode} ({selectedCountry.rateUpdatedAt})
            </div>
          </div>
        </div>
      </section>

      {/* Core Global Architecture Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              01. Unified Global Capabilities
            </h2>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">
              Built as a single international system that adapts dynamically to every user&apos;s country, language, insurance network, and medical regulations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('patient-hub')}
            className="text-sm font-semibold text-teal-800 hover:text-teal-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Patient Care Hub →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <Globe2 className="w-5 h-5 text-teal-700" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Country-Aware Localization
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Automatically configures emergency numbers ({selectedCountry.emergencyNumber}), time zones ({selectedCountry.timezone}), payment methods, and telemedicine eligibility.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <Stethoscope className="w-5 h-5 text-teal-700" />
            <h3 className="font-display text-base font-bold text-slate-900">
              11-Category Global Directory
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Search verified hospitals, clinics, doctors, nurses, pharmacies, labs, dentists, specialists, rehab centres, mental health, and emergency teams.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <Video className="w-5 h-5 text-teal-700" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Cross-Border Telemedicine
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Verifies clinician licensing eligibility for the patient&apos;s jurisdiction before permitting video, audio, or translated chat consultations.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <Lock className="w-5 h-5 text-teal-700" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Dual-Record EHR Preservation
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Preserves original medical records verbatim while generating separate AI translations with explicit consent and audit logging.
            </p>
          </div>
        </div>
      </section>

      {/* Active Country Regulatory & Payment Snapshot + Launch Strategy */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs font-medium text-slate-500">
                Active Country Profile · {selectedCountry.continent}
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                {selectedCountry.name} Module
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {selectedCountry.regulatoryFramework}
              </p>

              <dl className="divide-y divide-slate-100 text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">Data Residency</dt>
                  <dd className="font-medium text-slate-900 text-right">{selectedCountry.dataResidencyRegion}</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">Emergency / Ambulance</dt>
                  <dd className="font-mono font-semibold text-red-700 text-right">
                    {selectedCountry.emergencyNumber} / {selectedCountry.ambulanceNumber}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">Payment Gateways</dt>
                  <dd className="font-medium text-slate-900 text-right">
                    {selectedCountry.paymentMethods.slice(0, 3).join(', ')}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-slate-500">Insurance Partners</dt>
                  <dd className="font-medium text-slate-900 text-right">
                    {selectedCountry.insurancePartners.slice(0, 3).join(', ')}
                  </dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('global-admin')}
              className="w-full py-2.5 px-4 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Manage Country &amp; Compliance Matrix
            </button>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                02. Six-Phase Global Launch Roadmap
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Phased international rollout from Rwanda MVP to worldwide healthcare connectivity, aligned with local provider licensing and health ministries.
              </p>
            </div>

            <div className="divide-y divide-slate-200">
              {LAUNCH_PHASES.map((item) => (
                <div key={item.phase} className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <span className="font-mono text-teal-800">{item.phase}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.title}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                      {item.detail}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
