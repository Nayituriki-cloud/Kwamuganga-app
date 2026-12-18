import { useState } from 'react';
import {
  AlertTriangle,
  FileText,
  Languages,
  Loader2,
  Mic,
  MicOff,
  Send,
  ShieldAlert,
  Volume2,
} from 'lucide-react';
import type { CountryConfig, LanguageConfig } from '../types/healthcare';

interface AiAssistantSectionProps {
  selectedCountry: CountryConfig;
  selectedCity: string;
  selectedLanguage: LanguageConfig;
  languages: LanguageConfig[];
}

interface AssistantStructuredReply {
  reply: string;
  recommendedDepartment: string;
  doctorQuestions: string[];
  emergencyAlert: boolean;
  emergencyGuidance: string;
  medicalTermsGlossary: { term: string; plainExplanation: string }[];
  clinicalDisclaimer: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  structured?: AssistantStructuredReply;
}

interface ReportAnalysis {
  summary: string;
  urgencyLevel: 'routine' | 'prompt_review' | 'urgent';
  keyFindings: { marker: string; plainExplanation: string; statusNote: string }[];
  questionsForDoctor: string[];
  disclaimer: string;
}

interface TranslationResult {
  detectedSourceLanguage: string;
  translatedText: string;
  clinicalSafetyNote: string;
  keyTermsTranslated: { originalTerm: string; translatedTerm: string; meaning: string }[];
}

