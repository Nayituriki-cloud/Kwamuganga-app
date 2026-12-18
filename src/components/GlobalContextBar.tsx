import { Globe, Languages, PhoneCall, ShieldCheck } from 'lucide-react';
import type { CountryConfig, LanguageConfig } from '../types/healthcare';
import type { UiStrings } from '../data/languages';

interface GlobalContextBarProps {
  countries: CountryConfig[];
  selectedCountry: CountryConfig;
  selectedCity: string;
  languages: LanguageConfig[];
  selectedLanguage: LanguageConfig;
  ui: UiStrings;
  onChangeCountry: (countryCode: string) => void;
  onChangeCity: (city: string) => void;
  onChangeLanguage: (langCode: string) => void;
  onAutoDetectLanguage: () => void;
}

export function GlobalContextBar({
  countries,
  selectedCountry,
  selectedCity,
  languages,
  selectedLanguage,
  ui,
  onChangeCountry,
  onChangeCity,
  onChangeLanguage,
  onAutoDetectLanguage,
}: GlobalContextBarProps) {
  const allCities = selectedCountry.regions.flatMap((r) => r.cities);
  const enabledLanguages = languages.filter((l) => l.enabled);

  return (
    <div className="bg-slate-100/90 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <Globe className="w-4 h-4 text-teal-700 shrink-0" />
            <span className="sr-only">Country</span>
            <select
              value={selectedCountry.code}
              onChange={(e) => onChangeCountry(e.target.value)}
              className="bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
            >
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.currencyCode})
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-600">
            <span className="sr-only">City</span>
            <select
              value={selectedCity}
              onChange={(e) => onChangeCity(e.target.value)}
              className="bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
            >
              {allCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center gap-1.5">
            <Languages className="w-4 h-4 text-teal-700 shrink-0" />
            <select
              value={selectedLanguage.code}
              onChange={(e) => onChangeLanguage(e.target.value)}
              aria-label="Preferred Language"
              className="bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700"
            >
              {enabledLanguages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} · {lang.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onAutoDetectLanguage}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.autoDetectLang}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
          <span className="flex items-center gap-1.5 font-medium text-red-700">
            <PhoneCall className="w-3.5 h-3.5 shrink-0" />
            <span>
              {ui.emergencyLabel}: <strong className="font-mono">{selectedCountry.emergencyNumber}</strong>
            </span>
          </span>
          <span aria-hidden="true" className="text-slate-300">|</span>
          <span className="flex items-center gap-1.5 text-slate-700">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-700 shrink-0" />
            <span>
              {selectedCountry.telemedicinePermitted
                ? ui.telemedicineEligible
                : ui.telemedicineRestricted}
            </span>
          </span>
          <span aria-hidden="true" className="hidden lg:inline text-slate-300">|</span>
          <span className="hidden lg:inline font-mono text-slate-500">
            {selectedCountry.timezone}
          </span>
        </div>
      </div>
    </div>
  );
}
