import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FilePlus2,
  HeartPulse,
  Languages,
  Loader2,
  Lock,
  Mic,
  Pill,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  Video,
  VideoOff,
} from 'lucide-react';
import type {
  Appointment,
  CountryConfig,
  FamilyMember,
  InsuranceClaim,
  InsurancePolicy,
  LanguageConfig,
  MedicalRecord,
  PatientProfile,
  Prescription,
} from '../types/healthcare';
import { formatCurrency } from '../data/countries';

interface PatientHubSectionProps {
  profile: PatientProfile;
  onUpdateProfile: (next: PatientProfile) => void;
  countries: CountryConfig[];
  selectedCountry: CountryConfig;
  languages: LanguageConfig[];
  selectedLanguage: LanguageConfig;
  records: MedicalRecord[];
  onUpdateRecords: (next: MedicalRecord[]) => void;
  appointments: Appointment[];
  onCancelAppointment: (id: string) => void;
  prescriptions: Prescription[];
  onToggleDose: (id: string) => void;
  familyMembers: FamilyMember[];
  onAddFamilyMember: (member: FamilyMember) => void;
  insurancePolicies: InsurancePolicy[];
  onAddInsurancePolicy: (policy: InsurancePolicy) => void;
  claims: InsuranceClaim[];
  onAddClaim: (claim: InsuranceClaim) => void;
  onLogAudit: (action: string, jurisdiction: string, detail: string) => void;
  onOpenDirectory: () => void;
  onResetLocalData: () => void;
}

type HubTab = 'ehr' | 'telemedicine' | 'meds_family' | 'insurance' | 'profile';

