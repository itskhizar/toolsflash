import type { ToolConfig } from '@/lib/tool-types';
import { getToolUrl } from '@/lib/tool-types';
import { buildCanonicalUrl } from '@/lib/seo';
import { poshanCalculatorConfig } from '@/tools/poshan-calculator/config';
import { chineseGenderPredictorConfig } from '@/tools/chinese-gender-predictor/config';

export type SupportedLocale = 'en' | 'hi' | 'es' | 'pt' | 'ar' | 'ur';

export interface LocaleLabels {
  home: string;
  languages: string;
  processingLabel: string;
  processingValue: string;
  costLabel: string;
  costValue: string;
  accountLabel: string;
  accountValue: string;
  privacyLabel: string;
  howToHeading: (name: string) => string;
  whyUseHeading: (name: string) => string;
  tipsHeading: string;
  privacyHeading: string;
  limitationsHeading: string;
  faqHeading: string;
}

export interface LocaleMeta {
  code: SupportedLocale;
  nativeName: string;
  englishName: string;
  ogLocale: string;
  dir: 'ltr' | 'rtl';
  labels: LocaleLabels;
}

export const LOCALE_META: Record<SupportedLocale, LocaleMeta> = {
  en: {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    ogLocale: 'en_US',
    dir: 'ltr',
    labels: {
      home: 'Home',
      languages: 'Language',
      processingLabel: 'Processing',
      processingValue: '100% Local Browser',
      costLabel: 'Cost & Limits',
      costValue: 'Free • No Watermarks',
      accountLabel: 'Account Required',
      accountValue: 'None (Instant Use)',
      privacyLabel: 'Privacy Model',
      howToHeading: (name) => `How to use ${name}`,
      whyUseHeading: (name) => `Why use ${name}?`,
      tipsHeading: 'Practical Tips',
      privacyHeading: 'Privacy & Local Processing',
      limitationsHeading: 'Honest Limitations',
      faqHeading: 'Frequently Asked Questions',
    },
  },
  hi: {
    code: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    ogLocale: 'hi_IN',
    dir: 'ltr',
    labels: {
      home: 'होम',
      languages: 'भाषा',
      processingLabel: 'प्रोसेसिंग',
      processingValue: '100% लोकल ब्राउज़र',
      costLabel: 'शुल्क और सीमा',
      costValue: 'बिल्कुल मुफ्त • कोई सीमा नहीं',
      accountLabel: 'अकाउंट / लॉगिन',
      accountValue: 'कोई लॉगिन नहीं',
      privacyLabel: 'प्राइवेसी',
      howToHeading: (name) => `${name} का उपयोग कैसे करें`,
      whyUseHeading: (name) => `${name} क्यों चुनें?`,
      tipsHeading: 'उपयोगी सुझाव',
      privacyHeading: 'प्राइवेसी और लोकल सुरक्षा',
      limitationsHeading: 'महत्वपूर्ण सीमाएँ और अस्वीकरण',
      faqHeading: 'अक्सर पूछे जाने वाले प्रश्न (FAQ)',
    },
  },
  es: {
    code: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    ogLocale: 'es_ES',
    dir: 'ltr',
    labels: {
      home: 'Inicio',
      languages: 'Idioma',
      processingLabel: 'Procesamiento',
      processingValue: '100% en tu navegador',
      costLabel: 'Costo y límites',
      costValue: 'Gratis • Sin límites',
      accountLabel: 'Registro',
      accountValue: 'No requerido',
      privacyLabel: 'Privacidad',
      howToHeading: (name) => `Cómo usar ${name}`,
      whyUseHeading: (name) => `¿Por qué usar ${name}?`,
      tipsHeading: 'Consejos prácticos',
      privacyHeading: 'Privacidad y cálculo local',
      limitationsHeading: 'Limitaciones y aviso',
      faqHeading: 'Preguntas frecuentes',
    },
  },
  pt: {
    code: 'pt',
    nativeName: 'Português',
    englishName: 'Portuguese',
    ogLocale: 'pt_BR',
    dir: 'ltr',
    labels: {
      home: 'Início',
      languages: 'Idioma',
      processingLabel: 'Processamento',
      processingValue: '100% no navegador',
      costLabel: 'Custo e limites',
      costValue: 'Grátis • Sem limites',
      accountLabel: 'Cadastro',
      accountValue: 'Não necessário',
      privacyLabel: 'Privacidade',
      howToHeading: (name) => `Como usar ${name}`,
      whyUseHeading: (name) => `Por que usar ${name}?`,
      tipsHeading: 'Dicas práticas',
      privacyHeading: 'Privacidade e processamento local',
      limitationsHeading: 'Limitações e aviso',
      faqHeading: 'Perguntas frequentes',
    },
  },
  ar: {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    ogLocale: 'ar_SA',
    dir: 'rtl',
    labels: {
      home: 'الرئيسية',
      languages: 'اللغة',
      processingLabel: 'المعالجة',
      processingValue: '100% داخل المتصفح',
      costLabel: 'التكلفة والحدود',
      costValue: 'مجاني بالكامل',
      accountLabel: 'التسجيل',
      accountValue: 'بدون تسجيل حساب',
      privacyLabel: 'الخصوصية',
      howToHeading: (name) => `كيفية استخدام ${name}`,
      whyUseHeading: (name) => `لماذا تستخدم ${name}؟`,
      tipsHeading: 'نصائح مفيدة',
      privacyHeading: 'الخصوصية والأمان المحلي',
      limitationsHeading: 'القيود والتنويه',
      faqHeading: 'الأسئلة الشائعة',
    },
  },
  ur: {
    code: 'ur',
    nativeName: 'اردو',
    englishName: 'Urdu',
    ogLocale: 'ur_PK',
    dir: 'rtl',
    labels: {
      home: 'ہوم',
      languages: 'زبان',
      processingLabel: 'پروسیسنگ',
      processingValue: '100% لوکل براؤزر',
      costLabel: 'فیس اور حد',
      costValue: 'مکمل مفت • کوئی حد نہیں',
      accountLabel: 'اکاؤنٹ',
      accountValue: 'لاگ ان کی ضرورت نہیں',
      privacyLabel: 'پرائیویسی',
      howToHeading: (name) => `${name} کیسے استعمال کریں`,
      whyUseHeading: (name) => `${name} کیوں استعمال کریں؟`,
      tipsHeading: 'اہم تجاویز',
      privacyHeading: 'پرائیویسی اور مقامی تحفظ',
      limitationsHeading: 'اہم حدود اور وضاحت',
      faqHeading: 'اکثر پوچھے جانے والے سوالات',
    },
  },
};

