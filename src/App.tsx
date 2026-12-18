import { useEffect, useMemo, useState } from 'react';
import { TopBar } from './components/TopBar';
import { GlobalContextBar } from './components/GlobalContextBar';
import { OverviewSection } from './components/OverviewSection';
import { DirectorySection } from './components/DirectorySection';
import { PatientHubSection } from './components/PatientHubSection';
import { AiAssistantSection } from './components/AiAssistantSection';
import { GlobalAdminSection } from './components/GlobalAdminSection';
import { GLOBAL_COUNTRIES } from './data/countries';
import { INITIAL_PROVIDERS } from './data/directory';
import { detectBrowserLanguage, getUiStrings, INITIAL_LANGUAGES } from './data/languages';
import {
  DEFAULT_PATIENT_PROFILE,
  INITIAL_APPOINTMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CLAIMS,
  INITIAL_FAMILY,
  INITIAL_INSURANCE,
  INITIAL_PRESCRIPTIONS,
  INITIAL_RECORDS,
} from './data/seedState';
import type {
  AppSection,
  Appointment,
  AuditLogEntry,
  CountryConfig,
  FamilyMember,
  HealthcareProvider,
  InsuranceClaim,
  InsurancePolicy,
  LanguageConfig,
  MedicalRecord,
  PatientProfile,
  Prescription,
} from './types/healthcare';

const STORAGE_KEY = 'kwamuganga_global_state_v1';

