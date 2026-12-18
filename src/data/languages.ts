import type { LanguageConfig } from '../types/healthcare';

export const INITIAL_LANGUAGES: LanguageConfig[] = [
  { code: 'en', name: 'English', nativeName: 'English', speechLocale: 'en-US', dir: 'ltr', regionLabel: 'Global', enabled: true },
  { code: 'fr', name: 'French', nativeName: 'Français', speechLocale: 'fr-FR', dir: 'ltr', regionLabel: 'Europe · Africa · Americas', enabled: true },
  { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', speechLocale: 'rw-RW', dir: 'ltr', regionLabel: 'Rwanda · East Africa', enabled: true },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', speechLocale: 'sw-KE', dir: 'ltr', regionLabel: 'East & Central Africa', enabled: true },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', speechLocale: 'ar-SA', dir: 'rtl', regionLabel: 'Middle East · North Africa', enabled: true },
  { code: 'zh', name: 'Chinese', nativeName: '中文 (简体)', speechLocale: 'zh-CN', dir: 'ltr', regionLabel: 'East Asia · Global', enabled: true },
  { code: 'es', name: 'Spanish', nativeName: 'Español', speechLocale: 'es-ES', dir: 'ltr', regionLabel: 'Americas · Europe', enabled: true },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', speechLocale: 'pt-BR', dir: 'ltr', regionLabel: 'Brazil · Portugal · Lusophone Africa', enabled: true },
  { code: 'de', name: 'German', nativeName: 'Deutsch', speechLocale: 'de-DE', dir: 'ltr', regionLabel: 'DACH · Europe', enabled: true },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', speechLocale: 'it-IT', dir: 'ltr', regionLabel: 'Italy · Switzerland', enabled: true },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', speechLocale: 'ru-RU', dir: 'ltr', regionLabel: 'Eastern Europe · Central Asia', enabled: true },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', speechLocale: 'ja-JP', dir: 'ltr', regionLabel: 'Japan', enabled: true },
  { code: 'ko', name: 'Korean', nativeName: '한국어', speechLocale: 'ko-KR', dir: 'ltr', regionLabel: 'South Korea', enabled: true },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speechLocale: 'hi-IN', dir: 'ltr', regionLabel: 'India · South Asia', enabled: true },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', speechLocale: 'tr-TR', dir: 'ltr', regionLabel: 'Turkey · Eurasia', enabled: true },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית', speechLocale: 'he-IL', dir: 'rtl', regionLabel: 'Israel', enabled: true },
  { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', speechLocale: 'am-ET', dir: 'ltr', regionLabel: 'Ethiopia · Horn of Africa', enabled: true },
  { code: 'so', name: 'Somali', nativeName: 'Soomaali', speechLocale: 'so-SO', dir: 'ltr', regionLabel: 'Somalia · East Africa', enabled: true },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', speechLocale: 'nl-NL', dir: 'ltr', regionLabel: 'Netherlands · Belgium', enabled: true },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', speechLocale: 'pl-PL', dir: 'ltr', regionLabel: 'Poland · Central Europe', enabled: true },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', speechLocale: 'vi-VN', dir: 'ltr', regionLabel: 'Vietnam', enabled: true },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', speechLocale: 'th-TH', dir: 'ltr', regionLabel: 'Thailand', enabled: true },
];

export interface UiStrings {
  navOverview: string;
  navDirectory: string;
  navPatientHub: string;
  navAiAssistant: string;
  navGlobalAdmin: string;
  bookCare: string;
  heroTitle: string;
  heroSubtitle: string;
  exploreDirectory: string;
  openAiAssistant: string;
  emergencyLabel: string;
  telemedicineEligible: string;
  telemedicineRestricted: string;
  clinicalSafeguard: string;
  autoDetectLang: string;
}

const EN_STRINGS: UiStrings = {
  navOverview: 'Overview',
  navDirectory: 'Directory',
  navPatientHub: 'Care Hub',
  navAiAssistant: 'AI Assistant',
  navGlobalAdmin: 'Global Admin',
  bookCare: 'Book Care',
  heroTitle: 'Healthcare Without Borders. Care for Everyone.',
  heroSubtitle:
    'One unified international healthcare platform connecting patients, licensed clinicians, hospitals, pharmacies, and insurers across every country and written language.',
  exploreDirectory: 'Search Global Directory',
  openAiAssistant: 'Ask Multilingual AI Guide',
  emergencyLabel: 'Local Emergency',
  telemedicineEligible: 'Telemedicine Permitted',
  telemedicineRestricted: 'In-Person Jurisdiction Rules Apply',
  clinicalSafeguard:
    'Original medical records are always preserved verbatim. AI translations and guidance require review by a licensed clinician.',
  autoDetectLang: 'Auto-Detect',
};

