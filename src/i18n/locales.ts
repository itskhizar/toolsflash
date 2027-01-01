import type { ToolCategory } from '@/lib/tool-types';
import { buildCanonicalUrl } from '@/lib/seo';
import { WAVE2_LOCALE_META } from './locales-wave2';

export const WAVE1_NON_DEFAULT_LOCALES = [
  'es',
  'zh',
  'hi',
  'ar',
  'pt',
  'ur',
  'tr',
  'tl',
  'id',
  'fr',
] as const;

export type Wave1Locale = (typeof WAVE1_NON_DEFAULT_LOCALES)[number];

export const SUPPORTED_LOCALES = [
  'en',
  'es',
  'zh',
  'hi',
  'ar',
  'pt',
  'ur',
  'tr',
  'tl',
  'id',
  'fr',
  'de',
  'ja',
  'ko',
  'ru',
  'vi',
  'th',
  'it',
  'bn',
  'pl',
  'ms',
] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
export type NonDefaultLocale = Exclude<SupportedLocale, 'en'>;

export const NON_DEFAULT_LOCALES: readonly NonDefaultLocale[] = [
  'es',
  'zh',
  'hi',
  'ar',
  'pt',
  'ur',
  'tr',
  'tl',
  'id',
  'fr',
  'de',
  'ja',
  'ko',
  'ru',
  'vi',
  'th',
  'it',
  'bn',
  'pl',
  'ms',
];

/**
 * Core 10 proven high-demand & high-RPM non-English locales indexed in Google & /sitemap-i18n.xml.
 * All 10 remaining locales stay live & usable in the language switcher for human visitors,
 * while carrying `noindex, follow` (and zero hreflang/sitemap entries) to strictly prevent
 * Google 2026–2027 Scaled Content Abuse or AdSense "Low Value Content" flags.
 */
export const INDEXED_NON_DEFAULT_LOCALES: readonly NonDefaultLocale[] = [
  'es',
  'zh',
  'hi',
  'ar',
  'pt',
  'id',
  'fr',
  'de',
  'it',
  'vi',
];

export const INDEXED_LOCALES: readonly SupportedLocale[] = ['en', ...INDEXED_NON_DEFAULT_LOCALES];

const INDEXED_LOCALE_SET = new Set<string>(INDEXED_LOCALES);

export function isIndexedLocale(value: string | undefined): boolean {
  return Boolean(value && INDEXED_LOCALE_SET.has(value));
}

export function isSupportedLocale(value: string | undefined): value is SupportedLocale {
  return Boolean(value && (SUPPORTED_LOCALES as readonly string[]).includes(value));
}

export function isNonDefaultLocale(value: string | undefined): value is NonDefaultLocale {
  return Boolean(value && (NON_DEFAULT_LOCALES as readonly string[]).includes(value));
}

export interface CategoryTranslation {
  name: string;
  shortName: string;
  seeAllLabel: string;
  description: string;
  longIntro: string;
  seoTitle: string;
  seoDescription: string;
}

export interface LocaleUiStrings {
  home: string;
  languages: string;
  tagline: string;
  navTools: string;
  navAllTools: string;
  navBlog: string;
  navSearch: string;
  browseByCategory: string;
  viewAllTools: string;
  popularTools: string;
  categoriesHeading: string;
  companyLegal: string;
  languagesHeading: string;
  aboutLabel: string;
  contactLabel: string;
  requestToolLabel: string;
  writeForUsLabel: string;
  privacyPolicyLabel: string;
  termsLabel: string;
  cookiePolicyLabel: string;
  disclaimerLabel: string;
  fastFreeBrowser: string;
  allRightsReserved: string;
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
  relatedToolsHeading: string;
  relatedBlogHeading: string;
  visitBlogLabel: string;
  readPostLabel: string;
  minReadSuffix: string;
  openToolLabel: string;
  allCategoriesChip: string;
  searchPlaceholder: string;
  noToolsFound: string;
  showAllTools: string;
  exploreOtherCategories: string;
  // Homepage copy
  homeSeoTitle: string;
  homeSeoDescription: string;
  homeBadge: string;
  homeH1: string;
  homeSubtitle: string;
  homePopularSub: string;
  homeWhyHeading: string;
  homeWhySub: string;
  homeWhyCards: [
    { title: string; body: string },
    { title: string; body: string },
    { title: string; body: string },
    { title: string; body: string },
  ];
  homeHowHeading: string;
  homeHowSub: string;
  homeHowSteps: [
    { title: string; body: string },
    { title: string; body: string },
    { title: string; body: string },
  ];
  homeBlogHeading: string;
  homeBlogSub: string;
  homeFaqs: { q: string; a: string }[];
  // All-Tools Hub copy
  toolsSeoTitle: string;
  toolsSeoDescription: string;
  toolsH1: string;
  toolsSubtitle: string;
  // Blog Hub copy
  blogSeoTitle: string;
  blogSeoDescription: string;
  blogH1: string;
  blogSubtitle: string;
  blogNativeHeading: string;
  blogNativeSub: string;
  blogEnglishArchiveHeading: string;
  blogEnglishArchiveSub: string;
  blogEnglishNotice: string;
  blogTryLocalTool: string;
  blogQuickLaunchTitle: string;
  blogQuickLaunchSub: string;
  // Categories
  categories: Record<ToolCategory, CategoryTranslation>;
}

export interface LocaleMeta {
  code: SupportedLocale;
  hreflang: string;
  nativeName: string;
  englishName: string;
  regionLabel: string;
  ogLocale: string;
  dir: 'ltr' | 'rtl';
  labels: LocaleUiStrings;
}

