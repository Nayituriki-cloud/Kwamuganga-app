import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function handleAiError(res: Response, error: unknown, fallbackMsg: string) {
  console.error(fallbackMsg, error);
  const rawMessage = error instanceof Error ? error.message : String(error);
  if (rawMessage.includes('GEMINI_API_KEY')) {
    res.status(503).json({
      error: 'AI services require a configured GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }
  if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    res.status(403).json({
      error: 'The configured GEMINI_API_KEY was rejected. Please verify it in Settings > Secrets.',
    });
    return;
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    res.status(429).json({
      error: 'AI request quota temporarily reached. Please retry in a moment.',
    });
    return;
  }
  res.status(500).json({ error: fallbackMsg });
}

function safeJsonParse<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw.trim()) as T;
  } catch {
    return fallback;
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'kwamuganga-global', timestamp: new Date().toISOString() });
  });

  app.post('/api/ai/assistant', async (req: Request, res: Response) => {
    try {
      const {
        message,
        languageName = 'English',
        languageNative = 'English',
        countryName = 'Rwanda',
        city = 'Kigali',
        emergencyNumber = '112',
        history = [],
      } = req.body ?? {};

      if (typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Please enter a health question or symptom description.' });
        return;
      }

      const trimmedMessage = message.trim().slice(0, 3000);
      const safeHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .map((turn: { role?: string; text?: string }) =>
              `${turn?.role === 'assistant' ? 'Assistant' : 'Patient'}: ${String(turn?.text || '').slice(0, 600)}`
            )
            .join('\n')
        : '';

      const ai = getGeminiClient();

      const systemInstruction = `You are KWAMUGANGA GLOBAL's Multilingual Clinical Navigation Assistant.
You MUST write ALL response fields strictly in ${languageName} (${languageNative}).
User location context: ${city}, ${countryName}. Local Emergency Number: ${emergencyNumber}.

CRITICAL CLINICAL SAFETY RULES:
1. You NEVER replace a licensed physician, NEVER prescribe medications or dosages, and NEVER issue definitive medical diagnoses.
2. Explain general medical concepts clearly, translate complex medical terminology into everyday language, recommend the most appropriate medical department/specialist, and prepare 3-4 practical questions the patient can ask their doctor.
3. EMERGENCY TRIAGE: If the user mentions red-flag symptoms (chest pain/pressure, difficulty breathing, sudden weakness/numbness/facial droop, slurred speech, severe bleeding, suicidal ideation, anaphylaxis, unconsciousness, severe pregnancy pain), set emergencyAlert to true and instruct them clearly in ${languageName} to contact local emergency services (${emergencyNumber}) or go to the nearest emergency department immediately.
4. Keep explanations calm, respectful, accurate, and accessible for patients across diverse cultures.`;

      const promptInput = safeHistory
        ? `Recent conversation:\n${safeHistory}\n\nCurrent patient message:\n${trimmedMessage}`
        : trimmedMessage;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: promptInput,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: {
                type: 'string',
                description: 'Clear, empathetic general medical guidance in the user preferred language.',
              },
              recommendedDepartment: {
                type: 'string',
                description: 'Recommended medical specialty or department in the user preferred language.',
              },
              doctorQuestions: {
                type: 'array',
                items: { type: 'string' },
                description: '3 to 4 tailored questions the patient can ask a licensed doctor.',
              },
              emergencyAlert: {
                type: 'boolean',
                description: 'True only if red-flag emergency warning signs are present.',
              },
              emergencyGuidance: {
                type: 'string',
                description: 'Actionable emergency instruction referencing the local emergency number if emergencyAlert is true, otherwise empty string.',
              },
              medicalTermsGlossary: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    term: { type: 'string' },
                    plainExplanation: { type: 'string' },
                  },
                  required: ['term', 'plainExplanation'],
                },
              },
              clinicalDisclaimer: {
                type: 'string',
                description: 'Short reminder in the user preferred language that AI guidance does not replace a licensed clinician.',
              },
            },
            required: [
              'reply',
              'recommendedDepartment',
              'doctorQuestions',
              'emergencyAlert',
              'emergencyGuidance',
              'medicalTermsGlossary',
              'clinicalDisclaimer',
            ],
          },
        },
      });

      const parsed = safeJsonParse(interaction.output_text, {
        reply: interaction.output_text || 'Unable to parse response.',
        recommendedDepartment: 'General Practice',
        doctorQuestions: [],
        emergencyAlert: false,
        emergencyGuidance: '',
        medicalTermsGlossary: [],
        clinicalDisclaimer: 'Informational guidance only. Always consult a licensed physician.',
      });

      res.json(parsed);
    } catch (error) {
      handleAiError(res, error, 'Failed to process health assistant request.');
    }
  });

  app.post('/api/ai/translate', async (req: Request, res: Response) => {
    try {
      const {
        text,
        sourceLanguage = 'Auto-detect',
        targetLanguage = 'English',
        mode = 'clinical_record',
      } = req.body ?? {};

      if (typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'Text to translate is required.' });
        return;
      }

      const trimmedText = text.trim().slice(0, 5000);
      const ai = getGeminiClient();

      const systemInstruction = `You are a certified multilingual medical translation assistant for KWAMUGANGA GLOBAL.
Translate accurately from ${sourceLanguage} into ${targetLanguage}.
Mode: ${mode}.
CRITICAL SAFEGUARDS:
- Preserve exact dosages, lab numbers, units, allergies, and clinical meaning without inventing or omitting data.
- Never alter original clinical records; provide the translation separately.
- Include a concise clinicalSafetyNote in ${targetLanguage} stating that clinical decisions should be reviewed by a qualified healthcare professional.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: trimmedText,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              detectedSourceLanguage: { type: 'string' },
              translatedText: { type: 'string' },
              clinicalSafetyNote: { type: 'string' },
              keyTermsTranslated: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    originalTerm: { type: 'string' },
                    translatedTerm: { type: 'string' },
                    meaning: { type: 'string' },
                  },
                  required: ['originalTerm', 'translatedTerm', 'meaning'],
                },
              },
            },
            required: [
              'detectedSourceLanguage',
              'translatedText',
              'clinicalSafetyNote',
              'keyTermsTranslated',
            ],
          },
        },
      });

      const parsed = safeJsonParse(interaction.output_text, {
        detectedSourceLanguage: sourceLanguage,
        translatedText: interaction.output_text || '',
        clinicalSafetyNote: 'AI-assisted medical translation. Verify critical clinical details with your care team.',
        keyTermsTranslated: [],
      });

      res.json(parsed);
    } catch (error) {
      handleAiError(res, error, 'Failed to translate medical content.');
    }
  });

  app.post('/api/ai/explain-report', async (req: Request, res: Response) => {
    try {
      const {
        reportText,
        languageName = 'English',
        countryName = 'Rwanda',
        emergencyNumber = '112',
      } = req.body ?? {};

      if (typeof reportText !== 'string' || !reportText.trim()) {
        res.status(400).json({ error: 'Medical report text is required.' });
        return;
      }

      const trimmedReport = reportText.trim().slice(0, 6000);
      const ai = getGeminiClient();

      const systemInstruction = `You are KWAMUGANGA GLOBAL's Medical Report Explainer.
Write ALL output fields in ${languageName}.
Explain the medical or laboratory report in clear, accessible language for a patient in ${countryName} (local emergency number: ${emergencyNumber}).
Do NOT provide an unverified diagnosis or prescribe treatment. Highlight any out-of-range markers gently and prepare specific questions for the patient's doctor.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: trimmedReport,
        system_instruction: systemInstruction,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              urgencyLevel: {
                type: 'string',
                enum: ['routine', 'prompt_review', 'urgent'],
              },
              keyFindings: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    marker: { type: 'string' },
                    plainExplanation: { type: 'string' },
                    statusNote: { type: 'string' },
                  },
                  required: ['marker', 'plainExplanation', 'statusNote'],
                },
              },
              questionsForDoctor: {
                type: 'array',
                items: { type: 'string' },
              },
              disclaimer: { type: 'string' },
            },
            required: ['summary', 'urgencyLevel', 'keyFindings', 'questionsForDoctor', 'disclaimer'],
          },
        },
      });

      const parsed = safeJsonParse(interaction.output_text, {
        summary: interaction.output_text || '',
        urgencyLevel: 'routine' as const,
        keyFindings: [],
        questionsForDoctor: [],
        disclaimer: 'Review this report with a licensed clinician before making medical decisions.',
      });

      res.json(parsed);
    } catch (error) {
      handleAiError(res, error, 'Failed to explain medical report.');
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : true,
        watch: process.env.DISABLE_HMR === 'true' ? null : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`KWAMUGANGA GLOBAL server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start KWAMUGANGA GLOBAL server:', err);
  process.exit(1);
});