export function PatientHubSection({
  profile,
  onUpdateProfile,
  countries,
  selectedCountry,
  languages,
  selectedLanguage,
  records,
  onUpdateRecords,
  appointments,
  onCancelAppointment,
  prescriptions,
  onToggleDose,
  familyMembers,
  onAddFamilyMember,
  insurancePolicies,
  onAddInsurancePolicy,
  claims,
  onAddClaim,
  onLogAudit,
  onOpenDirectory,
  onResetLocalData,
}: PatientHubSectionProps) {
  const [activeTab, setActiveTab] = useState<HubTab>('ehr');
  const [translatingRecordId, setTranslatingRecordId] = useState<string | null>(null);
  const [ehrError, setEhrError] = useState<string | null>(null);

  // Add record modal/form
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocProvider, setNewDocProvider] = useState('');
  const [newDocLang, setNewDocLang] = useState('en');
  const [newDocText, setNewDocText] = useState('');
  const [showAddDoc, setShowAddDoc] = useState(false);

  // Telemedicine state
  const [activeAptId, setActiveAptId] = useState<string>(appointments[0]?.id || '');
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [teleChatInput, setTeleChatInput] = useState('');
  const [teleMessages, setTeleMessages] = useState<
    { id: string; sender: 'patient' | 'doctor'; original: string; translated?: string; lang: string }[]
  >([
    {
      id: 'tm-1',
      sender: 'doctor',
      original: 'Bonjour Aline, votre tension artérielle récente est excellente. Avez-vous ressenti des maux de tête cette semaine ?',
      translated: 'Hello Aline, your recent blood pressure is excellent. Have you experienced any headaches this week?',
      lang: 'French',
    },
  ]);
  const [teleTranslating, setTeleTranslating] = useState(false);

  // Family form
  const [famName, setFamName] = useState('');
  const [famRel, setFamRel] = useState('Child');
  const [famAge, setFamAge] = useState('12');

  // Insurance form
  const [insProvider, setInsProvider] = useState(selectedCountry.insurancePartners[0] || '');
  const [insNumber, setInsNumber] = useState('');
  const [insType, setInsType] = useState<InsurancePolicy['coverageType']>('National Public');

  // Claim form
  const [claimFacility, setClaimFacility] = useState('');
  const [claimAmountUsd, setClaimAmountUsd] = useState('45');

  const translateMedicalRecord = async (record: MedicalRecord) => {
    setTranslatingRecordId(record.id);
    setEhrError(null);
    try {
      const response = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: record.originalText,
          sourceLanguage: record.originalLanguageCode,
          targetLanguage: selectedLanguage.name,
          mode: 'clinical_record',
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || 'Translation failed.');

      const updated = records.map((r) =>
        r.id === record.id
          ? {
              ...r,
              aiTranslation: {
                targetLanguageCode: selectedLanguage.code,
                translatedText: data.translatedText,
                clinicalSafetyNote: data.clinicalSafetyNote,
                translatedAt: new Date().toISOString().slice(0, 10),
              },
            }
          : r
      );
      onUpdateRecords(updated);
      onLogAudit(
        'Dual-Record AI Translation Generated',
        `${record.facilityCountryCode} → ${selectedLanguage.code.toUpperCase()}`,
        `Translated ${record.id} separately while preserving original ${record.originalLanguageCode.toUpperCase()} record.`
      );
    } catch (err) {
      setEhrError(err instanceof Error ? err.message : 'Unable to translate record.');
    } finally {
      setTranslatingRecordId(null);
    }
  };

  const toggleRecordCrossBorder = (recordId: string) => {
    const updated = records.map((r) =>
      r.id === recordId ? { ...r, sharedCrossBorder: !r.sharedCrossBorder } : r
    );
    onUpdateRecords(updated);
    const target = updated.find((r) => r.id === recordId);
    if (target) {
      onLogAudit(
        target.sharedCrossBorder ? 'Cross-Border EHR Share Enabled' : 'Cross-Border EHR Share Revoked',
        profile.countryCode,
        `Patient updated cross-border authorization for ${target.id}.`
      );
    }
  };

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle.trim() || !newDocText.trim()) return;
    const newRec: MedicalRecord = {
      id: `ehr-${Date.now().toString().slice(-6)}`,
      title: newDocTitle.trim(),
      dateIso: new Date().toISOString().slice(0, 10),
      providerName: newDocProvider.trim() || 'Patient Uploaded Document',
      facilityCountryCode: profile.countryCode,
      facilityCity: profile.city,
      originalLanguageCode: newDocLang,
      originalText: newDocText.trim(),
      recordType: 'consultation',
      sharedCrossBorder: profile.crossBorderSharingConsent,
    };
    onUpdateRecords([newRec, ...records]);
    onLogAudit('Medical Document Stored', profile.countryCode, `Added ${newRec.id} in ${newDocLang.toUpperCase()}.`);
    setNewDocTitle('');
    setNewDocProvider('');
    setNewDocText('');
    setShowAddDoc(false);
  };

  const handleExportEhr = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      patient: profile,
      records,
      prescriptions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kwamuganga-ehr-${profile.fullName.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onLogAudit('EHR Portable Export', profile.countryCode, 'Patient downloaded structured EHR bundle.');
  };

  const handleSendTeleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teleChatInput.trim() || teleTranslating) return;
    const rawMsg = teleChatInput.trim();
    setTeleChatInput('');
    setTeleTranslating(true);
    let translated = '';
    try {
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: rawMsg,
          sourceLanguage: selectedLanguage.name,
          targetLanguage: selectedLanguage.code === 'fr' ? 'English' : 'French',
          mode: 'doctor_patient',
        }),
      });
      const data = await res.json();
      if (res.ok && data.translatedText) {
        translated = data.translatedText;
      }
    } catch {
      // keep original even if translation fails
    } finally {
      setTeleTranslating(false);
    }

    setTeleMessages((prev) => [
      ...prev,
      {
        id: `tm-${Date.now()}`,
        sender: 'patient',
        original: rawMsg,
        translated: translated || undefined,
        lang: selectedLanguage.name,
      },
    ]);
  };

  const handleAddFamily = (e: React.FormEvent) => {
    e.preventDefault();
    if (!famName.trim()) return;
    onAddFamilyMember({
      id: `fam-${Date.now()}`,
      name: famName.trim(),
      relationship: famRel,
      age: Number(famAge) || 30,
      countryCode: profile.countryCode,
      preferredLanguage: profile.preferredLanguage,
      primaryInsurance: insurancePolicies[0]?.providerName || 'Uninsured',
    });
    setFamName('');
  };

  const handleAddPolicy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!insProvider.trim() || !insNumber.trim()) return;
    onAddInsurancePolicy({
      id: `ins-${Date.now()}`,
      providerName: insProvider.trim(),
      policyNumber: insNumber.trim(),
      countryCode: selectedCountry.code,
      coverageType: insType,
      coverageStatus: 'verified',
      annualLimitUsd: 50000,
      remainingUsd: 50000,
    });
    onLogAudit('Insurance Policy Registered', selectedCountry.code, `Verified ${insProvider.trim()} (${insNumber.trim()}).`);
    setInsNumber('');
  };

  const handleAddClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimFacility.trim() || insurancePolicies.length === 0) return;
    const pol = insurancePolicies[0];
    onAddClaim({
      id: `clm-${Date.now().toString().slice(-4)}`,
      policyId: pol.id,
      providerName: pol.providerName,
      facilityName: claimFacility.trim(),
      serviceDate: new Date().toISOString().slice(0, 10),
      amountUsd: Number(claimAmountUsd) || 45,
      status: 'submitted',
    });
    setClaimFacility('');
  };

  const activeAppointment = appointments.find((a) => a.id === activeAptId) || appointments[0];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Global Patient Care Hub · {profile.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {profile.city}, {selectedCountry.name} · Blood Group <span className="font-mono font-semibold text-slate-900">{profile.bloodGroup}</span> · Cross-Border Consent:{' '}
            <strong className={profile.crossBorderSharingConsent ? 'text-teal-800' : 'text-slate-700'}>
              {profile.crossBorderSharingConsent ? 'Authorized' : 'Domestic Only'}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {[
            { id: 'ehr' as HubTab, label: 'Health Records' },
            { id: 'telemedicine' as HubTab, label: 'Telemedicine & Visits' },
            { id: 'meds_family' as HubTab, label: 'Rx & Family' },
            { id: 'insurance' as HubTab, label: 'Insurance & Claims' },
            { id: 'profile' as HubTab, label: 'Country & Privacy' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: EHR & DUAL-LANGUAGE PRESERVATION */}
      {activeTab === 'ehr' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600 max-w-2xl">
              Original clinical notes are preserved verbatim in their source language. AI translations are rendered in a separate panel with a clinical review notice.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportEhr}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export EHR</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddDoc((v) => !v)}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>Store Medical Record</span>
              </button>
            </div>
          </div>

          {ehrError && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs">
              {ehrError}
            </div>
          )}

          {showAddDoc && (
            <form
              onSubmit={handleAddRecord}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <h2 className="font-display text-base font-bold text-slate-900">
                Add New Electronic Health Document
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={newDocTitle}
                  onChange={(e) => setNewDocTitle(e.target.value)}
                  placeholder="Document Title (e.g. Chest X-Ray Summary)"
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={newDocProvider}
                  onChange={(e) => setNewDocProvider(e.target.value)}
                  placeholder="Hospital or Clinician Name"
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <select
                  value={newDocLang}
                  onChange={(e) => setNewDocLang(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                >
                  {languages.filter((l) => l.enabled).map((l) => (
                    <option key={l.code} value={l.code}>
                      Original Language: {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={3}
                required
                value={newDocText}
                onChange={(e) => setNewDocText(e.target.value)}
                placeholder="Enter verbatim clinical note or lab findings..."
                className="w-full p-3 text-sm border border-slate-300 rounded-lg"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddDoc(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
                >
                  Save Original Record
                </button>
              </div>
            </form>
          )}

          <div className="space-y-4">
            {records.map((rec) => {
              const origLang = languages.find((l) => l.code === rec.originalLanguageCode);
              return (
                <article
                  key={rec.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="text-xs text-slate-500 font-mono">
                        {rec.id.toUpperCase()} · {rec.dateIso} · {rec.facilityCity} ({rec.facilityCountryCode})
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                        {rec.title}
                      </h3>
                      <div className="text-xs text-slate-600 mt-0.5">
                        Issued by {rec.providerName} · Original Language: <strong>{origLang?.nativeName || rec.originalLanguageCode}</strong>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleRecordCrossBorder(rec.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                          rec.sharedCrossBorder
                            ? 'bg-teal-50 border-teal-200 text-teal-900'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <Lock className="w-3 h-3 inline mr-1" />
                        {rec.sharedCrossBorder ? 'Cross-Border Authorized' : 'Domestic Only'}
                      </button>

                      <button
                        type="button"
                        disabled={translatingRecordId === rec.id}
                        onClick={() => translateMedicalRecord(rec)}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {translatingRecordId === rec.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Languages className="w-3.5 h-3.5" />
                        )}
                        <span>Translate to {selectedLanguage.nativeName}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-500">
                        Original Verbatim Record ({origLang?.name || rec.originalLanguageCode})
                      </div>
                      <p className="text-sm text-slate-900 leading-relaxed">{rec.originalText}</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5">
                      <div className="text-[11px] font-semibold text-teal-800">
                        Separate AI Translation View ({selectedLanguage.nativeName})
                      </div>
                      {rec.aiTranslation ? (
                        <div className="space-y-2">
                          <p className="text-sm text-slate-900 leading-relaxed">
                            {rec.aiTranslation.translatedText}
                          </p>
                          <p className="text-[11px] text-amber-800">
                            {rec.aiTranslation.clinicalSafetyNote} (Translated {rec.aiTranslation.translatedAt})
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Click &ldquo;Translate to {selectedLanguage.nativeName}&rdquo; to generate a separate translation while keeping the original clinical record unaltered.
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: APPOINTMENTS & TELEMEDICINE ROOM */}
      {activeTab === 'telemedicine' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Scheduled Appointments ({appointments.length})
              </h2>
              <button
                type="button"
                onClick={onOpenDirectory}
                className="text-xs font-semibold text-teal-800 hover:underline cursor-pointer"
              >
                + New Booking
              </button>
            </div>

            {appointments.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-center space-y-3">
                <p className="text-sm font-medium text-slate-800">No upcoming appointments</p>
                <button
                  type="button"
                  onClick={onOpenDirectory}
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg cursor-pointer"
                >
                  Browse Global Directory
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map((apt) => (
                  <div
                    key={apt.id}
                    className={`bg-white border rounded-xl p-4 space-y-2 transition-colors ${
                      activeAppointment?.id === apt.id ? 'border-teal-700' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-mono text-slate-500">
                          {apt.scheduledDate} · {apt.scheduledTime} ({apt.timezone})
                        </div>
                        <h3 className="font-display text-sm font-bold text-slate-900">
                          {apt.providerName}
                        </h3>
                        <p className="text-xs text-slate-600">{apt.specialty}</p>
                      </div>
                      <span className="text-xs font-semibold text-teal-800 capitalize">
                        {apt.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 pt-2 border-t border-slate-100 flex flex-wrap justify-between gap-2">
                      <span className="font-mono">
                        {formatCurrency(apt.paidAmountLocal, apt.paidCurrency)} (Base ${apt.feeUsd} USD · {apt.exchangeRateDate})
                      </span>
                      <span>{apt.paymentMethod}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveAptId(apt.id)}
                        className="text-xs font-semibold text-teal-800 hover:underline cursor-pointer"
                      >
                        Open Consultation Room
                      </button>
                      {apt.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => onCancelAppointment(apt.id)}
                          className="text-xs text-slate-500 hover:text-red-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            <div className="bg-slate-900 text-white p-5 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-teal-300">
                    Encrypted International Telemedicine · Verified Jurisdiction
                  </div>
                  <h3 className="font-display text-lg font-bold">
                    {activeAppointment ? activeAppointment.providerName : 'Select an Appointment'}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMicOn((v) => !v)}
                    className={`p-2 rounded-lg text-xs cursor-pointer ${
                      micOn ? 'bg-slate-800 text-white' : 'bg-red-700 text-white'
                    }`}
                    title="Toggle microphone"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCameraOn((v) => !v)}
                    className={`p-2 rounded-lg text-xs cursor-pointer ${
                      cameraOn ? 'bg-teal-700 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                    title="Toggle camera"
                  >
                    {cameraOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="h-48 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center relative overflow-hidden">
                {cameraOn ? (
                  <div className="text-center space-y-1 px-4">
                    <Video className="w-8 h-8 text-teal-400 mx-auto" />
                    <p className="text-xs text-slate-200 font-medium">
                      Live Audio/Video Stream Ready · End-to-End Encrypted Session
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Real-time AI caption translation active ({selectedLanguage.nativeName})
                    </p>
                  </div>
                ) : (
                  <div className="text-center space-y-1 px-4">
                    <VideoOff className="w-7 h-7 text-slate-500 mx-auto" />
                    <p className="text-xs text-slate-300">
                      Camera paused · Audio consultation and translated clinical messaging active
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3 max-h-60 overflow-y-auto">
                <div className="text-xs font-semibold text-slate-700">
                  Live Multilingual Clinician–Patient Messaging
                </div>
                {teleMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3 rounded-lg text-xs space-y-1 ${
                      m.sender === 'patient'
                        ? 'bg-teal-50 border border-teal-200 ml-8'
                        : 'bg-slate-50 border border-slate-200 mr-8'
                    }`}
                  >
                    <div className="font-semibold text-slate-800">
                      {m.sender === 'patient' ? `${profile.fullName} (${m.lang})` : `Clinician (${m.lang})`}
                    </div>
                    <p className="text-slate-900">{m.original}</p>
                    {m.translated && (
                      <p className="text-teal-900 pt-1 border-t border-slate-200/70">
                        AI Translation: {m.translated}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendTeleChat} className="flex items-center gap-2 pt-2 border-t border-slate-200">
                <input
                  type="text"
                  value={teleChatInput}
                  onChange={(e) => setTeleChatInput(e.target.value)}
                  placeholder={`Message clinician in ${selectedLanguage.nativeName} (auto-translated)...`}
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  disabled={teleTranslating || !teleChatInput.trim()}
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {teleTranslating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Send</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PRESCRIPTIONS, MEDICATION REMINDERS & FAMILY */}
      {activeTab === 'meds_family' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Pill className="w-5 h-5 text-teal-700" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Prescriptions &amp; Daily Medication Reminders
              </h2>
            </div>

            <div className="divide-y divide-slate-200">
              {prescriptions.map((rx) => (
                <div key={rx.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-slate-900">
                      {rx.medicationName} · <span className="font-mono font-medium text-slate-700">{rx.dosage}</span>
                    </div>
                    <div className="text-xs text-slate-600">
                      {rx.schedule} · Next dose: <span className="font-mono">{rx.nextDoseTime}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      Prescribed by {rx.prescribedBy} · Pharmacy: {rx.pharmacyName} ({rx.refillsRemaining} refills left)
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleDose(rx.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 cursor-pointer ${
                      rx.takenToday
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {rx.takenToday ? 'Dose Logged Today' : 'Mark Dose Taken'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-700" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Family Health Management
              </h2>
            </div>

            <div className="divide-y divide-slate-200">
              {familyMembers.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{m.name}</div>
                    <div className="text-slate-600">
                      {m.relationship} · Age {m.age} · {m.primaryInsurance}
                    </div>
                  </div>
                  <span className="font-mono text-slate-500">{m.countryCode} / {m.preferredLanguage.toUpperCase()}</span>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddFamily} className="pt-3 border-t border-slate-200 space-y-3">
              <div className="text-xs font-semibold text-slate-800">Add Dependent or Family Member</div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={famName}
                  onChange={(e) => setFamName(e.target.value)}
                  placeholder="Full Name"
                  className="col-span-3 sm:col-span-1 px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <select
                  value={famRel}
                  onChange={(e) => setFamRel(e.target.value)}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  <option value="Child">Child</option>
                  <option value="Spouse">Spouse</option>
                  <option value="Parent">Parent</option>
                  <option value="Sibling">Sibling</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={famAge}
                  onChange={(e) => setFamAge(e.target.value)}
                  placeholder="Age"
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Family Member</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: GLOBAL INSURANCE & CLAIMS */}
      {activeTab === 'insurance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-teal-700" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Registered Health Insurance Policies
              </h2>
            </div>

            <div className="space-y-3">
              {insurancePolicies.map((pol) => (
                <div key={pol.id} className="border border-slate-200 rounded-lg p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <strong className="text-slate-900">{pol.providerName}</strong>
                    <span className="text-xs font-semibold text-teal-800 capitalize">{pol.coverageStatus}</span>
                  </div>
                  <div className="text-xs text-slate-600 font-mono">
                    Policy #{pol.policyNumber} · {pol.coverageType} · Country: {pol.countryCode}
                  </div>
                  <div className="text-xs text-slate-700 font-mono tabular-nums">
                    Remaining Annual Coverage: ${pol.remainingUsd.toLocaleString()} / ${pol.annualLimitUsd.toLocaleString()} USD
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddPolicy} className="pt-4 border-t border-slate-200 space-y-3">
              <div className="text-xs font-semibold text-slate-800">
                Register Domestic or International Insurance
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={insProvider}
                  onChange={(e) => setInsProvider(e.target.value)}
                  placeholder="Insurer (e.g. RSSB, Bupa, NHS)"
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={insNumber}
                  onChange={(e) => setInsNumber(e.target.value)}
                  placeholder="Policy / Member ID"
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <select
                value={insType}
                onChange={(e) => setInsType(e.target.value as InsurancePolicy['coverageType'])}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              >
                <option value="National Public">National Public</option>
                <option value="Private Domestic">Private Domestic</option>
                <option value="International Travel & Expat">International Travel &amp; Expat</option>
              </select>
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
              >
                Verify &amp; Link Policy
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-teal-700" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Claims &amp; Hospital Payment Coordination
              </h2>
            </div>

            <div className="divide-y divide-slate-200">
              {claims.map((clm) => (
                <div key={clm.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">{clm.facilityName}</div>
                    <div className="text-slate-600">
                      {clm.providerName} · Service Date {clm.serviceDate}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-slate-900">${clm.amountUsd.toFixed(2)} USD</div>
                    <div className="text-teal-800 capitalize">{clm.status.replace('_', ' ')}</div>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddClaim} className="pt-4 border-t border-slate-200 space-y-3">
              <div className="text-xs font-semibold text-slate-800">Submit Reimbursement Claim</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={claimFacility}
                  onChange={(e) => setClaimFacility(e.target.value)}
                  placeholder="Hospital / Clinic Name"
                  className="sm:col-span-2 px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
                <input
                  type="number"
                  min={1}
                  required
                  value={claimAmountUsd}
                  onChange={(e) => setClaimAmountUsd(e.target.value)}
                  placeholder="Amount (USD)"
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Submit Claim to Insurer
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 5: PROFILE, GLOBAL COUNTRY REGISTRATION & PRIVACY CONTROLS */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Global Patient Account &amp; Country Registration
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => onUpdateProfile({ ...profile, fullName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={profile.dateOfBirth}
                  onChange={(e) => onUpdateProfile({ ...profile, dateOfBirth: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Country of Residence</label>
                <select
                  value={profile.countryCode}
                  onChange={(e) => {
                    const nextC = countries.find((c) => c.code === e.target.value);
                    if (nextC) {
                      onUpdateProfile({
                        ...profile,
                        countryCode: nextC.code,
                        region: nextC.regions[0]?.name || '',
                        city: nextC.regions[0]?.cities[0] || '',
                        timezone: nextC.timezone,
                        currencyCode: nextC.currencyCode,
                      });
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name} ({c.currencyCode} · {c.timezone})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Emergency Contact</label>
                <input
                  type="text"
                  value={profile.emergencyContactPhone}
                  onChange={(e) => onUpdateProfile({ ...profile, emergencyContactPhone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-3 text-xs">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.crossBorderSharingConsent}
                  onChange={(e) => {
                    onUpdateProfile({ ...profile, crossBorderSharingConsent: e.target.checked });
                    onLogAudit(
                      'Global Consent Preference Updated',
                      profile.countryCode,
                      `Cross-border EHR authorization set to ${e.target.checked}.`
                    );
                  }}
                  className="mt-0.5 rounded border-slate-300 text-teal-700"
                />
                <span className="text-slate-700">
                  <strong>Cross-Border Medical Record Authorization:</strong> Allow authorized international doctors I explicitly select to view shared records across regional data nodes.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.dataMinimizationConsent}
                  onChange={(e) => onUpdateProfile({ ...profile, dataMinimizationConsent: e.target.checked })}
                  className="mt-0.5 rounded border-slate-300 text-teal-700"
                />
                <span className="text-slate-700">
                  <strong>Data Minimization &amp; Regional Storage Compliance:</strong> Store sensitive records in {selectedCountry.dataResidencyRegion} under {selectedCountry.regulatoryFramework}.
                </span>
              </label>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-teal-700" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Data Retention &amp; Deletion Controls
              </h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Patients retain full ownership of their medical history. You can export a portable JSON copy of your records at any time or reset local session storage.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleExportEhr}
                className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download My Data</span>
              </button>
              <button
                type="button"
                onClick={onResetLocalData}
                className="px-4 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset Local Records</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