export const LOCALE_META: Record<SupportedLocale, LocaleMeta> = {
  en: {
    code: 'en',
    hreflang: 'en',
    nativeName: 'English',
    englishName: 'English',
    regionLabel: 'Global',
    ogLocale: 'en_US',
    dir: 'ltr',
    labels: {
      home: 'Home',
      languages: 'Language',
      tagline: 'Everyday tools, one place.',
      navTools: 'Tools',
      navAllTools: 'All Tools',
      navBlog: 'Blog',
      navSearch: 'Search',
      browseByCategory: 'Browse by Category',
      viewAllTools: 'View All Tools',
      popularTools: 'Popular Tools',
      categoriesHeading: 'Categories',
      companyLegal: 'Company & Legal',
      languagesHeading: 'Languages',
      aboutLabel: 'About ToolsFlash',
      contactLabel: 'Contact Us',
      requestToolLabel: 'Request a Tool',
      writeForUsLabel: 'Write for Us',
      privacyPolicyLabel: 'Privacy Policy',
      termsLabel: 'Terms of Service',
      cookiePolicyLabel: 'Cookie Policy',
      disclaimerLabel: 'Disclaimer & DMCA',
      fastFreeBrowser: 'Fast, Free & Browser-Based',
      allRightsReserved: 'All rights reserved.',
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
      relatedToolsHeading: 'Related Tools',
      relatedBlogHeading: 'Related from the Blog',
      visitBlogLabel: 'Visit the Blog',
      readPostLabel: 'Read guide',
      minReadSuffix: 'min read',
      openToolLabel: 'Open tool',
      allCategoriesChip: 'All Categories',
      searchPlaceholder: 'Search for a tool, e.g. merge, compress, convert',
      noToolsFound: 'No tools matched your search query.',
      showAllTools: 'Show All Tools',
      exploreOtherCategories: 'Explore Other Categories',
      homeSeoTitle: 'ToolsFlash — Free Online PDF, Image, Video & Excel Tools',
      homeSeoDescription:
        'ToolsFlash offers 66 free browser tools with zero uploads: merge & compress PDFs, shrink images, convert MP4 to MP3, calculators & developer utilities.',
      homeBadge: 'ToolsFlash.org • One Platform. Every Tool You Need.',
      homeH1: 'ToolsFlash: Free Browser Tools for Everyday Tasks',
      homeSubtitle:
        'Merge & compress PDFs, resize images, convert video & audio, run calculators, format JSON, and split Excel files — completely free and private in your browser.',
      homePopularSub: 'Start immediately with our most-used browser tools with zero uploads.',
      homeWhyHeading: 'Why People Use ToolsFlash',
      homeWhySub:
        'Skip cloud upload queues, watermarks, and registration walls. Every tool runs privately inside your browser.',
      homeWhyCards: [
        {
          title: 'Private by Design',
          body: 'Your PDFs, photos, text, and developer payloads stay strictly inside your browser tab.',
        },
        {
          title: 'Instant Browser Speed',
          body: 'Zero upload wait times. Your device processes files in seconds, even on slow connections.',
        },
        {
          title: 'Free With Zero Watermarks',
          body: 'Download clean files with no signup, no daily caps, and no hidden paywalls.',
        },
        {
          title: 'Works on Any Device',
          body: 'Responsive, touch-friendly controls across Windows, macOS, Linux, iOS, and Android.',
        },
      ],
      homeHowHeading: 'How ToolsFlash Works',
      homeHowSub: 'Finish everyday PDF, image, video, calculator, and developer tasks in three simple steps.',
      homeHowSteps: [
        { title: 'Pick a Tool', body: 'Choose any utility by category or instant search.' },
        { title: 'Process Locally', body: 'Drop your files or enter data directly in your browser tab.' },
        { title: 'Download Instantly', body: 'Save your clean output with zero watermarks or server storage.' },
      ],
      homeBlogHeading: 'Latest from the Blog',
      homeBlogSub: 'Practical tutorials, comparisons, and tips for browser-side workflows.',
      homeFaqs: [
        {
          q: 'Are ToolsFlash utilities really free to use?',
          a: 'Yes. All 66 tools are completely free with no account signup, no daily caps, and zero watermarks.',
        },
        {
          q: 'Do my files get uploaded to a remote server?',
          a: 'No. PDF, image, video, text, calculator, developer, and spreadsheet tools process files locally inside your browser.',
        },
        {
          q: 'Do ToolsFlash tools work on mobile phones?',
          a: 'Yes. Every tool works cleanly in mobile Safari, Chrome, Edge, and Firefox without installing any app.',
        },
        {
          q: 'Do I need to install software or create an account?',
          a: 'Never. Open any tool page, process your file locally, and download the result right away.',
        },
      ],
      toolsSeoTitle: 'All Free Online Tools | ToolsFlash',
      toolsSeoDescription:
        'Browse all 66 free browser tools on ToolsFlash across PDF, Image, Video & Audio, Text, Calculator, Developer, and File tools. Zero uploads.',
      toolsH1: 'All Browser Tools',
      toolsSubtitle:
        'Browse free, fast tools for PDFs, images, video & audio, text, calculations, development, and spreadsheets right in your browser.',
      blogSeoTitle: 'ToolsFlash Blog - Guides for PDF, Image & Everyday Tools',
      blogSeoDescription:
        'Practical guides on merging and splitting PDFs, compressing images, converting audio, and working privately in your browser.',
      blogH1: 'Guides & Blog',
      blogSubtitle:
        'Step-by-step tutorials, format comparisons, and practical privacy guides for everyday file and calculator workflows.',
      blogNativeHeading: 'Featured Guides',
      blogNativeSub: 'Step-by-step guides paired directly with our browser-side tools.',
      blogEnglishArchiveHeading: 'All Guides & Tutorials',
      blogEnglishArchiveSub: 'Explore our complete archive of browser-tool guides.',
      blogEnglishNotice: 'This tutorial is currently written in English. Launch the localized tool below:',
      blogTryLocalTool: 'Open Browser Tool',
      blogQuickLaunchTitle: '100% Browser-Side • Zero Server Uploads',
      blogQuickLaunchSub: 'Jump straight into our most-used free PDF, image, and document tools:',
      categories: {
        pdf: {
          name: 'PDF Tools',
          shortName: 'PDF',
          seeAllLabel: 'See all PDF tools',
          description: 'Merge, split, compress, rotate, sign, and convert PDF files privately in your browser.',
          longIntro:
            'ToolsFlash PDF Tools run locally inside your web browser so sensitive contracts, forms, and study packets never leave your device.',
          seoTitle: 'PDF Tools - Free Online PDF Utilities | ToolsFlash',
          seoDescription:
            'Merge, split, compress, rotate, sign, and convert PDF files privately in your browser. Free with zero uploads.',
        },
        image: {
          name: 'Image Tools',
          shortName: 'Image',
          seeAllLabel: 'See all Image tools',
          description: 'Compress, resize, crop, inspect, and convert JPG, PNG, WebP, HEIC, and SVG photos locally.',
          longIntro:
            'Optimize photos for portals, websites, and social media directly inside HTML5 Canvas without uploading private images.',
          seoTitle: 'Image Tools - Compress, Crop, Resize & Convert | ToolsFlash',
          seoDescription:
            'Compress, crop, resize, convert JPG, PNG, WebP, HEIC, and SVG images privately in your browser. Free and no signup.',
        },
        video: {
          name: 'Video & Audio',
          shortName: 'Video & Audio',
          seeAllLabel: 'See all Video & Audio tools',
          description: 'Convert, compress, extract MP3 audio, and create GIFs from local video files in your browser.',
          longIntro:
            'Powered by local FFmpeg WebAssembly, ToolsFlash Video & Audio tools convert clips directly in device memory without cloud queues.',
          seoTitle: 'Video & Audio Tools - Convert & Compress | ToolsFlash',
          seoDescription:
            'Convert video to MP4, extract MP3 audio, compress video, and create GIFs locally in your browser with FFmpeg WebAssembly.',
        },
        text: {
          name: 'Text Tools',
          shortName: 'Text',
          seeAllLabel: 'See all Text tools',
          description: 'Count words, compare text diffs, remove duplicate lines, format text, and run browser OCR.',
          longIntro:
            'Clean, analyze, and extract text from screenshots or drafts privately in your browser without sending text to remote servers.',
          seoTitle: 'Text Tools - Count, Diff, Clean, Format & OCR | ToolsFlash',
          seoDescription:
            'Count words, compare text diffs, remove duplicate lines, convert text case, and run browser OCR privately.',
        },
        calculator: {
          name: 'Calculators',
          shortName: 'Calculators',
          seeAllLabel: 'See all Calculators',
          description: 'Accurate calculators for loans, percentages, child growth, lunar & zodiac charts, health, and units.',
          longIntro:
            'Formula-verified browser calculators for finance, education, health, time zones, and cultural calendars with zero signup.',
          seoTitle: 'Calculators - Finance, Health, Growth & Everyday Math | ToolsFlash',
          seoDescription:
            'Free browser calculators for loan EMI, percentages, WHO child growth, Sun-Moon-Rising signs, BMI, age, and unit conversions.',
        },
        developer: {
          name: 'Developer Tools',
          shortName: 'Developer',
          seeAllLabel: 'See all Developer tools',
          description: 'Format JSON, estimate AI LLM token costs, test regex, encode Base64, and create QR codes locally.',
          longIntro:
            'Keep API payloads, prompts, regex patterns, and passwords strictly inside your browser tab with zero server logging.',
          seoTitle: 'Developer Tools - JSON, AI Tokens, Regex, Base64 & QR | ToolsFlash',
          seoDescription:
            'Format JSON, count LLM API tokens, convert CSV to JSON, test regex, generate passwords, and create QR codes locally.',
        },
        data: {
          name: 'File Tools',
          shortName: 'File',
          seeAllLabel: 'See all File tools',
          description: 'Convert and split CSV and Excel (.xlsx) spreadsheet files cleanly in your browser with zero uploads.',
          longIntro:
            'Process private financial ledgers, inventory CSVs, and Excel workbooks locally via SheetJS without risking data leaks.',
          seoTitle: 'File Tools - CSV & Excel Spreadsheet Online | ToolsFlash',
          seoDescription:
            'Convert CSV to Excel, export Excel to UTF-8 CSV, and split large CSV files directly in your browser with zero uploads.',
        },
      },
    },
  },

  es: {
    code: 'es',
    hreflang: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    regionLabel: 'España y Latinoamérica',
    ogLocale: 'es_ES',
    dir: 'ltr',
    labels: {
      home: 'Inicio',
      languages: 'Idioma',
      tagline: 'Herramientas diarias en un solo lugar.',
      navTools: 'Herramientas',
      navAllTools: 'Todas las herramientas',
      navBlog: 'Blog',
      navSearch: 'Buscar',
      browseByCategory: 'Explorar por categoría',
      viewAllTools: 'Ver todas las herramientas',
      popularTools: 'Herramientas populares',
      categoriesHeading: 'Categorías',
      companyLegal: 'Empresa y legal',
      languagesHeading: 'Idiomas',
      aboutLabel: 'Acerca de ToolsFlash',
      contactLabel: 'Contacto',
      requestToolLabel: 'Solicitar herramienta',
      writeForUsLabel: 'Escribe para nosotros',
      privacyPolicyLabel: 'Política de privacidad',
      termsLabel: 'Términos de servicio',
      cookiePolicyLabel: 'Política de cookies',
      disclaimerLabel: 'Aviso legal y DMCA',
      fastFreeBrowser: 'Rápido, gratis y 100% en tu navegador',
      allRightsReserved: 'Todos los derechos reservados.',
      processingLabel: 'Procesamiento',
      processingValue: '100% en tu navegador',
      costLabel: 'Costo y límites',
      costValue: 'Gratis • Sin marcas de agua',
      accountLabel: 'Registro',
      accountValue: 'No requerido',
      privacyLabel: 'Privacidad',
      howToHeading: (name) => `Cómo usar ${name}`,
      whyUseHeading: (name) => `¿Por qué usar ${name}?`,
      tipsHeading: 'Consejos prácticos',
      privacyHeading: 'Privacidad y procesamiento local',
      limitationsHeading: 'Limitaciones y notas',
      faqHeading: 'Preguntas frecuentes',
      relatedToolsHeading: 'Herramientas relacionadas',
      relatedBlogHeading: 'Guías relacionadas',
      visitBlogLabel: 'Ir al Blog',
      readPostLabel: 'Leer guía',
      minReadSuffix: 'min de lectura',
      openToolLabel: 'Abrir herramienta',
      allCategoriesChip: 'Todas las categorías',
      searchPlaceholder: 'Busca una herramienta, ej. unir PDF, comprimir, convertir',
      noToolsFound: 'No se encontraron herramientas para tu búsqueda.',
      showAllTools: 'Mostrar todas',
      exploreOtherCategories: 'Explorar otras categorías',
      homeSeoTitle: 'ToolsFlash — Herramientas Online Gratis de PDF, Imagen y Video',
      homeSeoDescription:
        '66 herramientas online gratis en tu navegador sin subir archivos: unir y comprimir PDF, reducir imágenes, MP4 a MP3, calculadoras y Excel.',
      homeBadge: 'ToolsFlash.org • 100% Gratis y Privado en tu Navegador',
      homeH1: 'Herramientas Online Gratis para PDF, Imágenes, Video y Más',
      homeSubtitle:
        'Une y comprime PDF, convierte JPG a PDF, reduce imágenes, extrae audio MP3, usa calculadoras precisas y edita archivos Excel directamente en tu navegador sin registros ni subidas.',
      homePopularSub: 'Empieza al instante con nuestras herramientas más usadas sin subir archivos.',
      homeWhyHeading: '¿Por qué usar ToolsFlash?',
      homeWhySub:
        'Evita colas en la nube, marcas de agua y registros obligatorios. Tus archivos se procesan localmente en tu dispositivo.',
      homeWhyCards: [
        {
          title: 'Privacidad total',
          body: 'Tus PDF, fotos, textos y hojas de cálculo nunca salen de tu navegador.',
        },
        {
          title: 'Velocidad instantánea',
          body: 'Sin esperas de subida a servidores. Todo funciona al momento en tu equipo.',
        },
        {
          title: 'Gratis y sin marcas de agua',
          body: 'Descarga archivos limpios sin límites diarios ni suscripciones ocultas.',
        },
        {
          title: 'Compatible con cualquier dispositivo',
          body: 'Funciona en Windows, Mac, Linux, iPhone y Android sin instalar nada.',
        },
      ],
      homeHowHeading: 'Cómo funciona ToolsFlash',
      homeHowSub: 'Completa tareas diarias de PDF, imágenes, video y cálculo en 3 pasos sencillos.',
      homeHowSteps: [
        { title: 'Elige una herramienta', body: 'Selecciona una categoría o usa el buscador instantáneo.' },
        { title: 'Procesa en tu navegador', body: 'Arrastra tus archivos o introduce tus datos de forma local.' },
        { title: 'Descarga al instante', body: 'Guarda el resultado limpio sin marcas de agua ni registro.' },
      ],
      homeBlogHeading: 'Guías prácticas en Español',
      homeBlogSub: 'Tutoriales paso a paso para trabajar con PDF, imágenes y audio de forma privada.',
      homeFaqs: [
        {
          q: '¿Son realmente gratis las herramientas de ToolsFlash?',
          a: 'Sí. Todas nuestras 66 herramientas online son 100% gratuitas, sin registro, sin límites diarios y sin marcas de agua.',
        },
        {
          q: '¿Se suben mis archivos PDF o fotos a un servidor?',
          a: 'No. El procesamiento se ejecuta localmente en tu navegador mediante JavaScript, Canvas y WebAssembly, manteniendo tus archivos privados.',
        },
        {
          q: '¿Funciona en celulares Android y iPhone?',
          a: 'Sí. Todas las herramientas están optimizadas para navegadores móviles y de escritorio sin descargar aplicaciones.',
        },
        {
          q: '¿Necesito crear una cuenta para descargar mis archivos?',
          a: 'Nunca. Abre cualquier herramienta, procesa tus archivos y descarga el resultado inmediatamente.',
        },
      ],
      toolsSeoTitle: 'Todas las Herramientas Online Gratis | ToolsFlash',
      toolsSeoDescription:
        'Explora las 66 herramientas gratis de ToolsFlash: PDF, imágenes, video y audio, texto, calculadoras, desarrolladores y Excel sin subir archivos.',
      toolsH1: 'Todas las herramientas online',
      toolsSubtitle:
        'Accede gratis a herramientas de PDF, imágenes, video, texto, calculadoras, desarrollo y hojas de cálculo directamente en tu navegador.',
      blogSeoTitle: 'Blog ToolsFlash — Guías de PDF, Imágenes y Productividad',
      blogSeoDescription:
        'Tutoriales prácticos en español para comprimir PDF, unir documentos, convertir JPG a PDF, reducir imágenes y extraer MP3 sin subir archivos.',
      blogH1: 'Guías y Blog en Español',
      blogSubtitle:
        'Tutoriales claros paso a paso para editar PDF, optimizar imágenes y convertir archivos con privacidad local.',
      blogNativeHeading: 'Guías destacadas en Español',
      blogNativeSub: 'Guías completas redactadas en español junto a nuestras herramientas locales.',
      blogEnglishArchiveHeading: 'Más guías técnicas (Archivo global)',
      blogEnglishArchiveSub: 'Explora también el resto de artículos técnicos publicados en ToolsFlash.',
      blogEnglishNotice: 'Esta guía está disponible en inglés. Puedes abrir la herramienta en español aquí:',
      blogTryLocalTool: 'Abrir herramienta en Español',
      blogQuickLaunchTitle: '100% en tu navegador • Cero subidas',
      blogQuickLaunchSub: 'Abre directamente nuestras herramientas más populares:',
      categories: {
        pdf: {
          name: 'Herramientas PDF',
          shortName: 'PDF',
          seeAllLabel: 'Ver herramientas PDF',
          description: 'Une, divide, comprime, rota, firma y convierte archivos PDF gratis en tu navegador.',
          longIntro:
            'Edita contratos, tareas y documentos PDF directamente en tu dispositivo sin subir archivos confidenciales a la nube.',
          seoTitle: 'Herramientas PDF Gratis Online — Sin Subir Archivos | ToolsFlash',
          seoDescription:
            'Unir PDF, comprimir PDF, dividir, firmar y convertir PDF a Word o JPG gratis y 100% privado en tu navegador.',
        },
        image: {
          name: 'Herramientas de Imagen',
          shortName: 'Imágenes',
          seeAllLabel: 'Ver herramientas de imagen',
          description: 'Comprime, redimensiona, recorta y convierte JPG, PNG, WebP, HEIC y SVG gratis.',
          longIntro:
            'Optimiza fotos para trámites, web y redes sociales localmente con HTML5 Canvas sin perder privacidad.',
          seoTitle: 'Herramientas de Imagen Gratis — Comprimir y Recortar | ToolsFlash',
          seoDescription:
            'Comprime imágenes a 50 KB, cambia tamaño, recorta, quita fondo y convierte HEIC, PNG, JPG y WebP gratis en tu navegador.',
        },
        video: {
          name: 'Video y Audio',
          shortName: 'Video y Audio',
          seeAllLabel: 'Ver video y audio',
          description: 'Convierte videos a MP4, extrae audio MP3, comprime clips y crea GIF localmente.',
          longIntro:
            'Procesa tus videos con FFmpeg WebAssembly dentro de tu propio navegador sin esperar colas en servidores.',
          seoTitle: 'Herramientas de Video y Audio Gratis Online | ToolsFlash',
          seoDescription:
            'Convierte MP4 a MP3, comprime videos, transforma MOV/MKV a MP4 y crea GIF localmente en tu navegador.',
        },
        text: {
          name: 'Herramientas de Texto',
          shortName: 'Texto',
          seeAllLabel: 'Ver herramientas de texto',
          description: 'Cuenta palabras, compara textos, elimina líneas duplicadas y extrae texto de imágenes (OCR).',
          longIntro:
            'Analiza, limpia y convierte textos o capturas con OCR directamente en tu navegador sin enviar borradores.',
          seoTitle: 'Herramientas de Texto y OCR Gratis Online | ToolsFlash',
          seoDescription:
            'Contador de palabras, OCR imagen a texto, comparador de textos y conversor de mayúsculas gratis en tu navegador.',
        },
        calculator: {
          name: 'Calculadoras',
          shortName: 'Calculadoras',
          seeAllLabel: 'Ver calculadoras',
          description: 'Calculadoras de porcentajes, préstamos, crecimiento OMS, tabla china, carta astral, IMC y unidades.',
          longIntro:
            'Calculadoras verificadas con fórmulas exactas para finanzas, salud, calendarios y conversiones cotidianas.',
          seoTitle: 'Calculadoras Online Gratis — Finanzas, Salud y Más | ToolsFlash',
          seoDescription:
            'Calcula porcentajes, cuotas de préstamos, crecimiento infantil OMS, tabla china 2027, signo solar/lunar/ascendente y unidades.',
        },
        developer: {
          name: 'Herramientas para Desarrolladores',
          shortName: 'Desarrollo',
          seeAllLabel: 'Ver herramientas dev',
          description: 'Formatea JSON, calcula costos de tokens LLM, prueba regex, Base64, contraseñas y códigos QR.',
          longIntro:
            'Mantén prompts, JSON de producción y contraseñas seguros dentro de tu navegador sin registrar datos en servidores.',
          seoTitle: 'Herramientas para Desarrolladores Online Gratis | ToolsFlash',
          seoDescription:
            'Formateador JSON, calculadora de tokens IA/LLM, probador Regex, Base64 y generador de códigos QR gratis.',
        },
        data: {
          name: 'Archivos CSV y Excel',
          shortName: 'Archivos',
          seeAllLabel: 'Ver herramientas de archivos',
          description: 'Convierte CSV a Excel, exporta Excel a CSV UTF-8 y divide archivos CSV grandes localmente.',
          longIntro:
            'Transforma hojas de cálculo e inventarios directamente en tu navegador con SheetJS sin subir datos empresariales.',
          seoTitle: 'Herramientas de Excel y CSV Gratis Online | ToolsFlash',
          seoDescription:
            'Convierte CSV a Excel (.xlsx), Excel a CSV UTF-8 y divide archivos CSV grandes sin subir datos a servidores.',
        },
      },
    },
  },

  zh: {
    code: 'zh',
    hreflang: 'zh-Hans',
    nativeName: '简体中文',
    englishName: 'Chinese (Simplified)',
    regionLabel: '中国 / 新加坡',
    ogLocale: 'zh_CN',
    dir: 'ltr',
    labels: {
      home: '首页',
      languages: '语言',
      tagline: '一站式免费在线实用工具箱',
      navTools: '全部工具',
      navAllTools: '所有工具',
      navBlog: '教程博客',
      navSearch: '搜索',
      browseByCategory: '按分类浏览',
      viewAllTools: '查看全部工具',
      popularTools: '热门工具',
      categoriesHeading: '工具分类',
      companyLegal: '关于与条款',
      languagesHeading: '切换语言',
      aboutLabel: '关于 ToolsFlash',
      contactLabel: '联系我们',
      requestToolLabel: '提交工具需求',
      writeForUsLabel: '投稿合作',
      privacyPolicyLabel: '隐私政策',
      termsLabel: '服务条款',
      cookiePolicyLabel: 'Cookie 政策',
      disclaimerLabel: '免责声明与 DMCA',
      fastFreeBrowser: '免费 · 快速 · 浏览器本地处理',
      allRightsReserved: '保留所有权利。',
      processingLabel: '处理方式',
      processingValue: '100% 浏览器本地处理',
      costLabel: '费用与限制',
      costValue: '完全免费 · 无水印',
      accountLabel: '账号登录',
      accountValue: '无需注册登录',
      privacyLabel: '隐私保护',
      howToHeading: (name) => `如何使用${name}`,
      whyUseHeading: (name) => `为什么选择${name}？`,
      tipsHeading: '实用技巧',
      privacyHeading: '隐私与本地处理说明',
      limitationsHeading: '使用限制说明',
      faqHeading: '常见问题解答',
      relatedToolsHeading: '相关工具推荐',
      relatedBlogHeading: '相关教程文章',
      visitBlogLabel: '访问教程博客',
      readPostLabel: '阅读教程',
      minReadSuffix: '分钟阅读',
      openToolLabel: '立即使用',
      allCategoriesChip: '全部分类',
      searchPlaceholder: '搜索工具，例如：合并 PDF、图片压缩、MP4 转 MP3',
      noToolsFound: '未找到匹配的工具，请尝试其他关键词。',
      showAllTools: '显示全部工具',
      exploreOtherCategories: '探索其他分类',
      homeSeoTitle: 'ToolsFlash — 免费在线 PDF、图片、视频与 Excel 工具箱',
      homeSeoDescription:
        'ToolsFlash 提供 66 款免费浏览器本地工具，无需上传服务器：合并压缩 PDF、图片压缩裁剪、MP4 转 MP3、实用计算器与开发工具。',
      homeBadge: 'ToolsFlash.org · 零上传 · 免费浏览器在线工具箱',
      homeH1: '免费在线 PDF、图片、视频与效率工具箱',
      homeSubtitle:
        '合并与压缩 PDF、JPG 转 PDF、图片无损压缩、视频转 MP3、实用计算器、JSON 格式化与 Excel/CSV 转换 —— 100% 在您的浏览器本地运行，无需注册、零文件上传、无水印。',
      homePopularSub: '立即使用最受欢迎的免费本地工具，文件不离开您的设备。',
      homeWhyHeading: '为什么选择 ToolsFlash？',
      homeWhySub: '告别云端上传排队、水印限制与强制注册，所有核心转换均在浏览器内瞬间完成。',
      homeWhyCards: [
        { title: '本地隐私安全', body: '您的合同 PDF、照片与表格数据均在本地浏览器内存处理，绝不上传服务器。' },
        { title: '毫秒级极速转换', body: '省去上传下载等待时间，即使弱网环境也能流畅完成处理。' },
        { title: '免费无水印', body: '所有 66 款工具免费开放，无每日次数限制，无隐藏收费。' },
        { title: '跨设备免安装', body: '支持 Windows、Mac、Linux、iOS 与 Android 现代浏览器直接打开即用。' },
      ],
      homeHowHeading: '三步轻松完成处理',
      homeHowSub: '无需安装软件，打开网页即可安全处理各类日常文档与图片。',
      homeHowSteps: [
        { title: '选择工具', body: '按分类浏览或直接搜索您需要的 PDF、图片或计算工具。' },
        { title: '浏览器本地处理', body: '拖入文件或输入参数，所有运算在您的设备本地即时完成。' },
        { title: '立即保存结果', body: '一键下载高清无水印文件，关闭页面不留任何痕迹。' },
      ],
      homeBlogHeading: '中文实用教程指南',
      homeBlogSub: 'PDF 压缩、图片优化、音视频提取与隐私保护图文教程。',
      homeFaqs: [
        {
          q: 'ToolsFlash 的所有在线工具真的免费吗？',
          a: '是的，全部 66 款工具完全免费使用，无需注册账号，不添加水印，也没有每日次数限制。',
        },
        {
          q: '我的 PDF 或照片会被上传到服务器吗？',
          a: '不会。所有文档、图片、音视频与表格转换均在浏览器本地通过 JavaScript、Canvas 与 WebAssembly 完成，文件不离开您的设备。',
        },
        {
          q: '手机端可以使用这些工具吗？',
          a: '支持。所有页面均适配手机与平板浏览器，无需下载 App 即可使用。',
        },
        {
          q: '支持多大的文件进行本地处理？',
          a: '由于在本地设备内存处理，无服务器付费限制；为保证手机和电脑流畅度，建议单批文件保持在 100 MB 以内。',
        },
      ],
      toolsSeoTitle: '全部免费在线工具目录 | ToolsFlash',
      toolsSeoDescription:
        '浏览 ToolsFlash 全部 66 款免费本地工具：PDF 处理、图片压缩转换、音视频工具、文本 OCR、计算器、开发者工具与 Excel 转换。',
      toolsH1: '全部在线浏览器工具',
      toolsSubtitle: '涵盖 PDF、图片、音视频、文本、计算器、开发与表格处理，全部免费且在本地运行。',
      blogSeoTitle: 'ToolsFlash 中文教程博客 — PDF、图片与效率指南',
      blogSeoDescription:
        '免费 PDF 压缩合并、JPG 转 PDF、图片压缩至 50KB 以及 MP4 本地提取 MP3 实用图文教程。',
      blogH1: '实用教程与指南',
      blogSubtitle: '学习如何在不上传文件的前提下高效完成 PDF、图片与音视频处理。',
      blogNativeHeading: '中文精选教程',
      blogNativeSub: '专为中文用户整理的本地文件处理与效率指南。',
      blogEnglishArchiveHeading: '更多英文深度指南',
      blogEnglishArchiveSub: '浏览 ToolsFlash 发布的完整英文教程归档。',
      blogEnglishNotice: '该深度文章目前为英文版，您可直接打开对应的中文免费工具：',
      blogTryLocalTool: '打开中文工具',
      blogQuickLaunchTitle: '100% 浏览器本地运行 · 零上传',
      blogQuickLaunchSub: '快速进入最常用的免费在线工具：',
      categories: {
        pdf: {
          name: 'PDF 工具',
          shortName: 'PDF',
          seeAllLabel: '查看全部 PDF 工具',
          description: '免费在线合并、拆分、压缩、旋转、签名与转换 PDF 文件，本地隐私不上传。',
          longIntro: '使用浏览器本地 PDF 引擎安全处理合同、简历与学习资料，文件无需上传至第三方云端。',
          seoTitle: '免费在线 PDF 工具 — 合并压缩转换不上传 | ToolsFlash',
          seoDescription: '免费在线合并 PDF、压缩 PDF、拆分、PDF 转 Word/JPG 与电子签名，100% 浏览器本地处理无水印。',
        },
        image: {
          name: '图片工具',
          shortName: '图片',
          seeAllLabel: '查看全部图片工具',
          description: '在线压缩图片、修改尺寸、裁剪、去背景以及转换 JPG/PNG/WebP/HEIC/SVG。',
          longIntro: '借助浏览器 Canvas 技术快速压缩证件照、网页图与苹果 HEIC 照片，保护个人照片隐私。',
          seoTitle: '免费在线图片工具 — 压缩裁剪转换去背景 | ToolsFlash',
          seoDescription: '免费在线压缩图片大小、调整像素尺寸、裁剪、抠图去背景及 HEIC/WebP 格式转换，无需上传。',
        },
        video: {
          name: '视频与音频工具',
          shortName: '音视频',
          seeAllLabel: '查看音视频工具',
          description: '浏览器本地转换 MP4 视频、提取 MP3 音频、压缩视频体积与制作 GIF 动图。',
          longIntro: '内置本地 FFmpeg WebAssembly 引擎，无需云端排队即可安全转换录屏与音频文件。',
          seoTitle: '免费在线视频音频工具 — MP4 转 MP3 与压缩 | ToolsFlash',
          seoDescription: '浏览器本地将 MP4 转 MP3、压缩视频、转换 MOV/MKV 格式及生成 GIF，零上传无水印。',
        },
        text: {
          name: '文本与 OCR 工具',
          shortName: '文本',
          seeAllLabel: '查看文本工具',
          description: '字数统计、文本对比、去除重复行、大小写转换、文本转 PDF 及图片 OCR 识别。',
          longIntro: '所有文稿统计、去重与截图文字识别均在本地浏览器完成，保护未公开文稿安全。',
          seoTitle: '免费在线文本与图片 OCR 文字识别工具 | ToolsFlash',
          seoDescription: '在线字数统计、文本差异对比、批量去重及免费浏览器图片 OCR 提取文字工具。',
        },
        calculator: {
          name: '实用计算器',
          shortName: '计算器',
          seeAllLabel: '查看全部计算器',
          description: '贷款房贷计算、百分比、WHO 儿童生长评估、清宫表、太阳月亮上升星座、BMI 与单位换算。',
          longIntro: '精准覆盖金融、学习、健康、世界时区与传统文化日历的免费浏览器计算工具。',
          seoTitle: '免费在线计算器 — 金融、健康、星座与单位换算 | ToolsFlash',
          seoDescription: '免费使用贷款计算器、百分比、WHO 儿童生长曲线、清宫表、太阳月亮上升星座及单位换算。',
        },
        developer: {
          name: '开发者工具',
          shortName: '开发工具',
          seeAllLabel: '查看开发者工具',
          description: 'JSON 格式化校验、AI 大模型 Token 费用计算、正则测试、Base64 编解码、密码与二维码生成。',
          longIntro: '在本地安全调试生产接口 JSON、大模型提示词 Token 与正则表达式，杜绝密钥泄露风险。',
          seoTitle: '免费在线开发者工具 — JSON、AI Token 计算与正则 | ToolsFlash',
          seoDescription: '免费 JSON 格式化、AI LLM Token 成本计算器、正则表达式测试、Base64 转换及二维码生成器。',
        },
        data: {
          name: 'Excel 与 CSV 文件工具',
          shortName: '表格文件',
          seeAllLabel: '查看文件工具',
          description: '浏览器本地实现 CSV 转 Excel、Excel 导出 UTF-8 CSV 及大体积 CSV 文件拆分。',
          longIntro: '基于 SheetJS 在本地处理财务报表与客户 CSV 表格，避免敏感业务数据外泄。',
          seoTitle: '免费在线 Excel 与 CSV 转换拆分工具 | ToolsFlash',
          seoDescription: '免费将 CSV 转 Excel (.xlsx)、Excel 转无乱码 UTF-8 CSV 及拆分大型 CSV 表格，本地零上传。',
        },
      },
    },
  },

  hi: {
    code: 'hi',
    hreflang: 'hi',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    regionLabel: 'भारत',
    ogLocale: 'hi_IN',
    dir: 'ltr',
    labels: {
      home: 'होम',
      languages: 'भाषा',
      tagline: 'रोज़मर्रा के सभी फ्री टूल्स एक ही जगह।',
      navTools: 'टूल्स',
      navAllTools: 'सभी टूल्स',
      navBlog: 'ब्लॉग',
      navSearch: 'खोजें',
      browseByCategory: 'श्रेणी के अनुसार देखें',
      viewAllTools: 'सभी टूल्स देखें',
      popularTools: 'लोकप्रिय टूल्स',
      categoriesHeading: 'श्रेणियाँ',
      companyLegal: 'कंपनी और नीतियाँ',
      languagesHeading: 'भाषा चुनें',
      aboutLabel: 'ToolsFlash के बारे में',
      contactLabel: 'संपर्क करें',
      requestToolLabel: 'नया टूल सुझाएँ',
      writeForUsLabel: 'हमारे लिए लिखें',
      privacyPolicyLabel: 'प्राइवेसी पॉलिसी',
      termsLabel: 'उपयोग की शर्तें',
      cookiePolicyLabel: 'कुकी नीति',
      disclaimerLabel: 'अस्वीकरण और DMCA',
      fastFreeBrowser: 'तेज़, मुफ्त और 100% ब्राउज़र में',
      allRightsReserved: 'सर्वाधिकार सुरक्षित।',
      processingLabel: 'प्रोसेसिंग',
      processingValue: '100% लोकल ब्राउज़र',
      costLabel: 'शुल्क और सीमा',
      costValue: 'बिल्कुल मुफ्त • कोई वॉटरमार्क नहीं',
      accountLabel: 'अकाउंट / लॉगिन',
      accountValue: 'कोई लॉगिन नहीं',
      privacyLabel: 'प्राइवेसी',
      howToHeading: (name) => `${name} का उपयोग कैसे करें`,
      whyUseHeading: (name) => `${name} क्यों चुनें?`,
      tipsHeading: 'उपयोगी सुझाव',
      privacyHeading: 'प्राइवेसी और लोकल सुरक्षा',
      limitationsHeading: 'महत्वपूर्ण सीमाएँ',
      faqHeading: 'अक्सर पूछे जाने वाले प्रश्न (FAQ)',
      relatedToolsHeading: 'संबंधित टूल्स',
      relatedBlogHeading: 'संबंधित गाइड्स',
      visitBlogLabel: 'ब्लॉग देखें',
      readPostLabel: 'गाइड पढ़ें',
      minReadSuffix: 'मिनट पढ़ें',
      openToolLabel: 'टूल खोलें',
      allCategoriesChip: 'सभी श्रेणियाँ',
      searchPlaceholder: 'टूल खोजें, जैसे: PDF मर्ज, फोटो कंप्रेस, पोषण कैलकुलेटर',
      noToolsFound: 'आपकी खोज से कोई टूल नहीं मिला।',
      showAllTools: 'सभी टूल्स दिखाएँ',
      exploreOtherCategories: 'अन्य श्रेणियाँ देखें',
      homeSeoTitle: 'ToolsFlash — मुफ्त ऑनलाइन PDF, इमेज, वीडियो और कैलकुलेटर टूल्स',
      homeSeoDescription:
        '66 मुफ्त ब्राउज़र टूल्स बिना फाइल अपलोड किए: PDF मर्ज/कंप्रेस, फोटो साइज़ कम करें, MP4 से MP3, पोषण कैलकुलेटर और Excel टूल्स।',
      homeBadge: 'ToolsFlash.org • 100% मुफ्त और प्राइवेट ब्राउज़र टूल्स',
      homeH1: 'रोज़मर्रा के कामों के लिए मुफ्त ऑनलाइन PDF, फोटो और कैलकुलेटर टूल्स',
      homeSubtitle:
        'PDF जोड़ें और छोटा करें, JPG से PDF बनाएँ, फोटो को 50KB तक कंप्रेस करें, MP4 से MP3 निकालें और पोषण व फाइनेंस कैलकुलेटर चलाएँ — सीधे अपने ब्राउज़र में बिना लॉगिन।',
      homePopularSub: 'सबसे लोकप्रिय मुफ्त टूल्स तुरंत इस्तेमाल करें — कोई फाइल अपलोड नहीं।',
      homeWhyHeading: 'लोग ToolsFlash क्यों पसंद करते हैं?',
      homeWhySub: 'कोई सर्वर अपलोड कतार नहीं, कोई वॉटरमार्क नहीं और कोई रजिस्ट्रेशन झंझट नहीं।',
      homeWhyCards: [
        { title: 'पूरी तरह प्राइवेट', body: 'आपकी PDF, फोटो और दस्तावेज़ कभी किसी बाहरी सर्वर पर अपलोड नहीं होते।' },
        { title: 'तुरंत प्रोसेसिंग', body: 'अपलोड का इंतज़ार खत्म — धीमे इंटरनेट पर भी सेकंडों में काम पूरा करें।' },
        { title: 'मुफ्त और बिना वॉटरमार्क', body: 'सभी 66 टूल्स बिना किसी दैनिक सीमा या सब्सक्रिप्शन के बिल्कुल मुफ्त हैं।' },
        { title: 'मोबाइल और कंप्यूटर फ्रेंडली', body: 'Android, iPhone, Windows और Mac ब्राउज़र में बिना ऐप इंस्टॉल किए चलाएँ।' },
      ],
      homeHowHeading: 'ToolsFlash कैसे काम करता है',
      homeHowSub: 'सिर्फ 3 आसान चरणों में अपने दस्तावेज़, फोटो या गणनाएँ पूरी करें।',
      homeHowSteps: [
        { title: 'टूल चुनें', body: 'अपनी ज़रूरत के अनुसार PDF, इमेज, वीडियो या कैलकुलेटर चुनें।' },
        { title: 'ब्राउज़र में प्रोसेस करें', body: 'फाइल चुनें या मान दर्ज करें — सारी प्रोसेसिंग आपके डिवाइस पर होगी।' },
        { title: 'तुरंत डाउनलोड करें', body: 'बिना वॉटरमार्क की साफ फाइल तुरंत सेव करें।' },
      ],
      homeBlogHeading: 'हिन्दी में उपयोगी गाइड्स',
      homeBlogSub: 'PDF कंप्रेस करने, फोटो 50KB बनाने और प्राइवेट ब्राउज़र टूल्स की आसान गाइड्स।',
      homeFaqs: [
        {
          q: 'क्या ToolsFlash के सभी टूल्स बिल्कुल मुफ्त हैं?',
          a: 'हाँ, सभी 66 टूल्स पूरी तरह मुफ्त हैं। न कोई लॉगिन चाहिए, न कोई वॉटरमार्क जुड़ता है।',
        },
        {
          q: 'क्या मेरी फाइलें किसी सर्वर पर सेव होती हैं?',
          a: 'नहीं। आपकी PDF, फोटो, वीडियो और डेटा सिर्फ आपके ब्राउज़र में प्रोसेस होते हैं और आपके डिवाइस से बाहर नहीं जाते।',
        },
        {
          q: 'क्या इसे मोबाइल फोन पर चला सकते हैं?',
          a: 'हाँ, यह Chrome, Safari और सभी मोबाइल ब्राउज़र में बिना किसी ऐप के तेज़ी से काम करता है।',
        },
        {
          q: 'क्या सरकारी फॉर्म के लिए फोटो 50KB और PDF 2MB बना सकते हैं?',
          a: 'हाँ, हमारे Image Compressor और PDF Compressor टूल्स फॉर्म पोर्टल की फाइल सीमा के लिए खास तौर पर बनाए गए हैं।',
        },
      ],
      toolsSeoTitle: 'सभी मुफ्त ऑनलाइन टूल्स | ToolsFlash हिन्दी',
      toolsSeoDescription:
        'ToolsFlash पर सभी 66 मुफ्त ब्राउज़र टूल्स देखें: PDF, इमेज, वीडियो, टेक्स्ट OCR, कैलकुलेटर, डेवलपर और Excel टूल्स।',
      toolsH1: 'सभी मुफ्त ब्राउज़र टूल्स',
      toolsSubtitle: 'PDF, फोटो, वीडियो, टेक्स्ट, कैलकुलेटर और Excel के लिए तेज़ व प्राइवेट टूल्स।',
      blogSeoTitle: 'ToolsFlash हिन्दी ब्लॉग — PDF, फोटो और ऑनलाइन टूल्स गाइड',
      blogSeoDescription:
        'PDF कंप्रेस, PDF मर्ज, JPG से PDF, फोटो को 50KB करने और MP4 से MP3 बनाने की आसान हिन्दी गाइड्स।',
      blogH1: 'हिन्दी गाइड्स और ब्लॉग',
      blogSubtitle: 'सरल भाषा में स्टेप-बाय-स्टेप ट्यूटोरियल और प्राइवेसी टिप्स।',
      blogNativeHeading: 'प्रमुख हिन्दी गाइड्स',
      blogNativeSub: 'सबसे ज़्यादा खोजे जाने वाले कामों के लिए सरल हिन्दी ट्यूटोरियल।',
      blogEnglishArchiveHeading: 'अन्य अंग्रेज़ी तकनीकी गाइड्स',
      blogEnglishArchiveSub: 'ToolsFlash के अन्य विस्तृत अंग्रेज़ी लेख भी पढ़ें।',
      blogEnglishNotice: 'यह विस्तृत लेख अभी अंग्रेज़ी में है। आप नीचे संबंधित हिन्दी टूल तुरंत खोल सकते हैं:',
      blogTryLocalTool: 'हिन्दी में टूल खोलें',
      blogQuickLaunchTitle: '100% लोकल ब्राउज़र • कोई अपलोड नहीं',
      blogQuickLaunchSub: 'सीधे हमारे सबसे लोकप्रिय मुफ्त टूल्स खोलें:',
      categories: {
        pdf: {
          name: 'PDF टूल्स',
          shortName: 'PDF',
          seeAllLabel: 'सभी PDF टूल्स देखें',
          description: 'PDF जोड़ें, बाँटें, कंप्रेस करें, साइन करें और Word या JPG में बदलें — बिना अपलोड।',
          longIntro: 'अपनी मार्कशीट, आधार, कॉन्ट्रैक्ट और रिज्यूमे PDF को बिना सर्वर पर भेजे सीधे ब्राउज़र में एडिट करें।',
          seoTitle: 'मुफ्त ऑनलाइन PDF टूल्स — मर्ज, कंप्रेस और कन्वर्ट | ToolsFlash',
          seoDescription: 'PDF मर्ज, PDF कंप्रेस, स्प्लिट, साइन और PDF से Word/JPG कन्वर्ट करें — 100% मुफ्त और प्राइवेट।',
        },
        image: {
          name: 'इमेज टूल्स',
          shortName: 'इमेज',
          seeAllLabel: 'सभी इमेज टूल्स देखें',
          description: 'फोटो को 50KB/100KB तक कंप्रेस, रिसाइज़, क्रॉप, बैकग्राउंड रिमूव और फॉर्मेट कन्वर्ट करें।',
          longIntro: 'ऑनलाइन फॉर्म और वेबसाइट के लिए फोटो का आकार व पिक्सेल सीधे अपने ब्राउज़र में बदलें।',
          seoTitle: 'मुफ्त ऑनलाइन इमेज टूल्स — फोटो कंप्रेस और क्रॉप | ToolsFlash',
          seoDescription: 'फोटो कंप्रेस करें, साइज़ बदलें, क्रॉप करें, बैकग्राउंड हटाएँ और HEIC/PNG/JPG बदलें।',
        },
        video: {
          name: 'वीडियो और ऑडियो',
          shortName: 'वीडियो',
          seeAllLabel: 'सभी वीडियो टूल्स देखें',
          description: 'वीडियो को MP4 में बदलें, MP4 से MP3 निकालें, वीडियो कंप्रेस करें और GIF बनाएँ।',
          longIntro: 'लोकल FFmpeg WebAssembly से बिना वीडियो अपलोड किए सीधे ब्राउज़र में ऑडियो निकालें और फॉर्मेट बदलें।',
          seoTitle: 'मुफ्त वीडियो और ऑडियो टूल्स — MP4 से MP3 | ToolsFlash',
          seoDescription: 'ब्राउज़र में MP4 से MP3 बदलें, वीडियो का साइज़ कम करें और GIF बनाएँ — कोई अपलोड नहीं।',
        },
        text: {
          name: 'टेक्स्ट और OCR टूल्स',
          shortName: 'टेक्स्ट',
          seeAllLabel: 'सभी टेक्स्ट टूल्स देखें',
          description: 'शब्द गिनें, टेक्स्ट अंतर जाँचें, डुप्लीकेट लाइन हटाएँ और फोटो से टेक्स्ट (OCR) निकालें।',
          longIntro: 'निबंध, नोट्स और स्क्रीनशॉट से टेक्स्ट निकालें व साफ करें — पूरी गोपनीयता के साथ।',
          seoTitle: 'मुफ्त टेक्स्ट और इमेज से टेक्स्ट (OCR) टूल्स | ToolsFlash',
          seoDescription: 'ऑनलाइन वर्ड काउंटर, टेक्स्ट तुलना, डुप्लीकेट लाइन रिमूवर और मुफ्त फोटो OCR टूल।',
        },
        calculator: {
          name: 'कैलकुलेटर',
          shortName: 'कैलकुलेटर',
          seeAllLabel: 'सभी कैलकुलेटर देखें',
          description: 'पोषण कैलकुलेटर (WHO), चाइनीज जेंडर चार्ट, लोन EMI, प्रतिशत, उम्र, BMI और यूनिट कन्वर्टर।',
          longIntro: 'सटीक गणितीय और स्वास्थ्य मानकों पर आधारित मुफ्त ऑनलाइन कैलकुलेटर सीधे आपके मोबाइल और पीसी में।',
          seoTitle: 'मुफ्त ऑनलाइन कैलकुलेटर — पोषण, EMI, प्रतिशत और BMI | ToolsFlash',
          seoDescription: 'पोषण कैलकुलेटर, चाइनीज जेंडर कैलेंडर 2027, लोन EMI, प्रतिशत, उम्र और यूनिट कन्वर्टर।',
        },
        developer: {
          name: 'डेवलपर टूल्स',
          shortName: 'डेवलपर',
          seeAllLabel: 'सभी डेवलपर टूल्स देखें',
          description: 'JSON फॉर्मेटर, AI Token कॉस्ट कैलकुलेटर, Regex टेस्टर, Base64, पासवर्ड और QR कोड।',
          longIntro: 'प्राइवेट API डेटा, प्रॉम्प्ट और पासवर्ड को बिना किसी सर्वर लॉग के सीधे ब्राउज़र में जाँचें।',
          seoTitle: 'मुफ्त डेवलपर टूल्स — JSON, AI Token और QR कोड | ToolsFlash',
          seoDescription: 'JSON वैलिडेटर, AI LLM टोकन कॉस्ट कैलकुलेटर, Regex टेस्टर, Base64 और QR कोड जनरेटर।',
        },
        data: {
          name: 'फाइल (Excel और CSV) टूल्स',
          shortName: 'फाइल टूल्स',
          seeAllLabel: 'सभी फाइल टूल्स देखें',
          description: 'CSV को Excel में बदलें, Excel से UTF-8 CSV निकालें और बड़ी CSV फाइलें बाँटें।',
          longIntro: 'SheetJS की मदद से ऑफिस और अकाउंटिंग शीट्स को बिना अपलोड किए सुरक्षित रूप से बदलें।',
          seoTitle: 'मुफ्त Excel और CSV कन्वर्टर टूल्स | ToolsFlash',
          seoDescription: 'ऑनलाइन CSV से Excel, Excel से CSV और बड़ी CSV फाइलों को लोकल ब्राउज़र में बाँटें।',
        },
      },
    },
  },

  ar: {
    code: 'ar',
    hreflang: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    regionLabel: 'العالم العربي',
    ogLocale: 'ar_SA',
    dir: 'rtl',
    labels: {
      home: 'الرئيسية',
      languages: 'اللغة',
      tagline: 'أدواتك اليومية المجانية في مكان واحد.',
      navTools: 'الأدوات',
      navAllTools: 'جميع الأدوات',
      navBlog: 'المدونة',
      navSearch: 'بحث',
      browseByCategory: 'تصفح حسب القسم',
      viewAllTools: 'عرض جميع الأدوات',
      popularTools: 'الأدوات الأكثر استخداماً',
      categoriesHeading: 'الأقسام',
      companyLegal: 'الشركة والخصوصية',
      languagesHeading: 'اللغات المتاحة',
      aboutLabel: 'عن ToolsFlash',
      contactLabel: 'تواصل معنا',
      requestToolLabel: 'اطلب أداة جديدة',
      writeForUsLabel: 'اكتب معنا',
      privacyPolicyLabel: 'سياسة الخصوصية',
      termsLabel: 'شروط الاستخدام',
      cookiePolicyLabel: 'سياسة ملفات الارتباط',
      disclaimerLabel: 'إخلاء المسؤولية',
      fastFreeBrowser: 'سريع، مجاني ويعمل داخل متصفحك',
      allRightsReserved: 'جميع الحقوق محفوظة.',
      processingLabel: 'المعالجة',
      processingValue: '100% داخل المتصفح',
      costLabel: 'التكلفة والحدود',
      costValue: 'مجاني • بدون علامة مائية',
      accountLabel: 'التسجيل',
      accountValue: 'بدون إنشاء حساب',
      privacyLabel: 'الخصوصية',
      howToHeading: (name) => `كيفية استخدام ${name}`,
      whyUseHeading: (name) => `لماذا تستخدم ${name}؟`,
      tipsHeading: 'نصائح مفيدة',
      privacyHeading: 'الخصوصية والمعالجة المحلية',
      limitationsHeading: 'القيود والتوضيحات',
      faqHeading: 'الأسئلة الشائعة',
      relatedToolsHeading: 'أدوات ذات صلة',
      relatedBlogHeading: 'شروحات ذات صلة',
      visitBlogLabel: 'تصفح المدونة',
      readPostLabel: 'اقرأ الدليل',
      minReadSuffix: 'دقائق قراءة',
      openToolLabel: 'فتح الأداة',
      allCategoriesChip: 'جميع الأقسام',
      searchPlaceholder: 'ابحث عن أداة مثل: دمج PDF، ضغط الصور، تحويل MP4 إلى MP3',
      noToolsFound: 'لم يتم العثور على أدوات مطابقة لبحثك.',
      showAllTools: 'عرض كل الأدوات',
      exploreOtherCategories: 'استكشف أقساماً أخرى',
      homeSeoTitle: 'ToolsFlash — أدوات PDF والصور والفيديو المجانية داخل المتصفح',
      homeSeoDescription:
        '66 أداة مجانية تعمل داخل متصفحك بدون رفع ملفاتك: دمج وضغط PDF، ضغط الصور، تحويل MP4 إلى MP3، حاسبات دقيقة وأدوات Excel.',
      homeBadge: 'ToolsFlash.org • مجاني بالكامل وبدون رفع ملفات',
      homeH1: 'أدوات مجانية عبر الإنترنت لملفات PDF والصور والفيديو والحاسبات',
      homeSubtitle:
        'ادمج واضغط ملفات PDF، حوّل الصور إلى PDF، استخرج صوت MP3، استخدم الحاسبات الدقيقة وحوّل ملفات Excel مباشرة داخل متصفحك بخصوصية تامة وبدون تسجيل.',
      homePopularSub: 'ابدأ فوراً باستخدام أكثر الأدوات طلباً مع حماية كاملة لملفاتك.',
      homeWhyHeading: 'لماذا يختار المستخدمون ToolsFlash؟',
      homeWhySub: 'تخلّص من انتظار الرفع السحابي والعلامات المائية؛ كل شيء يعمل محلياً على جهازك.',
      homeWhyCards: [
        { title: 'خصوصية كاملة', body: 'لا يتم رفع ملفاتك أو صورك أو مستنداتك الخاصة إلى أي خادم خارجي أبداً.' },
        { title: 'سرعة فورية', body: 'معالجة فورية داخل المتصفح بدون انتظار الرفع حتى مع سرعة الإنترنت المتوسطة.' },
        { title: 'مجاني بلا علامات مائية', body: 'حمّل ملفات نظيفة مجاناً بدون قيود يومية أو اشتراكات مخفية.' },
        { title: 'يعمل على الجوال والكمبيوتر', body: 'تصميم سريع وسهل الاستخدام على أندرويد وآيفون وويندوز وماك.' },
      ],
      homeHowHeading: 'كيف يعمل ToolsFlash؟',
      homeHowSub: 'أنجز مهام PDF والصور والصوت والحسابات في 3 خطوات بسيطة.',
      homeHowSteps: [
        { title: 'اختر الأداة', body: 'تصفح الأقسام أو ابحث عن الأداة المطلوبة فوراً.' },
        { title: 'معالجة محلية آمنة', body: 'أضف ملفاتك أو بياناتك ليتم التنفيذ مباشرة في متصفحك.' },
        { title: 'تنزيل فوري', body: 'احفظ النتيجة النهائية نظيفة ومجانية في ثوانٍ.' },
      ],
      homeBlogHeading: 'أدلة وشروحات بالعربية',
      homeBlogSub: 'شروحات عملية لضغط ملفات PDF والصور وتحويل الوسائط بأمان.',
      homeFaqs: [
        {
          q: 'هل جميع أدوات ToolsFlash مجانية فعلاً؟',
          a: 'نعم، جميع الأدوات الـ 66 مجانية 100% بدون تسجيل حساب وبدون علامة مائية وبدون حد يومي.',
        },
        {
          q: 'هل يتم رفع ملفاتي الخاصة إلى خوادمكم؟',
          a: 'لا إطلاقاً. تتم معالجة ملفات PDF والصور والفيديو والنصوص محلياً داخل متصفحك فقط.',
        },
        {
          q: 'هل تعمل الأدوات على الهاتف الجوال؟',
          a: 'نعم، جميع الأدوات متوافقة تماماً مع متصفحات الجوال على آيفون وأندرويد دون الحاجة لتحميل تطبيق.',
        },
        {
          q: 'هل يدعم الموقع اللغة العربية واتجاه RTL؟',
          a: 'نعم، الواجهة العربية مصممة بالكامل باتجاه من اليمين إلى اليسار (RTL) لسهولة القراءة والاستخدام.',
        },
      ],
      toolsSeoTitle: 'جميع الأدوات المجانية عبر الإنترنت | ToolsFlash بالعربية',
      toolsSeoDescription:
        'تصفح 66 أداة مجانية لملفات PDF والصور والفيديو والنصوص والحاسبات والمطورين وملفات Excel بدون رفع.',
      toolsH1: 'جميع الأدوات المجانية في المتصفح',
      toolsSubtitle: 'أدوات سريعة ومجانية لملفات PDF والصور والفيديو والحاسبات والبرمجة تعمل محلياً.',
      blogSeoTitle: 'مدونة ToolsFlash العربية — شروحات PDF والصور والخصوصية',
      blogSeoDescription:
        'شروحات مبسطة بالعربية لضغط PDF ودمج المستندات وتحويل JPG إلى PDF وتصغير الصور واستخراج MP3 بأمان.',
      blogH1: 'الشروحات والمدونة',
      blogSubtitle: 'أدلة عملية خطوة بخطوة لإنجاز مهامك الرقمية بخصوصية عالية داخل المتصفح.',
      blogNativeHeading: 'أهم الشروحات بالعربية',
      blogNativeSub: 'مقالات عربية عملية مرتبطة مباشرة بأدوات المتصفح المجانية.',
      blogEnglishArchiveHeading: 'أرشيف الشروحات الإضافية (بالإنجليزية)',
      blogEnglishArchiveSub: 'تصفح بقية المقالات التقنية المنشورة على ToolsFlash.',
      blogEnglishNotice: 'هذا المقال التفصيلي متاح حالياً بالإنجليزية. يمكنك استخدام الأداة بالعربية مباشرة من هنا:',
      blogTryLocalTool: 'افتح الأداة بالعربية',
      blogQuickLaunchTitle: 'معالجة 100% في المتصفح • بدون رفع ملفات',
      blogQuickLaunchSub: 'انتقل مباشرة إلى أشهر الأدوات المجانية:',
      categories: {
        pdf: {
          name: 'أدوات PDF',
          shortName: 'PDF',
          seeAllLabel: 'عرض كل أدوات PDF',
          description: 'دمج، تقسيم، ضغط، تدوير، توقيع وتحويل ملفات PDF مجاناً داخل متصفحك.',
          longIntro: 'عدّل العقود والمستندات الدراسية والملفات الرسمية داخل جهازك دون رفعها إلى أي خادم سحابي.',
          seoTitle: 'أدوات PDF مجانية أونلاين — دمج وضغط وتحويل | ToolsFlash',
          seoDescription: 'ادمج واضغط وقسّم ووقّع وحوّل ملفات PDF إلى Word وJPG مجاناً وبخصوصية كاملة في المتصفح.',
        },
        image: {
          name: 'أدوات الصور',
          shortName: 'الصور',
          seeAllLabel: 'عرض كل أدوات الصور',
          description: 'ضغط الصور، تغيير الأبعاد، القص، إزالة الخلفية وتحويل JPG وPNG وWebP وHEIC.',
          longIntro: 'حسّن صورك للمواقع والطلبات الإلكترونية محلياً عبر متصفحك بدون فقدان الخصوصية.',
          seoTitle: 'أدوات الصور المجانية — ضغط وقص وتحويل | ToolsFlash',
          seoDescription: 'ضغط الصور إلى 50 كيلوبايت، تغيير المقاس، قص الصور، إزالة الخلفية وتحويل صيغ الصور مجاناً.',
        },
        video: {
          name: 'أدوات الفيديو والصوت',
          shortName: 'فيديو وصوت',
          seeAllLabel: 'عرض أدوات الفيديو',
          description: 'تحويل الفيديو إلى MP4، استخراج صوت MP3، ضغط الفيديو وإنشاء صور GIF محلياً.',
          longIntro: 'تعمل أدوات الفيديو والصوت بتقنية FFmpeg WebAssembly داخل متصفحك مباشرة بدون رفع المقاطع.',
          seoTitle: 'أدوات الفيديو والصوت المجانية — تحويل MP4 إلى MP3 | ToolsFlash',
          seoDescription: 'حوّل MP4 إلى MP3، اضغط الفيديو وحوّل MOV وMKV إلى MP4 محلياً داخل المتصفح مجاناً.',
        },
        text: {
          name: 'أدوات النصوص و OCR',
          shortName: 'النصوص',
          seeAllLabel: 'عرض أدوات النصوص',
          description: 'عداد الكلمات، مقارنة النصوص، حذف الأسطر المكررة واستخراج النص من الصور (OCR).',
          longIntro: 'نظّف النصوص واستخرج الكتابة من الصور ولقطات الشاشة محلياً بدون إرسال أي نصوص للخوادم.',
          seoTitle: 'أدوات النصوص واستخراج النص من الصور OCR مجاناً | ToolsFlash',
          seoDescription: 'عداد كلمات، مقارنة نصوص، حذف التكرارات واستخراج النص من الصور مجاناً في المتصفح.',
        },
        calculator: {
          name: 'الحاسبات الذكية',
          shortName: 'الحاسبات',
          seeAllLabel: 'عرض جميع الحاسبات',
          description: 'حاسبة القروض والنسبة المئوية والجدول الصيني ونمو الأطفال WHO والبرج الطالع وتحويل الوحدات.',
          longIntro: 'حاسبات دقيقة ومجانية للمال والصحة والدراسة والتقاويم العالمية تعمل فوراً في المتصفح.',
          seoTitle: 'حاسبات أونلاين مجانية — مالية، صحة وتقاويم | ToolsFlash',
          seoDescription: 'حاسبة القروض، النسبة المئوية، الجدول الصيني 2027، البرج الشمسي والقمري والطالع وتحويل الوحدات.',
        },
        developer: {
          name: 'أدوات المطورين',
          shortName: 'المطورين',
          seeAllLabel: 'عرض أدوات المطورين',
          description: 'تنسيق JSON، حاسبة تكلفة توكنز الذكاء الاصطناعي LLM، اختبار Regex وBase64 ورموز QR.',
          longIntro: 'اختبر بيانات JSON والأوامر البرمجية وكلمات المرور محلياً بأمان تام دون تسجيل أي بيانات.',
          seoTitle: 'أدوات المطورين المجانية — JSON وتكلفة LLM وQR | ToolsFlash',
          seoDescription: 'منسق JSON، حاسبة توكنز وتكلفة API للذكاء الاصطناعي، Regex، Base64 ومولد رموز QR مجاناً.',
        },
        data: {
          name: 'أدوات ملفات Excel و CSV',
          shortName: 'ملفات',
          seeAllLabel: 'عرض أدوات الملفات',
          description: 'تحويل CSV إلى Excel، تصدير Excel إلى CSV بترميز UTF-8 وتقسيم ملفات CSV الكبيرة محلياً.',
          longIntro: 'عالج جداول البيانات والملفات المالية داخل متصفحك عبر SheetJS بدون رفعها لأي خادم.',
          seoTitle: 'أدوات تحويل وتقسيم ملفات Excel و CSV مجاناً | ToolsFlash',
          seoDescription: 'حوّل CSV إلى Excel وExcel إلى CSV UTF-8 وقسّم ملفات الجداول الكبيرة محلياً وبأمان.',
        },
      },
    },
  },

  pt: {
    code: 'pt',
    hreflang: 'pt',
    nativeName: 'Português',
    englishName: 'Portuguese',
    regionLabel: 'Brasil e Portugal',
    ogLocale: 'pt_BR',
    dir: 'ltr',
    labels: {
      home: 'Início',
      languages: 'Idioma',
      tagline: 'Ferramentas do dia a dia em um só lugar.',
      navTools: 'Ferramentas',
      navAllTools: 'Todas as ferramentas',
      navBlog: 'Blog',
      navSearch: 'Buscar',
      browseByCategory: 'Navegar por categoria',
      viewAllTools: 'Ver todas as ferramentas',
      popularTools: 'Ferramentas populares',
      categoriesHeading: 'Categorias',
      companyLegal: 'Empresa e legal',
      languagesHeading: 'Idiomas',
      aboutLabel: 'Sobre o ToolsFlash',
      contactLabel: 'Contato',
      requestToolLabel: 'Pedir ferramenta',
      writeForUsLabel: 'Escreva para nós',
      privacyPolicyLabel: 'Política de privacidade',
      termsLabel: 'Termos de uso',
      cookiePolicyLabel: 'Política de cookies',
      disclaimerLabel: 'Aviso legal e DMCA',
      fastFreeBrowser: 'Rápido, grátis e 100% no navegador',
      allRightsReserved: 'Todos os direitos reservados.',
      processingLabel: 'Processamento',
      processingValue: '100% no navegador',
      costLabel: 'Custo e limites',
      costValue: 'Grátis • Sem marca d’água',
      accountLabel: 'Cadastro',
      accountValue: 'Não necessário',
      privacyLabel: 'Privacidade',
      howToHeading: (name) => `Como usar ${name}`,
      whyUseHeading: (name) => `Por que usar ${name}?`,
      tipsHeading: 'Dicas práticas',
      privacyHeading: 'Privacidade e processamento local',
      limitationsHeading: 'Limitações importantes',
      faqHeading: 'Perguntas frequentes',
      relatedToolsHeading: 'Ferramentas relacionadas',
      relatedBlogHeading: 'Guias relacionados',
      visitBlogLabel: 'Visitar o Blog',
      readPostLabel: 'Ler guia',
      minReadSuffix: 'min de leitura',
      openToolLabel: 'Abrir ferramenta',
      allCategoriesChip: 'Todas as categorias',
      searchPlaceholder: 'Buscar ferramenta, ex: juntar PDF, comprimir, converter',
      noToolsFound: 'Nenhuma ferramenta encontrada para sua busca.',
      showAllTools: 'Mostrar todas',
      exploreOtherCategories: 'Explorar outras categorias',
      homeSeoTitle: 'ToolsFlash — Ferramentas Online Grátis de PDF, Imagem e Vídeo',
      homeSeoDescription:
        '66 ferramentas online grátis direto no navegador sem upload: juntar e comprimir PDF, reduzir imagens, MP4 para MP3, calculadoras e Excel.',
      homeBadge: 'ToolsFlash.org • Grátis, Rápido e Privado no Navegador',
      homeH1: 'Ferramentas Online Grátis para PDF, Imagens, Vídeo e Muito Mais',
      homeSubtitle:
        'Junte e comprima PDFs, converta JPG para PDF, reduza fotos, extraia áudio MP3, use calculadoras completas e converta planilhas Excel direto no navegador sem cadastro.',
      homePopularSub: 'Comece agora com as ferramentas mais usadas sem enviar arquivos para servidores.',
      homeWhyHeading: 'Por que escolher o ToolsFlash?',
      homeWhySub: 'Sem filas na nuvem, sem marcas d’água e sem exigir cadastro.',
      homeWhyCards: [
        { title: 'Privacidade local', body: 'Seus PDFs, fotos e planilhas nunca saem do seu próprio navegador.' },
        { title: 'Velocidade instantânea', body: 'Sem tempo de upload. O processamento acontece localmente em segundos.' },
        { title: 'Grátis e sem marca d’água', body: 'Todas as 66 ferramentas sem limites diários ou cobranças escondidas.' },
        { title: 'Funciona em qualquer aparelho', body: 'Use no computador, celular Android ou iPhone sem baixar aplicativos.' },
      ],
      homeHowHeading: 'Como o ToolsFlash funciona',
      homeHowSub: 'Resolva tarefas de PDF, imagem, áudio e cálculos em 3 passos simples.',
      homeHowSteps: [
        { title: 'Escolha a ferramenta', body: 'Navegue pelas categorias ou use a busca rápida.' },
        { title: 'Processe localmente', body: 'Solte seus arquivos ou digite os dados direto no navegador.' },
        { title: 'Baixe na hora', body: 'Salve o resultado limpo, sem marca d’água e sem login.' },
      ],
      homeBlogHeading: 'Guias práticos em Português',
      homeBlogSub: 'Tutoriais passo a passo para PDF, imagens e conversão de arquivos com privacidade.',
      homeFaqs: [
        {
          q: 'As ferramentas do ToolsFlash são realmente grátis?',
          a: 'Sim. Todas as 66 ferramentas são 100% gratuitas, sem cadastro, sem limite diário e sem marca d’água.',
        },
        {
          q: 'Meus arquivos PDF ou fotos são enviados para algum servidor?',
          a: 'Não. Todo o processamento ocorre localmente no seu navegador via JavaScript, Canvas e WebAssembly.',
        },
        {
          q: 'Funciona no celular Android e iPhone?',
          a: 'Sim, todas as ferramentas são responsivas e funcionam direto no navegador do celular.',
        },
        {
          q: 'Preciso instalar algum programa?',
          a: 'Não. Basta abrir a página e usar imediatamente.',
        },
      ],
      toolsSeoTitle: 'Todas as Ferramentas Online Grátis | ToolsFlash',
      toolsSeoDescription:
        'Explore 66 ferramentas grátis no navegador: PDF, imagens, vídeo e áudio, texto OCR, calculadoras, dev e Excel.',
      toolsH1: 'Todas as ferramentas online',
      toolsSubtitle: 'Ferramentas rápidas e privadas de PDF, imagem, vídeo, texto, cálculo e planilhas.',
      blogSeoTitle: 'Blog ToolsFlash — Guias de PDF, Imagens e Produtividade',
      blogSeoDescription:
        'Tutoriais em português para comprimir PDF, juntar PDFs, converter JPG para PDF, reduzir fotos e extrair MP3 no navegador.',
      blogH1: 'Guias e Blog em Português',
      blogSubtitle: 'Passo a passo prático para editar arquivos com segurança local.',
      blogNativeHeading: 'Guias em destaque em Português',
      blogNativeSub: 'Tutoriais escritos em português conectados às nossas ferramentas locais.',
      blogEnglishArchiveHeading: 'Mais guias técnicos (Arquivo global)',
      blogEnglishArchiveSub: 'Explore também os demais artigos publicados no ToolsFlash.',
      blogEnglishNotice: 'Este guia detalhado está disponível em inglês. Abra a ferramenta em português abaixo:',
      blogTryLocalTool: 'Abrir ferramenta em Português',
      blogQuickLaunchTitle: '100% no navegador • Zero uploads',
      blogQuickLaunchSub: 'Acesse rapidamente as ferramentas mais populares:',
      categories: {
        pdf: {
          name: 'Ferramentas PDF',
          shortName: 'PDF',
          seeAllLabel: 'Ver ferramentas PDF',
          description: 'Junte, divida, comprima, gire, assine e converta PDFs grátis no navegador.',
          longIntro: 'Edite contratos, currículos e apostilas PDF localmente no dispositivo sem enviar dados para a nuvem.',
          seoTitle: 'Ferramentas PDF Grátis Online — Sem Upload | ToolsFlash',
          seoDescription: 'Juntar PDF, comprimir PDF, dividir, assinar e converter PDF para Word ou JPG grátis e privado.',
        },
        image: {
          name: 'Ferramentas de Imagem',
          shortName: 'Imagens',
          seeAllLabel: 'Ver ferramentas de imagem',
          description: 'Comprima, redimensione, corte, remova fundo e converta JPG, PNG, WebP, HEIC e SVG.',
          longIntro: 'Otimize imagens para sites e cadastros diretamente via HTML5 Canvas com privacidade total.',
          seoTitle: 'Ferramentas de Imagem Grátis — Comprimir e Cortar | ToolsFlash',
          seoDescription: 'Comprima imagens para 50KB, redimensione, corte, remova fundo e converta HEIC/WebP grátis.',
        },
        video: {
          name: 'Vídeo e Áudio',
          shortName: 'Vídeo e Áudio',
          seeAllLabel: 'Ver vídeo e áudio',
          description: 'Converta vídeos para MP4, extraia áudio MP3, comprima clips e crie GIFs localmente.',
          longIntro: 'Processe seus vídeos usando FFmpeg WebAssembly direto no navegador sem filas de servidor.',
          seoTitle: 'Ferramentas de Vídeo e Áudio Grátis Online | ToolsFlash',
          seoDescription: 'Converta MP4 para MP3, comprima vídeos e transforme MOV/MKV em MP4 localmente.',
        },
        text: {
          name: 'Ferramentas de Texto',
          shortName: 'Texto',
          seeAllLabel: 'Ver ferramentas de texto',
          description: 'Conte palavras, compare textos, remova linhas duplicadas e extraia texto de imagens (OCR).',
          longIntro: 'Revise redações, compare versões e faça OCR em capturas de tela localmente no navegador.',
          seoTitle: 'Ferramentas de Texto e OCR Grátis Online | ToolsFlash',
          seoDescription: 'Contador de palavras, OCR imagem para texto, comparador de textos e conversão de maiúsculas.',
        },
        calculator: {
          name: 'Calculadoras',
          shortName: 'Calculadoras',
          seeAllLabel: 'Ver calculadoras',
          description: 'Calculadoras de porcentagem, empréstimos, tabela chinesa 2027, mapa astral Big 3, OMS e unidades.',
          longIntro: 'Calculadoras precisas para finanças, saúde, calendários e conversões sem cadastro.',
          seoTitle: 'Calculadoras Online Grátis — Finanças, Saúde e Mais | ToolsFlash',
          seoDescription: 'Calcule porcentagem, financiamento, tabela chinesa 2027, Sol/Lua/Ascendente, IMC e unidades.',
        },
        developer: {
          name: 'Ferramentas para Desenvolvedores',
          shortName: 'Dev',
          seeAllLabel: 'Ver ferramentas dev',
          description: 'Formate JSON, calcule custos de tokens LLM, teste regex, Base64, senhas e QR Code.',
          longIntro: 'Mantenha prompts, JSONs de API e senhas seguros dentro da aba do seu navegador.',
          seoTitle: 'Ferramentas para Desenvolvedores Grátis Online | ToolsFlash',
          seoDescription: 'Formatador JSON, calculadora de custo de tokens IA/LLM, Regex, Base64 e gerador de QR Code.',
        },
        data: {
          name: 'Arquivos CSV e Excel',
          shortName: 'Arquivos',
          seeAllLabel: 'Ver ferramentas de arquivos',
          description: 'Converta CSV para Excel, exporte Excel para CSV UTF-8 e divida arquivos CSV grandes.',
          longIntro: 'Processe planilhas financeiras e bases de dados localmente com SheetJS sem risco de vazamento.',
          seoTitle: 'Ferramentas de Excel e CSV Grátis Online | ToolsFlash',
          seoDescription: 'Converta CSV para Excel (.xlsx), Excel para CSV UTF-8 e divida CSVs grandes no navegador.',
        },
      },
    },
  },

  ur: {
    code: 'ur',
    hreflang: 'ur',
    nativeName: 'اردو',
    englishName: 'Urdu',
    regionLabel: 'پاکستان و اردو',
    ogLocale: 'ur_PK',
    dir: 'rtl',
    labels: {
      home: 'ہوم',
      languages: 'زبان',
      tagline: 'روزمرہ کے تمام مفت ٹولز ایک ہی جگہ۔',
      navTools: 'ٹولز',
      navAllTools: 'تمام ٹولز',
      navBlog: 'بلاگ',
      navSearch: 'تلاش',
      browseByCategory: 'زمرے کے مطابق دیکھیں',
      viewAllTools: 'تمام ٹولز دیکھیں',
      popularTools: 'مقبول ٹولز',
      categoriesHeading: 'زمرے',
      companyLegal: 'کمپنی اور پالیسی',
      languagesHeading: 'زبانیں',
      aboutLabel: 'ToolsFlash کے بارے میں',
      contactLabel: 'رابطہ کریں',
      requestToolLabel: 'نیا ٹول تجویز کریں',
      writeForUsLabel: 'ہمارے لیے لکھیں',
      privacyPolicyLabel: 'پرائیویسی پالیسی',
      termsLabel: 'شرائطِ استعمال',
      cookiePolicyLabel: 'کوکی پالیسی',
      disclaimerLabel: 'اعلانِ دستبرداری',
      fastFreeBrowser: 'تیز، مفت اور 100% براؤزر میں',
      allRightsReserved: 'جملہ حقوق محفوظ ہیں۔',
      processingLabel: 'پروسیسنگ',
      processingValue: '100% لوکل براؤزر',
      costLabel: 'فیس اور حد',
      costValue: 'مکمل مفت • کوئی واٹر مارک نہیں',
      accountLabel: 'اکاؤنٹ',
      accountValue: 'لاگ ان کی ضرورت نہیں',
      privacyLabel: 'پرائیویسی',
      howToHeading: (name) => `${name} کیسے استعمال کریں`,
      whyUseHeading: (name) => `${name} کیوں استعمال کریں؟`,
      tipsHeading: 'اہم تجاویز',
      privacyHeading: 'پرائیویسی اور مقامی تحفظ',
      limitationsHeading: 'اہم حدود اور وضاحت',
      faqHeading: 'اکثر پوچھے جانے والے سوالات',
      relatedToolsHeading: 'متعلقہ ٹولز',
      relatedBlogHeading: 'متعلقہ رہنمائی',
      visitBlogLabel: 'بلاگ دیکھیں',
      readPostLabel: 'مضمون پڑھیں',
      minReadSuffix: 'منٹ مطالعہ',
      openToolLabel: 'ٹول کھولیں',
      allCategoriesChip: 'تمام زمرے',
      searchPlaceholder: 'ٹول تلاش کریں جیسے: PDF ضم کریں، تصویر کمپریس، MP4 سے MP3',
      noToolsFound: 'آپ کی تلاش کے مطابق کوئی ٹول نہیں ملا۔',
      showAllTools: 'تمام ٹولز دکھائیں',
      exploreOtherCategories: 'دیگر زمرے دیکھیں',
      homeSeoTitle: 'ToolsFlash — مفت آن لائن PDF، تصویر، ویڈیو اور کیلکولیٹر ٹولز',
      homeSeoDescription:
        '66 مفت براؤزر ٹولز بغیر فائل اپ لوڈ کیے: PDF ضم اور کمپریس کریں، تصویر کا سائز کم کریں، MP4 سے MP3، پوشن کیلکولیٹر اور Excel ٹولز۔',
      homeBadge: 'ToolsFlash.org • 100% مفت اور محفوظ براؤزر ٹولز',
      homeH1: 'روزمرہ کاموں کے لیے مفت آن لائن PDF، تصویر اور کیلکولیٹر ٹولز',
      homeSubtitle:
        'PDF فائلیں جوڑیں اور چھوٹی کریں، JPG سے PDF بنائیں، تصاویر کمپریس کریں، ویڈیو سے MP3 نکالیں اور درست کیلکولیٹر چلائیں — سیدھے اپنے براؤزر میں بغیر لاگ ان۔',
      homePopularSub: 'ہمارے مقبول ترین مفت ٹولز فوری استعمال کریں — کوئی فائل اپ لوڈ نہیں ہوتی۔',
      homeWhyHeading: 'لوگ ToolsFlash کیوں استعمال کرتے ہیں؟',
      homeWhySub: 'سرور پر فائل اپ لوڈ کرنے، واٹر مارک اور اکاؤنٹ بنانے کی جھنجھٹ سے آزاد۔',
      homeWhyCards: [
        { title: 'مکمل پرائیویسی', body: 'آپ کی PDF، تصاویر اور ذاتی فائلیں کبھی کسی سرور پر نہیں جاتیں۔' },
        { title: 'فوری رفتار', body: 'اپ لوڈ کے انتظار کے بغیر چند سیکنڈ میں اپنا کام مکمل کریں۔' },
        { title: 'مفت اور بغیر واٹر مارک', body: 'تمام 66 ٹولز بغیر کسی یومیہ حد یا فیس کے مکمل مفت ہیں۔' },
        { title: 'موبائل اور کمپیوٹر پر آسان', body: 'کسی ایپ کے بغیر موبائل اور لیپ ٹاپ براؤزر پر باآسانی چلائیں۔' },
      ],
      homeHowHeading: 'ToolsFlash کیسے کام کرتا ہے؟',
      homeHowSub: 'صرف 3 آسان مراحل میں اپنی فائلیں یا حساب کتاب مکمل کریں۔',
      homeHowSteps: [
        { title: 'ٹول منتخب کریں', body: 'زمرہ چنیں یا سرچ باکس میں مطلوبہ ٹول لکھیں۔' },
        { title: 'براؤزر میں پروسیس کریں', body: 'فائل منتخب کریں — تمام عمل آپ کے اپنے ڈیوائس پر ہوتا ہے۔' },
        { title: 'فوری ڈاؤن لوڈ کریں', body: 'صاف اور بغیر واٹر مارک فائل فوراً محفوظ کریں۔' },
      ],
      homeBlogHeading: 'اردو میں مفید رہنمائی',
      homeBlogSub: 'PDF کمپریس کرنے، تصویر کا سائز کم کرنے اور محفوظ براؤزر ٹولز کے طریقے۔',
      homeFaqs: [
        {
          q: 'کیا ToolsFlash کے تمام ٹولز واقعی مفت ہیں؟',
          a: 'جی ہاں، تمام 66 ٹولز 100% مفت ہیں، نہ اکاؤنٹ درکار ہے اور نہ کوئی واٹر مارک لگتا ہے۔',
        },
        {
          q: 'کیا میری فائلیں کسی سرور پر اپ لوڈ ہوتی ہیں؟',
          a: 'نہیں۔ تمام فائلیں آپ کے براؤزر کے اندر ہی لوکل پروسیس ہوتی ہیں۔',
        },
        {
          q: 'کیا یہ ٹولز موبائل پر چلتے ہیں؟',
          a: 'جی ہاں، اینڈرائیڈ، آئی فون، ونڈوز اور میک سب پر بغیر کسی ایپ کے چلتے ہیں۔',
        },
        {
          q: 'کیا اردو زبان کے لیے RTL سپورٹ موجود ہے؟',
          a: 'جی ہاں، اردو ورژن مکمل طور پر دائیں سے بائیں (RTL) ڈیزائن کیا گیا ہے۔',
        },
      ],
      toolsSeoTitle: 'تمام مفت آن لائن ٹولز | ToolsFlash اردو',
      toolsSeoDescription:
        'ToolsFlash کے تمام 66 مفت براؤزر ٹولز دیکھیں: PDF، تصویر، ویڈیو، ٹیکسٹ OCR، کیلکولیٹر، ڈیولپر اور Excel ٹولز۔',
      toolsH1: 'تمام مفت براؤزر ٹولز',
      toolsSubtitle: 'PDF، تصویر، ویڈیو، ٹیکسٹ، کیلکولیٹر اور Excel کے لیے تیز اور محفوظ ٹولز۔',
      blogSeoTitle: 'ToolsFlash اردو بلاگ — PDF، تصویر اور آن لائن ٹولز گائیڈ',
      blogSeoDescription:
        'PDF کمپریس، PDF جوڑنے، JPG سے PDF، تصویر 50KB کرنے اور MP4 سے MP3 بنانے کی آسان اردو رہنمائی۔',
      blogH1: 'اردو گائیڈز اور بلاگ',
      blogSubtitle: 'آسان اردو میں قدم بہ قدم رہنمائی اور پرائیویسی تجاویز۔',
      blogNativeHeading: 'منتخب اردو گائیڈز',
      blogNativeSub: 'سب سے زیادہ تلاش کیے جانے والے کاموں کے لیے اردو رہنما مضامین۔',
      blogEnglishArchiveHeading: 'مزید انگریزی مضامین',
      blogEnglishArchiveSub: 'ToolsFlash کے باقی تفصیلی انگریزی مضامین بھی پڑھیں۔',
      blogEnglishNotice: 'یہ تفصیلی مضمون فی الحال انگریزی میں ہے۔ آپ متعلقہ اردو ٹول نیچے سے کھول سکتے ہیں:',
      blogTryLocalTool: 'اردو میں ٹول کھولیں',
      blogQuickLaunchTitle: '100% لوکل براؤزر • کوئی اپ لوڈ نہیں',
      blogQuickLaunchSub: 'مقبول ترین مفت ٹولز براہِ راست کھولیں:',
      categories: {
        pdf: {
          name: 'PDF ٹولز',
          shortName: 'PDF',
          seeAllLabel: 'تمام PDF ٹولز دیکھیں',
          description: 'PDF فائلیں جوڑیں، تقسیم کریں، کمپریس کریں، دستخط کریں اور Word یا JPG میں بدلیں۔',
          longIntro: 'اپنے معاہدے، سی وی اور تعلیمی دستاویزات کو سرور پر بھیجے بغیر سیدھے براؤزر میں ایڈٹ کریں۔',
          seoTitle: 'مفت آن لائن PDF ٹولز — ضم، کمپریس اور کنورٹ | ToolsFlash',
          seoDescription: 'PDF جوڑیں، کمپریس کریں، تقسیم کریں، دستخط کریں اور PDF سے Word/JPG بنائیں — مفت اور محفوظ۔',
        },
        image: {
          name: 'تصویر (Image) ٹولز',
          shortName: 'تصاویر',
          seeAllLabel: 'تمام تصویری ٹولز دیکھیں',
          description: 'تصویر کا سائز 50KB تک کم کریں، ری سائز، کراپ، بیک گراؤنڈ ہٹائیں اور فارمیٹ بدلیں۔',
          longIntro: 'فارمز اور ویب سائٹس کے لیے تصاویر کو براہِ راست براؤزر میں ایڈٹ اور کمپریس کریں۔',
          seoTitle: 'مفت آن لائن امیج ٹولز — تصویر کمپریس اور کراپ | ToolsFlash',
          seoDescription: 'تصویر کمپریس کریں، سائز بدلیں، کراپ کریں، بیک گراؤنڈ ریموو کریں اور HEIC/PNG/JPG بدلیں۔',
        },
        video: {
          name: 'ویڈیو اور آڈیو ٹولز',
          shortName: 'ویڈیو',
          seeAllLabel: 'تمام ویڈیو ٹولز دیکھیں',
          description: 'ویڈیو کو MP4 میں بدلیں، MP4 سے MP3 آڈیو نکالیں، ویڈیو کمپریس کریں اور GIF بنائیں۔',
          longIntro: 'لوکل FFmpeg WebAssembly کے ذریعے ویڈیو اپ لوڈ کیے بغیر براؤزر میں آڈیو اور فارمیٹ تبدیل کریں۔',
          seoTitle: 'مفت ویڈیو اور آڈیو ٹولز — MP4 سے MP3 | ToolsFlash',
          seoDescription: 'براؤزر میں MP4 سے MP3 نکالیں، ویڈیو چھوٹی کریں اور GIF بنائیں — بغیر اپ لوڈ۔',
        },
        text: {
          name: 'ٹیکسٹ اور OCR ٹولز',
          shortName: 'ٹیکسٹ',
          seeAllLabel: 'تمام ٹیکسٹ ٹولز دیکھیں',
          description: 'الفاظ گنیں، ٹیکسٹ فرق دیکھیں، ڈپلیکیٹ لائنیں ہٹائیں اور تصویر سے تحریر (OCR) نکالیں۔',
          longIntro: 'مضامین اور اسکرین شاٹس سے تحریر نکالنے کے لیے تیز اور محفوظ براؤزر ٹولز۔',
          seoTitle: 'مفت ٹیکسٹ اور تصویر سے تحریر OCR ٹولز | ToolsFlash',
          seoDescription: 'ورڈ کاؤنٹر، ٹیکسٹ موازنہ، ڈپلیکیٹ ریموور اور مفت تصویر OCR ٹول۔',
        },
        calculator: {
          name: 'کیلکولیٹرز',
          shortName: 'کیلکولیٹر',
          seeAllLabel: 'تمام کیلکولیٹرز دیکھیں',
          description: 'پوشن کیلکولیٹر، چائنیز جینڈر چارٹ، قرض EMI، فیصد، عمر، BMI اور یونٹ کنورٹر۔',
          longIntro: 'مالیات، صحت، تعلیم اور روزمرہ حساب کتاب کے لیے مستند اور مفت براؤزر کیلکولیٹرز۔',
          seoTitle: 'مفت آن لائن کیلکولیٹرز — پوشن، EMI، فیصد اور عمر | ToolsFlash',
          seoDescription: 'پوشن کیلکولیٹر، چائنیز جینڈر کیلنڈر 2027، قرض EMI، فیصد، عمر اور یونٹ کنورٹر۔',
        },
        developer: {
          name: 'ڈیولپر ٹولز',
          shortName: 'ڈیولپر',
          seeAllLabel: 'تمام ڈیولپر ٹولز دیکھیں',
          description: 'JSON فارمیٹر، AI Token کاسٹ کیلکولیٹر، Regex ٹیسٹر، Base64، پاس ورڈ اور QR کوڈ۔',
          longIntro: 'اپنا API ڈیٹا، پرامپٹس اور پاس ورڈز کسی سرور کو بھیجے بغیر محفوظ طریقے سے ٹیسٹ کریں۔',
          seoTitle: 'مفت ڈیولپر ٹولز — JSON، AI Token اور QR کوڈ | ToolsFlash',
          seoDescription: 'JSON ویلیڈیٹر، AI LLM ٹوکن کاسٹ کیلکولیٹر، Regex، Base64 اور QR کوڈ جنریٹر۔',
        },
        data: {
          name: 'فائل (Excel اور CSV) ٹولز',
          shortName: 'فائلیں',
          seeAllLabel: 'تمام فائل ٹولز دیکھیں',
          description: 'CSV کو Excel میں بدلیں، Excel سے UTF-8 CSV بنائیں اور بڑی CSV فائلیں تقسیم کریں۔',
          longIntro: 'SheetJS کی مدد سے اپنی دفتری اور مالی شیٹس کو بغیر اپ لوڈ کیے لوکل تبدیل کریں۔',
          seoTitle: 'مفت Excel اور CSV کنورٹر ٹولز | ToolsFlash',
          seoDescription: 'آن لائن CSV سے Excel، Excel سے CSV اور بڑی CSV فائلیں لوکل براؤزر میں تقسیم کریں۔',
        },
      },
    },
  },

  tr: {
    code: 'tr',
    hreflang: 'tr',
    nativeName: 'Türkçe',
    englishName: 'Turkish',
    regionLabel: 'Türkiye',
    ogLocale: 'tr_TR',
    dir: 'ltr',
    labels: {
      home: 'Ana Sayfa',
      languages: 'Dil',
      tagline: 'Günlük ücretsiz araçlar tek yerde.',
      navTools: 'Araçlar',
      navAllTools: 'Tüm Araçlar',
      navBlog: 'Blog',
      navSearch: 'Ara',
      browseByCategory: 'Kategoriye Göre Göz At',
      viewAllTools: 'Tüm Araçları Gör',
      popularTools: 'Popüler Araçlar',
      categoriesHeading: 'Kategoriler',
      companyLegal: 'Kurumsal ve Yasal',
      languagesHeading: 'Diller',
      aboutLabel: 'ToolsFlash Hakkında',
      contactLabel: 'İletişim',
      requestToolLabel: 'Araç Öner',
      writeForUsLabel: 'Bizimle Yaz',
      privacyPolicyLabel: 'Gizlilik Politikası',
      termsLabel: 'Kullanım Şartları',
      cookiePolicyLabel: 'Çerez Politikası',
      disclaimerLabel: 'Yasal Uyarı ve DMCA',
      fastFreeBrowser: 'Hızlı, Ücretsiz ve Tarayıcı Tabanlı',
      allRightsReserved: 'Tüm hakları saklıdır.',
      processingLabel: 'İşleme',
      processingValue: '%100 Tarayıcıda Yerel',
      costLabel: 'Ücret ve Limit',
      costValue: 'Ücretsiz • Filigransız',
      accountLabel: 'Üyelik',
      accountValue: 'Üyelik Gerekmez',
      privacyLabel: 'Gizlilik',
      howToHeading: (name) => `${name} Nasıl Kullanılır?`,
      whyUseHeading: (name) => `Neden ${name} Kullanmalısınız?`,
      tipsHeading: 'Pratik İpuçları',
      privacyHeading: 'Gizlilik ve Yerel İşleme',
      limitationsHeading: 'Sınırlamalar ve Notlar',
      faqHeading: 'Sıkça Sorulan Sorular',
      relatedToolsHeading: 'İlgili Araçlar',
      relatedBlogHeading: 'İlgili Rehberler',
      visitBlogLabel: 'Bloga Git',
      readPostLabel: 'Rehberi oku',
      minReadSuffix: 'dk okuma',
      openToolLabel: 'Aracı aç',
      allCategoriesChip: 'Tüm Kategoriler',
      searchPlaceholder: 'Araç ara, örn: PDF birleştir, resim küçült, MP4 MP3',
      noToolsFound: 'Aramanızla eşleşen araç bulunamadı.',
      showAllTools: 'Tüm Araçları Göster',
      exploreOtherCategories: 'Diğer Kategorileri Keşfet',
      homeSeoTitle: 'ToolsFlash — Ücretsiz Online PDF, Resim, Video ve Excel Araçları',
      homeSeoDescription:
        'Sunucuya dosya yüklemeden çalışan 66 ücretsiz tarayıcı aracı: PDF birleştirme ve küçültme, resim sıkıştırma, MP4 MP3 dönüştürme ve hesaplayıcılar.',
      homeBadge: 'ToolsFlash.org • %100 Ücretsiz ve Güvenli Tarayıcı Araçları',
      homeH1: 'PDF, Resim, Video ve Günlük İşler İçin Ücretsiz Online Araçlar',
      homeSubtitle:
        'PDF birleştirin ve sıkıştırın, JPG dosyalarını PDF yapın, resim boyutunu küçültün, MP4’ten MP3 ayıklayın ve hesaplamaları üyelik olmadan tarayıcınızda tamamlayın.',
      homePopularSub: 'Dosyalarınızı sunucuya yüklemeden en popüler araçlarla hemen başlayın.',
      homeWhyHeading: 'Neden ToolsFlash?',
      homeWhySub: 'Bulut yükleme kuyruğu, filigran ve zorunlu üyelik olmadan tamamen yerel hız.',
      homeWhyCards: [
        { title: 'Tam Gizlilik', body: 'PDF, fotoğraf ve tablolarınız asla sunuculara yüklenmez; cihazınızda kalır.' },
        { title: 'Anında Hız', body: 'Yükleme beklemeden saniyeler içinde dönüştürme ve sıkıştırma yapın.' },
        { title: 'Ücretsiz ve Filigransız', body: '66 aracın tamamı günlük limit veya gizli ücret olmadan ücretsizdir.' },
        { title: 'Her Cihazda Çalışır', body: 'Windows, Mac, Linux, iPhone ve Android tarayıcılarında kurulumsuz çalışır.' },
      ],
      homeHowHeading: 'ToolsFlash Nasıl Çalışır?',
      homeHowSub: 'PDF, resim, ses ve hesaplama işlerinizi 3 basit adımda bitirin.',
      homeHowSteps: [
        { title: 'Aracı Seçin', body: 'Kategorilerden seçin veya anlık arama ile aradığınız araca gidin.' },
        { title: 'Tarayıcıda İşleyin', body: 'Dosyalarınızı bırakın; tüm işlemler cihazınızda yerel olarak yapılır.' },
        { title: 'Hemen İndirin', body: 'Temiz, filigransız çıktınızı anında indirin.' },
      ],
      homeBlogHeading: 'Türkçe Rehberler ve İpuçları',
      homeBlogSub: 'PDF sıkıştırma, resim küçültme ve gizli tarayıcı iş akışları için adım adım kılavuzlar.',
      homeFaqs: [
        {
          q: 'ToolsFlash araçları gerçekten ücretsiz mi?',
          a: 'Evet. 66 aracın tamamı üyeliksiz, filigransız ve günlük kullanım sınırı olmadan tamamen ücretsizdir.',
        },
        {
          q: 'PDF veya fotoğraflarım sunucuya yükleniyor mu?',
          a: 'Hayır. Tüm işlemler tarayıcınızın içinde yerel olarak yapılır; dosyalarınız cihazınızdan çıkmaz.',
        },
        {
          q: 'Telefon ve tabletlerde çalışır mı?',
          a: 'Evet, uygulama indirmeden iPhone ve Android tarayıcılarında sorunsuz çalışır.',
        },
        {
          q: 'Kullanmak için hesap açmam gerekir mi?',
          a: 'Hayır. Hiçbir araç için kayıt veya giriş gerekmez.',
        },
      ],
      toolsSeoTitle: 'Tüm Ücretsiz Online Araçlar | ToolsFlash Türkçe',
      toolsSeoDescription:
        'ToolsFlash üzerindeki 66 ücretsiz tarayıcı aracını keşfedin: PDF, resim, video, metin OCR, hesaplayıcı, yazılımcı ve Excel araçları.',
      toolsH1: 'Tüm Ücretsiz Tarayıcı Araçları',
      toolsSubtitle: 'PDF, resim, video, metin, hesaplama, yazılım ve Excel için hızlı ve gizli araçlar.',
      blogSeoTitle: 'ToolsFlash Türkçe Blog — PDF, Resim ve Verimlilik Rehberleri',
      blogSeoDescription:
        'Kalite kaybetmeden PDF küçültme, PDF birleştirme, JPG’yi PDF yapma, resim sıkıştırma ve MP4’ü MP3’e çevirme rehberleri.',
      blogH1: 'Türkçe Rehberler ve Blog',
      blogSubtitle: 'Dosyalarınızı sunucuya yüklemeden hızlıca düzenlemek için pratik kılavuzlar.',
      blogNativeHeading: 'Öne Çıkan Türkçe Rehberler',
      blogNativeSub: 'En çok aranan PDF, görsel ve ses işlemleri için Türkçe kılavuzlar.',
      blogEnglishArchiveHeading: 'Diğer Teknik Rehberler (İngilizce Arşiv)',
      blogEnglishArchiveSub: 'ToolsFlash üzerinde yayınlanan diğer tüm İngilizce rehberler.',
      blogEnglishNotice: 'Bu detaylı rehber şu an İngilizce olarak yayındadır. İlgili Türkçe aracı hemen açabilirsiniz:',
      blogTryLocalTool: 'Türkçe Aracı Aç',
      blogQuickLaunchTitle: '%100 Tarayıcıda Yerel • Dosya Yükleme Yok',
      blogQuickLaunchSub: 'En çok kullanılan ücretsiz araçlara hemen geçin:',
      categories: {
        pdf: {
          name: 'PDF Araçları',
          shortName: 'PDF',
          seeAllLabel: 'Tüm PDF araçlarını gör',
          description: 'PDF birleştirme, bölme, sıkıştırma, imzalama ve Word/JPG dönüştürme — ücretsiz ve yerel.',
          longIntro: 'Sözleşme, özgeçmiş ve belgelerinizi buluta yüklemeden doğrudan tarayıcınızda güvenle düzenleyin.',
          seoTitle: 'Ücretsiz Online PDF Araçları — Birleştir ve Küçült | ToolsFlash',
          seoDescription: 'PDF birleştir, PDF küçült, böl, imzala ve PDF’yi Word veya JPG’ye dönüştür — ücretsiz ve güvenli.',
        },
        image: {
          name: 'Resim Araçları',
          shortName: 'Resim',
          seeAllLabel: 'Tüm resim araçlarını gör',
          description: 'Resim sıkıştırma, boyutlandırma, kırpma, arka plan silme ve JPG/PNG/WebP/HEIC dönüştürme.',
          longIntro: 'Web siteleri ve başvurular için fotoğraflarınızı HTML5 Canvas ile cihazınızda hızla optimize edin.',
          seoTitle: 'Ücretsiz Online Resim Araçları — Sıkıştır ve Kırp | ToolsFlash',
          seoDescription: 'Resmi 50KB’a küçült, boyutlandır, kırp, arka plan temizle ve HEIC/WebP dönüştür.',
        },
        video: {
          name: 'Video ve Ses Araçları',
          shortName: 'Video ve Ses',
          seeAllLabel: 'Video araçlarını gör',
          description: 'Videoyu MP4’e çevir, MP4’ten MP3 ayıkla, video sıkıştır ve GIF oluştur — tamamen yerel.',
          longIntro: 'Tarayıcı içi FFmpeg WebAssembly motoru ile videolarınızı sunucuya yüklemeden işleyin.',
          seoTitle: 'Ücretsiz Video ve Ses Araçları — MP4 MP3 Çevirici | ToolsFlash',
          seoDescription: 'Tarayıcıda MP4’ü MP3’e çevir, video boyutunu küçült ve GIF yap — dosya yükleme yok.',
        },
        text: {
          name: 'Metin ve OCR Araçları',
          shortName: 'Metin',
          seeAllLabel: 'Metin araçlarını gör',
          description: 'Kelime sayacı, metin karşılaştırma, yinelenen satır silme ve resimden metin okuma (OCR).',
          longIntro: 'Yazılarınızı ve ekran görüntülerinizi sunucuya göndermeden tarayıcınızda düzenleyin ve metin çıkarın.',
          seoTitle: 'Ücretsiz Metin ve Resimden Metin Okuma (OCR) Araçları | ToolsFlash',
          seoDescription: 'Online kelime sayacı, metin farkı bulma, satır temizleme ve ücretsiz resim OCR aracı.',
        },
        calculator: {
          name: 'Hesaplayıcılar',
          shortName: 'Hesaplayıcı',
          seeAllLabel: 'Tüm hesaplayıcıları gör',
          description: 'Kredi taksit, yüzde, yükselen/ay/güneş burcu, Çin takvimi, WHO çocuk gelişimi, VKİ ve birim çevirici.',
          longIntro: 'Finans, sağlık, astroloji ve günlük birimler için doğrulanmış formüllü ücretsiz hesaplayıcılar.',
          seoTitle: 'Ücretsiz Online Hesaplayıcılar — Finans, Burç ve Birim | ToolsFlash',
          seoDescription: 'Yüzde, kredi, güneş-ay-yükselen burç hesaplama, Çin takvimi 2027, VKİ ve birim çevirici.',
        },
        developer: {
          name: 'Geliştirici Araçları',
          shortName: 'Geliştirici',
          seeAllLabel: 'Geliştirici araçlarını gör',
          description: 'JSON düzenleyici, AI Token API maliyet hesaplayıcı, Regex testi, Base64, şifre ve QR kod.',
          longIntro: 'API verilerinizi, promptlarınızı ve şifrelerinizi sunucuya göndermeden tarayıcıda güvenle test edin.',
          seoTitle: 'Ücretsiz Geliştirici Araçları — JSON, AI Token ve QR | ToolsFlash',
          seoDescription: 'JSON formatlayıcı, AI LLM token maliyet hesaplayıcı, Regex test aracı, Base64 ve QR kod oluşturucu.',
        },
        data: {
          name: 'Excel ve CSV Dosya Araçları',
          shortName: 'Dosya',
          seeAllLabel: 'Dosya araçlarını gör',
          description: 'CSV’yi Excel’e çevir, Excel’den UTF-8 CSV al ve büyük CSV dosyalarını yerel olarak böl.',
          longIntro: 'SheetJS ile finansal tablolarınızı ve müşteri listelerinizi dışarıya sızdırmadan dönüştürün.',
          seoTitle: 'Ücretsiz Online Excel ve CSV Dönüştürme Araçları | ToolsFlash',
          seoDescription: 'CSV’yi Excel (.xlsx) yap, Excel’i UTF-8 CSV’ye çevir ve büyük CSV dosyalarını böl.',
        },
      },
    },
  },

  tl: {
    code: 'tl',
    hreflang: 'tl',
    nativeName: 'Filipino',
    englishName: 'Filipino (Tagalog)',
    regionLabel: 'Pilipinas',
    ogLocale: 'tl_PH',
    dir: 'ltr',
    labels: {
      home: 'Home',
      languages: 'Wika',
      tagline: 'Mga libreng tool araw-araw sa iisang lugar.',
      navTools: 'Mga Tool',
      navAllTools: 'Lahat ng Tool',
      navBlog: 'Blog',
      navSearch: 'Hanapin',
      browseByCategory: 'Tingnan ayon sa Kategorya',
      viewAllTools: 'Tingnan Lahat ng Tool',
      popularTools: 'Mga Sikat na Tool',
      categoriesHeading: 'Mga Kategorya',
      companyLegal: 'Kumpanya at Legal',
      languagesHeading: 'Mga Wika',
      aboutLabel: 'Tungkol sa ToolsFlash',
      contactLabel: 'Makipag-ugnayan',
      requestToolLabel: 'Mag-request ng Tool',
      writeForUsLabel: 'Magsulat Para sa Amin',
      privacyPolicyLabel: 'Patakaran sa Privacy',
      termsLabel: 'Mga Tuntunin ng Serbisyo',
      cookiePolicyLabel: 'Patakaran sa Cookie',
      disclaimerLabel: 'Disclaimer at DMCA',
      fastFreeBrowser: 'Mabilis, Libre at Direktang sa Browser',
      allRightsReserved: 'Nakalaan ang lahat ng karapatan.',
      processingLabel: 'Proseso',
      processingValue: '100% Lokal sa Browser',
      costLabel: 'Bayad at Limit',
      costValue: 'Libre • Walang Watermark',
      accountLabel: 'Account',
      accountValue: 'Walang Signup',
      privacyLabel: 'Privacy',
      howToHeading: (name) => `Paano gamitin ang ${name}`,
      whyUseHeading: (name) => `Bakit gamitin ang ${name}?`,
      tipsHeading: 'Mga Praktikal na Tip',
      privacyHeading: 'Privacy at Lokal na Pagproseso',
      limitationsHeading: 'Mga Limitasyon at Paalala',
      faqHeading: 'Mga Madalas Itanong (FAQ)',
      relatedToolsHeading: 'Kaugnay na Mga Tool',
      relatedBlogHeading: 'Mga Kaugnay na Gabay',
      visitBlogLabel: 'Pumunta sa Blog',
      readPostLabel: 'Basahin ang gabay',
      minReadSuffix: 'min basahin',
      openToolLabel: 'Buksan ang tool',
      allCategoriesChip: 'Lahat ng Kategorya',
      searchPlaceholder: 'Maghanap ng tool, hal. merge PDF, compress image, MP4 to MP3',
      noToolsFound: 'Walang nahanap na tool para sa iyong hinanap.',
      showAllTools: 'Ipakita Lahat ng Tool',
      exploreOtherCategories: 'Tuklasin ang Ibang Kategorya',
      homeSeoTitle: 'ToolsFlash — Libreng Online PDF, Image, Video at Excel Tools',
      homeSeoDescription:
        '66 libreng browser tools na walang upload sa server: pagsamahin at paliitin ang PDF, compress ng larawan, MP4 to MP3, calculator at Excel tools.',
      homeBadge: 'ToolsFlash.org • 100% Libre at Pribado sa Iyong Browser',
      homeH1: 'Mga Libreng Online Tool para sa PDF, Larawan, Video at Calculator',
      homeSubtitle:
        'Pagsamahin at paliitin ang PDF, gawing PDF ang JPG, mag-compress ng larawan, kumuha ng MP3 sa MP4, at gumamit ng mga calculator nang libre at pribado sa browser nang walang signup.',
      homePopularSub: 'Magsimula agad sa aming pinakasikat na libreng tool — walang file upload.',
      homeWhyHeading: 'Bakit Piliin ang ToolsFlash?',
      homeWhySub: 'Walang pila sa server, walang watermark, at hindi kailangan ng account.',
      homeWhyCards: [
        { title: '100% Pribado', body: 'Hindi ina-upload ang iyong mga PDF, litrato, at dokumento sa anumang server.' },
        { title: 'Napakabilis sa Browser', body: 'Walang hintayan sa upload — tapos ang conversion sa loob lang ng ilang segundo.' },
        { title: 'Libre at Walang Watermark', body: 'Lahat ng 66 tool ay libreng gamitin nang walang araw-araw na limitasyon.' },
        { title: 'Gumagana sa Cellphone at PC', body: 'Madaling gamitin sa Android, iPhone, Windows, at Mac nang walang app download.' },
      ],
      homeHowHeading: 'Paano Gumagana ang ToolsFlash',
      homeHowSub: 'Tapusin ang iyong PDF, larawan, audio, o calculator task sa 3 simpleng hakbang.',
      homeHowSteps: [
        { title: 'Pumili ng Tool', body: 'Piliin ang kategorya o i-search agad ang kailangan mong tool.' },
        { title: 'Iproseso nang Lokal', body: 'Ilagay ang iyong file o detalye nang direkta sa browser.' },
        { title: 'I-download Agad', body: 'I-save ang malinis na resulta nang walang watermark o login.' },
      ],
      homeBlogHeading: 'Mga Praktikal na Gabay sa Filipino',
      homeBlogSub: 'Mga madaling sundang tutorial para sa PDF, larawan, at pribadong browser tools.',
      homeFaqs: [
        {
          q: 'Talaga bang libre ang lahat ng tool sa ToolsFlash?',
          a: 'Oo. Lahat ng 66 tool ay 100% libre, walang watermark, at hindi kailangan mag-register.',
        },
        {
          q: 'Ina-upload ba ang aking mga file sa server?',
          a: 'Hindi. Lahat ng pagproseso ng PDF, larawan, video, at Excel ay ginagawa nang lokal sa loob ng iyong browser.',
        },
        {
          q: 'Pwede ba ito gamitin sa cellphone?',
          a: 'Oo, gumagana ito nang maayos sa Chrome at Safari sa Android at iPhone nang hindi nagda-download ng app.',
        },
        {
          q: 'May limitasyon ba ang bilang ng file bawat araw?',
          a: 'Walang daily limit. Dahil lokal ito tumatakbo, inirerekomenda lang na panatilihing mababa sa 100 MB bawat batch para mabilis.',
        },
      ],
      toolsSeoTitle: 'Lahat ng Libreng Online Tool | ToolsFlash Filipino',
      toolsSeoDescription:
        'Tingnan lahat ng 66 libreng browser tool sa ToolsFlash: PDF, larawan, video at audio, text OCR, calculator, developer, at Excel.',
      toolsH1: 'Lahat ng Browser Tools',
      toolsSubtitle: 'Mga mabilis, libre, at pribadong tool para sa PDF, larawan, video, text, calculator, at Excel.',
      blogSeoTitle: 'ToolsFlash Filipino Blog — Mga Gabay sa PDF at Larawan',
      blogSeoDescription:
        'Mga libreng gabay sa Filipino kung paano mag-compress ng PDF, pagsamahin ang PDF, JPG to PDF, at MP4 to MP3 sa browser.',
      blogH1: 'Mga Gabay at Blog sa Filipino',
      blogSubtitle: 'Step-by-step na tutorial para sa mabilis at pribadong paggamit ng online tools.',
      blogNativeHeading: 'Mga Tampok na Gabay sa Filipino',
      blogNativeSub: 'Mga malinaw na tutorial na direktang nakakonekta sa aming libreng tools.',
      blogEnglishArchiveHeading: 'Iba Pang Gabay (Global Archive)',
      blogEnglishArchiveSub: 'Basahin din ang aming buong koleksyon ng mga gabay sa ToolsFlash.',
      blogEnglishNotice: 'Ang gabay na ito ay nakasulat sa Ingles. Maaari mong buksan ang Filipino tool sa ibaba:',
      blogTryLocalTool: 'Buksan ang Tool sa Filipino',
      blogQuickLaunchTitle: '100% Lokal sa Browser • Walang Server Upload',
      blogQuickLaunchSub: 'Buksan agad ang pinakaginagamit naming libreng tools:',
      categories: {
        pdf: {
          name: 'Mga PDF Tool',
          shortName: 'PDF',
          seeAllLabel: 'Tingnan lahat ng PDF tool',
          description: 'Pagsamahin, hatiin, paliitin, lagdaan, at i-convert ang PDF nang libre sa browser.',
          longIntro: 'I-edit ang iyong resume, kontrata, at school PDFs nang direkta sa device nang walang cloud upload.',
          seoTitle: 'Libreng Online PDF Tools — Merge, Compress at Convert | ToolsFlash',
          seoDescription: 'Pagsamahin ang PDF, paliitin ang PDF, hatiin, lagdaan, at gawing Word o JPG nang libre.',
        },
        image: {
          name: 'Mga Image Tool',
          shortName: 'Larawan',
          seeAllLabel: 'Tingnan lahat ng image tool',
          description: 'Mag-compress ng larawan, mag-resize, mag-crop, mag-alis ng background, at mag-convert ng format.',
          longIntro: 'Ayusin ang laki at format ng iyong litrato para sa ID, trabaho, at website gamit lang ang browser.',
          seoTitle: 'Libreng Image Tools — Compress, Crop at Resize | ToolsFlash',
          seoDescription: 'Paliitin ang larawan sa 50KB, mag-resize, mag-crop, alisin ang background, at i-convert ang HEIC/WebP.',
        },
        video: {
          name: 'Video at Audio Tools',
          shortName: 'Video at Audio',
          seeAllLabel: 'Tingnan ang video tools',
          description: 'Gawing MP4 ang video, kumuha ng MP3 audio sa MP4, mag-compress ng video, at gumawa ng GIF.',
          longIntro: 'Gumagamit ng lokal na FFmpeg WebAssembly para ma-convert ang iyong video nang walang upload.',
          seoTitle: 'Libreng Video at Audio Tools — MP4 to MP3 Online | ToolsFlash',
          seoDescription: 'I-convert ang MP4 sa MP3, paliitin ang video, at gumawa ng GIF nang lokal sa browser.',
        },
        text: {
          name: 'Mga Text at OCR Tool',
          shortName: 'Text',
          seeAllLabel: 'Tingnan ang text tools',
          description: 'Word counter, text diff, tanggalin ang paulit-ulit na linya, at kumuha ng text sa larawan (OCR).',
          longIntro: 'Magbilang ng salita, linisin ang teksto, at mag-extract ng text sa screenshot nang pribado.',
          seoTitle: 'Libreng Text at Image-to-Text OCR Tools | ToolsFlash',
          seoDescription: 'Libreng word counter, text comparison, duplicate remover, at browser OCR tool.',
        },
        calculator: {
          name: 'Mga Calculator',
          shortName: 'Calculator',
          seeAllLabel: 'Tingnan lahat ng calculator',
          description: 'Loan EMI, porsyento, Sun-Moon-Rising sign, Chinese Gender chart, WHO child growth, BMI, at units.',
          longIntro: 'Tumpak at libreng online calculator para sa pera, kalusugan, pag-aaral, at araw-araw na sukat.',
          seoTitle: 'Libreng Online Calculators — Loan, Porsyento at Iba Pa | ToolsFlash',
          seoDescription: 'Gamitin ang libreng loan EMI, percentage, Sun-Moon-Rising sign, Chinese gender chart, at unit converter.',
        },
        developer: {
          name: 'Developer Tools',
          shortName: 'Developer',
          seeAllLabel: 'Tingnan ang dev tools',
          description: 'JSON formatter, AI Token cost calculator, regex tester, Base64, password, at QR code generator.',
          longIntro: 'Ligtas na i-format ang JSON, prompt tokens, at password sa loob lang ng iyong browser tab.',
          seoTitle: 'Libreng Developer Tools — JSON, AI Token at QR Code | ToolsFlash',
          seoDescription: 'Libreng JSON formatter, AI LLM token cost calculator, regex tester, Base64, at QR code maker.',
        },
        data: {
          name: 'Mga File (Excel at CSV) Tool',
          shortName: 'File',
          seeAllLabel: 'Tingnan ang file tools',
          description: 'Gawing Excel ang CSV, i-export ang Excel sa UTF-8 CSV, at hatiin ang malalaking CSV file.',
          longIntro: 'Iproseso ang spreadsheets nang lokal gamit ang SheetJS nang hindi nag-a-upload ng kumpidensyal na data.',
          seoTitle: 'Libreng Excel at CSV Converter Tools Online | ToolsFlash',
          seoDescription: 'I-convert ang CSV sa Excel, Excel sa UTF-8 CSV, at hatiin ang malalaking CSV file sa browser.',
        },
      },
    },
  },

  id: {
    code: 'id',
    hreflang: 'id',
    nativeName: 'Bahasa Indonesia',
    englishName: 'Indonesian',
    regionLabel: 'Indonesia',
    ogLocale: 'id_ID',
    dir: 'ltr',
    labels: {
      home: 'Beranda',
      languages: 'Bahasa',
      tagline: 'Alat harian gratis dalam satu tempat.',
      navTools: 'Alat',
      navAllTools: 'Semua Alat',
      navBlog: 'Blog',
      navSearch: 'Cari',
      browseByCategory: 'Jelajahi Kategori',
      viewAllTools: 'Lihat Semua Alat',
      popularTools: 'Alat Populer',
      categoriesHeading: 'Kategori',
      companyLegal: 'Perusahaan & Legal',
      languagesHeading: 'Bahasa',
      aboutLabel: 'Tentang ToolsFlash',
      contactLabel: 'Hubungi Kami',
      requestToolLabel: 'Minta Alat Baru',
      writeForUsLabel: 'Menulis untuk Kami',
      privacyPolicyLabel: 'Kebijakan Privasi',
      termsLabel: 'Syarat Layanan',
      cookiePolicyLabel: 'Kebijakan Cookie',
      disclaimerLabel: 'Penafian & DMCA',
      fastFreeBrowser: 'Cepat, Gratis & Langsung di Browser',
      allRightsReserved: 'Hak cipta dilindungi.',
      processingLabel: 'Pemrosesan',
      processingValue: '100% Lokal di Browser',
      costLabel: 'Biaya & Batas',
      costValue: 'Gratis • Tanpa Watermark',
      accountLabel: 'Akun',
      accountValue: 'Tanpa Daftar',
      privacyLabel: 'Privasi',
      howToHeading: (name) => `Cara menggunakan ${name}`,
      whyUseHeading: (name) => `Mengapa menggunakan ${name}?`,
      tipsHeading: 'Tips Praktis',
      privacyHeading: 'Privasi & Pemrosesan Lokal',
      limitationsHeading: 'Batasan & Catatan',
      faqHeading: 'Pertanyaan Umum (FAQ)',
      relatedToolsHeading: 'Alat Terkait',
      relatedBlogHeading: 'Panduan Terkait',
      visitBlogLabel: 'Kunjungi Blog',
      readPostLabel: 'Baca panduan',
      minReadSuffix: 'menit baca',
      openToolLabel: 'Buka alat',
      allCategoriesChip: 'Semua Kategori',
      searchPlaceholder: 'Cari alat, mis. gabung PDF, kompres foto, MP4 ke MP3',
      noToolsFound: 'Tidak ada alat yang cocok dengan pencarian Anda.',
      showAllTools: 'Tampilkan Semua Alat',
      exploreOtherCategories: 'Jelajahi Kategori Lain',
      homeSeoTitle: 'ToolsFlash — Alat PDF, Gambar, Video & Excel Online Gratis',
      homeSeoDescription:
        '66 alat browser gratis tanpa unggah ke server: gabungkan & kompres PDF, perkecil foto, MP4 ke MP3, kalkulator & alat Excel.',
      homeBadge: 'ToolsFlash.org • 100% Gratis & Privat di Browser Anda',
      homeH1: 'Alat Online Gratis untuk PDF, Gambar, Video & Kalkulator',
      homeSubtitle:
        'Gabungkan & kompres PDF, ubah JPG ke PDF, perkecil ukuran foto, ekstrak audio MP3, gunakan kalkulator akurat, dan olah file Excel langsung di browser tanpa daftar.',
      homePopularSub: 'Langsung pakai alat paling populer tanpa mengunggah file ke server.',
      homeWhyHeading: 'Mengapa Memilih ToolsFlash?',
      homeWhySub: 'Tanpa antrean server, tanpa watermark, dan tanpa wajib membuat akun.',
      homeWhyCards: [
        { title: 'Privasi Terjaga', body: 'PDF, foto, dan dokumen Anda tidak pernah meninggalkan perangkat Anda.' },
        { title: 'Cepat Seketika', body: 'Tanpa waktu tunggu unggah — selesai dalam hitungan detik di browser.' },
        { title: 'Gratis Tanpa Watermark', body: 'Semua 66 alat gratis digunakan tanpa batas harian atau biaya tersembunyi.' },
        { title: 'Bisa di HP & Laptop', body: 'Nyaman dipakai di Android, iPhone, Windows, dan Mac tanpa instal aplikasi.' },
      ],
      homeHowHeading: 'Cara Kerja ToolsFlash',
      homeHowSub: 'Selesaikan tugas PDF, gambar, audio, dan hitungan dalam 3 langkah mudah.',
      homeHowSteps: [
        { title: 'Pilih Alat', body: 'Pilih kategori atau ketik nama alat di kolom pencarian cepat.' },
        { title: 'Proses Secara Lokal', body: 'Masukkan file atau angka Anda langsung di tab browser.' },
        { title: 'Unduh Seketika', body: 'Simpan hasil bersih tanpa watermark dan tanpa login.' },
      ],
      homeBlogHeading: 'Panduan Praktis Bahasa Indonesia',
      homeBlogSub: 'Tutorial langkah demi langkah untuk kompres PDF, ubah foto, dan ekstrak MP3.',
      homeFaqs: [
        {
          q: 'Apakah semua alat di ToolsFlash benar-benar gratis?',
          a: 'Ya. Semua 66 alat sepenuhnya gratis tanpa registrasi, tanpa batas harian, dan tanpa watermark.',
        },
        {
          q: 'Apakah file PDF atau foto saya diunggah ke server?',
          a: 'Tidak. Semua proses berjalan lokal di browser Anda menggunakan JavaScript, Canvas, dan WebAssembly.',
        },
        {
          q: 'Apakah bisa digunakan di HP Android dan iPhone?',
          a: 'Ya, seluruh halaman responsif dan lancar dipakai lewat browser HP tanpa unduh aplikasi.',
        },
        {
          q: 'Apakah perlu membuat akun untuk mengunduh hasil?',
          a: 'Tidak perlu. Buka alatnya, proses file Anda, dan langsung unduh hasilnya.',
        },
      ],
      toolsSeoTitle: 'Semua Alat Online Gratis | ToolsFlash Indonesia',
      toolsSeoDescription:
        'Jelajahi 66 alat browser gratis di ToolsFlash: PDF, gambar, video & audio, teks OCR, kalkulator, developer, dan Excel.',
      toolsH1: 'Semua Alat Browser Gratis',
      toolsSubtitle: 'Alat cepat, gratis, dan aman untuk PDF, foto, video, teks, kalkulator, dan Excel.',
      blogSeoTitle: 'Blog ToolsFlash Indonesia — Panduan PDF, Gambar & Produktivitas',
      blogSeoDescription:
        'Panduan praktis cara kompres PDF, gabungkan PDF, JPG ke PDF, kompres foto 50KB, dan ubah MP4 ke MP3 di browser.',
      blogH1: 'Panduan & Blog Bahasa Indonesia',
      blogSubtitle: 'Tutorial praktis untuk mengolah dokumen dan media dengan privasi penuh.',
      blogNativeHeading: 'Panduan Pilihan Bahasa Indonesia',
      blogNativeSub: 'Panduan lengkap berbahasa Indonesia yang terhubung langsung ke alat gratis kami.',
      blogEnglishArchiveHeading: 'Panduan Teknis Lainnya (Arsip Global)',
      blogEnglishArchiveSub: 'Jelajahi artikel panduan lainnya yang diterbitkan di ToolsFlash.',
      blogEnglishNotice: 'Artikel lengkap ini tersedia dalam bahasa Inggris. Buka alat versi Indonesia di bawah:',
      blogTryLocalTool: 'Buka Alat Bahasa Indonesia',
      blogQuickLaunchTitle: '100% Lokal di Browser • Tanpa Upload',
      blogQuickLaunchSub: 'Langsung buka alat gratis yang paling sering digunakan:',
      categories: {
        pdf: {
          name: 'Alat PDF',
          shortName: 'PDF',
          seeAllLabel: 'Lihat semua alat PDF',
          description: 'Gabungkan, pisahkan, kompres, tanda tangani, dan konversi PDF gratis di browser.',
          longIntro: 'Kelola lamaran kerja, kontrak, dan dokumen PDF langsung di perangkat tanpa unggah ke cloud.',
          seoTitle: 'Alat PDF Online Gratis — Gabung, Kompres & Konversi | ToolsFlash',
          seoDescription: 'Gabungkan PDF, kompres PDF, pisahkan halaman, tanda tangan, dan ubah PDF ke Word/JPG gratis.',
        },
        image: {
          name: 'Alat Gambar',
          shortName: 'Gambar',
          seeAllLabel: 'Lihat semua alat gambar',
          description: 'Kompres foto ke 50KB, ubah ukuran, potong, hapus background, dan konversi JPG/PNG/WebP/HEIC.',
          longIntro: 'Optimalkan ukuran foto untuk lamaran CPNS, portal web, dan media sosial secara lokal di browser.',
          seoTitle: 'Alat Gambar Online Gratis — Kompres, Crop & Resize | ToolsFlash',
          seoDescription: 'Kompres foto ke 50KB, ubah ukuran piksel, potong gambar, hapus latar belakang, dan konversi HEIC/WebP.',
        },
        video: {
          name: 'Alat Video & Audio',
          shortName: 'Video & Audio',
          seeAllLabel: 'Lihat alat video',
          description: 'Konversi video ke MP4, ekstrak audio MP3 dari MP4, kompres video, dan buat GIF lokal.',
          longIntro: 'Didukung FFmpeg WebAssembly lokal agar rekaman Anda tetap aman di perangkat tanpa antrean server.',
          seoTitle: 'Alat Video & Audio Gratis — MP4 ke MP3 Online | ToolsFlash',
          seoDescription: 'Ubah MP4 ke MP3, kompres video, konversi MOV/MKV ke MP4, dan buat GIF lokal di browser.',
        },
        text: {
          name: 'Alat Teks & OCR',
          shortName: 'Teks',
          seeAllLabel: 'Lihat alat teks',
          description: 'Penghitung kata, bandingkan teks, hapus baris duplikat, dan ekstrak teks dari gambar (OCR).',
          longIntro: 'Bersihkan tulisan dan salin teks dari tangkapan layar secara privat langsung di browser.',
          seoTitle: 'Alat Teks & Ekstrak Teks Gambar (OCR) Gratis | ToolsFlash',
          seoDescription: 'Hitung kata online, bandingkan teks, hapus duplikat, dan OCR gambar ke teks gratis.',
        },
        calculator: {
          name: 'Kalkulator',
          shortName: 'Kalkulator',
          seeAllLabel: 'Lihat semua kalkulator',
          description: 'Kalkulator cicilan, persentase, zodiak Sun-Moon-Rising, kalender Cina, gizi WHO, BMI, dan satuan.',
          longIntro: 'Kalkulator akurat dengan rumus terverifikasi untuk keuangan, kesehatan, pendidikan, dan konversi.',
          seoTitle: 'Kalkulator Online Gratis — Keuangan, Kesehatan & Satuan | ToolsFlash',
          seoDescription: 'Kalkulator persentase, cicilan pinjaman, zodiak Sun-Moon-Rising, kalender Cina 2027, dan konversi satuan.',
        },
        developer: {
          name: 'Alat Developer',
          shortName: 'Developer',
          seeAllLabel: 'Lihat alat developer',
          description: 'Formatter JSON, kalkulator biaya token AI LLM, penguji Regex, Base64, sandi, dan QR code.',
          longIntro: 'Uji payload API, prompt AI, dan sandi rahasia secara aman di dalam tab browser tanpa log server.',
          seoTitle: 'Alat Developer Online Gratis — JSON, Token AI & QR | ToolsFlash',
          seoDescription: 'Format JSON, hitung biaya token API LLM, uji Regex, Base64, dan buat kode QR gratis.',
        },
        data: {
          name: 'Alat File (Excel & CSV)',
          shortName: 'File',
          seeAllLabel: 'Lihat alat file',
          description: 'Ubah CSV ke Excel, ekspor Excel ke CSV UTF-8, dan pecah file CSV besar secara lokal.',
          longIntro: 'Proses laporan keuangan dan spreadsheet menggunakan SheetJS langsung di browser tanpa bocor data.',
          seoTitle: 'Alat Konversi Excel & CSV Online Gratis | ToolsFlash',
          seoDescription: 'Konversi CSV ke Excel (.xlsx), Excel ke CSV UTF-8, dan pisahkan file CSV besar lokal di browser.',
        },
      },
    },
  },

  fr: {
    code: 'fr',
    hreflang: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    regionLabel: 'France & Francophonie',
    ogLocale: 'fr_FR',
    dir: 'ltr',
    labels: {
      home: 'Accueil',
      languages: 'Langue',
      tagline: 'Tous vos outils quotidiens au même endroit.',
      navTools: 'Outils',
      navAllTools: 'Tous les outils',
      navBlog: 'Blog',
      navSearch: 'Rechercher',
      browseByCategory: 'Parcourir par catégorie',
      viewAllTools: 'Voir tous les outils',
      popularTools: 'Outils populaires',
      categoriesHeading: 'Catégories',
      companyLegal: 'À propos & Légal',
      languagesHeading: 'Langues',
      aboutLabel: 'À propos de ToolsFlash',
      contactLabel: 'Contact',
      requestToolLabel: 'Proposer un outil',
      writeForUsLabel: 'Écrire pour nous',
      privacyPolicyLabel: 'Confidentialité',
      termsLabel: 'Conditions d’utilisation',
      cookiePolicyLabel: 'Politique de cookies',
      disclaimerLabel: 'Mentions légales & DMCA',
      fastFreeBrowser: 'Rapide, gratuit et 100% navigateur',
      allRightsReserved: 'Tous droits réservés.',
      processingLabel: 'Traitement',
      processingValue: '100% local dans le navigateur',
      costLabel: 'Tarif & limites',
      costValue: 'Gratuit • Sans filigrane',
      accountLabel: 'Compte',
      accountValue: 'Sans inscription',
      privacyLabel: 'Confidentialité',
      howToHeading: (name) => `Comment utiliser ${name}`,
      whyUseHeading: (name) => `Pourquoi choisir ${name} ?`,
      tipsHeading: 'Conseils pratiques',
      privacyHeading: 'Confidentialité et traitement local',
      limitationsHeading: 'Limites et précisions',
      faqHeading: 'Questions fréquentes',
      relatedToolsHeading: 'Outils associés',
      relatedBlogHeading: 'Guides associés',
      visitBlogLabel: 'Voir le Blog',
      readPostLabel: 'Lire le guide',
      minReadSuffix: 'min de lecture',
      openToolLabel: 'Ouvrir l’outil',
      allCategoriesChip: 'Toutes les catégories',
      searchPlaceholder: 'Chercher un outil, ex. fusionner PDF, compresser, convertir',
      noToolsFound: 'Aucun outil ne correspond à votre recherche.',
      showAllTools: 'Afficher tous les outils',
      exploreOtherCategories: 'Explorer d’autres catégories',
      homeSeoTitle: 'ToolsFlash — Outils Gratuits en Ligne PDF, Image, Vidéo & Excel',
      homeSeoDescription:
        '66 outils gratuits dans votre navigateur sans envoi serveur : fusionner et compresser PDF, recadrer images, MP4 en MP3, calculateurs et Excel.',
      homeBadge: 'ToolsFlash.org • 100% Gratuit et Privé dans le Navigateur',
      homeH1: 'Outils Gratuits en Ligne pour PDF, Images, Vidéo et Calculs',
      homeSubtitle:
        'Fusionnez et compressez vos PDF, convertissez JPG en PDF, redimensionnez vos images, extrayez l’audio MP3 et utilisez nos calculateurs gratuitement et localement sans inscription.',
      homePopularSub: 'Lancez immédiatement nos outils les plus utilisés sans téléverser vos fichiers.',
      homeWhyHeading: 'Pourquoi choisir ToolsFlash ?',
      homeWhySub: 'Zéro file d’attente serveur, zéro filigrane et zéro inscription obligatoire.',
      homeWhyCards: [
        { title: 'Confidentialité locale', body: 'Vos PDF, photos et tableurs restent strictement dans votre navigateur.' },
        { title: 'Vitesse instantanée', body: 'Aucun délai d’envoi : tout est traité sur votre appareil en quelques secondes.' },
        { title: 'Gratuit sans filigrane', body: 'Les 66 outils sont gratuits sans limite quotidienne ni abonnement caché.' },
        { title: 'Sur ordinateur et mobile', body: 'Compatible Windows, macOS, Linux, iPhone et Android sans rien installer.' },
      ],
      homeHowHeading: 'Comment fonctionne ToolsFlash',
      homeHowSub: 'Terminez vos conversions PDF, image, audio et calculs en 3 étapes simples.',
      homeHowSteps: [
        { title: 'Choisissez un outil', body: 'Parcourez les catégories ou utilisez la recherche instantanée.' },
        { title: 'Traitez localement', body: 'Déposez vos fichiers ou saisissez vos valeurs directement dans le navigateur.' },
        { title: 'Téléchargez aussitôt', body: 'Récupérez un fichier propre sans filigrane ni inscription.' },
      ],
      homeBlogHeading: 'Guides pratiques en Français',
      homeBlogSub: 'Tutoriels pas à pas pour compresser vos PDF, images et fichiers en toute confidentialité.',
      homeFaqs: [
        {
          q: 'Les outils ToolsFlash sont-ils vraiment gratuits ?',
          a: 'Oui. Les 66 outils sont 100% gratuits, sans création de compte, sans filigrane et sans plafond quotidien.',
        },
        {
          q: 'Mes fichiers PDF ou photos sont-ils envoyés sur un serveur ?',
          a: 'Non. Le traitement s’effectue localement dans votre navigateur via JavaScript, Canvas et WebAssembly.',
        },
        {
          q: 'Est-ce compatible avec les smartphones ?',
          a: 'Oui, chaque outil fonctionne fluidement sur Safari et Chrome sur iOS et Android.',
        },
        {
          q: 'Faut-il installer un logiciel ?',
          a: 'Non, ouvrez simplement l’outil dans votre navigateur et téléchargez le résultat.',
        },
      ],
      toolsSeoTitle: 'Tous les Outils Gratuits en Ligne | ToolsFlash Français',
      toolsSeoDescription:
        'Découvrez les 66 outils navigateur gratuits sur ToolsFlash : PDF, images, vidéo/audio, texte OCR, calculateurs, dev et Excel.',
      toolsH1: 'Tous les outils en ligne',
      toolsSubtitle: 'Outils gratuits et privés pour PDF, images, vidéo, texte, calculs, développement et Excel.',
      blogSeoTitle: 'Blog ToolsFlash Français — Guides PDF, Images et Productivité',
      blogSeoDescription:
        'Guides pratiques en français pour compresser un PDF, fusionner des PDF, convertir JPG en PDF, réduire une image et extraire un MP3.',
      blogH1: 'Guides & Blog en Français',
      blogSubtitle: 'Tutoriels clairs pour traiter vos documents et médias localement sans envoi serveur.',
      blogNativeHeading: 'Guides phares en Français',
      blogNativeSub: 'Tutoriels rédigés en français liés directement à nos outils navigateur.',
      blogEnglishArchiveHeading: 'Autres guides techniques (Archive globale)',
      blogEnglishArchiveSub: 'Parcourez l’ensemble des articles techniques publiés sur ToolsFlash.',
      blogEnglishNotice: 'Ce guide détaillé est disponible en anglais. Lancez l’outil en français ci-dessous :',
      blogTryLocalTool: 'Ouvrir l’outil en Français',
      blogQuickLaunchTitle: '100% Navigateur • Zéro Envoi Serveur',
      blogQuickLaunchSub: 'Accédez directement à nos outils les plus populaires :',
      categories: {
        pdf: {
          name: 'Outils PDF',
          shortName: 'PDF',
          seeAllLabel: 'Voir tous les outils PDF',
          description: 'Fusionnez, divisez, compressez, signez et convertissez vos PDF gratuitement dans le navigateur.',
          longIntro: 'Traitez vos contrats, CV et dossiers PDF directement sur votre appareil sans envoi vers le cloud.',
          seoTitle: 'Outils PDF Gratuits en Ligne — Fusionner et Compresser | ToolsFlash',
          seoDescription: 'Fusionner PDF, compresser PDF, diviser, signer et convertir PDF en Word ou JPG sans envoi serveur.',
        },
        image: {
          name: 'Outils Image',
          shortName: 'Images',
          seeAllLabel: 'Voir tous les outils image',
          description: 'Compressez, redimensionnez, recadrez, supprimez l’arrière-plan et convertissez JPG, PNG, WebP et HEIC.',
          longIntro: 'Optimisez vos photos pour le web et les démarches administratives localement via HTML5 Canvas.',
          seoTitle: 'Outils Image Gratuits — Compresser, Recadrer & Convertir | ToolsFlash',
          seoDescription: 'Compresser image à 50 Ko, redimensionner, recadrer, détourer le fond et convertir HEIC/WebP gratuitement.',
        },
        video: {
          name: 'Vidéo & Audio',
          shortName: 'Vidéo & Audio',
          seeAllLabel: 'Voir les outils vidéo',
          description: 'Convertissez vos vidéos en MP4, extrayez le son MP3, compressez et créez des GIF localement.',
          longIntro: 'Basés sur FFmpeg WebAssembly local, nos outils convertissent vos médias sans file d’attente cloud.',
          seoTitle: 'Outils Vidéo & Audio Gratuits — MP4 en MP3 | ToolsFlash',
          seoDescription: 'Convertir MP4 en MP3, compresser une vidéo, convertir MOV/MKV en MP4 et créer des GIF sans upload.',
        },
        text: {
          name: 'Outils Texte & OCR',
          shortName: 'Texte',
          seeAllLabel: 'Voir les outils texte',
          description: 'Compteur de mots, comparateur de texte, suppression de doublons et OCR image en texte.',
          longIntro: 'Analysez vos textes et extrayez du texte depuis des captures d’écran localement en toute confidentialité.',
          seoTitle: 'Outils Texte & OCR Gratuits en Ligne | ToolsFlash',
          seoDescription: 'Compteur de mots, comparateur de texte, dédoublonnage de lignes et OCR navigateur gratuit.',
        },
        calculator: {
          name: 'Calculateurs',
          shortName: 'Calculateurs',
          seeAllLabel: 'Voir tous les calculateurs',
          description: 'Prêt, pourcentage, signe solaire/lunaire/ascendant, calendrier chinois, croissance OMS, IMC et unités.',
          longIntro: 'Calculateurs fiables à formules vérifiées pour la finance, la santé, l’astrologie et les conversions.',
          seoTitle: 'Calculateurs Gratuits en Ligne — Finance, Santé & Unités | ToolsFlash',
          seoDescription: 'Calculateur de pourcentage, crédit, signe solaire/lunaire/ascendant, calendrier chinois 2027 et unités.',
        },
        developer: {
          name: 'Outils Développeur',
          shortName: 'Développeur',
          seeAllLabel: 'Voir les outils dev',
          description: 'Formateur JSON, calculateur de coût tokens LLM, testeur Regex, Base64, mots de passe et QR codes.',
          longIntro: 'Testez vos payloads JSON, prompts IA et expressions régulières localement sans aucun log serveur.',
          seoTitle: 'Outils Développeur Gratuits — JSON, Tokens IA & QR | ToolsFlash',
          seoDescription: 'Formateur JSON, calculateur de coût API LLM/tokens, testeur Regex, Base64 et générateur QR code.',
        },
        data: {
          name: 'Outils Fichiers (Excel & CSV)',
          shortName: 'Fichiers',
          seeAllLabel: 'Voir les outils fichiers',
          description: 'Convertissez CSV en Excel, exportez Excel en CSV UTF-8 et divisez les gros fichiers CSV localement.',
          longIntro: 'Traitez vos tableurs comptables et exports CRM localement avec SheetJS sans fuite de données.',
          seoTitle: 'Outils Excel & CSV Gratuits en Ligne | ToolsFlash',
          seoDescription: 'Convertir CSV en Excel (.xlsx), Excel en CSV UTF-8 et découper de gros CSV localement.',
        },
      },
    },
  },
  ...WAVE2_LOCALE_META,
};