export interface LocalizedToolEntry {
  locale: Exclude<SupportedLocale, 'en'>;
  baseConfig: ToolConfig;
  config: ToolConfig;
}

/**
 * 1:1 Multilingual Tool Definitions aligned with docs/MULTILINGUAL-KEYWORD-MATRIX.md.
 * Add any new locale entry here and Astro automatically prerenders `/<lang>/<category>/<slug>`,
 * wires bidirectional hreflang tags on both English and translated pages, updates the language
 * switcher, and adds xhtml:link alternates to sitemap-pages.xml.
 */
export const LOCALIZED_TOOLS: LocalizedToolEntry[] = [
  // ==========================================================================
  // 1. POSHAN CALCULATOR — Hindi (hi), Urdu (ur), Spanish (es)
  // ==========================================================================
  {
    locale: 'hi',
    baseConfig: poshanCalculatorConfig,
    config: {
      ...poshanCalculatorConfig,
      name: 'पोषण कैलकुलेटर और ग्रोथ मॉनिटरिंग टूल',
      privacyBadge: '100% लोकल ब्राउज़र — बच्चे का डेटा सर्वर पर नहीं जाता',
      seoTitle: 'पोषण कैलकुलेटर (Poshan Calculator) — WHO ग्रोथ टूल | ToolsFlash',
      seoDescription:
        'मुफ्त पोषण कैलकुलेटर (0–5 वर्ष): WHO 2006 जेड-स्कोर से बच्चे का अंडरवेट (WAZ), स्टंटिंग (HAZ), SAM/MAM वेस्टिंग (WHZ) और MUAC तुरंत जांचें।',
      h1: 'पोषण कैलकुलेटर और चाइल्ड ग्रोथ मॉनिटरिंग टूल (WHO 2006)',
      intro:
        'पोषण कैलकुलेटर 0 से 60 महीने (0–5 वर्ष) के बच्चों के लिए WHO चाइल्ड ग्रोथ मानकों के अनुसार Weight-for-Age (WAZ), Height-for-Age (HAZ), Weight-for-Height (SAM/MAM), BMI-for-Age और MUAC की जांच आपके ब्राउज़र में तुरंत करता है।',
      shortDescription: 'WHO जेड-स्कोर से बच्चे का SAM/MAM, स्टंटिंग, अंडरवेट और MUAC जांचें।',
      howTo: [
        'बच्चे का लिंग (लड़का या लड़की) चुनें और जन्म तिथि या उम्र (0 से 60 महीने) दर्ज करें।',
        'बच्चे का वजन (किलोग्राम या पाउंड) और लंबाई/ऊँचाई (सेंटीमीटर या इंच) भरें।',
        '6 से 59 महीने के बच्चों के लिए वैकल्पिक MUAC माप (सेंटीमीटर में) दर्ज करें।',
        'WAZ (अंडरवेट), HAZ (स्टंटिंग), WHZ (SAM/MAM) और BMI-for-Age का रंग-कोडित परिणाम देखें और रिपोर्ट कॉपी करें।',
      ],
      whyUse: [
        '0 से 60 महीने के लड़कों और लड़कियों के लिए WHO 2006 LMS ग्रोथ स्टैंडर्ड्स का उपयोग करता है।',
        'आंगनवाड़ी कार्यकर्ताओं, माता-पिता और स्वास्थ्य कर्मियों के लिए SAM, MAM और सामान्य श्रेणी तुरंत दिखाता है।',
        'कागज़ी ग्रोथ चार्ट देखने में होने वाली मानवीय त्रुटियों को समाप्त करता है।',
        'पूरी तरह ब्राउज़र में चलता है — बच्चे की कोई भी जानकारी अपलोड या सेव नहीं होती।',
      ],
      tips: [
        'WHO दिशानिर्देश के अनुसार 24 महीने से कम उम्र के बच्चे की लंबाई लिटाकर और 24 महीने से बड़े बच्चे की ऊँचाई खड़ा करके मापें।',
        'हर महीने एक ही समय पर हल्के कपड़ों और खाली पैर वजन मापने से सटीक ग्रोथ ट्रैक मिलती है।',
        '6–59 महीने के लिए MUAC कट-ऑफ: 11.5 सेमी से कम = SAM, 11.5–12.4 सेमी = MAM, और 12.5 सेमी या अधिक = सामान्य।',
      ],
      privacyNote:
        'यह पोषण कैलकुलेटर सभी WHO जेड-स्कोर गणनाएँ केवल आपके ब्राउज़र में करता है। बच्चे का नाम, जन्म तिथि या स्वास्थ्य माप कभी किसी सर्वर पर नहीं भेजे जाते।',
      limitations: [
        'यह टूल 0 से 60 महीने (0–5 वर्ष) के बच्चों के लिए WHO 2006 मानकों पर आधारित है; वयस्कों के लिए BMI कैलकुलेटर उपयोग करें।',
        'यह केवल स्क्रीनिंग और शैक्षिक संदर्भ के लिए है — SAM या MAM दिखने पर बाल रोग विशेषज्ञ या नजदीकी NRC से संपर्क करें।',
      ],
      faq: [
        {
          q: 'पोषण कैलकुलेटर क्या है और कैसे काम करता है?',
          a: 'पोषण कैलकुलेटर WHO चाइल्ड ग्रोथ स्टैंडर्ड्स और पोषण ट्रैकर श्रेणियों के आधार पर बच्चे की उम्र, वजन और लंबाई से WAZ, HAZ, WHZ और BMI-for-Age जेड-स्कोर निकालता है।',
        },
        {
          q: 'SAM और MAM में क्या अंतर है?',
          a: 'SAM (गंभीर तीव्र कुपोषण) तब होता है जब Weight-for-Height जेड-स्कोर -3 SD से कम या MUAC 11.5 सेमी से कम हो। MAM (मध्यम तीव्र कुपोषण) -3 SD से -2 SD (या MUAC 11.5–12.4 सेमी) के बीच होता है।',
        },
        {
          q: 'क्या आंगनवाड़ी कार्यकर्ता इसे मोबाइल पर बिना लॉगिन उपयोग कर सकती हैं?',
          a: 'हाँ, यह टूल बिना किसी लॉगिन या डेटा अपलोड के सीधे मोबाइल और कंप्यूटर ब्राउज़र में तेज चलता है।',
        },
        {
          q: 'जेड-स्कोर (Z-Score) का सामान्य स्तर क्या होता है?',
          a: 'WHO मानकों के अनुसार -2 SD से +2 SD के बीच का जेड-स्कोर सामान्य और स्वस्थ विकास दर्शाता है।',
        },
      ],
      keywords: [
        'पोषण कैलकुलेटर',
        'poshan calculator hindi',
        'आंगनवाड़ी ग्रोथ चार्ट कैलकुलेटर',
        'sam mam calculator hindi',
        'बच्चों का वजन और लंबाई चार्ट',
      ],
    },
  },
  {
    locale: 'ur',
    baseConfig: poshanCalculatorConfig,
    config: {
      ...poshanCalculatorConfig,
      name: 'پوشن کیلکولیٹر اور چائلڈ گروتھ مانیٹر',
      privacyBadge: '100% لوکل براؤزر — بچے کا ڈیٹا سرور پر نہیں جاتا',
      seoTitle: 'پوشن کیلکولیٹر (Poshan Calculator) — WHO گروتھ ٹول | ToolsFlash',
      seoDescription:
        'مفت پوشن کیلکولیٹر اور WHO چائلڈ گروتھ مانیٹرنگ ٹول (0–5 سال): بچے کا وزن، قد، زیڈ اسکور، SAM/MAM اور MUAC براؤزر میں فوری چیک کریں۔',
      h1: 'پوشن کیلکولیٹر اور بچوں کی نشوونما مانیٹرنگ ٹول (WHO 2006)',
      intro:
        'پوشن کیلکولیٹر 0 سے 60 ماہ (0–5 سال) کے بچوں کی نشوونما کو عالمی ادارہ صحت (WHO) کے معیار کے مطابق جانچتا ہے اور WAZ، HAZ، WHZ (SAM/MAM)، BMI اور MUAC کا فوری نتیجہ دیتا ہے۔',
      shortDescription: '0 سے 5 سال کے بچوں کا WHO زیڈ اسکور، SAM/MAM اور MUAC چیک کریں۔',
      howTo: [
        'بچے کی جنس (لڑکا یا لڑکی) منتخب کریں اور تاریخِ پیدائش یا عمر (0 سے 60 ماہ) درج کریں۔',
        'بچے کا وزن (کلوگرام یا پاؤنڈ) اور قد/لمبائی (سینٹی میٹر یا انچ) لکھیں۔',
        '6 سے 59 ماہ کے بچوں کے لیے اختیاری MUAC پیمائش درج کریں۔',
        'WAZ، HAZ، WHZ (SAM/MAM) اور BMI-for-Age کے نتائج دیکھیں اور خلاصہ کاپی کریں۔',
      ],
      whyUse: [
        '0 سے 60 ماہ کے بچوں کے لیے مستند WHO 2006 LMS گروتھ چارٹ استعمال کرتا ہے۔',
        'نارمل، درمیانی کمی (MAM) اور شدید غذائی قلت (SAM) کی فوری رنگین نشاندہی کرتا ہے۔',
        'مکمل طور پر آپ کے براؤزر میں چلتا ہے — بچے کا کوئی ڈیٹا اپ لوڈ نہیں ہوتا۔',
      ],
      tips: [
        '24 ماہ سے کم عمر بچوں کی لمبائی لٹا کر اور 24 ماہ یا زائد عمر بچوں کا قد کھڑا کر کے ناپیں۔',
        'MUAC معیار (6–59 ماہ): 11.5 سینٹی میٹر سے کم = SAM، 11.5–12.4 = MAM، 12.5 یا زیادہ = نارمل۔',
      ],
      privacyNote:
        'تمام WHO زیڈ اسکور حسابات آپ کے براؤزر میں مقامی طور پر ہوتے ہیں۔ کوئی ذاتی ڈیٹا سرور پر محفوظ نہیں ہوتا۔',
      limitations: [
        'یہ ٹول 0 سے 60 ماہ کے بچوں کے لیے تعلیمی اور اسکریننگ رہنمائی فراہم کرتا ہے۔',
        'SAM یا MAM کی صورت میں فوری طور پر بچوں کے ڈاکٹر یا قریبی ہیلتھ سینٹر سے رجوع کریں۔',
      ],
      faq: [
        {
          q: 'پوشن کیلکولیٹر کیسے کام کرتا ہے؟',
          a: 'یہ بچے کی عمر، جنس، وزن اور قد کو WHO 2006 گروتھ معیار سے ملا کر WAZ، HAZ اور WHZ زیڈ اسکور فوری طور پر نکالتا ہے۔',
        },
        {
          q: 'SAM اور MAM میں کیا فرق ہے؟',
          a: 'SAM (شدید غذائی قلت) میں WHZ زیڈ اسکور -3 SD سے کم یا MUAC 11.5 سینٹی میٹر سے کم ہوتا ہے، جبکہ MAM میں یہ -3 SD سے -2 SD کے درمیان ہوتا ہے۔',
        },
        {
          q: 'کیا یہ ٹول موبائل پر مفت اور بغیر لاگ ان چلتا ہے؟',
          a: 'جی ہاں، یہ مکمل مفت ہے اور بغیر اکاؤنٹ کے موبائل اور کمپیوٹر دونوں پر چلتا ہے۔',
        },
      ],
      keywords: [
        'پوشن کیلکولیٹر',
        'بچوں کی نشوونما کیلکولیٹر',
        'who z score calculator urdu',
        'بچوں کا وزن اور قد چارٹ',
      ],
    },
  },
  {
    locale: 'es',
    baseConfig: poshanCalculatorConfig,
    config: {
      ...poshanCalculatorConfig,
      name: 'Calculadora de Crecimiento Infantil OMS (Poshan)',
      privacyBadge: '100% local en tu navegador — sin subir datos',
      seoTitle: 'Calculadora de Crecimiento Infantil OMS (Z-Score) | ToolsFlash',
      seoDescription:
        'Calculadora gratuita de crecimiento infantil OMS (0–5 años): puntuación Z de peso/edad, talla/edad, peso/talla (SAM/MAM), IMC y MUAC en tu navegador.',
      h1: 'Calculadora de Crecimiento Infantil OMS y Monitoreo Poshan',
      intro:
        'Evalúa el crecimiento de niños y niñas de 0 a 60 meses según los Patrones de Crecimiento Infantil de la OMS (2006), calculando puntajes Z de peso/edad (WAZ), talla/edad (HAZ), peso/talla (WHZ: SAM/MAM), IMC y MUAC de forma privada.',
      shortDescription: 'Calcula puntajes Z OMS (0–5 años), desnutrición aguda SAM/MAM, talla y MUAC.',
      howTo: [
        'Selecciona niño o niña e ingresa la fecha de nacimiento o edad en meses (0 a 60).',
        'Introduce el peso (kg o lb) y la longitud/talla (cm o pulgadas).',
        'Opcionalmente añade el perímetro braquial (MUAC en cm) para edades de 6 a 59 meses.',
        'Revisa los puntajes Z (WAZ, HAZ, WHZ, IMC) codificados por color y copia el resumen.',
      ],
      whyUse: [
        'Basada en tablas LMS de los Patrones de Crecimiento Infantil OMS 2006 (0–60 meses).',
        'Clasifica al instante riesgo normal, moderado (MAM) y severo (SAM) con percentiles.',
        'Funciona 100% en tu navegador sin enviar datos sensibles de salud a servidores.',
      ],
      tips: [
        'Según la OMS, mide la longitud acostado en menores de 24 meses y la estatura de pie desde los 24 meses.',
        'Puntos de corte MUAC (6–59 meses): <11,5 cm = SAM, 11,5–12,4 cm = MAM, ≥12,5 cm = Normal.',
      ],
      privacyNote:
        'Todos los cálculos de puntaje Z OMS se ejecutan localmente en JavaScript dentro de tu navegador.',
      limitations: [
        'Herramienta de referencia educativa y tamizaje para niños de 0 a 60 meses.',
        'No sustituye el diagnóstico pediátrico; consulta a un profesional ante alertas SAM o MAM.',
      ],
      faq: [
        {
          q: '¿Qué significan los puntajes Z WAZ, HAZ y WHZ?',
          a: 'WAZ evalúa bajo peso para la edad, HAZ detecta retraso en talla (desnutrición crónica) y WHZ identifica emaciación aguda (SAM/MAM) o sobrepeso. Valores entre -2 DE y +2 DE corresponden al rango normal OMS.',
        },
        {
          q: '¿Cuál es la diferencia entre SAM y MAM?',
          a: 'SAM (desnutrición aguda severa) corresponde a WHZ inferior a -3 DE o MUAC <11,5 cm; MAM (desnutrición aguda moderada) se ubica entre -3 DE y -2 DE o MUAC entre 11,5 y 12,4 cm.',
        },
        {
          q: '¿Se guardan los datos de mi hijo en algún servidor?',
          a: 'Nunca. Todo el cálculo se realiza de forma privada dentro de tu propio navegador.',
        },
      ],
      keywords: [
        'calculadora de crecimiento infantil oms',
        'puntuacion z crecimiento infantil',
        'calculadora desnutricion infantil sam mam',
        'tabla peso y talla ninos 0 a 5 anos',
      ],
    },
  },

  // ==========================================================================
  // 2. CHINESE GENDER PREDICTOR — Spanish (es), Portuguese (pt), Hindi (hi), Arabic (ar), Urdu (ur)
  // ==========================================================================
  {
    locale: 'es',
    baseConfig: chineseGenderPredictorConfig,
    config: {
      ...chineseGenderPredictorConfig,
      name: 'Calculadora Tabla China de Embarazo 2027',
      privacyBadge: '100% en tu navegador — sin guardar fechas',
      seoTitle: 'Tabla China Embarazo 2027: Calculadora Niño o Niña | ToolsFlash',
      seoDescription:
        'Calculadora gratis de Tabla China de Embarazo 2026–2027 con edad lunar china automática, fecha de concepción o parto y tabla interactiva 18–45.',
      h1: 'Calculadora Tabla China de Embarazo 2026–2027 (Niño o Niña)',
      intro:
        'Convierte automáticamente tu fecha de nacimiento y fecha de concepción (o fecha probable de parto) a la edad lunar china y mes lunar de concepción, y consulta el resultado Niño o Niña en la tabla china interactiva.',
      shortDescription: 'Calcula tu edad lunar china y consulta la tabla china interactiva 2026–2027.',
      howTo: [
        'Introduce la fecha de nacimiento de la madre para calcular automáticamente su edad lunar china.',
        'Elige entre Fecha de Concepción, Fecha Probable de Parto (FPP) o Última Menstruación (FUM).',
        'Consulta al instante tu edad lunar, mes lunar de concepción y la predicción Niño o Niña.',
        'Haz clic en cualquier celda de la tabla interactiva (edades 18–45) para explorar otros meses.',
      ],
      whyUse: [
        'Ajusta automáticamente el cambio de Año Nuevo Lunar chino en enero y febrero.',
        'Permite calcular por fecha de concepción, fecha probable de parto o última regla.',
        'Incluye la tabla china completa 18–45 interactiva con fila y columna resaltadas.',
        'Privacidad total: tus fechas nunca salen de tu dispositivo.',
      ],
      tips: [
        'No uses tu edad occidental directamente en tablas impresas: la edad lunar china suele ser 1 o 2 años mayor.',
        'Si solo conoces tu fecha probable de parto por ecografía, usa la pestaña “By Due Date (EDD)”.',
      ],
      privacyNote:
        'La calculadora convierte las fechas al calendario lunar chino directamente en tu navegador sin enviar datos personales.',
      limitations: [
        'Uso exclusivamente cultural y de entretenimiento: los estudios científicos muestran una precisión cercana al 50%.',
        'Solo pruebas médicas como ecografía morfológica o test prenatal no invasivo (NIPT) confirman el sexo fetal.',
      ],
      faq: [
        {
          q: '¿Cómo funciona la Calculadora de la Tabla China de Embarazo?',
          a: 'Convierte la fecha de nacimiento de la madre y la fecha estimada de concepción al calendario lunisolar chino para hallar la edad lunar (18–45) y el mes lunar (1–12), cruzándolos en la tabla tradicional.',
        },
        {
          q: '¿Por qué la edad lunar china es 1 o 2 años mayor que mi edad actual?',
          a: 'En la tradición china (Xusui), se cuenta 1 año al nacer y se suma otro año en cada Año Nuevo Lunar chino en lugar de tu cumpleaños occidental.',
        },
        {
          q: '¿Qué tan confiable es la tabla china 2026–2027?',
          a: 'Es una tradición popular pensada únicamente para divertirse durante el embarazo; estadísticamente acierta alrededor del 50% de las veces.',
        },
      ],
      keywords: [
        'tabla china embarazo 2027',
        'calculadora tabla china embarazo',
        'edad lunar china calculadora',
        'calendario chino bebe nino o nina',
      ],
    },
  },
  {
    locale: 'pt',
    baseConfig: chineseGenderPredictorConfig,
    config: {
      ...chineseGenderPredictorConfig,
      name: 'Calculadora Tabela Chinesa da Gravidez 2027',
      privacyBadge: '100% local no navegador — sem salvar dados',
      seoTitle: 'Tabela Chinesa 2027: Calculadora Menino ou Menina | ToolsFlash',
      seoDescription:
        'Calculadora grátis da Tabela Chinesa da Gravidez 2026–2027 com idade lunar chinesa automática, data da concepção ou DPP e tabela interativa 18–45.',
      h1: 'Calculadora Tabela Chinesa da Gravidez 2026–2027 (Menino ou Menina)',
      intro:
        'Converta automaticamente sua data de nascimento e data da concepção (ou data provável do parto) para a idade lunar chinesa e mês lunar de concepção, destacando Menino ou Menina na tabela chinesa interativa.',
      shortDescription: 'Calcule sua idade lunar chinesa e veja a tabela chinesa interativa 2026–2027.',
      howTo: [
        'Informe a data de nascimento da mãe para calcular automaticamente a idade lunar chinesa.',
        'Escolha entre Data da Concepção, Data Provável do Parto (DPP) ou Última Menstruação (DUM).',
        'Veja instantaneamente sua idade lunar, mês lunar e a previsão Menino ou Menina.',
        'Clique em qualquer célula da tabela interativa (18–45 anos) para comparar outros meses.',
      ],
      whyUse: [
        'Calcula automaticamente a virada do Ano Novo Lunar chinês em janeiro e fevereiro.',
        'Aceita data da concepção, data provável do parto (DPP) ou DUM em um único lugar.',
        'Tabela chinesa completa 18–45 interativa com destaque automático de linha e coluna.',
        '100% privada no navegador, sem cadastro e sem envio de datas pessoais.',
      ],
      tips: [
        'A idade lunar chinesa geralmente é 1 ou 2 anos maior que a idade ocidental — a calculadora faz o ajuste sozinha.',
        'Se você só sabe a DPP do ultrassom, use a aba de Data Provável do Parto.',
      ],
      privacyNote:
        'Todos os cálculos do calendário lunar chinês acontecem diretamente no seu navegador.',
      limitations: [
        'Apenas para curiosidade e entretenimento: estudos mostram cerca de 50% de acerto.',
        'Apenas exames médicos (sexagem fetal, NIPT ou ultrassom morfológico) confirmam o sexo do bebê.',
      ],
      faq: [
        {
          q: 'Como calcular a idade lunar na Tabela Chinesa?',
          a: 'Na contagem tradicional chinesa, o bebê nasce com 1 ano e soma mais 1 ano a cada Ano Novo Lunar chinês. Nossa calculadora converte sua data automaticamente.',
        },
        {
          q: 'A Tabela Chinesa 2027 funciona mesmo?',
          a: 'Ela é uma tradição cultural secular usada para diversão; pesquisas científicas indicam precisão aproximada de 50%.',
        },
        {
          q: 'Posso usar a Data Provável do Parto (DPP)?',
          a: 'Sim. Basta selecionar a opção de Due Date (EDD/DPP) e o sistema estima automaticamente a data da concepção (266 dias antes).',
        },
      ],
      keywords: [
        'tabela chinesa gravidez 2027',
        'calculadora tabela chinesa',
        'idade lunar chinesa',
        'tabela chinesa menino ou menina',
      ],
    },
  },
  {
    locale: 'hi',
    baseConfig: chineseGenderPredictorConfig,
    config: {
      ...chineseGenderPredictorConfig,
      name: 'चाइनीज जेंडर प्रेडिक्टर कैलकुलेटर 2027',
      privacyBadge: '100% लोकल ब्राउज़र — कोई निजी तारीख सेव नहीं',
      seoTitle: 'चाइनीज जेंडर कैलेंडर 2027: लूनर एज कैलकुलेटर | ToolsFlash',
      seoDescription:
        'मुफ्त चाइनीज जेंडर प्रेडिक्टर कैलकुलेटर 2026–2027: जन्म तिथि से ऑटोमैटिक चाइनीज लूनर एज, गर्भधारण माह और इंटरैक्टिव 18–45 चार्ट देखें (केवल मनोरंजन)।',
      h1: 'चाइनीज जेंडर प्रेडिक्टर कैलकुलेटर और लूनर चार्ट (2026–2027)',
      intro:
        'यह टूल माँ की जन्म तिथि और गर्भधारण तिथि (या ड्यू डेट) को ऑटोमैटिक चाइनीज लूनर कैलेंडर में बदलकर चंद्र आयु (18–45) और लूनर माह के आधार पर पारंपरिक चार्ट का परिणाम दिखाता है। यह केवल सांस्कृतिक रुचि और मनोरंजन के लिए है।',
      shortDescription: 'जन्म तिथि से चाइनीज लूनर एज और 2026–2027 इंटरैक्टिव जेंडर चार्ट देखें।',
      howTo: [
        'माँ की जन्म तिथि (Gregorian Date of Birth) दर्ज करें।',
        'गर्भधारण तिथि (Conception Date), ड्यू डेट (EDD) या अंतिम पीरियड (LMP) चुनें।',
        'ऑटोमैटिक चाइनीज लूनर एज, लूनर माह (1–12) और चार्ट का परिणाम देखें।',
        'नीचे दिए गए 18–45 इंटरैक्टिव चार्ट में किसी भी महीने पर क्लिक करके तुलना करें।',
      ],
      whyUse: [
        'जनवरी-फरवरी के चीनी नववर्ष (Lunar New Year) की सीमा को ऑटोमैटिक सही गिनता है।',
        'गर्भधारण तिथि, ड्यू डेट और LMP — तीनों तरीकों से गणना करता है।',
        'पूरी तरह प्राइवेट है — कोई भी निजी तारीख सर्वर पर नहीं जाती।',
      ],
      tips: [
        'चाइनीज लूनर एज सामान्य उम्र से 1 से 2 वर्ष अधिक होती है; यह कैलकुलेटर इसे अपने आप निकाल देता है।',
        'ध्यान दें: यह चार्ट केवल सांस्कृतिक परंपरा और मनोरंजन के लिए है।',
      ],
      privacyNote:
        'सभी लूनर कैलेंडर गणनाएँ सीधे आपके ब्राउज़र में होती हैं और कोई व्यक्तिगत जानकारी सुरक्षित नहीं की जाती।',
      limitations: [
        'यह टूल केवल मनोरंजन और सांस्कृतिक जानकारी के लिए है (वैज्ञानिक अध्ययनों में सटीकता ~50% है)।',
        'यह कोई चिकित्सकीय जांच नहीं है।',
      ],
      faq: [
        {
          q: 'चाइनीज लूनर एज (चंद्र आयु) कैसे निकाली जाती है?',
          a: 'पारंपरिक चीनी गणना में जन्म के समय उम्र 1 वर्ष मानी जाती है और हर चीनी नववर्ष पर 1 वर्ष जुड़ता है। यह कैलकुलेटर इसे ऑटोमैटिक निकालता है।',
        },
        {
          q: 'क्या चाइनीज जेंडर कैलेंडर वैज्ञानिक रूप से सटीक है?',
          a: 'नहीं, यह एक प्राचीन लोक परंपरा है जो केवल मनोरंजन के लिए उपयोग की जाती है और इसकी सटीकता लगभग 50% होती है।',
        },
      ],
      keywords: [
        'चाइनीज जेंडर कैलेंडर 2027',
        'चाइनीज जेंडर प्रेडिक्टर कैलकुलेटर',
        'चाइनीज लूनर एज कैसे निकालें',
        'chinese gender chart hindi',
      ],
    },
  },
  {
    locale: 'ar',
    baseConfig: chineseGenderPredictorConfig,
    config: {
      ...chineseGenderPredictorConfig,
      name: 'حاسبة الجدول الصيني لمعرفة نوع الجنين 2027',
      privacyBadge: '100% داخل المتصفح — لا يتم حفظ أي تواريخ',
      seoTitle: 'حاسبة الجدول الصيني للحمل 2027 (ولد أم بنت) | ToolsFlash',
      seoDescription:
        'حاسبة الجدول الصيني 2026–2027 المجانية: حساب العمر القمري الصيني تلقائياً، شهر الحمل القمري والجدول التفاعلي من 18 إلى 45 سنة (للترفيه فقط).',
      h1: 'حاسبة الجدول الصيني للحمل والعمر القمري (2026–2027)',
      intro:
        'تقوم حاسبة الجدول الصيني بتحويل تاريخ ميلاد الأم وتاريخ الحمل (أو موعد الولادة المتوقع) تلقائياً إلى العمر القمري الصيني وشهر الإخصاب القمري، مع عرض الجدول الصيني التفاعلي الكامل للأعمار من 18 إلى 45 عاماً.',
      shortDescription: 'احسبي العمر القمري الصيني وتصفحي الجدول الصيني التفاعلي 2026–2027.',
      howTo: [
        'أدخلي تاريخ ميلاد الأم بالميلادي لحساب العمر القمري الصيني تلقائياً.',
        'اختاري الحساب عبر تاريخ الحمل، أو موعد الولادة المتوقع (EDD)، أو آخر دورة شهرية (LMP).',
        'شاهدي العمر القمري الصيني وشهر الحمل القمري والنتيجة التقليدية فوراً.',
        'اضغطي على أي خانة في الجدول التفاعلي (18–45) لاستكشاف الأشهر القمرية الأخرى.',
      ],
      whyUse: [
        'تحسب بدقة حدود رأس السنة القمرية الصينية في شهري يناير وفبراير.',
        'تدعم الحساب بتاريخ الحمل أو موعد الولادة المتوقع أو تاريخ آخر دورة.',
        'تعمل بالكامل داخل متصفحك بخصوصية تامة دون إرسال أي بيانات.',
      ],
      tips: [
        'العمر القمري الصيني يكون عادة أكبر بسنة أو سنتين من العمر الميلادي، والحاسبة تحسبه تلقائياً.',
        'الجدول الصيني تقليد تراثي للترفيه فقط ولا يغني عن الفحص الطبي.',
      ],
      privacyNote:
        'تتم جميع حسابات التقويم القمري الصيني محلياً في متصفحك دون تخزين أو إرسال أي تواريخ شخصية.',
      limitations: [
        'مخصص للترفيه والاهتمام الثقافي فقط: الدراسات العلمية تؤكد أن دقته تبلغ نحو 50%.',
        'تأكيد نوع الجنين طبياً يتم فقط عبر طبيب النساء والتوليد (السونار أو فحص NIPT).',
      ],
      faq: [
        {
          q: 'كيف يتم حساب العمر القمري في الجدول الصيني؟',
          a: 'في التقويم الصيني التقليدي يُحسب عمر المولود سنة واحدة عند الولادة، ويزيد سنة مع كل رأس سنة قمرية صينية جديدة.',
        },
        {
          q: 'هل الجدول الصيني 2027 دقيق علمياً؟',
          a: 'لا يوجد دليل علمي يثبت دقته، وتُظهر الدراسات الإحصائية أن نسبة تطابقه تقارب 50%، لذا يُستخدم للترفيه فقط.',
        },
      ],
      keywords: [
        'الجدول الصيني لمعرفة نوع الجنين 2027',
        'حاسبة الجدول الصيني للحمل',
        'حساب العمر القمري الصيني',
        'الجدول الصيني ولد أم بنت',
      ],
    },
  },
  {
    locale: 'ur',
    baseConfig: chineseGenderPredictorConfig,
    config: {
      ...chineseGenderPredictorConfig,
      name: 'چائنیز جینڈر پریڈکٹر کیلکولیٹر 2027',
      privacyBadge: '100% لوکل براؤزر — کوئی ذاتی تاریخ محفوظ نہیں',
      seoTitle: 'چائنیز جینڈر کیلنڈر 2027 — قمری عمر کیلکولیٹر | ToolsFlash',
      seoDescription:
        'مفت چائنیز جینڈر پریڈکٹر کیلکولیٹر 2026–2027: خودکار چائنیز قمری عمر، حمل کا قمری مہینہ اور انٹرایکٹو 18–45 چارٹ (صرف تفریح کے لیے)۔',
      h1: 'چائنیز جینڈر پریڈکٹر کیلکولیٹر اور قمری چارٹ (2026–2027)',
      intro:
        'یہ کیلکولیٹر والدہ کی تاریخِ پیدائش اور حمل کی تاریخ (یا ڈیو ڈیٹ) کو خودکار طور پر چائنیز قمری عمر اور قمری مہینے میں تبدیل کر کے روایتی 18–45 چارٹ پر نتیجہ دکھاتا ہے۔ یہ ٹول صرف ثقافتی دلچسپی اور تفریح کے لیے ہے۔',
      shortDescription: 'خودکار چائنیز قمری عمر نکالیں اور 2026–2027 کا انٹرایکٹو چارٹ دیکھیں۔',
      howTo: [
        'والدہ کی انگریزی تاریخِ پیدائش درج کریں تاکہ چائنیز قمری عمر خودکار نکل سکے۔',
        'حمل کی تاریخ، متوقع ڈیو ڈیٹ (EDD) یا آخری ماہواری (LMP) میں سے انتخاب کریں۔',
        'اپنی چائنیز قمری عمر، قمری مہینہ اور چارٹ کا نتیجہ فوراً دیکھیں۔',
        'نیچے موجود 18–45 انٹرایکٹو چارٹ پر کسی بھی خانے پر کلک کر کے دوسرے مہینے دیکھیں۔',
      ],
      whyUse: [
        'جنوری اور فروری کے چینی نئے سال کی حد کو خودکار درست شمار کرتا ہے۔',
        'حمل کی تاریخ، ڈیو ڈیٹ اور آخری ماہواری — تینوں طریقوں کو سپورٹ کرتا ہے۔',
        'مکمل طور پر آپ کے براؤزر میں چلتا ہے — کوئی ذاتی تاریخ سرور پر نہیں جاتی۔',
      ],
      tips: [
        'چائنیز قمری عمر عموماً انگریزی عمر سے 1 سے 2 سال زیادہ ہوتی ہے؛ کیلکولیٹر اسے خودکار درست کر دیتا ہے۔',
        'یہ روایتی چارٹ صرف تفریحی معلومات کے لیے ہے۔',
      ],
      privacyNote:
        'تمام قمری کیلنڈر حسابات آپ کے براؤزر میں لوکل ہوتے ہیں اور کوئی ذاتی تاریخ سرور پر نہیں بھیجی جاتی۔',
      limitations: [
        'صرف ثقافتی دلچسپی اور تفریح کے لیے: سائنسی تحقیق کے مطابق اس کی درستگی تقریباً 50% ہے۔',
        'طبی تصدیق کے لیے ہمیشہ مستند ڈاکٹر یا الٹراساؤنڈ پر انحصار کریں۔',
      ],
      faq: [
        {
          q: 'چائنیز قمری عمر کیسے معلوم کی جاتی ہے؟',
          a: 'چینی روایت میں پیدائش کے وقت عمر 1 سال شمار ہوتی ہے اور ہر چینی نئے سال پر 1 سال کا اضافہ ہوتا ہے۔ یہ ٹول خودکار حساب لگاتا ہے۔',
        },
        {
          q: 'کیا چائنیز جینڈر کیلنڈر 2027 سائنسی طور پر درست ہے؟',
          a: 'نہیں، یہ ایک قدیم روایت ہے جو صرف تفریح کے لیے استعمال ہوتی ہے اور اس کی اوسط درستگی 50 فیصد ہے۔',
        },
      ],
      keywords: [
        'چائنیز جینڈر کیلنڈر 2027',
        'چائنیز جینڈر پریڈکٹر کیلکولیٹر',
        'چائنیز قمری عمر',
        'chinese gender chart urdu',
      ],
    },
  },
];

