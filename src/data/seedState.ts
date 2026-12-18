import type {
  Appointment,
  AuditLogEntry,
  FamilyMember,
  InsuranceClaim,
  InsurancePolicy,
  MedicalRecord,
  PatientProfile,
  Prescription,
} from '../types/healthcare';

export const DEFAULT_PATIENT_PROFILE: PatientProfile = {
  fullName: 'Aline Uwimana',
  dateOfBirth: '1991-06-14',
  bloodGroup: 'O+',
  countryCode: 'RW',
  region: 'Kigali City',
  city: 'Kigali',
  preferredLanguage: 'en',
  timezone: 'Africa/Kigali',
  currencyCode: 'RWF',
  emergencyContactName: 'Jean-Paul Mugisha',
  emergencyContactPhone: '+250 788 000 112',
  crossBorderSharingConsent: true,
  dataMinimizationConsent: true,
  allergies: ['Penicillin (Mild Rash)'],
};

export const INITIAL_RECORDS: MedicalRecord[] = [
  {
    id: 'ehr-2026-091',
    title: 'Comprehensive Cardiac & Lipid Panel Consultation',
    dateIso: '2026-11-18',
    providerName: 'Dr. Amina Okafor, FACC',
    facilityCountryCode: 'RW',
    facilityCity: 'Kigali',
    originalLanguageCode: 'fr',
    originalText:
      'Tension artérielle stable à 118/76 mmHg. Fréquence cardiaque régulière à 68 bpm. Cholestérol LDL : 2,4 mmol/L (dans la norme). Continuer une activité physique modérée 150 minutes par semaine et contrôler la glycémie à jeun dans 6 mois.',
    recordType: 'consultation',
    sharedCrossBorder: true,
  },
  {
    id: 'ehr-2026-084',
    title: 'Complete Blood Count & HbA1c Reference Lab',
    dateIso: '2026-10-29',
    providerName: 'East Africa Reference Diagnostics Lab',
    facilityCountryCode: 'KE',
    facilityCity: 'Nairobi',
    originalLanguageCode: 'en',
    originalText:
      'Hemoglobin: 13.8 g/dL (Ref 12.0-15.5). WBC: 6.1 x10^9/L. Platelets: 248 x10^9/L. Fasting Glucose: 4.9 mmol/L. HbA1c: 5.3% (Normal). Vitamin D (25-OH): 24 ng/mL (Borderline insufficient — discuss dietary or oral supplementation with physician).',
    recordType: 'lab_result',
    sharedCrossBorder: false,
  },
  {
    id: 'ehr-2026-062',
    title: 'Neurological Migraine Follow-up Summary',
    dateIso: '2026-09-12',
    providerName: 'Dr. Kenji Tanaka, M.D.',
    facilityCountryCode: 'JP',
    facilityCity: 'Tokyo',
    originalLanguageCode: 'ja',
    originalText:
      '視覚前兆を伴う反復性片頭痛の経過は良好。過去30日間の発作頻度は月4回から1回へ減少。十分な水分補給と睡眠リズムの維持を継続し、赤信号症状（突然の激しい頭痛や視覚障害の持続）があれば直ちに受診すること。',
    recordType: 'referral',
    sharedCrossBorder: true,
  },
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-701',
    providerId: 'prov-dr-amina',
    providerName: 'Dr. Amina Okafor, FACC',
    specialty: 'Interventional Cardiology & Preventive Heart Care',
    category: 'Specialist',
    mode: 'telemedicine_video',
    scheduledDate: '2026-12-19',
    scheduledTime: '16:00',
    timezone: 'Africa/Kigali',
    countryCode: 'RW',
    city: 'Kigali',
    feeUsd: 55,
    paidCurrency: 'RWF',
    paidAmountLocal: 76180,
    exchangeRateDate: '2026-12-17',
    paymentMethod: 'MTN MoMo',
    insuranceApplied: 'RSSB (RAMA)',
    status: 'confirmed',
    reason: 'Six-month preventive cardiovascular & lipid follow-up',
  },
];

export const INITIAL_PRESCRIPTIONS: Prescription[] = [
  {
    id: 'rx-101',
    medicationName: 'Cholecalciferol (Vitamin D3)',
    dosage: '1000 IU Capsule',
    schedule: 'Once daily with breakfast',
    prescribedBy: 'Dr. Amina Okafor, FACC',
    pharmacyName: 'Kigali Central Clinical Pharmacy',
    countryCode: 'RW',
    refillsRemaining: 2,
    takenToday: false,
    nextDoseTime: '08:00',
  },
  {
    id: 'rx-102',
    medicationName: 'Sumatriptan (Acute Migraine Rescue)',
    dosage: '50 mg Tablet',
    schedule: 'As needed at migraine onset (max 2 doses / 24h)',
    prescribedBy: 'Dr. Kenji Tanaka, M.D.',
    pharmacyName: 'Kigali Central Clinical Pharmacy',
    countryCode: 'RW',
    refillsRemaining: 1,
    takenToday: false,
    nextDoseTime: 'PRN',
  },
];

export const INITIAL_FAMILY: FamilyMember[] = [
  {
    id: 'fam-1',
    name: 'Kezia Mugisha',
    relationship: 'Daughter',
    age: 7,
    countryCode: 'RW',
    preferredLanguage: 'rw',
    primaryInsurance: 'RSSB (RAMA)',
  },
  {
    id: 'fam-2',
    name: 'Emmanuel Mugisha',
    relationship: 'Father',
    age: 64,
    countryCode: 'RW',
    preferredLanguage: 'rw',
    primaryInsurance: 'Mutuelle de Santé',
  },
];

export const INITIAL_INSURANCE: InsurancePolicy[] = [
  {
    id: 'ins-rw-01',
    providerName: 'RSSB (RAMA)',
    policyNumber: 'RW-RAMA-8841209',
    countryCode: 'RW',
    coverageType: 'National Public',
    coverageStatus: 'verified',
    annualLimitUsd: 18000,
    remainingUsd: 16450,
  },
  {
    id: 'ins-intl-02',
    providerName: 'Allianz Care International',
    policyNumber: 'ALZ-GLB-449012',
    countryCode: 'CH',
    coverageType: 'International Travel & Expat',
    coverageStatus: 'verified',
    annualLimitUsd: 250000,
    remainingUsd: 248200,
  },
];

export const INITIAL_CLAIMS: InsuranceClaim[] = [
  {
    id: 'clm-304',
    policyId: 'ins-rw-01',
    providerName: 'RSSB (RAMA)',
    facilityName: 'King Faisal International Referral Hospital',
    serviceDate: '2026-11-18',
    amountUsd: 45,
    status: 'approved',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-01',
    timestampIso: '2026-12-17T10:14:00Z',
    actor: 'Patient (Aline Uwimana)',
    action: 'Cross-Border Record Consent Granted',
    jurisdiction: 'RW → JP',
    detail: 'Authorized read-only access to EHR-2026-091 for Dr. Kenji Tanaka (Tokyo).',
  },
  {
    id: 'aud-02',
    timestampIso: '2026-12-17T08:30:00Z',
    actor: 'System Compliance Gate',
    action: 'Jurisdiction Licensing Check Passed',
    jurisdiction: 'RW',
    detail: 'Verified RMDC-CARD-4421 eligibility for domestic telemedicine in Kigali City.',
  },
];