const TRANSLATED_UI: Record<string, Partial<UiStrings>> = {
  fr: {
    navOverview: 'Aperçu',
    navDirectory: 'Annuaire',
    navPatientHub: 'Espace Patient',
    navAiAssistant: 'Assistant IA',
    navGlobalAdmin: 'Admin Monde',
    bookCare: 'Prendre RDV',
    heroTitle: 'La santé sans frontières. Des soins pour chacun.',
    heroSubtitle:
      'Une plateforme médicale internationale unifiée reliant patients, médecins agréés, hôpitaux, pharmacies et assureurs dans chaque pays et chaque langue.',
    exploreDirectory: 'Explorer l’annuaire mondial',
    openAiAssistant: 'Consulter le guide IA',
    emergencyLabel: 'Urgence locale',
    telemedicineEligible: 'Télémédecine autorisée',
    telemedicineRestricted: 'Règles locales en présentiel',
    clinicalSafeguard:
      'Les dossiers médicaux originaux sont toujours conservés tels quels. Les traductions IA nécessitent une validation médicale.',
    autoDetectLang: 'Détection auto',
  },
  rw: {
    navOverview: 'Ibanze',
    navDirectory: 'Urutonde',
    navPatientHub: 'Umurwayi',
    navAiAssistant: 'Umujyanama IA',
    navGlobalAdmin: 'Ubuyobozi',
    bookCare: 'Fata Gahunda',
    heroTitle: 'Ubuvuzi Butagira Imipaka. Ubuvuzi kuri Bose.',
    heroSubtitle:
      'Urubuga mpuzamahanga ruhuza abarwayi, abaganga bemewe, ibitaro, farumasi n’amasosiyete y’ubwishingizi mu bihugu byose n’indimi zose.',
    exploreDirectory: 'Shakisha Abaganga ku Isi',
    openAiAssistant: 'Baza Umujyanama mu Rurimi Rwawe',
    emergencyLabel: 'Ubutabazi bw’Ibanze',
    telemedicineEligible: 'Kuvurira Kure Biremewe',
    telemedicineRestricted: 'Amategeko y’Igihugu Asaba Kujya ku Ivuriro',
    clinicalSafeguard:
      'Inyandiko y’umwimerere y’ubuvuzi igumaho uko yakabaye. Ubusemuzi bwa IA bugomba kugenzurwa na muganga.',
    autoDetectLang: 'Menya ururimi',
  },
  sw: {
    navOverview: 'Muhtasari',
    navDirectory: 'Orodha',
    navPatientHub: 'Huduma Zangu',
    navAiAssistant: 'Msaidizi wa AI',
    navGlobalAdmin: 'Usimamizi',
    bookCare: 'Weka Miadi',
    heroTitle: 'Huduma za Afya Bila Mipaka. Matunzo kwa Kila Mtu.',
    heroSubtitle:
      'Jukwaa moja la kimataifa linalounganisha wagonjwa, madaktari waliosajiliwa, hospitali, maduka ya dawa na bima katika kila nchi na lugha.',
    exploreDirectory: 'Tafuta Watoa Huduma Duniani',
    openAiAssistant: 'Uliza Mwongozo wa AI',
    emergencyLabel: 'Dharura ya Eneo',
    telemedicineEligible: 'Matibabu Mtandaoni Yanaruhusiwa',
    telemedicineRestricted: 'Sheria za Eneo Zinahitaji Kumwona Daktari',
    clinicalSafeguard:
      'Rekodi za asili za matibabu huhifadhiwa bila kubadilishwa. Tafsiri za AI zinahitaji uhakiki wa daktari.',
    autoDetectLang: 'Tambua lugha',
  },
  ar: {
    navOverview: 'نظرة عامة',
    navDirectory: 'الدليل الطبي',
    navPatientHub: 'بوابة المريض',
    navAiAssistant: 'المساعد الذكي',
    navGlobalAdmin: 'الإدارة العالمية',
    bookCare: 'احجز رعاية',
    heroTitle: 'رعاية صحية بلا حدود. عناية للجميع.',
    heroSubtitle:
      'منصة صحية دولية موحدة تربط المرضى بالأطباء المرخصين والمستشفيات والصيدليات وشركات التأمين في كل دولة وبكل لغة.',
    exploreDirectory: 'استكشف الدليل العالمي',
    openAiAssistant: 'اسأل المساعد الطبي الذكي',
    emergencyLabel: 'الطوارئ المحلية',
    telemedicineEligible: 'الطب عن بُعد مسموح',
    telemedicineRestricted: 'تطبق قواعد الحضور الشخصي',
    clinicalSafeguard:
      'يتم حفظ السجلات الطبية الأصلية كما هي دائمًا. تتطلب الترجمات الذكية مراجعة طبية مختصة.',
    autoDetectLang: 'كشف تلقائي',
  },
  es: {
    navOverview: 'Resumen',
    navDirectory: 'Directorio',
    navPatientHub: 'Portal Paciente',
    navAiAssistant: 'Asistente IA',
    navGlobalAdmin: 'Admin Global',
    bookCare: 'Reservar Cita',
    heroTitle: 'Salud sin fronteras. Atención para todos.',
    heroSubtitle:
      'Plataforma sanitaria internacional unificada que conecta pacientes, médicos autorizados, hospitales, farmacias y aseguradoras en cada país e idioma.',
    exploreDirectory: 'Buscar en el directorio global',
    openAiAssistant: 'Consultar guía médica IA',
    emergencyLabel: 'Emergencia local',
    telemedicineEligible: 'Telemedicina permitida',
    telemedicineRestricted: 'Aplican normas presenciales locales',
    clinicalSafeguard:
      'Los registros médicos originales se conservan íntegros. Las traducciones con IA requieren revisión clínica.',
    autoDetectLang: 'Detección auto',
  },
  zh: {
    navOverview: '概览',
    navDirectory: '全球名录',
    navPatientHub: '患者中心',
    navAiAssistant: 'AI 健康助手',
    navGlobalAdmin: '全球管理',
    bookCare: '预约诊疗',
    heroTitle: '医疗无国界，健康惠及每个人。',
    heroSubtitle: '覆盖全球各国家与多语言的国际医疗平台，连接患者、执业医师、医院、药房与医疗保险体系。',
    exploreDirectory: '检索全球医疗名录',
    openAiAssistant: '咨询多语言 AI 助手',
    emergencyLabel: '本地急救',
    telemedicineEligible: '允许远程医疗',
    telemedicineRestricted: '需遵循本地面诊法规',
    clinicalSafeguard: '原始病历始终完整保留；AI 翻译与健康解释需经执业医师审核。',
    autoDetectLang: '自动检测',
  },
  de: {
    navOverview: 'Übersicht',
    navDirectory: 'Verzeichnis',
    navPatientHub: 'Patienten-Hub',
    navAiAssistant: 'KI-Assistent',
    navGlobalAdmin: 'Global-Admin',
    bookCare: 'Termin buchen',
    heroTitle: 'Gesundheit ohne Grenzen. Versorgung für alle.',
    heroSubtitle:
      'Eine internationale Gesundheitsplattform, die Patienten, zugelassene Ärzte, Kliniken, Apotheken und Versicherungen weltweit und mehrsprachig verbindet.',
    exploreDirectory: 'Globales Verzeichnis durchsuchen',
    openAiAssistant: 'Mehrsprachigen KI-Guide fragen',
    emergencyLabel: 'Lokaler Notruf',
    telemedicineEligible: 'Telemedizin zulässig',
    telemedicineRestricted: 'Lokale Präsenzregeln gelten',
    clinicalSafeguard:
      'Originale Krankenakten bleiben unverändert erhalten. KI-Übersetzungen erfordern ärztliche Prüfung.',
    autoDetectLang: 'Auto-Erkennung',
  },
  ja: {
    navOverview: '概要',
    navDirectory: '医療ディレクトリ',
    navPatientHub: '患者ハブ',
    navAiAssistant: 'AI アシスタント',
    navGlobalAdmin: 'グローバル管理',
    bookCare: '診療予約',
    heroTitle: '国境のない医療。すべての人にケアを。',
    heroSubtitle: '世界中の患者、認定医師、病院、薬局、保険機関をあらゆる言語でつなぐ国際医療プラットフォーム。',
    exploreDirectory: '世界の医療機関を検索',
    openAiAssistant: '多言語AIガイドに相談',
    emergencyLabel: '現地緊急通報',
    telemedicineEligible: 'オンライン診療可',
    telemedicineRestricted: '対面診療規定が適用されます',
    clinicalSafeguard: '原本の診療記録は常にそのまま保存されます。AI翻訳は医師の確認が必要です。',
    autoDetectLang: '自動検出',
  },
  he: {
    navOverview: 'סקירה',
    navDirectory: 'מדריך רפואי',
    navPatientHub: 'פורטל מטופל',
    navAiAssistant: 'עוזר AI',
    navGlobalAdmin: 'ניהול עולמי',
    bookCare: 'קביעת תור',
    heroTitle: 'בריאות ללא גבולות. טיפול לכולם.',
    heroSubtitle:
      'פלטפורמת בריאות בינלאומית המחברת מטופלים, רופאים מורשים, בתי חולים, בתי מרקחת וביטוחי בריאות בכל מדינה ובכל שפה.',
    exploreDirectory: 'חיפוש במדריך העולמי',
    openAiAssistant: 'התייעצות עם מדריך AI רב-לשוני',
    emergencyLabel: 'חירום מקומי',
    telemedicineEligible: 'רפואה מרחוק מותרת',
    telemedicineRestricted: 'חלים כללי ביקור פרונטלי',
    clinicalSafeguard:
      'רשומות רפואיות מקוריות נשמרות תמיד כפי שהן. תרגומי AI מחייבים בדיקת רופא מורשה.',
    autoDetectLang: 'זיהוי אוטומטי',
  },
};

export function getUiStrings(langCode: string): UiStrings {
  const overrides = TRANSLATED_UI[langCode] ?? {};
  return { ...EN_STRINGS, ...overrides };
}

export function detectBrowserLanguage(available: LanguageConfig[]): string {
  if (typeof navigator === 'undefined') return 'en';
  const browserLang = (navigator.language || 'en').split('-')[0].toLowerCase();
  const match = available.find((l) => l.enabled && l.code === browserLang);
  return match ? match.code : 'en';
}