export function getLocalizedToolPath(
  locale: SupportedLocale,
  tool: Pick<ToolConfig, 'slug' | 'category'>
): string {
  const base = getToolUrl(tool);
  return locale === 'en' ? base : `/${locale}${base}`;
}

export interface HreflangAlternate {
  hreflang: string;
  href: string;
  locale: SupportedLocale;
  nativeName: string;
  path: string;
}

/**
 * Returns full bidirectional hreflang alternates (including `en` and `x-default`)
 * for any tool slug that has 1+ localized versions. Returns empty array for EN-only tools.
 */
export function getToolAlternates(tool: Pick<ToolConfig, 'slug' | 'category'>): HreflangAlternate[] {
  const translations = LOCALIZED_TOOLS.filter((entry) => entry.baseConfig.slug === tool.slug);
  if (translations.length === 0) return [];

  const enPath = getToolUrl(tool);
  const enHref = buildCanonicalUrl(enPath);
  const items: HreflangAlternate[] = [
    {
      hreflang: 'en',
      href: enHref,
      locale: 'en',
      nativeName: LOCALE_META.en.nativeName,
      path: enPath,
    },
  ];

  for (const entry of translations) {
    const locPath = getLocalizedToolPath(entry.locale, tool);
    items.push({
      hreflang: entry.locale,
      href: buildCanonicalUrl(locPath),
      locale: entry.locale,
      nativeName: LOCALE_META[entry.locale].nativeName,
      path: locPath,
    });
  }

  return items;
}