interface PersistedState {
  profile: PatientProfile;
  countries: CountryConfig[];
  languages: LanguageConfig[];
  providers: HealthcareProvider[];
  records: MedicalRecord[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  familyMembers: FamilyMember[];
  insurancePolicies: InsurancePolicy[];
  claims: InsuranceClaim[];
  auditLogs: AuditLogEntry[];
}

function loadInitialState(): PersistedState {
  const fallback: PersistedState = {
    profile: DEFAULT_PATIENT_PROFILE,
    countries: GLOBAL_COUNTRIES,
    languages: INITIAL_LANGUAGES,
    providers: INITIAL_PROVIDERS,
    records: INITIAL_RECORDS,
    appointments: INITIAL_APPOINTMENTS,
    prescriptions: INITIAL_PRESCRIPTIONS,
    familyMembers: INITIAL_FAMILY,
    insurancePolicies: INITIAL_INSURANCE,
    claims: INITIAL_CLAIMS,
    auditLogs: INITIAL_AUDIT_LOGS,
  };

  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      profile: parsed.profile ?? fallback.profile,
      countries: parsed.countries?.length ? parsed.countries : fallback.countries,
      languages: parsed.languages?.length ? parsed.languages : fallback.languages,
      providers: parsed.providers?.length ? parsed.providers : fallback.providers,
      records: parsed.records ?? fallback.records,
      appointments: parsed.appointments ?? fallback.appointments,
      prescriptions: parsed.prescriptions ?? fallback.prescriptions,
      familyMembers: parsed.familyMembers ?? fallback.familyMembers,
      insurancePolicies: parsed.insurancePolicies ?? fallback.insurancePolicies,
      claims: parsed.claims ?? fallback.claims,
      auditLogs: parsed.auditLogs ?? fallback.auditLogs,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('overview');
  const [state, setState] = useState<PersistedState>(() => loadInitialState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const selectedCountry = useMemo(
    () => state.countries.find((c) => c.code === state.profile.countryCode) || state.countries[0],
    [state.countries, state.profile.countryCode]
  );

  const selectedLanguage = useMemo(
    () =>
      state.languages.find((l) => l.code === state.profile.preferredLanguage && l.enabled) ||
      state.languages[0],
    [state.languages, state.profile.preferredLanguage]
  );

  const ui = useMemo(() => getUiStrings(selectedLanguage.code), [selectedLanguage.code]);

  useEffect(() => {
    document.documentElement.dir = selectedLanguage.dir;
    document.documentElement.lang = selectedLanguage.code;
  }, [selectedLanguage.code, selectedLanguage.dir]);

  const appendAudit = (action: string, jurisdiction: string, detail: string) => {
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}`,
      timestampIso: new Date().toISOString(),
      actor: state.profile.fullName,
      action,
      jurisdiction,
      detail,
    };
    setState((prev) => ({ ...prev, auditLogs: [entry, ...prev.auditLogs].slice(0, 40) }));
  };

  const handleChangeCountry = (countryCode: string) => {
    const nextCountry = state.countries.find((c) => c.code === countryCode);
    if (!nextCountry) return;
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        countryCode: nextCountry.code,
        region: nextCountry.regions[0]?.name || '',
        city: nextCountry.regions[0]?.cities[0] || '',
        timezone: nextCountry.timezone,
        currencyCode: nextCountry.currencyCode,
      },
    }));
    appendAudit('Country Jurisdiction Switched', nextCountry.code, `Configured local services, emergency (${nextCountry.emergencyNumber}), and ${nextCountry.currencyCode}.`);
  };

  const handleChangeCity = (city: string) => {
    const matchedRegion = selectedCountry.regions.find((r) => r.cities.includes(city));
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        city,
        region: matchedRegion?.name || prev.profile.region,
      },
    }));
  };

  const handleChangeLanguage = (langCode: string) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, preferredLanguage: langCode },
    }));
  };

  const handleAutoDetectLanguage = () => {
    const detected = detectBrowserLanguage(state.languages);
    handleChangeLanguage(detected);
  };

  const handleBookAppointment = (appointment: Appointment) => {
    setState((prev) => ({
      ...prev,
      appointments: [appointment, ...prev.appointments],
    }));
    appendAudit(
      'Medical Appointment Booked',
      `${state.profile.countryCode} → ${appointment.countryCode}`,
      `Scheduled ${appointment.mode} with ${appointment.providerName} (${appointment.paidAmountLocal} ${appointment.paidCurrency}).`
    );
  };

  const handleResetLocalData = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(loadInitialState());
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onPrimaryAction={() => setActiveSection('directory')}
        ui={ui}
      />

      <GlobalContextBar
        countries={state.countries}
        selectedCountry={selectedCountry}
        selectedCity={state.profile.city}
        languages={state.languages}
        selectedLanguage={selectedLanguage}
        ui={ui}
        onChangeCountry={handleChangeCountry}
        onChangeCity={handleChangeCity}
        onChangeLanguage={handleChangeLanguage}
        onAutoDetectLanguage={handleAutoDetectLanguage}
      />

      <main className="flex-1">
        {activeSection === 'overview' && (
          <OverviewSection
            selectedCountry={selectedCountry}
            selectedLanguage={selectedLanguage}
            countriesCount={state.countries.length}
            languagesCount={state.languages.filter((l) => l.enabled).length}
            providersCount={state.providers.filter((p) => p.verificationStatus === 'verified').length}
            ui={ui}
            onNavigate={setActiveSection}
          />
        )}

        {activeSection === 'directory' && (
          <DirectorySection
            providers={state.providers}
            countries={state.countries}
            selectedCountry={selectedCountry}
            languages={state.languages}
            insurancePolicies={state.insurancePolicies}
            onBookAppointment={handleBookAppointment}
          />
        )}

        {activeSection === 'patient-hub' && (
          <PatientHubSection
            profile={state.profile}
            onUpdateProfile={(profile) => setState((prev) => ({ ...prev, profile }))}
            countries={state.countries}
            selectedCountry={selectedCountry}
            languages={state.languages}
            selectedLanguage={selectedLanguage}
            records={state.records}
            onUpdateRecords={(records) => setState((prev) => ({ ...prev, records }))}
            appointments={state.appointments}
            onCancelAppointment={(id) =>
              setState((prev) => ({
                ...prev,
                appointments: prev.appointments.map((a) =>
                  a.id === id ? { ...a, status: 'cancelled' } : a
                ),
              }))
            }
            prescriptions={state.prescriptions}
            onToggleDose={(id) =>
              setState((prev) => ({
                ...prev,
                prescriptions: prev.prescriptions.map((rx) =>
                  rx.id === id ? { ...rx, takenToday: !rx.takenToday } : rx
                ),
              }))
            }
            familyMembers={state.familyMembers}
            onAddFamilyMember={(member) =>
              setState((prev) => ({ ...prev, familyMembers: [...prev.familyMembers, member] }))
            }
            insurancePolicies={state.insurancePolicies}
            onAddInsurancePolicy={(policy) =>
              setState((prev) => ({
                ...prev,
                insurancePolicies: [...prev.insurancePolicies, policy],
              }))
            }
            claims={state.claims}
            onAddClaim={(claim) =>
              setState((prev) => ({ ...prev, claims: [claim, ...prev.claims] }))
            }
            onLogAudit={appendAudit}
            onOpenDirectory={() => setActiveSection('directory')}
            onResetLocalData={handleResetLocalData}
          />
        )}

        {activeSection === 'ai-assistant' && (
          <AiAssistantSection
            selectedCountry={selectedCountry}
            selectedCity={state.profile.city}
            selectedLanguage={selectedLanguage}
            languages={state.languages}
          />
        )}

        {activeSection === 'global-admin' && (
          <GlobalAdminSection
            countries={state.countries}
            onToggleCountryStatus={(code, activationStatus) => {
              setState((prev) => ({
                ...prev,
                countries: prev.countries.map((c) =>
                  c.code === code ? { ...c, activationStatus } : c
                ),
              }));
              appendAudit('Country Activation Updated', code, `Market status set to ${activationStatus}.`);
            }}
            onToggleCountryTelemed={(code) => {
              setState((prev) => ({
                ...prev,
                countries: prev.countries.map((c) =>
                  c.code === code ? { ...c, telemedicinePermitted: !c.telemedicinePermitted } : c
                ),
              }));
              appendAudit('Telemedicine Regulation Toggled', code, 'Updated national telemedicine eligibility rule.');
            }}
            providers={state.providers}
            onUpdateProviderStatus={(id, verificationStatus) => {
              setState((prev) => ({
                ...prev,
                providers: prev.providers.map((p) =>
                  p.id === id ? { ...p, verificationStatus } : p
                ),
              }));
              appendAudit('Provider Verification Updated', id, `Status changed to ${verificationStatus}.`);
            }}
            languages={state.languages}
            onToggleLanguage={(code) =>
              setState((prev) => ({
                ...prev,
                languages: prev.languages.map((l) =>
                  l.code === code ? { ...l, enabled: !l.enabled } : l
                ),
              }))
            }
            onAddLanguage={(lang) => {
              setState((prev) => ({ ...prev, languages: [...prev.languages, lang] }));
              appendAudit('Dynamic Language Registered', lang.code.toUpperCase(), `Added ${lang.name} (${lang.nativeName}).`);
            }}
            auditLogs={state.auditLogs}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <strong className="text-slate-900">KWAMUGANGA GLOBAL</strong> · Healthcare Without Borders. Care for Everyone. · Founded by Nayituriki Emmanuel
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveSection('directory')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Global Directory
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('ai-assistant')}
              className="hover:text-slate-900 cursor-pointer"
            >
              AI Health Guide
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('global-admin')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Compliance &amp; Admin
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