export function AiAssistantSection({
  selectedCountry,
  selectedCity,
  selectedLanguage,
  languages,
}: AiAssistantSectionProps) {
  const [activeTool, setActiveTool] = useState<'guide' | 'report' | 'translator'>('guide');

  // Guide state
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [guideLoading, setGuideLoading] = useState(false);
  const [guideError, setGuideError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);

  // Report explainer state
  const [reportText, setReportText] = useState(
    'Hemoglobin: 11.2 g/dL (Ref 12.0-15.5), Ferritin: 14 ng/mL, HbA1c: 5.4%, LDL Cholesterol: 3.1 mmol/L, TSH: 2.1 mIU/L'
  );
  const [reportResult, setReportResult] = useState<ReportAnalysis | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  // Translator state
  const [translateInput, setTranslateInput] = useState(
    'Take 500mg once daily after meals for 7 days. Return immediately if shortness of breath or facial swelling occurs.'
  );
  const [sourceLang, setSourceLang] = useState('Auto-detect');
  const [targetLang, setTargetLang] = useState(selectedLanguage.name);
  const [translateResult, setTranslateResult] = useState<TranslationResult | null>(null);
  const [translateLoading, setTranslateLoading] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);

  const speakText = (text: string, locale = selectedLanguage.speechLocale) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    window.speechSynthesis.speak(utterance);
  };

  const toggleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (!SpeechRec) {
      setGuideError('Voice-to-text is not supported in this browser. Please type your question.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new (SpeechRec as new () => {
        lang: string;
        interimResults: boolean;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      })();
      recognition.lang = selectedLanguage.speechLocale;
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript || '';
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setGuideError('Could not start microphone dictation.');
    }
  };

  const handleSendMessage = async (e?: React.FormEvent, presetPrompt?: string) => {
    if (e) e.preventDefault();
    const text = (presetPrompt ?? input).trim();
    if (!text || guideLoading) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!presetPrompt) setInput('');
    setGuideLoading(true);
    setGuideError(null);

    try {
      const response = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          languageName: selectedLanguage.name,
          languageNative: selectedLanguage.nativeName,
          countryName: selectedCountry.name,
          city: selectedCity,
          emergencyNumber: selectedCountry.emergencyNumber,
          history: nextMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Assistant request failed.');
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        structured: data as AssistantStructuredReply,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setGuideError(err instanceof Error ? err.message : 'Unable to reach AI health assistant.');
    } finally {
      setGuideLoading(false);
    }
  };

  const handleExplainReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportText.trim() || reportLoading) return;
    setReportLoading(true);
    setReportError(null);
    try {
      const response = await fetch('/api/ai/explain-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportText,
          languageName: selectedLanguage.name,
          countryName: selectedCountry.name,
          emergencyNumber: selectedCountry.emergencyNumber,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || 'Failed to explain medical report.');
      setReportResult(data as ReportAnalysis);
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Report explanation failed.');
    } finally {
      setReportLoading(false);
    }
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!translateInput.trim() || translateLoading) return;
    setTranslateLoading(true);
    setTranslateError(null);
    try {
      const response = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: translateInput,
          sourceLanguage: sourceLang,
          targetLanguage: targetLang,
          mode: 'doctor_patient',
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || 'Translation failed.');
      setTranslateResult(data as TranslationResult);
    } catch (err) {
      setTranslateError(err instanceof Error ? err.message : 'Translation request failed.');
    } finally {
      setTranslateLoading(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Multilingual Global AI Health Guide
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Communicating in <strong className="text-slate-900">{selectedLanguage.nativeName} ({selectedLanguage.name})</strong> · Configured for {selectedCity}, {selectedCountry.name} (Emergency: <span className="font-mono font-semibold text-red-700">{selectedCountry.emergencyNumber}</span>).
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setActiveTool('guide')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTool === 'guide' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Health Navigation
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('report')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTool === 'report' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Explain Medical Report
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('translator')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTool === 'translator' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Clinical Translator
          </button>
        </div>
      </div>

      {/* Clinical Guardrail Notice */}
      <div className="bg-slate-100 border border-slate-200 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-700">
        <ShieldAlert className="w-4 h-4 text-teal-800 shrink-0 mt-0.5" />
        <p>
          <strong>Clinical Safety Boundary:</strong> KWAMUGANGA AI explains general medical information, translates terminology, suggests appropriate departments, and prepares questions for your doctor. It never replaces licensed physicians, prescribes medications, or provides unverified diagnoses. For emergencies in {selectedCountry.name}, call <strong className="font-mono text-red-700">{selectedCountry.emergencyNumber}</strong>.
        </p>
      </div>

      {activeTool === 'guide' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="font-display text-base font-bold text-slate-900">
                Sample Multilingual Prompts
              </h2>
              <p className="text-xs text-slate-600">
                Ask in any language or switch your preferred language above—responses adapt automatically.
              </p>
              <div className="space-y-2">
                {[
                  'I have recurring headaches with sensitivity to light. Which department should I visit and what questions should I ask?',
                  'Explain what "HbA1c 5.3%" and "borderline Vitamin D" mean in simple terms.',
                  'I am traveling from Kigali to Zurich and need to share my cardiac records safely. How does cross-border care work?',
                  'Sudden crushing chest pressure and shortness of breath for 15 minutes.',
                ].map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(undefined, sample)}
                    className="w-full text-left p-3 text-xs text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col min-h-[520px]">
            <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[560px]">
              {messages.length === 0 && (
                <div className="py-12 text-center space-y-2">
                  <p className="text-base font-semibold text-slate-900">
                    Ask your healthcare navigation question in {selectedLanguage.nativeName}
                  </p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Use text or microphone voice-to-text below. Responses include recommended specialist departments, prepared doctor questions, and terminology explanations.
                  </p>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-2xl rounded-xl p-4 text-sm space-y-3 ${
                      msg.role === 'user'
                        ? 'bg-teal-700 text-white'
                        : 'bg-slate-50 border border-slate-200 text-slate-900'
                    }`}
                  >
                    {msg.structured?.emergencyAlert && (
                      <div className="bg-red-50 border border-red-300 text-red-900 rounded-lg p-3 flex items-start gap-2.5 text-xs">
                        <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold">
                            Emergency Warning · Call {selectedCountry.emergencyNumber} ({selectedCountry.name})
                          </div>
                          <p className="mt-0.5">{msg.structured.emergencyGuidance}</p>
                        </div>
                      </div>
                    )}

                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                    {msg.structured && (
                      <div className="pt-3 border-t border-slate-200 space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-slate-500">Recommended Department: </span>
                            <strong className="text-teal-800">{msg.structured.recommendedDepartment}</strong>
                          </div>
                          <button
                            type="button"
                            onClick={() => speakText(msg.text)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-300 rounded-md text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>Listen</span>
                          </button>
                        </div>

                        {msg.structured.doctorQuestions?.length > 0 && (
                          <div>
                            <div className="font-semibold text-slate-800 mb-1">
                              Questions Prepared for Your Doctor
                            </div>
                            <ul className="list-disc pl-4 space-y-1 text-slate-600">
                              {msg.structured.doctorQuestions.map((q, i) => (
                                <li key={i}>{q}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {msg.structured.medicalTermsGlossary?.length > 0 && (
                          <div>
                            <div className="font-semibold text-slate-800 mb-1">
                              Medical Terms Explained
                            </div>
                            <div className="space-y-1 text-slate-600">
                              {msg.structured.medicalTermsGlossary.map((g, i) => (
                                <div key={i}>
                                  <strong className="text-slate-800">{g.term}:</strong> {g.plainExplanation}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <p className="text-[11px] text-slate-500">{msg.structured.clinicalDisclaimer}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {guideLoading && (
                <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
                  <Loader2 className="w-4 h-4 animate-spin text-teal-700" />
                  <span>Preparing multilingual guidance in {selectedLanguage.nativeName}...</span>
                </div>
              )}

              {guideError && (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs">
                  {guideError}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => handleSendMessage(e)}
              className="p-4 border-t border-slate-200 flex items-center gap-2"
            >
              <button
                type="button"
                onClick={toggleVoiceInput}
                title="Voice-to-text input"
                className={`p-2.5 rounded-lg border transition-colors cursor-pointer ${
                  isListening
                    ? 'bg-red-50 border-red-300 text-red-700'
                    : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask in ${selectedLanguage.nativeName}...`}
                className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
              <button
                type="submit"
                disabled={guideLoading || !input.trim()}
                className="px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 rounded-lg inline-flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTool === 'report' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleExplainReport}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-700" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Paste Lab or Clinical Report
              </h2>
            </div>
            <p className="text-xs text-slate-600">
              Your original report text is preserved untouched. KWAMUGANGA AI translates and explains findings in {selectedLanguage.nativeName}.
            </p>
            <textarea
              rows={8}
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              className="w-full p-3 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
            <button
              type="submit"
              disabled={reportLoading || !reportText.trim()}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {reportLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Explain Report in {selectedLanguage.nativeName}</span>
            </button>
            {reportError && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {reportError}
              </div>
            )}
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
            {!reportResult ? (
              <div className="h-full flex flex-col justify-center items-center text-center py-12 space-y-2">
                <p className="text-sm font-semibold text-slate-900">
                  Accessible Medical Report Breakdown
                </p>
                <p className="text-xs text-slate-500 max-w-md">
                  Submit a lab result or discharge summary on the left to view plain-language biomarker explanations and doctor follow-up questions.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
                  <div>
                    <div className="text-xs text-slate-500">
                      Review Priority: <strong className="text-slate-900">{reportResult.urgencyLevel.replace('_', ' ')}</strong>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Summary in {selectedLanguage.nativeName}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(reportResult.summary)}
                    className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Read Aloud</span>
                  </button>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{reportResult.summary}</p>

                {reportResult.keyFindings?.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-800">Key Markers</h4>
                    <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                      {reportResult.keyFindings.map((item, idx) => (
                        <div key={idx} className="p-3 text-xs space-y-1">
                          <div className="flex justify-between gap-2 font-semibold text-slate-900">
                            <span>{item.marker}</span>
                            <span className="text-teal-800">{item.statusNote}</span>
                          </div>
                          <p className="text-slate-600">{item.plainExplanation}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {reportResult.questionsForDoctor?.length > 0 && (
                  <div className="space-y-1.5 text-xs">
                    <h4 className="font-semibold text-slate-800">Questions for Your Clinician</h4>
                    <ul className="list-disc pl-4 space-y-1 text-slate-600">
                      {reportResult.questionsForDoctor.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-[11px] text-slate-500 border-t border-slate-100 pt-3">
                  {reportResult.disclaimer}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTool === 'translator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleTranslate}
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Languages className="w-5 h-5 text-teal-700" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Original Clinical Text (Preserved Verbatim)
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Source Language</label>
                <select
                  value={sourceLang}
                  onChange={(e) => setSourceLang(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  <option value="Auto-detect">Auto-detect</option>
                  {languages.filter((l) => l.enabled).map((l) => (
                    <option key={l.code} value={l.name}>
                      {l.name} ({l.nativeName})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Language</label>
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                >
                  {languages.filter((l) => l.enabled).map((l) => (
                    <option key={l.code} value={l.name}>
                      {l.name} ({l.nativeName})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <textarea
              rows={6}
              value={translateInput}
              onChange={(e) => setTranslateInput(e.target.value)}
              className="w-full p-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
            />

            <button
              type="submit"
              disabled={translateLoading || !translateInput.trim()}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {translateLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Translate Separately</span>
            </button>

            {translateError && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {translateError}
              </div>
            )}
          </form>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              AI Medical Translation ({targetLang})
            </h2>
            {!translateResult ? (
              <p className="text-xs text-slate-500 py-8">
                Translated text and clinical terminology breakdown appear separately here so the original record is never overwritten.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="text-xs text-slate-500">
                  Detected Source: <strong className="text-slate-800">{translateResult.detectedSourceLanguage}</strong>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 leading-relaxed">
                  {translateResult.translatedText}
                </div>
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  {translateResult.clinicalSafetyNote}
                </p>
                {translateResult.keyTermsTranslated?.length > 0 && (
                  <div className="space-y-1.5 text-xs">
                    <div className="font-semibold text-slate-800">Medical Terminology Mapping</div>
                    {translateResult.keyTermsTranslated.map((t, idx) => (
                      <div key={idx} className="text-slate-600">
                        <strong className="text-slate-900">{t.originalTerm}</strong> →{' '}
                        <strong className="text-teal-800">{t.translatedTerm}</strong> · {t.meaning}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