const CATEGORY_SLUGS_SET = new Set([
  'pdf-tools',
  'image-tools',
  'video-tools',
  'text-tools',
  'calculators',
  'developer-tools',
  'file-tools',
]);

/**
 * Extracts the active locale from any URL pathname (`/es/tools` -> `'es'`, `/tools` -> `'en'`).
 */
export function detectLocaleFromPath(pathname: string): SupportedLocale {
  const seg = pathname.replace(/^\/+/, '').split('/')[0]?.toLowerCase();
  return isNonDefaultLocale(seg) ? seg : 'en';
}

/**
 * Strips any leading non-default locale prefix (`/es/pdf-tools/merge-pdf` -> `/pdf-tools/merge-pdf`).
 */
export function stripLocalePrefix(pathname: string): string {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  const parts = clean.replace(/^\/+/, '').split('/');
  if (parts.length > 0 && isNonDefaultLocale(parts[0]?.toLowerCase())) {
    const rest = parts.slice(1).join('/');
    return rest ? `/${rest}` : '/';
  }
  return clean || '/';
}

/**
 * Checks whether a canonical English path supports localized `/<lang>/...` equivalents.
 */
export function isLocalizablePath(englishPath: string): boolean {
  const clean = englishPath.length > 1 ? englishPath.replace(/\/+$/, '') : '/';
  if (clean === '/' || clean === '/tools' || clean === '/blog') return true;
  if (clean.startsWith('/blog/')) {
    const parts = clean.split('/').filter(Boolean);
    // Support /<lang>/blog/<slug> (not /blog/page/2, /blog/category/*, /blog/author/*, /blog/tag/*)
    return parts.length === 2;
  }
  const parts = clean.split('/').filter(Boolean);
  if (parts.length === 1 && CATEGORY_SLUGS_SET.has(parts[0])) return true;
  if (parts.length === 2 && CATEGORY_SLUGS_SET.has(parts[0])) return true;
  return false;
}

