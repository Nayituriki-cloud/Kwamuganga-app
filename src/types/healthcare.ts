export type AppSection = 'overview' | 'directory' | 'patient-hub' | 'ai-assistant' | 'global-admin';

export type ProviderCategory =
  | 'Hospital'
  | 'Clinic'
  | 'Doctor'
  | 'Nurse'
  | 'Pharmacy'
  | 'Laboratory'
  | 'Dentist'
  | 'Specialist'
  | 'Rehabilitation Centre'
  | 'Mental Healthcare'
  | 'Emergency Provider';

export interface LanguageConfig {
  code: string;
  name: string;
  nativeName: string;
  speechLocale: string;
  dir: 'ltr' | 'rtl';
  regionLabel: string;
  enabled: boolean;
}

export interface PaymentGateway {
  id: string;
  name: string;
  type: 'card' | 'mobile_money' | 'bank_transfer' | 'digital_wallet' | 'insurance';
  supportedInCountries: string[];
}

export interface CountryConfig {
  code: string;
  name: string;
  continent: 'Africa' | 'Europe' | 'Americas' | 'Asia-Pacific' | 'Middle East';
  regions: { name: string; cities: string[] }[];
  defaultLanguageCode: string;
  supportedLanguages: string[];
  timezone: string;
  currencyCode: string;
  currencySymbol: string;
  usdRate: number;
  rateUpdatedAt: string;
  dateFormatLocale: string;
  emergencyNumber: string;
  ambulanceNumber: string;
  telemedicinePermitted: boolean;
  crossBorderRxPermitted: boolean;
  dataResidencyRegion: string;
  regulatoryFramework: string;
  activationStatus: 'active' | 'pilot' | 'regulatory_review';
  launchPhase: number;
  paymentMethods: string[];
  insurancePartners: string[];
}

export interface HealthcareProvider {
  id: string;
  name: string;
  category: ProviderCategory;
  specialty: string;
  countryCode: string;
  countryName: string;
  region: string;
  city: string;
  languages: string[];
  verifiedLicense: string;
  licensingJurisdiction: string;
  telemedicineEligibleCountries: string[];
  telemedicineAvailable: boolean;
  inPersonAvailable: boolean;
  nextAvailableSlot: string;
  feeUsd: number;
  rating: number;
  reviewCount: number;
  imageUrl?: string;
  accreditation: string;
  verificationStatus: 'verified' | 'pending_review' | 'suspended';
  bio: string;
}

export interface PatientProfile {
  fullName: string;
  dateOfBirth: string;
  bloodGroup: string;
  countryCode: string;
  region: string;
  city: string;
  preferredLanguage: string;
  timezone: string;
  currencyCode: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  crossBorderSharingConsent: boolean;
  dataMinimizationConsent: boolean;
  allergies: string[];
}

export interface MedicalRecord {
  id: string;
  title: string;
  dateIso: string;
  providerName: string;
  facilityCountryCode: string;
  facilityCity: string;
  originalLanguageCode: string;
  originalText: string;
  recordType: 'consultation' | 'lab_result' | 'prescription' | 'imaging' | 'referral';
  sharedCrossBorder: boolean;
  aiTranslation?: {
    targetLanguageCode: string;
    translatedText: string;
    clinicalSafetyNote: string;
    translatedAt: string;
  };
}

export interface Appointment {
  id: string;
  providerId: string;
  providerName: string;
  specialty: string;
  category: ProviderCategory;
  mode: 'telemedicine_video' | 'telemedicine_audio' | 'in_person';
  scheduledDate: string;
  scheduledTime: string;
  timezone: string;
  countryCode: string;
  city: string;
  feeUsd: number;
  paidCurrency: string;
  paidAmountLocal: number;
  exchangeRateDate: string;
  paymentMethod: string;
  insuranceApplied?: string;
  status: 'confirmed' | 'completed' | 'cancelled';
  reason: string;
}

export interface Prescription {
  id: string;
  medicationName: string;
  dosage: string;
  schedule: string;
  prescribedBy: string;
  pharmacyName: string;
  countryCode: string;
  refillsRemaining: number;
  takenToday: boolean;
  nextDoseTime: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
  age: number;
  countryCode: string;
  preferredLanguage: string;
  primaryInsurance: string;
}

export interface InsurancePolicy {
  id: string;
  providerName: string;
  policyNumber: string;
  countryCode: string;
  coverageType: 'National Public' | 'Private Domestic' | 'International Travel & Expat';
  coverageStatus: 'verified' | 'pending';
  annualLimitUsd: number;
  remainingUsd: number;
}

export interface InsuranceClaim {
  id: string;
  policyId: string;
  providerName: string;
  facilityName: string;
  serviceDate: string;
  amountUsd: number;
  status: 'approved' | 'in_review' | 'submitted';
}

export interface AuditLogEntry {
  id: string;
  timestampIso: string;
  actor: string;
  action: string;
  jurisdiction: string;
  detail: string;
}