/**
 * Maps any current pathname to its equivalent URL in `targetLocale`.
 * Pages without localized equivalents (e.g., `/privacy-policy`, `/contact`) route cleanly to `/<lang>` or stay canonical.
 */
export function localizePath(currentPathname: string, targetLocale: SupportedLocale): string {
  const basePath = stripLocalePrefix(currentPathname);
  if (targetLocale === 'en') {
    return basePath || '/';
  }
  if (!isLocalizablePath(basePath)) {
    return `/${targetLocale}`;
  }
  return basePath === '/' ? `/${targetLocale}` : `/${targetLocale}${basePath}`;
}

export interface HreflangAlternate {
  hreflang: string;
  href: string;
  locale: SupportedLocale;
  nativeName: string;
  path: string;
}

/**
 * Builds full bidirectional hreflang alternates for any localizable page across the given locales.
 */
export function buildPageAlternates(
  englishPath: string,
  locales: readonly SupportedLocale[] = SUPPORTED_LOCALES
): HreflangAlternate[] {
  const cleanBase = stripLocalePrefix(englishPath);
  return locales.map((loc) => {
    const path = loc === 'en' ? cleanBase : cleanBase === '/' ? `/${loc}` : `/${loc}${cleanBase}`;
    return {
      hreflang: LOCALE_META[loc].hreflang,
      href: buildCanonicalUrl(path),
      locale: loc,
      nativeName: LOCALE_META[loc].nativeName,
      path,
    };
  });
}
