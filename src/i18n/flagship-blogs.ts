import {
  buildPageAlternates,
  INDEXED_LOCALES,
  INDEXED_NON_DEFAULT_LOCALES,
  LOCALE_META,
  NON_DEFAULT_LOCALES,
  type HreflangAlternate,
  type NonDefaultLocale,
} from './locales';
import { BLOG_COPY_WAVE2 } from './flagship-blogs-wave2';

export const FLAGSHIP_BLOG_SLUGS = [
  'how-to-compress-pdf-without-losing-quality',
  'how-to-merge-pdf-files-privately',
  'how-to-convert-jpg-to-pdf-free-without-uploading',
  'how-to-compress-image-to-50kb-100kb-200kb-online-free',
  'how-to-convert-mp4-to-mp3-locally-in-browser',
] as const;

export type FlagshipBlogSlug = (typeof FLAGSHIP_BLOG_SLUGS)[number];

const FLAGSHIP_BLOG_SET = new Set<string>(FLAGSHIP_BLOG_SLUGS);

export function isFlagshipLocalizedBlog(slug: string): slug is FlagshipBlogSlug {
  return FLAGSHIP_BLOG_SET.has(slug);
}

export interface LocalizedBlogGuide {
  slug: FlagshipBlogSlug;
  locale: NonDefaultLocale;
  title: string;
  seoTitle: string;
  seoDescription: string;
  excerpt: string;
  coverImage: string;
  relatedToolSlug: string;
  relatedToolCategoryUrl: string;
  publishDate: string;
  readingTimeMinutes: number;
  quickAnswer: string;
  stepsHeading: string;
  steps: string[];
  comparisonHeading: string;
  comparisonHeaders: [string, string, string];
  comparisonRows: [string, string, string][];
  privacyHeading: string;
  privacyBody: string;
  faqs: { q: string; a: string }[];
}

interface GuideTemplateMeta {
  slug: FlagshipBlogSlug;
  coverImage: string;
  relatedToolSlug: string;
  relatedToolCategoryUrl: string;
  publishDate: string;
  readingTimeMinutes: number;
}

const GUIDE_META: Record<FlagshipBlogSlug, GuideTemplateMeta> = {
  'how-to-compress-pdf-without-losing-quality': {
    slug: 'how-to-compress-pdf-without-losing-quality',
    coverImage: '/images/blog/how-to-compress-pdf-without-losing-quality.webp',
    relatedToolSlug: 'compress-pdf',
    relatedToolCategoryUrl: 'pdf-tools',
    publishDate: '2026-12-29',
    readingTimeMinutes: 5,
  },
  'how-to-merge-pdf-files-privately': {
    slug: 'how-to-merge-pdf-files-privately',
    coverImage: '/images/blog/how-to-merge-pdf-files-privately.webp',
    relatedToolSlug: 'merge-pdf',
    relatedToolCategoryUrl: 'pdf-tools',
    publishDate: '2026-12-29',
    readingTimeMinutes: 4,
  },
  'how-to-convert-jpg-to-pdf-free-without-uploading': {
    slug: 'how-to-convert-jpg-to-pdf-free-without-uploading',
    coverImage: '/images/blog/how-to-convert-jpg-to-pdf-free-without-uploading.webp',
    relatedToolSlug: 'jpg-to-pdf',
    relatedToolCategoryUrl: 'pdf-tools',
    publishDate: '2026-12-29',
    readingTimeMinutes: 4,
  },
  'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
    slug: 'how-to-compress-image-to-50kb-100kb-200kb-online-free',
    coverImage: '/images/blog/how-to-compress-image-to-50kb-100kb-200kb-online-free.webp',
    relatedToolSlug: 'compress-image',
    relatedToolCategoryUrl: 'image-tools',
    publishDate: '2026-12-29',
    readingTimeMinutes: 5,
  },
  'how-to-convert-mp4-to-mp3-locally-in-browser': {
    slug: 'how-to-convert-mp4-to-mp3-locally-in-browser',
    coverImage: '/images/blog/how-to-convert-mp4-to-mp3-locally-in-browser.webp',
    relatedToolSlug: 'mp4-to-mp3',
    relatedToolCategoryUrl: 'video-tools',
    publishDate: '2026-12-29',
    readingTimeMinutes: 5,
  },
};

interface LocaleBlogCopyPack {
  stepsHeading: string;
  comparisonHeading: string;
  comparisonHeaders: [string, string, string];
  privacyHeading: string;
  privacyBody: string;
  guides: Record<
    FlagshipBlogSlug,
    {
      title: string;
      excerpt: string;
      quickAnswer: string;
      steps: string[];
      comparisonRows: [string, string, string][];
      faqs: { q: string; a: string }[];
    }
  >;
}

const BLOG_COPY: Record<NonDefaultLocale, LocaleBlogCopyPack> = {
  es: {
    stepsHeading: 'Pasos rápidos en tu navegador',
    comparisonHeading: 'Comparativa: Navegador local vs. Servidores en la nube',
    comparisonHeaders: ['Criterio', 'ToolsFlash (Local)', 'Sitios en la nube'],
    privacyHeading: 'Privacidad y límites honestos del navegador',
    privacyBody:
      'Todo el procesamiento ocurre dentro de la memoria local de tu navegador usando pdf-lib, PDF.js, HTML5 Canvas o FFmpeg WebAssembly. Tus documentos personales nunca se suben a servidores externos; para mayor fluidez en móviles, mantén cada lote por debajo de 100 MB.',
    guides: {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'Cómo comprimir un PDF sin perder calidad gratis (Sin subir archivos)',
        excerpt: 'Aprende a reducir archivos PDF a menos de 2 MB conservando texto nítido directamente en tu navegador.',
        quickAnswer:
          'Para comprimir un PDF sin perder legibilidad, abre Comprimir PDF en ToolsFlash y elige el modo Estructura sin pérdida para texto vectorial o Equilibrado (150 DPI) para documentos escaneados. Todo ocurre localmente en tu navegador sin subir archivos.',
        steps: [
          'Abre la herramienta Comprimir PDF en ToolsFlash y arrastra tu documento.',
          'Elige Estructura sin pérdida si tu PDF tiene texto seleccionable, o Equilibrado (150 DPI) si es un escaneo pesado.',
          'Haz clic en Comprimir y revisa el porcentaje de ahorro en tiempo real.',
          'Descarga tu PDF liviano sin marcas de agua, listo para correo o portales oficiales.',
        ],
        comparisonRows: [
          ['Privacidad del archivo', '100% local en tu navegador', 'Subido a servidor remoto'],
          ['Límite diario / cuenta', 'Sin límites ni registro', 'Cuotas o registro obligatorio'],
          ['Modos de compresión', '3 modos gratis (Sin pérdida / 150 / 110 DPI)', 'Modo fuerte suele ser de pago'],
        ],
        faqs: [
          { q: '¿Cómo bajar un PDF a menos de 2 MB sin que se vea borroso?', a: 'Usa el modo Equilibrado (150 DPI) en Comprimir PDF; reduce escaneos entre 40% y 70% conservando texto claro.' },
          { q: '¿Se suben mis contratos o formularios a internet?', a: 'No, toda la compresión corre localmente dentro de tu pestaña.' },
          { q: '¿Funciona en celular Android o iPhone?', a: 'Sí, directamente desde Chrome o Safari sin instalar apps.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'Cómo unir varios archivos PDF en uno solo de forma privada y gratis',
        excerpt: 'Combina, reordena y guarda múltiples PDF en un solo documento sin subir archivos privados a la nube.',
        quickAnswer:
          'Para unir varios archivos PDF sin exponer datos confidenciales, usa Unir PDF de ToolsFlash: selecciona tus archivos, arrastra para reordenarlos y combínalos a nivel de objeto con pdf-lib dentro de tu navegador.',
        steps: [
          'Abre Unir PDF en ToolsFlash y selecciona dos o más documentos PDF.',
          'Arrastra cada tarjeta para fijar el orden exacto de los capítulos o anexos.',
          'Pulsa Unir PDF para ensamblar el archivo al instante en memoria local.',
          'Descarga el PDF combinado limpio y sin marcas de agua.',
        ],
        comparisonRows: [
          ['Seguridad de documentos', 'Cero subidas a la nube', 'Almacenamiento temporal remoto'],
          ['Calidad de páginas', '100% original a nivel de objeto', 'Puede re-comprimir páginas'],
          ['Costo y marcas de agua', 'Gratis y sin marcas de agua', 'Límites en planes gratuitos'],
        ],
        faqs: [
          { q: '¿Puedo unir PDF sin perder la calidad del texto?', a: 'Sí. ToolsFlash combina los objetos PDF originales sin rasterizar las páginas.' },
          { q: '¿Cuántos archivos PDF puedo combinar gratis?', a: 'No hay límites artificiales; recomendamos mantener el lote total bajo 100 MB en móviles.' },
          { q: '¿Puedo cambiar el orden antes de unirlos?', a: 'Sí, arrastra los archivos arriba o abajo antes de exportar.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'Cómo convertir JPG y PNG a PDF gratis sin subir tus fotos',
        excerpt: 'Transforma fotos del celular, recibos y escaneos JPG/PNG en un PDF A4 o Carta al instante.',
        quickAnswer:
          'Para pasar fotos JPG o PNG a PDF sin subir imágenes privadas, usa JPG a PDF de ToolsFlash: selecciona tus fotos, elige tamaño A4, Carta o Ajustar a imagen, y genera el PDF localmente con pdf-lib.',
        steps: [
          'Abre JPG a PDF en ToolsFlash y elige una o varias fotos JPG, PNG o WebP.',
          'Ordena las imágenes y selecciona el tamaño de página (A4, US Letter o Ajustar).',
          'Define márgenes y orientación vertical u horizontal.',
          'Exporta y descarga tu PDF limpio en segundos.',
        ],
        comparisonRows: [
          ['Privacidad de fotos', 'Nunca salen de tu dispositivo', 'Subidas a servidores de terceros'],
          ['Formatos admitidos', 'JPG, PNG y WebP', 'A menudo restringe lotes'],
          ['Registro requerido', 'Ninguno', 'Cuenta para lotes grandes'],
        ],
        faqs: [
          { q: '¿Puedo juntar varias fotos en un solo PDF?', a: 'Sí, selecciona todas tus imágenes a la vez y se crearán como páginas ordenadas en un único PDF.' },
          { q: '¿Qué tamaño conviene para imprimir documentos?', a: 'Elige A4 (estándar internacional) o US Letter para Norteamérica.' },
          { q: '¿Agrega marcas de agua?', a: 'Nunca. El PDF descargado es 100% limpio y gratis.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'Cómo comprimir una imagen a 50 KB, 100 KB o 200 KB online gratis',
        excerpt: 'Ajusta el peso exacto de tus fotos JPG, PNG o WebP para trámites, pasaportes y sitios web.',
        quickAnswer:
          'Para reducir una foto a menos de 50 KB o 100 KB, abre Comprimir Imagen en ToolsFlash, ajusta el control de calidad o redimensiona el ancho y comprueba el peso exacto en KB en tiempo real antes de descargar.',
        steps: [
          'Abre Comprimir Imagen en ToolsFlash y carga tu foto JPG, PNG o WebP.',
          'Desliza el control de calidad entre 60% y 80% y observa el nuevo peso en KB.',
          'Si aún supera los 50 KB, reduce ligeramente las dimensiones máximas.',
          'Descarga tu foto optimizada y lista para portales de inscripción.',
        ],
        comparisonRows: [
          ['Privacidad de fotos ID', '100% local en HTML5 Canvas', 'Subidas a servidores externos'],
          ['Vista previa en vivo', 'Comparación exacta en KB', 'Descarga a ciegas'],
          ['Costo', 'Gratis sin límites', 'Límites diarios o pagos'],
        ],
        faqs: [
          { q: '¿Cómo bajar una foto de 2 MB a 50 KB sin deformarla?', a: 'Combina un redimensionado a ~600–800 px de ancho con calidad JPG/WebP alrededor del 70%.' },
          { q: '¿Conviene usar JPG o PNG para bajar a 50 KB?', a: 'JPG o WebP pesan mucho menos que PNG en fotografías.' },
          { q: '¿Mis fotos de pasaporte o DNI se guardan?', a: 'Nunca. Todo se procesa dentro de tu propio navegador.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'Cómo convertir MP4 a MP3 gratis directamente en tu navegador',
        excerpt: 'Extrae audio MP3 limpio (128, 192 o 320 kbps) de videos MP4 localmente usando FFmpeg WebAssembly.',
        quickAnswer:
          'Para convertir un video MP4 a audio MP3 sin subir archivos pesados, usa MP4 a MP3 de ToolsFlash: elige tu video, selecciona 192 kbps (equilibrado) o 320 kbps (máxima fidelidad) y extrae el MP3 localmente con FFmpeg WebAssembly.',
        steps: [
          'Abre MP4 a MP3 en ToolsFlash y selecciona tu archivo de video.',
          'Elige el bitrate de audio: 128 kbps (voz), 192 kbps (estándar) o 320 kbps (alta calidad).',
          'Inicia la extracción local con FFmpeg WebAssembly.',
          'Descarga tu pista MP3 limpia sin esperar subidas.',
        ],
        comparisonRows: [
          ['Subida de video', 'Cero subidas (local WASM)', 'Sube todo el video a la nube'],
          ['Bitrates gratis', '128, 192 y 320 kbps gratis', '320 kbps suele ser premium'],
          ['Privacidad', 'Tus videos no salen del equipo', 'Retención temporal en servidor'],
        ],
        faqs: [
          { q: '¿Qué bitrate MP3 debo elegir?', a: '128 kbps es ideal para clases y podcasts; 192 kbps o 320 kbps para música.' },
          { q: '¿Cuánto tarda en convertir sin subir a internet?', a: 'Al evitar la subida, un video de 50 MB suele convertirse en pocos segundos tras cargar FFmpeg.' },
          { q: '¿Cuál es el tamaño máximo recomendado?', a: 'Hasta 200 MB en escritorio (50 MB en móviles) para evitar límites de memoria del navegador.' },
        ],
      },
    },
  },

  zh: {
    stepsHeading: '浏览器本地操作步骤',
    comparisonHeading: '对比：本地浏览器处理 vs. 云端上传网站',
    comparisonHeaders: ['对比项', 'ToolsFlash（本地）', '传统云端网站'],
    privacyHeading: '隐私保障与浏览器内存说明',
    privacyBody:
      '所有文件处理均基于 pdf-lib、PDF.js、HTML5 Canvas 与 FFmpeg WebAssembly 在您的本地浏览器内存中完成，零服务器上传。为保证手机端流畅度，建议单次处理文件控制在 100 MB 以内。',
    guides: {
      'how-to-compress-pdf-without-losing-quality': {
        title: '如何免费无损压缩 PDF 文件大小（无需上传服务器）',
        excerpt: '学习如何在浏览器本地将大型 PDF 压缩至 2MB 以内，同时保持文字清晰锐利。',
        quickAnswer:
          '想要在保证清晰度的前提下缩小 PDF 体积，直接打开 ToolsFlash 压缩 PDF 工具：纯文本文档选“无损结构压缩”，扫描件选“均衡模式 (150 DPI)”，全程浏览器本地运行且零上传。',
        steps: [
          '打开 ToolsFlash 压缩 PDF 页面并拖入需要瘦身的 PDF 文档。',
          '若需保留可选矢量文字选无损模式；扫描件选均衡 (150 DPI) 或强力 (110 DPI)。',
          '点击开始压缩，即时查看压缩前后体积对比。',
          '一键下载无水印 PDF，轻松满足邮箱与报名系统上传要求。',
        ],
        comparisonRows: [
          ['文件隐私安全', '100% 浏览器本地处理', '需上传至远程服务器'],
          ['免费与登录限制', '永久免费、免登录', '每日限次或强制注册'],
          ['压缩档位选择', '3 种模式全部免费开放', '深度压缩通常收费'],
        ],
        faqs: [
          { q: '如何把 10MB 扫描版 PDF 压到 2MB 以下？', a: '选择均衡 (150 DPI) 或强力 (110 DPI) 模式，通常可缩减 50%–75% 体积且文字依然清晰。' },
          { q: '合同和简历会被上传吗？', a: '绝不会，所有压缩均在您的设备本地完成。' },
          { q: '手机能直接压缩 PDF 吗？', a: '可以，iPhone 与安卓浏览器均可免 App 直接使用。' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: '如何免费将多个 PDF 合并为一个文件（本地隐私安全）',
        excerpt: '在浏览器本地按顺序合并并重排多个 PDF 文档，保留原始高清排版且无水印。',
        quickAnswer:
          '使用 ToolsFlash 合并 PDF 工具可直接在浏览器内通过 pdf-lib 对象级合并多个 PDF 文件，自由拖拽调整顺序，无水印且绝不上传您的私人文档。',
        steps: [
          '打开 ToolsFlash 合并 PDF 工具并选中多个 PDF 文件。',
          '拖动文件列表微调各文档的先后顺序。',
          '点击合并按钮，浏览器本地毫秒级完成拼接。',
          '立即下载干净无水印的合并 PDF 文件。',
        ],
        comparisonRows: [
          ['隐私保护', '文件永不离开本机', '云端暂存存在泄露隐患'],
          ['清晰度保留', '对象级无损合并', '部分网站会二次降质'],
          ['使用门槛', '免费无水印免注册', '常有文件数或会员限制'],
        ],
        faqs: [
          { q: '合并 PDF 会降低文字和图片清晰度吗？', a: '不会。ToolsFlash 直接合并原始 PDF 页面对象，保持 100% 原画质。' },
          { q: '一次最多能合并多少个文件？', a: '无人工数量限制，建议总大小控制在 100 MB 以内以保证流畅。' },
          { q: '支持调整页面或文档顺序吗？', a: '支持，合并前可任意上下拖动排序。' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: '如何免费将 JPG/PNG 照片转为 PDF（不上传隐私图片）',
        excerpt: '把手机拍的证件照、发票和笔记 JPG/PNG 图片一键整理为标准 A4 PDF 文件。',
        quickAnswer:
          '打开 ToolsFlash JPG 转 PDF 工具，拖入多张 JPG、PNG 或 WebP 照片，选择 A4、Letter 或自适应纸张尺寸，即可在本地浏览器直接生成无水印 PDF。',
        steps: [
          '进入 ToolsFlash JPG 转 PDF 页面并添加一张或多张照片。',
          '拖动图片排序，并选择 A4、US Letter 或适应图片大小。',
          '设置页边距与纵向/横向排版。',
          '点击生成并立即下载成品 PDF。',
        ],
        comparisonRows: [
          ['照片隐私', '本地浏览器生成，零上传', '图片需上传至第三方服务器'],
          ['支持格式', 'JPG、PNG、WebP 混排', '常限制批量格式'],
          ['水印与收费', '永久无水印免费', '批量导出常需付费'],
        ],
        faqs: [
          { q: '可以把多张照片合并成一份多页 PDF 吗？', a: '可以，一次性选择所有图片即可按顺序生成多页 PDF。' },
          { q: '打印文档建议选什么纸张尺寸？', a: '国内和国际通用推荐选择标准 A4 尺寸。' },
          { q: '生成的 PDF 带水印吗？', a: '完全不带水印，可放心用于提交作业或申请材料。' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: '如何将图片在线压缩到 50KB、100KB 或 200KB（免费免上传）',
        excerpt: '轻松满足考试报名、签证证件照与网页加载的文件体积限制，画质清晰可控。',
        quickAnswer:
          '打开 ToolsFlash 在线图片压缩工具，上传 JPG、PNG 或 WebP 照片后拖动压缩质量滑块并适当限制最大宽度，实时查看精确 KB 体积，轻松压至 50KB 或 100KB 以下。',
        steps: [
          '打开 ToolsFlash 图片压缩工具并选择需要缩小的照片。',
          '调整质量滑块（建议 60%–80%）并观察实时显示的目标 KB 大小。',
          '若仍大于 50KB，适当缩小像素宽度（如 600–800 px）。',
          '点击下载优化后的高清小体积图片。',
        ],
        comparisonRows: [
          ['证件照安全', 'HTML5 Canvas 本地压缩', '上传至外部云端服务器'],
          ['实时体积预览', '精确到 KB 即时对比', '需压缩后才知大小'],
          ['每日限制', '无次数限制', '免费用户常有限额'],
        ],
        faqs: [
          { q: '如何把 3MB 照片压到 50KB 以下又不模糊？', a: '同时将长边缩至 800 像素左右并将 JPG/WebP 质量设为 70% 左右效果最佳。' },
          { q: 'JPG、PNG 和 WebP 哪个体积最小？', a: 'WebP 通常最小，其次是 JPG；照片类切忌使用 PNG 以免体积过大。' },
          { q: '我的证件照会被留存吗？', a: '不会，全程在您的设备本地浏览器执行。' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: '如何在浏览器本地免费将 MP4 视频转为 MP3 音频',
        excerpt: '使用本地 FFmpeg WebAssembly 从 MP4 提取 128–320 kbps 高品质 MP3，无需上传大视频。',
        quickAnswer:
          '打开 ToolsFlash MP4 转 MP3 工具，选择本地 MP4 视频并挑选 128、192 或 320 kbps 音质档位，内置 FFmpeg WebAssembly 引擎将在浏览器内直接提取无损音轨。',
        steps: [
          '打开 ToolsFlash MP4 转 MP3 工具并加载您的 MP4 视频。',
          '按需求选择比特率：128 kbps（语音）、192 kbps（标准）或 320 kbps（高保真音乐）。',
          '点击开始提取，本地 WebAssembly 引擎自动分离音轨。',
          '立刻下载纯净 MP3 音频文件。',
        ],
        comparisonRows: [
          ['大视频上传', '零上传，本地秒速读取', '需等待漫长视频上传'],
          ['高音质 320 kbps', '完全免费开放', '多数网站需开通 VIP'],
          ['隐私保护', '私人录屏不离本机', '视频上传云端处理'],
        ],
        faqs: [
          { q: 'MP3 比特率选 128、192 还是 320 kbps？', a: '网课播客选 128 kbps 足够清晰；音乐推荐 192 或 320 kbps。' },
          { q: '为什么首次使用要等几秒加载？', a: '首次运行会在浏览器缓存约 30 MB 开源 FFmpeg WASM 内核，之后即可秒开。' },
          { q: '最大支持多大的视频？', a: '电脑端建议 200 MB 以内，手机端建议 50 MB 以内。' },
        ],
      },
    },
  },

  hi: {
    stepsHeading: 'ब्राउज़र में आसान चरण',
    comparisonHeading: 'तुलना: लोकल ब्राउज़र टूल बनाम क्लाउड अपलोड वेबसाइट',
    comparisonHeaders: ['विशेषता', 'ToolsFlash (लोकल)', 'क्लाउड साइट्स'],
    privacyHeading: 'प्राइवेसी और ब्राउज़र सीमाएँ',
    privacyBody:
      'सभी टूल्स आपके ब्राउज़र में pdf-lib, PDF.js, HTML5 Canvas या FFmpeg WebAssembly से लोकल चलते हैं। आपकी फाइलें कभी किसी सर्वर पर नहीं जातीं; मोबाइल पर तेज़ स्पीड के लिए 100 MB से कम फाइलें चुनें।',
    guides: {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'बिना क्वालिटी खोए PDF का साइज़ कैसे कम करें (मुफ्त और प्राइवेट)',
        excerpt: 'ईमेल और सरकारी पोर्टल के लिए PDF को 2MB से कम करें — बिना फाइल अपलोड किए।',
        quickAnswer:
          'बिना टेक्स्ट धुंधला किए PDF छोटा करने के लिए ToolsFlash का PDF कंप्रेसर खोलें: टेक्स्ट PDF के लिए Lossless और स्कैन फाइलों के लिए Balanced (150 DPI) चुनें — 100% लोकल ब्राउज़र में।',
        steps: [
          'ToolsFlash PDF कंप्रेसर खोलें और अपनी PDF फाइल चुनें।',
          'टेक्स्ट PDF के लिए Lossless या स्कैन डॉक्यूमेंट के लिए Balanced (150 DPI) चुनें।',
          'कम्प्रेस पर क्लिक करें और लाइव बचा हुआ साइज़ देखें।',
          'बिना वॉटरमार्क की हल्की PDF तुरंत डाउनलोड करें।',
        ],
        comparisonRows: [
          ['फाइल प्राइवेसी', '100% आपके डिवाइस में लोकल', 'बाहरी सर्वर पर अपलोड'],
          ['लॉगिन और सीमा', 'कोई लॉगिन या दैनिक सीमा नहीं', 'अकाउंट या सीमा लागू'],
          ['कम्प्रेशन मोड', 'तीनों मोड बिल्कुल मुफ्त', 'ज्यादा कम्प्रेशन पेड होता है'],
        ],
        faqs: [
          { q: 'PDF को 2MB से कम कैसे करें?', a: 'Balanced (150 DPI) या Maximum (110 DPI) मोड चुनें, जिससे स्कैन PDF 40%–70% तक छोटा हो जाता है।' },
          { q: 'क्या मेरे आधार या मार्कशीट सर्वर पर सेव होते हैं?', a: 'नहीं, सब कुछ केवल आपके ब्राउज़र में प्रोसेस होता है।' },
          { q: 'क्या यह मोबाइल पर चलता है?', a: 'हाँ, किसी ऐप के बिना सीधे मोबाइल ब्राउज़र में काम करता है।' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'कई PDF फाइलों को एक PDF में कैसे जोड़ें (मुफ्त और सुरक्षित)',
        excerpt: 'रिज्यूमे, सर्टिफिकेट और रिपोर्ट्स की अलग-अलग PDF को एक साफ फाइल में जोड़ें।',
        quickAnswer:
          'प्राइवेट दस्तावेज़ों को बिना अपलोड किए जोड़ने के लिए ToolsFlash PDF मर्ज टूल खोलें, फाइलें चुनें, क्रम सेट करें और सीधे अपने ब्राउज़र में एक PDF डाउनलोड करें।',
        steps: [
          'ToolsFlash PDF मर्ज टूल खोलें और 2 या अधिक PDF चुनें।',
          'फाइल कार्ड खींचकर सही पेज क्रम तय करें।',
          'Merge PDF दबाएँ — ब्राउज़र सेकंडों में फाइल जोड़ देगा।',
          'बिना वॉटरमार्क वाली नई PDF सेव करें।',
        ],
        comparisonRows: [
          ['सुरक्षा', 'शून्य सर्वर अपलोड', 'क्लाउड पर अस्थायी स्टोरेज'],
          ['क्वालिटी', '100% ओरिजिनल टेक्स्ट क्वालिटी', 'कई बार क्वालिटी घटती है'],
          ['शुल्क', 'पूरी तरह मुफ्त', 'फाइल संख्या पर सीमा'],
        ],
        faqs: [
          { q: 'क्या PDF जोड़ने से क्वालिटी खराब होती है?', a: 'नहीं, यह मूल PDF पेजों को बिना री-कम्प्रेस किए जोड़ता है।' },
          { q: 'कितनी PDF फाइलें एक साथ जोड़ सकते हैं?', a: 'कोई फिक्स सीमा नहीं है; मोबाइल पर कुल 100 MB के भीतर रखना बेहतर है।' },
          { q: 'क्या पेज क्रम बदल सकते हैं?', a: 'हाँ, जोड़ने से पहले फाइलों का क्रम आसानी से बदलें।' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'JPG और PNG फोटो से PDF कैसे बनाएँ (मुफ्त, बिना अपलोड)',
        excerpt: 'मोबाइल से खींची फोटो, नोट्स और दस्तावेज़ों को तुरंत A4 PDF में बदलें।',
        quickAnswer:
          'फोटो को बिना अपलोड किए PDF बनाने के लिए ToolsFlash JPG से PDF टूल खोलें, अपनी JPG या PNG इमेज चुनें, A4 साइज़ सेट करें और ब्राउज़र में तुरंत PDF डाउनलोड करें।',
        steps: [
          'ToolsFlash JPG से PDF टूल में एक या अधिक फोटो चुनें।',
          'फोटो का क्रम सेट करें और A4 या Fit-to-Image चुनें।',
          'मार्जिन और पोर्ट्रेट/लैंडस्केप ओरिएंटेशन चुनें।',
          'अपनी साफ PDF फाइल तुरंत डाउनलोड करें।',
        ],
        comparisonRows: [
          ['फोटो प्राइवेसी', '100% लोकल ब्राउज़र', 'सर्वर अपलोड आवश्यक'],
          ['सपोर्टेड फॉर्मेट', 'JPG, PNG और WebP', 'सीमित फॉर्मेट सपोर्ट'],
          ['वॉटरमार्क', 'कोई वॉटरमार्क नहीं', 'फ्री प्लान में वॉटरमार्क'],
        ],
        faqs: [
          { q: 'क्या कई फोटो एक ही PDF में जोड़ सकते हैं?', a: 'हाँ, सभी फोटो एक साथ चुनें और वे क्रम से अलग-अलग पेजों में जुड़ जाएँगी।' },
          { q: 'प्रिंट के लिए कौन-सा साइज़ सही है?', a: 'भारत व अधिकतर देशों में A4 साइज़ सबसे उपयुक्त है।' },
          { q: 'क्या लॉगिन जरूरी है?', a: 'नहीं, बिना अकाउंट के तुरंत इस्तेमाल करें।' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'फोटो का साइज़ 50KB, 100KB या 200KB कैसे करें (ऑनलाइन मुफ्त)',
        excerpt: 'सरकारी नौकरी और परीक्षा फॉर्म के लिए पासपोर्ट फोटो व हस्ताक्षर का साइज़ आसानी से कम करें।',
        quickAnswer:
          'फोटो को 50KB या 100KB से कम करने के लिए ToolsFlash इमेज कंप्रेसर में फोटो चुनें, क्वालिटी स्लाइडर एडजस्ट करें और लाइव KB साइज़ देखकर तुरंत डाउनलोड करें।',
        steps: [
          'ToolsFlash इमेज कंप्रेसर खोलें और JPG/PNG फोटो चुनें।',
          'क्वालिटी 60%–80% के बीच सेट करें और नया KB साइज़ लाइव देखें।',
          'अगर साइज़ 50KB से ज्यादा है तो चौड़ाई (600–800 px) थोड़ी कम करें।',
          'फॉर्म अपलोड के लिए तैयार साफ फोटो डाउनलोड करें।',
        ],
        comparisonRows: [
          ['फोटो सुरक्षा', 'डिवाइस में लोकल प्रोसेसिंग', 'बाहरी सर्वर पर अपलोड'],
          ['लाइव KB प्रीव्यू', 'तुरंत सटीक KB साइज़ देखें', 'डाउनलोड के बाद पता चलता है'],
          ['शुल्क', 'मुफ्त और असीमित', 'सीमित फ्री उपयोग'],
        ],
        faqs: [
          { q: '2MB की फोटो 50KB से कम कैसे करें?', a: 'चौड़ाई को लगभग 700 px करके JPG क्वालिटी 70% सेट करने से फोटो साफ रहते हुए 50KB से कम हो जाती है।' },
          { q: 'कौन-सा फॉर्मेट सबसे कम साइज़ देता है?', a: 'फोटो के लिए JPG या WebP सबसे छोटा साइज़ देते हैं।' },
          { q: 'क्या मेरी पासपोर्ट फोटो सेव होती है?', a: 'नहीं, सब कुछ केवल आपके ब्राउज़र में चलता है।' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'MP4 वीडियो से MP3 ऑडियो कैसे निकालें (लोकल ब्राउज़र में मुफ्त)',
        excerpt: 'बिना वीडियो अपलोड किए सीधे ब्राउज़र में FFmpeg WebAssembly से 128–320 kbps MP3 बनाएँ।',
        quickAnswer:
          'MP4 से MP3 बनाने के लिए ToolsFlash MP4 से MP3 कन्वर्टर खोलें, वीडियो चुनें, 192 kbps या 320 kbps चुनें और बिना अपलोड किए तुरंत MP3 ऑडियो डाउनलोड करें।',
        steps: [
          'ToolsFlash MP4 से MP3 टूल में अपना वीडियो चुनें।',
          '128 kbps (लेक्चर), 192 kbps (मानक) या 320 kbps (हाई क्वालिटी) चुनें।',
          'लोकल FFmpeg WebAssembly से ऑडियो एक्सट्रैक्ट करें।',
          'साफ MP3 फाइल तुरंत सेव करें।',
        ],
        comparisonRows: [
          ['वीडियो अपलोड', 'जीरो अपलोड (लोकल)', 'पूरा वीडियो सर्वर पर जाता है'],
          ['320 kbps क्वालिटी', 'पूरी तरह मुफ्त', 'अधिकतर पेड फीचर'],
          ['रफ्तार', 'अपलोड समय बचता है', 'धीमे नेट पर बहुत समय लगता है'],
        ],
        faqs: [
          { q: 'सबसे अच्छा MP3 बिटरेट कौन-सा है?', a: 'बातचीत के लिए 128 kbps और संगीत के लिए 192 या 320 kbps बेहतरीन है।' },
          { q: 'अधिकतम वीडियो साइज़ कितना होना चाहिए?', a: 'कंप्यूटर पर 200 MB और मोबाइल पर 50 MB तक सबसे तेज चलता है।' },
          { q: 'क्या इसमें वॉटरमार्क या आवाज कटती है?', a: 'नहीं, पूरा ऑडियो साफ और मूल लंबाई में निकलता है।' },
        ],
      },
    },
  },

  ar: {
    stepsHeading: 'خطوات سريعة داخل متصفحك',
    comparisonHeading: 'مقارنة: المعالجة المحلية في المتصفح مقابل المواقع السحابية',
    comparisonHeaders: ['المعيار', 'ToolsFlash (محلي)', 'مواقع الرفع السحابي'],
    privacyHeading: 'الخصوصية وحدود المتصفح الصادقة',
    privacyBody:
      'تُنفّذ جميع التحويلات محلياً في ذاكرة متصفحك باستخدام pdf-lib وPDF.js وHTML5 Canvas وFFmpeg WebAssembly. لا تُرفع مستنداتك أبداً إلى أي خادم؛ ولأفضل سرعة على الجوال يُفضّل إبقاء الدفعة أقل من 100 ميجابايت.',
    guides: {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'كيفية ضغط ملف PDF بدون فقدان الجودة مجاناً (بدون رفع ملفات)',
        excerpt: 'قلّل حجم ملفات PDF إلى أقل من 2 ميجابايت مع الحفاظ على وضوح النص مباشرة في متصفحك.',
        quickAnswer:
          'لضغط ملف PDF مع الحفاظ على وضوح القراءة، افتح أداة ضغط PDF في ToolsFlash واختر الوضع غير المفقود للنصوص أو الوضع المتوازن (150 DPI) للمستندات الممسوحة — محلياً بالكامل بدون رفع.',
        steps: [
          'افتح أداة ضغط ملفات PDF في ToolsFlash واسحب مستندك.',
          'اختر وضع البنية غير المفقودة للنصوص أو المتوازن (150 DPI) للملفات الممسوحة.',
          'اضغط على ضغط وشاهد نسبة تقليص الحجم فوراً.',
          'حمّل ملف PDF خفيفاً ونظيفاً بدون علامة مائية.',
        ],
        comparisonRows: [
          ['خصوصية المستندات', '100% محلي على جهازك', 'يُرفع إلى خادم خارجي'],
          ['الحد اليومي والتسجيل', 'مجاني بلا حدود أو حساب', 'حدود يومية أو اشتراك'],
          ['أوضاع الضغط', '3 أوضاع مجانية بالكامل', 'الضغط القوي غالباً مدفوع'],
        ],
        faqs: [
          { q: 'كيف أصغّر PDF إلى أقل من 2 ميجابايت بوضوح ممتاز؟', a: 'استخدم الوضع المتوازن (150 DPI) لتقليص الحجم بنسبة 40% إلى 70% مع نص واضح.' },
          { q: 'هل تُرفع مستنداتي الرسمية إلى الخادم؟', a: 'لا إطلاقاً، كل شيء يتم داخل متصفحك فقط.' },
          { q: 'هل تعمل الأداة على الجوال؟', a: 'نعم، تعمل بسلاسة على آيفون وأندرويد دون تطبيق.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'كيفية دمج عدة ملفات PDF في ملف واحد بخصوصية ومجاناً',
        excerpt: 'اجمع ورتّب ملفات PDF المتعددة في مستند واحد نظيف بدون رفعها إلى السحابة.',
        quickAnswer:
          'لدمج ملفات PDF بأمان، افتح أداة دمج ملفات PDF في ToolsFlash، أضف ملفاتك، رتّبها بالسحب، واجمعها محلياً عبر pdf-lib بدون علامات مائية.',
        steps: [
          'افتح أداة دمج ملفات PDF في ToolsFlash وحدّد ملفين أو أكثر.',
          'اسحب الملفات لتحديد الترتيب الصحيح للصفحات.',
          'انقر على دمج ليتم التجميع محلياً في ثوانٍ.',
          'حمّل ملف PDF الموحد فوراً بدون علامة مائية.',
        ],
        comparisonRows: [
          ['أمان الملفات', 'صفر رفع للخادم', 'تخزين مؤقت على خادم بعيد'],
          ['جودة الصفحات', 'أصلية 100% دون فقدان', 'قد يعاد ضغط الصفحات'],
          ['التكلفة', 'مجاني تماماً', 'قيود على عدد الملفات'],
        ],
        faqs: [
          { q: 'هل يقلل الدمج من جودة النص أو الصور؟', a: 'لا، يتم تجميع الصفحات الأصلية مباشرة دون إعادة ضغط.' },
          { q: 'كم عدد الملفات المسموح بدمجها؟', a: 'لا يوجد حد مصطنع؛ يُفضل بقاء الحجم الكلي تحت 100 ميجابايت على الجوال.' },
          { q: 'هل يمكنني تغيير ترتيب الملفات؟', a: 'نعم، يمكنك إعادة الترتيب بسهولة قبل التصدير.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'كيفية تحويل صور JPG وPNG إلى PDF مجاناً بدون رفع الصور',
        excerpt: 'حوّل صور الجوال والإيصالات والملاحظات إلى ملف PDF منسق بمقاس A4 في ثوانٍ.',
        quickAnswer:
          'لتحويل صور JPG أو PNG إلى PDF بدون رفعها للسحابة، افتح أداة تحويل JPG إلى PDF في ToolsFlash واختر صورك ومقاس A4 ثم صدّر الملف محلياً بضغطة زر.',
        steps: [
          'افتح أداة تحويل JPG إلى PDF واختر صورة أو عدة صور.',
          'رتّب الصور وحدّد مقاس الصفحة (A4 أو Letter أو ملائمة الصورة).',
          'اضبط الهوامش واتجاه الصفحة العمودي أو الأفقي.',
          'صدّر وحمّل ملف PDF النظيف فوراً.',
        ],
        comparisonRows: [
          ['خصوصية الصور', 'لا تغادر جهازك أبداً', 'تُرفع لخوادم خارجية'],
          ['الصيغ المدعومة', 'JPG وPNG وWebP', 'غالباً قيود على الدفعات'],
          ['العلامات المائية', 'بدون أي علامة مائية', 'تُضاف في بعض المواقع'],
        ],
        faqs: [
          { q: 'هل أستطيع جمع عدة صور في ملف PDF واحد؟', a: 'نعم، حدّد كل الصور معاً لتُرتب كصفحات متتالية في ملف واحد.' },
          { q: 'ما هو المقاس الأفضل للطباعة؟', a: 'مقاس A4 هو القياسي في معظم الدول العربية والأوروبية.' },
          { q: 'هل يحتاج الأمر إلى إنشاء حساب؟', a: 'لا، مجاني وفوري بدون تسجيل.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'كيفية ضغط الصورة إلى 50 كيلوبايت أو 100 كيلوبايت مجاناً',
        excerpt: 'صغّر حجم الصور الشخصية والوثائق لقبولها في بوابات التوظيف والجامعات والويب.',
        quickAnswer:
          'لتقليص صورة إلى أقل من 50 أو 100 كيلوبايت، افتح أداة ضغط الصور في ToolsFlash، اضبط شريط الجودة أو العرض بالبكسل وراقب الحجم الدقيق بالكيلوبايت لحظياً قبل التنزيل.',
        steps: [
          'افتح أداة ضغط الصور واختر صورتك بصيغة JPG أو PNG أو WebP.',
          'اضبط الجودة بين 60% و80% وراقب الحجم الفوري بالكيلوبايت.',
          'إذا بقي الحجم فوق 50 كيلوبايت، قلّل العرض إلى 600–800 بكسل.',
          'حمّل الصورة المحسّنة فوراً بدون علامة مائية.',
        ],
        comparisonRows: [
          ['حماية الصور الشخصية', 'معالجة محلية بـ HTML5 Canvas', 'رفع إلى خوادم خارجية'],
          ['معاينة الحجم', 'قياس مباشر بالكيلوبايت', 'معرفة الحجم بعد التنزيل'],
          ['التكلفة', 'مجاني بلا حدود', 'حدود يومية'],
        ],
        faqs: [
          { q: 'كيف أقلص صورة 2 ميجابايت إلى أقل من 50 كيلوبايت؟', a: 'قلّل العرض إلى نحو 700 بكسل مع جودة JPG حول 70% للحصول على وضوح ممتاز وحجم صغير.' },
          { q: 'أيهما أصغر حجماً: JPG أم PNG؟', a: 'JPG وWebP أصغر بكثير من PNG للصور الفوتوغرافية.' },
          { q: 'هل تُحفظ صور الهوية أو الجواز؟', a: 'لا أبداً، كل شيء يتم محلياً داخل متصفحك.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'كيفية تحويل فيديو MP4 إلى صوت MP3 مجاناً داخل المتصفح',
        excerpt: 'استخرج صوت MP3 نقي (128–320 kbps) من فيديوهات MP4 محلياً بدون رفع الفيديو.',
        quickAnswer:
          'لتحويل MP4 إلى MP3 بأمان وسرعة، افتح أداة تحويل MP4 إلى MP3 في ToolsFlash، اختر الفيديو وحدّد جودة 192 أو 320 kbps ليقوم محرك FFmpeg WebAssembly باستخراج الصوت محلياً.',
        steps: [
          'افتح أداة تحويل MP4 إلى MP3 واختر ملف الفيديو من جهازك.',
          'اختر جودة الصوت: 128 kbps للمحاضرات أو 192/320 kbps للموسيقى.',
          'ابدأ الاستخراج المحلي السريع عبر FFmpeg WebAssembly.',
          'حمّل ملف MP3 الجاهز فوراً بدون انتظار الرفع.',
        ],
        comparisonRows: [
          ['رفع الفيديو', 'صفر رفع (معالجة محلية)', 'رفع الفيديو كاملاً للإنترنت'],
          ['جودة 320 kbps', 'مجانية بالكامل', 'غالباً ميزة مدفوعة'],
          ['الخصوصية', 'المقاطع لا تغادر جهازك', 'تخزين مؤقت سحابي'],
        ],
        faqs: [
          { q: 'ما هي أفضل جودة MP3 للاستخراج؟', a: '128 kbps ممتازة للصوتيات والبودكاست، بينما 192 أو 320 kbps مثالية للموسيقى.' },
          { q: 'ما هو الحجم الأقصى الموصى به للفيديو؟', a: 'حتى 200 ميجابايت على الكمبيوتر و50 ميجابايت على الجوال لضمان سلاسة الذاكرة.' },
          { q: 'هل يتم قص الصوت أو إضافة علامة مائية؟', a: 'لا، يُستخرج الصوت كاملاً وبنقاء عالٍ.' },
        ],
      },
    },
  },

  pt: {
    stepsHeading: 'Passo a passo no navegador',
    comparisonHeading: 'Comparativo: Navegador Local vs. Servidores na Nuvem',
    comparisonHeaders: ['Critério', 'ToolsFlash (Local)', 'Sites na Nuvem'],
    privacyHeading: 'Privacidade e limites reais do navegador',
    privacyBody:
      'Todo processamento ocorre na memória local do navegador via pdf-lib, PDF.js, HTML5 Canvas ou FFmpeg WebAssembly. Seus arquivos nunca vão para servidores externos; no celular, mantenha lotes abaixo de 100 MB.',
    guides: {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'Como comprimir PDF sem perder qualidade grátis (Sem upload)',
        excerpt: 'Reduza arquivos PDF para menos de 2 MB mantendo texto nítido direto no navegador.',
        quickAnswer:
          'Para comprimir um PDF sem borrá-lo, abra Comprimir PDF no ToolsFlash e escolha Estrutura Sem Perda para texto vetorial ou Equilibrado (150 DPI) para documentos escaneados — 100% local.',
        steps: [
          'Abra Comprimir PDF no ToolsFlash e arraste seu arquivo.',
          'Selecione Estrutura Sem Perda para PDFs digitais ou Equilibrado (150 DPI) para scans.',
          'Clique em Comprimir e veja a redução de tamanho em tempo real.',
          'Baixe seu PDF leve e sem marca d’água.',
        ],
        comparisonRows: [
          ['Privacidade', '100% local no dispositivo', 'Enviado a servidor remoto'],
          ['Limites e conta', 'Grátis e sem cadastro', 'Cotas diárias ou login'],
          ['Modos de compressão', '3 níveis grátis', 'Modo forte geralmente pago'],
        ],
        faqs: [
          { q: 'Como deixar um PDF abaixo de 2 MB legível?', a: 'O modo Equilibrado (150 DPI) reduz scans em 40%–70% mantendo o texto bem legível.' },
          { q: 'Meus documentos são enviados à nuvem?', a: 'Não, tudo ocorre dentro da aba do seu navegador.' },
          { q: 'Funciona no celular?', a: 'Sim, no Chrome e Safari sem precisar baixar aplicativo.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'Como juntar vários PDFs em um só arquivo grátis e privado',
        excerpt: 'Combine e reordene documentos PDF no navegador preservando qualidade original.',
        quickAnswer:
          'Abra Juntar PDF no ToolsFlash, adicione seus arquivos, arraste para ordenar e combine em nível de objeto com pdf-lib localmente sem enviar dados para servidores.',
        steps: [
          'Abra Juntar PDF no ToolsFlash e selecione dois ou mais arquivos PDF.',
          'Arraste os cartões para definir a ordem exata das páginas.',
          'Clique em Juntar PDF para unir tudo localmente em segundos.',
          'Baixe o PDF final limpo e sem marca d’água.',
        ],
        comparisonRows: [
          ['Segurança', 'Zero upload na nuvem', 'Armazenamento remoto temporário'],
          ['Qualidade', '100% original sem perdas', 'Pode recomprimir páginas'],
          ['Preço', 'Grátis sem marca d’água', 'Limites em planos grátis'],
        ],
        faqs: [
          { q: 'Juntar PDF reduz a resolução do texto?', a: 'Não, o ToolsFlash une os objetos PDF originais intactos.' },
          { q: 'Quantos arquivos posso juntar?', a: 'Sem limite artificial; sugerimos até 100 MB por lote no celular.' },
          { q: 'Posso reordenar antes de baixar?', a: 'Sim, basta arrastar os arquivos na ordem desejada.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'Como converter JPG e PNG para PDF grátis sem enviar fotos',
        excerpt: 'Transforme fotos do celular, recibos e provas em PDF A4 limpo no navegador.',
        quickAnswer:
          'Use JPG para PDF no ToolsFlash para transformar fotos JPG, PNG ou WebP em um PDF A4 ou Carta localmente via pdf-lib sem upload nem marca d’água.',
        steps: [
          'Abra JPG para PDF e selecione uma ou várias imagens.',
          'Ordene as fotos e escolha A4, Carta ou Ajustar à Imagem.',
          'Defina margens e orientação retrato ou paisagem.',
          'Gere e baixe seu PDF na hora.',
        ],
        comparisonRows: [
          ['Privacidade das fotos', 'Ficam apenas no dispositivo', 'Upload para servidores'],
          ['Formatos', 'JPG, PNG e WebP', 'Restrições em lotes'],
          ['Cadastro', 'Não exige conta', 'Pede login em lotes'],
        ],
        faqs: [
          { q: 'Posso colocar várias fotos em um único PDF?', a: 'Sim, cada foto vira uma página organizada em um só arquivo.' },
          { q: 'Qual tamanho usar para imprimir no Brasil?', a: 'Escolha o formato padrão A4.' },
          { q: 'O PDF sai com marca d’água?', a: 'Nunca. É 100% limpo e gratuito.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'Como comprimir imagem para 50 KB, 100 KB ou 200 KB grátis',
        excerpt: 'Reduza o peso de fotos JPG, PNG e WebP para cadastros, concursos e sites.',
        quickAnswer:
          'Abra Comprimir Imagem no ToolsFlash, ajuste a qualidade ou a largura máxima e confira o tamanho exato em KB em tempo real antes de baixar.',
        steps: [
          'Abra Comprimir Imagem e selecione sua foto JPG, PNG ou WebP.',
          'Ajuste a qualidade entre 60% e 80% observando o tamanho ao vivo.',
          'Se ainda passar de 50 KB, reduza a largura máxima para ~700 px.',
          'Baixe a foto pronta para enviar em qualquer formulário.',
        ],
        comparisonRows: [
          ['Privacidade', '100% local via Canvas', 'Upload em nuvem'],
          ['Prévia em KB', 'Exata em tempo real', 'Só após download'],
          ['Custo', 'Grátis e ilimitado', 'Limites diários'],
        ],
        faqs: [
          { q: 'Como reduzir foto de 2 MB para menos de 50 KB?', a: 'Redimensione para cerca de 700 px de largura com qualidade JPG ~70%.' },
          { q: 'Qual formato gera arquivo menor?', a: 'WebP e JPG geram arquivos muito menores que PNG para fotografias.' },
          { q: 'Minhas fotos de documentos são salvas?', a: 'Nunca. Tudo roda no seu navegador.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'Como converter MP4 para MP3 grátis direto no navegador',
        excerpt: 'Extraia áudio MP3 (128–320 kbps) de vídeos MP4 localmente usando FFmpeg WebAssembly.',
        quickAnswer:
          'Abra MP4 para MP3 no ToolsFlash, selecione o vídeo, escolha 192 kbps ou 320 kbps e extraia o áudio MP3 localmente via FFmpeg WebAssembly sem upload.',
        steps: [
          'Abra MP4 para MP3 e selecione seu arquivo de vídeo.',
          'Escolha 128 kbps (voz), 192 kbps (padrão) ou 320 kbps (alta fidelidade).',
          'Inicie a extração local com FFmpeg WebAssembly.',
          'Baixe o MP3 limpo imediatamente.',
        ],
        comparisonRows: [
          ['Upload de vídeo', 'Zero upload (local)', 'Sobe o vídeo inteiro'],
          ['320 kbps grátis', 'Sim, sem assinatura', 'Geralmente pago'],
          ['Privacidade', 'Vídeos não saem do PC/celular', 'Armazenado na nuvem'],
        ],
        faqs: [
          { q: 'Qual bitrate MP3 devo escolher?', a: '128 kbps para aulas/podcasts; 192 ou 320 kbps para músicas.' },
          { q: 'Qual o limite recomendado?', a: 'Até 200 MB no desktop e 50 MB no celular para manter boa memória.' },
          { q: 'O áudio perde sincronia ou ganha marca?', a: 'Não, a trilha completa é extraída limpa.' },
        ],
      },
    },
  },

  ur: {
    stepsHeading: 'براؤزر میں آسان مراحل',
    comparisonHeading: 'موازنہ: لوکل براؤزر ٹول بمقابلہ کلاؤڈ اپ لوڈ سائٹس',
    comparisonHeaders: ['خصوصیت', 'ToolsFlash (لوکل)', 'کلاؤڈ ویب سائٹس'],
    privacyHeading: 'پرائیویسی اور براؤزر کی حدود',
    privacyBody:
      'تمام عمل آپ کے براؤزر میں pdf-lib، PDF.js، HTML5 Canvas یا FFmpeg WebAssembly کے ذریعے لوکل ہوتا ہے۔ آپ کی فائلیں کبھی سرور پر نہیں جاتیں؛ موبائل پر تیز رفتار کے لیے 100 MB سے کم فائلیں چنیں۔',
    guides: {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'معیار خراب کیے بغیر PDF کا سائز کم کرنے کا مفت طریقہ',
        excerpt: 'ای میل اور سرکاری فارمز کے لیے PDF کو 2MB سے کم کریں — بغیر اپ لوڈ۔',
        quickAnswer:
          'تحریر کو دھندلا کیے بغیر PDF چھوٹی کرنے کے لیے ToolsFlash PDF کمپریسر کھولیں: ٹیکسٹ PDF کے لیے Lossless اور اسکین فائلوں کے لیے Balanced (150 DPI) منتخب کریں۔',
        steps: [
          'ToolsFlash PDF کمپریسر کھولیں اور اپنی PDF فائل چنیں۔',
          'ٹیکسٹ PDF کے لیے Lossless یا اسکین کے لیے Balanced (150 DPI) چنیں۔',
          'کمپریس دبائیں اور فوری بچت کا فیصد دیکھیں۔',
          'واٹر مارک کے بغیر صاف PDF ڈاؤن لوڈ کریں۔',
        ],
        comparisonRows: [
          ['فائل کی رازداری', '100% لوکل براؤزر میں', 'سرور پر اپ لوڈ'],
          ['لاگ ان اور حد', 'مکمل مفت، کوئی حد نہیں', 'اکاؤنٹ یا یومیہ حد'],
          ['کمپریشن موڈز', 'تینوں موڈز مفت', 'زیادہ کمپریشن پیڈ'],
        ],
        faqs: [
          { q: 'PDF کو 2MB سے کم کیسے کریں؟', a: 'Balanced (150 DPI) موڈ اسکین PDF کو 40% سے 70% تک کم کر دیتا ہے۔' },
          { q: 'کیا میرے دستاویزات سرور پر محفوظ ہوتے ہیں؟', a: 'نہیں، سب کچھ صرف آپ کے براؤزر میں ہوتا ہے۔' },
          { q: 'کیا یہ موبائل پر چلتا ہے؟', a: 'جی ہاں، بغیر کسی ایپ کے موبائل براؤزر پر چلتا ہے۔' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'متعدد PDF فائلوں کو ایک فائل میں ضم کرنے کا محفوظ اور مفت طریقہ',
        excerpt: 'اپنی سی وی، اسناد اور رپورٹس کی الگ PDF فائلوں کو ترتیب سے ایک فائل میں جوڑیں۔',
        quickAnswer:
          'نجی دستاویزات کو اپ لوڈ کیے بغیر جوڑنے کے لیے ToolsFlash PDF ضم کریں ٹول کھولیں، فائلیں ترتیب دیں اور pdf-lib کے ذریعے براؤزر میں فوراً ایک PDF بنائیں۔',
        steps: [
          'ToolsFlash PDF ضم کریں ٹول میں 2 یا زائد PDF فائلیں منتخب کریں۔',
          'فائلوں کو گھسیٹ کر درست ترتیب مقرر کریں۔',
          'ضم کریں پر کلک کریں اور چند سیکنڈ میں فائل تیار پائیں۔',
          'بغیر واٹر مارک کے صاف PDF محفوظ کریں۔',
        ],
        comparisonRows: [
          ['سیکیورٹی', 'کوئی سرور اپ لوڈ نہیں', 'کلاؤڈ پر عارضی اسٹوریج'],
          ['معیار', '100% اصل کوالٹی برقرار', 'کوالٹی کم ہو سکتی ہے'],
          ['فیس', 'مکمل مفت', 'فائل کی تعداد پر حد'],
        ],
        faqs: [
          { q: 'کیا PDF جوڑنے سے تحریر خراب ہوتی ہے؟', a: 'نہیں، اصل صفحات بغیر کسی تبدیلی کے جڑ جاتے ہیں۔' },
          { q: 'کتنی فائلیں یکجا کر سکتے ہیں؟', a: 'کوئی مصنوعی حد نہیں؛ موبائل پر کل 100 MB تک بہتر ہے۔' },
          { q: 'کیا ترتیب تبدیل کر سکتے ہیں؟', a: 'جی ہاں، ڈاؤن لوڈ سے پہلے آسانی سے ترتیب بدلیں۔' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'JPG اور PNG تصاویر سے مفت PDF بنانے کا طریقہ (بغیر اپ لوڈ)',
        excerpt: 'موبائل کی تصاویر، رسیدوں اور نوٹس کو فوراً A4 PDF میں تبدیل کریں۔',
        quickAnswer:
          'تصاویر کو سرور پر بھیجے بغیر PDF بنانے کے لیے ToolsFlash JPG سے PDF ٹول کھولیں، تصاویر منتخب کریں، A4 سائز چنیں اور مقامی طور پر PDF ڈاؤن لوڈ کریں۔',
        steps: [
          'ToolsFlash JPG سے PDF ٹول میں ایک یا زائد تصاویر چنیں۔',
          'ترتیب درست کریں اور A4 یا Fit-to-Image سائز منتخب کریں۔',
          'مارجن اور صفحے کی سمت سیٹ کریں۔',
          'فوراً صاف PDF ڈاؤن لوڈ کریں۔',
        ],
        comparisonRows: [
          ['تصاویر کی حفاظت', '100% لوکل براؤزر', 'بیرونی سرور اپ لوڈ'],
          ['فارمیٹس', 'JPG، PNG اور WebP', 'محدود سپورٹ'],
          ['واٹر مارک', 'کوئی واٹر مارک نہیں', 'فری میں واٹر مارک'],
        ],
        faqs: [
          { q: 'کیا کئی تصاویر ایک PDF میں بن سکتی ہیں؟', a: 'جی ہاں، تمام تصاویر ترتیب وار الگ صفحات میں آ جائیں گی۔' },
          { q: 'پرنٹ کے لیے کون سا سائز بہتر ہے؟', a: 'معیاری پرنٹنگ کے لیے A4 بہترین ہے۔' },
          { q: 'کیا لاگ ان درکار ہے؟', a: 'نہیں، مکمل مفت اور فوری استعمال۔' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'تصویر کا سائز 50KB یا 100KB تک کم کرنے کا آسان طریقہ',
        excerpt: 'آن لائن فارمز اور پاسپورٹ تصاویر کا سائز بغیر معیار خراب کیے کم کریں۔',
        quickAnswer:
          'تصویر کو 50KB یا 100KB سے کم کرنے کے لیے ToolsFlash امیج کمپریسر کھولیں، کوالٹی سلائیڈر ایڈجسٹ کریں اور لائیو KB سائز دیکھ کر فوراً ڈاؤن لوڈ کریں۔',
        steps: [
          'ToolsFlash امیج کمپریسر میں JPG یا PNG تصویر چنیں۔',
          'کوالٹی 60% سے 80% کے درمیان رکھ کر نیا KB سائز دیکھیں۔',
          'اگر 50KB سے زیادہ ہو تو چوڑائی تقریباً 700 px کر دیں۔',
          'فارم کے لیے تیار صاف تصویر ڈاؤن لوڈ کریں۔',
        ],
        comparisonRows: [
          ['تصویر کی رازداری', 'HTML5 Canvas لوکل', 'سرور پر اپ لوڈ'],
          ['لائیو KB پریویو', 'فوری درست سائز', 'ڈاؤن لوڈ کے بعد معلوم ہو'],
          ['فیس', 'مفت اور لامحدود', 'یومیہ حد'],
        ],
        faqs: [
          { q: '2MB کی تصویر 50KB سے کم کیسے کریں؟', a: 'چوڑائی 700 px کے قریب اور JPG کوالٹی 70% رکھنے سے تصویر صاف اور ہلکی رہتی ہے۔' },
          { q: 'کون سا فارمیٹ سب سے چھوٹا ہوتا ہے؟', a: 'تصاویر کے لیے JPG اور WebP بہترین ہیں۔' },
          { q: 'کیا میری شناختی تصویر محفوظ ہوتی ہے؟', a: 'ہرگز نہیں، سب کچھ آپ کے براؤزر میں ہوتا ہے۔' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'MP4 ویڈیو سے MP3 آڈیو نکالنے کا مفت لوکل طریقہ',
        excerpt: 'ویڈیو اپ لوڈ کیے بغیر براؤزر میں FFmpeg WebAssembly سے صاف MP3 آڈیو حاصل کریں۔',
        quickAnswer:
          'ToolsFlash MP4 سے MP3 کنورٹر کھولیں، اپنی ویڈیو منتخب کریں، 192 یا 320 kbps چنیں اور لوکل FFmpeg WebAssembly سے فوراً MP3 آڈیو ڈاؤن لوڈ کریں۔',
        steps: [
          'ToolsFlash MP4 سے MP3 ٹول میں اپنی ویڈیو شامل کریں۔',
          '128 kbps (تقریر)، 192 kbps (معیاری) یا 320 kbps (اعلیٰ معیار) چنیں۔',
          'لوکل FFmpeg WebAssembly کے ذریعے آڈیو نکالیں۔',
          'صاف MP3 فائل فوراً محفوظ کریں۔',
        ],
        comparisonRows: [
          ['ویڈیو اپ لوڈ', 'زیرو اپ لوڈ (لوکل)', 'مکمل ویڈیو اپ لوڈ'],
          ['320 kbps کوالٹی', 'بالکل مفت', 'عموماً پیڈ'],
          ['رفتار', 'اپ لوڈ کا وقت بچتا ہے', 'سست نیٹ پر تاخیر'],
        ],
        faqs: [
          { q: 'کون سا MP3 بٹ ریٹ بہتر ہے؟', a: 'لیکچرز کے لیے 128 kbps اور میوزک کے لیے 192 یا 320 kbps بہترین ہے۔' },
          { q: 'ویڈیو کا زیادہ سے زیادہ سائز کتنا ہو؟', a: 'کمپیوٹر پر 200 MB اور موبائل پر 50 MB تک بہتر چلتا ہے۔' },
          { q: 'کیا آواز کا معیار متاثر ہوتا ہے؟', a: 'نہیں، مکمل آڈیو صاف اور واضح نکلتا ہے۔' },
        ],
      },
    },
  },

  tr: {
    stepsHeading: 'Tarayıcıda Hızlı Adımlar',
    comparisonHeading: 'Karşılaştırma: Yerel Tarayıcı vs. Bulut Yükleme Siteleri',
    comparisonHeaders: ['Kriter', 'ToolsFlash (Yerel)', 'Bulut Siteleri'],
    privacyHeading: 'Gizlilik ve Gerçek Tarayıcı Sınırları',
    privacyBody:
      'Tüm işlemler pdf-lib, PDF.js, HTML5 Canvas veya FFmpeg WebAssembly ile cihazınızın belleğinde yerel olarak yürütülür. Dosyalarınız asla sunucuya yüklenmez; mobilde hız için tek seferde 100 MB altında kalmanız önerilir.',
    guides: {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'Kalite Kaybetmeden Ücretsiz PDF Küçültme Rehberi (Yüklemesiz)',
        excerpt: 'E-posta ve resmi başvuru portalları için PDF dosyalarını netliğini koruyarak 2 MB altına düşürün.',
        quickAnswer:
          'PDF boyutunu yazıları bozmadan küçültmek için ToolsFlash PDF Küçültme aracını açın: metin PDF’ler için Kayıpsız, taramalar için Dengeli (150 DPI) modunu seçin — %100 tarayıcınızda yerel.',
        steps: [
          'ToolsFlash PDF Küçültme aracını açın ve dosyanızı bırakın.',
          'Seçilebilir metin için Kayıpsız, taranmış sayfalar için Dengeli (150 DPI) seçin.',
          'Sıkıştırmayı başlatıp boyut kazancını anında görün.',
          'Filigransız hafif PDF dosyanızı hemen indirin.',
        ],
        comparisonRows: [
          ['Belge Gizliliği', '%100 tarayıcıda yerel', 'Uzak sunucuya yüklenir'],
          ['Günlük Limit / Üyelik', 'Sınırsız ve üyeliksiz', 'Kota veya giriş zorunlu'],
          ['Sıkıştırma Modları', '3 modun tamamı ücretsiz', 'Güçlü mod genelde ücretli'],
        ],
        faqs: [
          { q: 'PDF dosyasını bulanıklaşmadan 2 MB altına nasıl düşürürüm?', a: 'Dengeli (150 DPI) modu taranmış PDF’leri %40–%70 küçültürken yazıları net tutar.' },
          { q: 'Sözleşme veya kimlik belgelerim sunucuya gider mi?', a: 'Hayır, tüm sıkıştırma kendi cihazınızda gerçekleşir.' },
          { q: 'Telefondan PDF küçültebilir miyim?', a: 'Evet, uygulama kurmadan Chrome veya Safari üzerinden çalışır.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'Birden Fazla PDF Dosyasını Güvenli ve Ücretsiz Birleştirme',
        excerpt: 'Özgeçmiş, diploma ve rapor PDF’lerinizi sunucuya yüklemeden tek belgede sırayla birleştirin.',
        quickAnswer:
          'Gizli belgelerinizi buluta yüklemeden birleştirmek için ToolsFlash PDF Birleştirme aracını kullanın: dosyaları seçin, sırasını sürükleyip ayarlayın ve pdf-lib ile yerel olarak birleştirin.',
        steps: [
          'ToolsFlash PDF Birleştirme sayfasını açıp en az iki PDF seçin.',
          'Dosya sırasını sürükleyerek düzenleyin.',
          'Birleştir butonuna tıklayıp yerel olarak saniyeler içinde tamamlayın.',
          'Filigransız tek PDF dosyanızı indirin.',
        ],
        comparisonRows: [
          ['Dosya Güvenliği', 'Sıfır bulut yüklemesi', 'Sunucuda geçici depolama'],
          ['Sayfa Kalitesi', '%100 orijinal nesne koruması', 'Yeniden sıkıştırma olabilir'],
          ['Ücret', 'Tamamen ücretsiz', 'Dosya sayısı kısıtlı'],
        ],
        faqs: [
          { q: 'PDF birleştirme kaliteyi düşürür mü?', a: 'Hayır, orijinal sayfalar yeniden işlenmeden doğrudan birleştirilir.' },
          { q: 'Kaç PDF birleştirebilirim?', a: 'Yapay bir sınır yoktur; mobilde toplam 100 MB altı önerilir.' },
          { q: 'Dosya sırasını değiştirebilir miyim?', a: 'Evet, dışa aktarmadan önce kolayca sıralayabilirsiniz.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'JPG ve PNG Fotoğrafları Yüklemeden Ücretsiz PDF Yapma',
        excerpt: 'Telefon çekimlerinizi, fişleri ve ders notlarını saniyeler içinde düzenli A4 PDF’ye çevirin.',
        quickAnswer:
          'Fotoğraflarınızı sunucuya göndermeden PDF yapmak için ToolsFlash JPG’den PDF’ye aracını açın, görselleri seçin, A4 veya Sayfaya Sığdır ayarını yapın ve yerel olarak indirin.',
        steps: [
          'ToolsFlash JPG’den PDF’ye aracında bir veya birden fazla fotoğraf seçin.',
          'Görselleri sıralayın ve A4, US Letter veya Görsele Uygun boyutunu seçin.',
          'Kenar boşluğu ve dikey/yatay yönü belirleyin.',
          'Temiz PDF dosyanızı hemen indirin.',
        ],
        comparisonRows: [
          ['Fotoğraf Gizliliği', 'Cihazınızdan asla çıkmaz', 'Üçüncü taraf sunucuya gider'],
          ['Desteklenen Format', 'JPG, PNG ve WebP', 'Toplu işlemlerde kısıtlı'],
          ['Filigran', 'Filigransız', 'Bazı sitelerde filigran'],
        ],
        faqs: [
          { q: 'Birden çok fotoğrafı tek PDF yapabilir miyim?', a: 'Evet, tüm fotoğraflar sırayla tek PDF’de sayfa olarak birleşir.' },
          { q: 'Yazdırma için hangi sayfa boyutu idealdir?', a: 'Türkiye ve Avrupa standartları için A4 önerilir.' },
          { q: 'Üyelik gerekiyor mu?', a: 'Hayır, anında ücretsiz kullanabilirsiniz.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'Resim Boyutunu 50 KB, 100 KB veya 200 KB Altına Düşürme',
        excerpt: 'KPSS, pasaport, e-Devlet başvuruları ve web siteleri için fotoğraf boyutunu kolayca küçültün.',
        quickAnswer:
          'Bir fotoğrafı 50 KB veya 100 KB altına indirmek için ToolsFlash Resim Sıkıştırma aracını açın, kalite kaydırıcısını ayarlayın ve canlı KB sonucunu görerek indirin.',
        steps: [
          'ToolsFlash Resim Sıkıştırma aracına JPG, PNG veya WebP fotoğrafınızı seçin.',
          'Kaliteyi %60–%80 aralığına getirip canlı KB değerini izleyin.',
          'Hâlâ 50 KB üzerindeyse genişliği ~700 piksele düşürün.',
          'Başvuruya hazır net fotoğrafınızı indirin.',
        ],
        comparisonRows: [
          ['Vesikalık Güvenliği', '%100 HTML5 Canvas yerel', 'Sunucuya yüklenir'],
          ['Canlı KB Önizleme', 'Anlık tam boyut göstergesi', 'İndirmeden görünmez'],
          ['Ücret', 'Ücretsiz ve sınırsız', 'Günlük kota'],
        ],
        faqs: [
          { q: '2 MB fotoğrafı bozmadan 50 KB altına nasıl indiririm?', a: 'Genişliği 700 px civarına çekip JPG kalitesini %70 yapmak en net sonucu verir.' },
          { q: 'En küçük boyutu hangi format verir?', a: 'Fotoğraflarda WebP ve JPG, PNG’ye göre çok daha küçüktür.' },
          { q: 'Fotoğraflarım kaydediliyor mu?', a: 'Hayır, tamamen tarayıcınızda işlenir.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'MP4 Videoyu Tarayıcıda Yerel Olarak Ücretsiz MP3’e Çevirme',
        excerpt: 'Büyük video dosyalarını yüklemeden FFmpeg WebAssembly ile 128–320 kbps net MP3 ses ayıklayın.',
        quickAnswer:
          'MP4’ten MP3 çıkarmak için ToolsFlash MP4’ten MP3’e aracını açın, videonuzu seçin, 192 veya 320 kbps bit hızını belirleyin ve FFmpeg WebAssembly ile cihazınızda dönüştürün.',
        steps: [
          'ToolsFlash MP4’ten MP3’e aracından videonuzu seçin.',
          '128 kbps (konuşma), 192 kbps (standart) veya 320 kbps (yüksek kalite) seçin.',
          'Yerel FFmpeg WebAssembly dönüşümünü başlatın.',
          'Temiz MP3 ses dosyanızı anında kaydedin.',
        ],
        comparisonRows: [
          ['Video Yükleme', 'Sıfır yükleme (yerel)', 'Tüm video sunucuya yüklenir'],
          ['320 kbps Kalite', 'Tamamen ücretsiz', 'Çoğu sitede ücretli'],
          ['Gizlilik', 'Videolar cihazda kalır', 'Bulutta geçici saklama'],
        ],
        faqs: [
          { q: 'Hangi MP3 bit hızı daha iyidir?', a: 'Ders ve podcast için 128 kbps, müzik için 192 veya 320 kbps idealdir.' },
          { q: 'Önerilen maksimum video boyutu nedir?', a: 'Bilgisayarda 200 MB, telefonda 50 MB altı en akıcı sonucu verir.' },
          { q: 'Seste kesilme veya filigran olur mu?', a: 'Hayır, tüm ses izi eksiksiz ve temiz çıkarılır.' },
        ],
      },
    },
  },

  tl: {
    stepsHeading: 'Mabilis na Hakbang sa Browser',
    comparisonHeading: 'Paghahambing: Lokal sa Browser vs. Cloud Upload Sites',
    comparisonHeaders: ['Pamantayan', 'ToolsFlash (Lokal)', 'Cloud Websites'],
    privacyHeading: 'Privacy at Limitasyon ng Browser',
    privacyBody:
      'Lahat ng proseso ay tumatakbo nang lokal sa memory ng iyong browser gamit ang pdf-lib, PDF.js, HTML5 Canvas, o FFmpeg WebAssembly. Hindi ina-upload ang iyong files; sa cellphone, panatilihing mababa sa 100 MB bawat batch.',
    guides: {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'Paano Paliitin ang PDF Nang Hindi Lumalabo (Libre at Walang Upload)',
        excerpt: 'Bawasan ang file size ng PDF sa mas mababa sa 2 MB para sa email at online applications.',
        quickAnswer:
          'Para paliitin ang PDF nang malinaw pa rin ang text, buksan ang Paliitin ang PDF sa ToolsFlash: piliin ang Lossless para sa digital text o Balanced (150 DPI) para sa scanned files — 100% lokal sa browser.',
        steps: [
          'Buksan ang Paliitin ang PDF sa ToolsFlash at piliin ang iyong file.',
          'Piliin ang Lossless para sa text PDF o Balanced (150 DPI) para sa mabibigat na scan.',
          'I-click ang Compress at tingnan ang live file savings.',
          'I-download ang magaan at malinis na PDF nang walang watermark.',
        ],
        comparisonRows: [
          ['Privacy ng File', '100% lokal sa device', 'Ina-upload sa remote server'],
          ['Limit at Signup', 'Libre at walang signup', 'May daily cap o login'],
          ['Compression Modes', '3 libreng antas', 'Strong mode kadalasang may bayad'],
        ],
        faqs: [
          { q: 'Paano gawing mababa sa 2 MB ang PDF?', a: 'Gamitin ang Balanced (150 DPI) mode na nagpapaliit ng 40%–70% habang malinaw ang letra.' },
          { q: 'Ina-upload ba ang resume o kontrata ko?', a: 'Hindi. Lahat ay nangyayari lang sa browser mo.' },
          { q: 'Pwede ba sa cellphone?', a: 'Oo, gumagana sa Android at iPhone browsers nang walang app.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'Paano Pagsamahin ang Maraming PDF nang Pribado at Libre',
        excerpt: 'Pagdugtungin at ayusin ang pagkakasunod-sunod ng PDF files nang walang cloud upload.',
        quickAnswer:
          'Buksan ang Pagsamahin ang PDF sa ToolsFlash, piliin ang iyong mga file, ayusin ang order, at pagsamahin nang lokal gamit ang pdf-lib nang walang watermark.',
        steps: [
          'Buksan ang Pagsamahin ang PDF at pumili ng dalawa o higit pang PDF.',
          'I-drag ang mga file para itakda ang eksaktong pagkakasunod-sunod.',
          'Pindutin ang Merge PDF para mabuo agad nang lokal.',
          'I-download ang malinis na pinagsamang PDF.',
        ],
        comparisonRows: [
          ['Seguridad', 'Zero cloud upload', 'May pansamantalang kopya sa server'],
          ['Kalidad', '100% orihinal na pahina', 'Maaaring bumaba ang kalidad'],
          ['Bayad', '100% libre', 'May limit sa bilang ng files'],
        ],
        faqs: [
          { q: 'Lumalabo ba ang PDF kapag pinagsama?', a: 'Hindi. Direktang pinagsasama ang orihinal na PDF objects.' },
          { q: 'Ilang PDF ang pwedeng pagsamahin?', a: 'Walang daily cap; panatilihing mababa sa 100 MB bawat batch sa cellphone.' },
          { q: 'Pwede bang baguhin ang order ng pages?', a: 'Oo, i-drag lang bago i-download.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'Paano Gawing PDF ang JPG at PNG Photos nang Libre at Walang Upload',
        excerpt: 'I-convert ang mga litrato mula sa cellphone, resibo, at notes sa maayos na A4 PDF.',
        quickAnswer:
          'Gamitin ang JPG sa PDF sa ToolsFlash upang gawing A4 o Letter PDF ang mga larawang JPG, PNG, o WebP nang lokal sa browser — walang upload at walang watermark.',
        steps: [
          'Buksan ang JPG sa PDF at piliin ang isa o maraming larawan.',
          'Ayusin ang order at pumili ng A4, US Letter, o Fit-to-Image.',
          'Itakda ang margin at portrait/landscape orientation.',
          'I-export at i-download agad ang iyong PDF.',
        ],
        comparisonRows: [
          ['Privacy ng Litrato', 'Nananatili sa device', 'Ina-upload sa ibang server'],
          ['Mga Format', 'JPG, PNG, at WebP', 'Madalas may batch limit'],
          ['Watermark', 'Walang watermark', 'May watermark sa ibang site'],
        ],
        faqs: [
          { q: 'Pwede bang maraming litrato sa isang PDF?', a: 'Oo, bawat larawan ay magiging sunod-sunod na pahina sa iisang PDF.' },
          { q: 'Anong page size ang best pang-print?', a: 'Piliin ang A4 o US Letter ayon sa papel na gagamitin mo.' },
          { q: 'Kailangan ba ng account?', a: 'Hindi. Libre at instant gamitin.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'Paano Paliitin ang Larawan sa 50 KB, 100 KB o 200 KB Online Libre',
        excerpt: 'I-adjust ang file size ng JPG, PNG, at WebP para sa government forms, ID photos, at web.',
        quickAnswer:
          'Buksan ang Compress Image sa ToolsFlash, igalaw ang quality slider o bawasan nang kaunti ang width, at tingnan ang eksaktong KB file size nang live bago i-download.',
        steps: [
          'Buksan ang Compress Image at piliin ang JPG, PNG, o WebP photo.',
          'Itakda ang kalidad sa 60%–80% at bantayan ang live KB size.',
          'Kung lampas pa rin sa 50 KB, gawing ~700 px ang lapad.',
          'I-download ang malinaw na larawang handa sa online form.',
        ],
        comparisonRows: [
          ['ID Photo Safety', '100% lokal sa HTML5 Canvas', 'Ina-upload sa cloud'],
          ['Live KB Preview', 'Eksaktong sukat agad', 'Malalaman lang pagka-download'],
          ['Bayad', 'Libre at unlimited', 'May limit bawat araw'],
        ],
        faqs: [
          { q: 'Paano gawing mababa sa 50 KB ang 2 MB photo?', a: 'I-resize sa ~700 px width at itakda ang JPG quality malapit sa 70%.' },
          { q: 'Anong format ang pinakamagaan?', a: 'Mas magaan nang malaki ang WebP at JPG kaysa PNG para sa mga litrato.' },
          { q: 'Sine-save ba ang ID picture ko?', a: 'Hindi kailanman. Lokal lang sa browser tumatakbo.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'Paano I-convert ang MP4 sa MP3 nang Libre at Lokal sa Browser',
        excerpt: 'Kumuha ng malinaw na 128–320 kbps MP3 audio mula sa MP4 video gamit ang FFmpeg WebAssembly.',
        quickAnswer:
          'Buksan ang MP4 sa MP3 sa ToolsFlash, piliin ang video, itakda ang 192 kbps o 320 kbps bitrate, at i-extract ang MP3 nang lokal sa browser nang walang server upload.',
        steps: [
          'Buksan ang MP4 sa MP3 at piliin ang iyong MP4 file.',
          'Pumili ng bitrate: 128 kbps (boses), 192 kbps (standard), o 320 kbps (musika).',
          'Simulan ang lokal na conversion gamit ang FFmpeg WebAssembly.',
          'I-download agad ang malinis na MP3 audio.',
        ],
        comparisonRows: [
          ['Video Upload', 'Zero upload (lokal)', 'Ina-upload ang buong video'],
          ['320 kbps Quality', 'Libreng gamitin', 'Madalas premium'],
          ['Privacy', 'Mananatili sa device mo', 'Naka-store pansamantala sa server'],
        ],
        faqs: [
          { q: 'Anong bitrate ang pinakamaganda?', a: '128 kbps para sa lectures/podcast; 192 o 320 kbps para sa kanta.' },
          { q: 'Ano ang recommended max video size?', a: 'Hanggang 200 MB sa PC at 50 MB sa cellphone.' },
          { q: 'Buo ba ang nakukuhang audio?', a: 'Oo, buong audio track nang malinaw at walang watermark.' },
        ],
      },
    },
  },

  id: {
    stepsHeading: 'Langkah Cepat di Browser',
    comparisonHeading: 'Perbandingan: Browser Lokal vs. Situs Upload Cloud',
    comparisonHeaders: ['Kriteria', 'ToolsFlash (Lokal)', 'Situs Cloud'],
    privacyHeading: 'Privasi & Batasan Jujur Browser',
    privacyBody:
      'Semua pemrosesan berjalan di memori lokal browser menggunakan pdf-lib, PDF.js, HTML5 Canvas, atau FFmpeg WebAssembly. File Anda tidak pernah diunggah ke server; untuk kelancaran di HP, jaga ukuran batch di bawah 100 MB.',
    guides: {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'Cara Kompres PDF Tanpa Mengurangi Kualitas Gratis (Tanpa Upload)',
        excerpt: 'Perkecil file PDF di bawah 2 MB dengan teks tetap tajam untuk lamaran CPNS dan email.',
        quickAnswer:
          'Untuk mengecilkan PDF tanpa buram, buka Kompres PDF di ToolsFlash lalu pilih Lossless untuk dokumen teks atau Balanced (150 DPI) untuk hasil scan — 100% lokal di browser tanpa unggah.',
        steps: [
          'Buka alat Kompres PDF di ToolsFlash dan pilih file Anda.',
          'Pilih Lossless untuk teks digital atau Balanced (150 DPI) untuk PDF hasil pindaian.',
          'Klik Kompres dan lihat penghematan ukuran secara langsung.',
          'Unduh PDF ringan tanpa watermark, siap dikirim ke portal.',
        ],
        comparisonRows: [
          ['Privasi Dokumen', '100% lokal di perangkat', 'Diunggah ke server luar'],
          ['Batas Harian / Akun', 'Tanpa batas & tanpa daftar', 'Kuota harian atau login'],
          ['Mode Kompresi', '3 mode gratis semua', 'Mode kuat biasanya berbayar'],
        ],
        faqs: [
          { q: 'Bagaimana cara kompres PDF agar di bawah 2 MB tetap jelas?', a: 'Pilih mode Balanced (150 DPI) untuk memangkas 40%–70% ukuran scan tanpa merusak keterbacaan.' },
          { q: 'Apakah berkas ijazah atau KTP saya diunggah?', a: 'Tidak, semua proses berlangsung lokal di tab browser Anda.' },
          { q: 'Apakah bisa lewat HP?', a: 'Ya, langsung di Chrome atau Safari tanpa aplikasi tambahan.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'Cara Menggabungkan Beberapa File PDF Secara Privat & Gratis',
        excerpt: 'Satukan dan urutkan berkas PDF lamaran kerja atau tugas tanpa mengunggahnya ke cloud.',
        quickAnswer:
          'Buka Gabungkan PDF di ToolsFlash, pilih file PDF Anda, seret untuk mengatur urutan, lalu gabungkan langsung di browser memakai pdf-lib tanpa watermark.',
        steps: [
          'Buka Gabungkan PDF di ToolsFlash dan pilih dua atau lebih file.',
          'Seret kartu file untuk menyusun urutan halaman sesuai keinginan.',
          'Klik Gabungkan PDF untuk menyatukan dokumen secara lokal.',
          'Unduh satu file PDF bersih tanpa watermark.',
        ],
        comparisonRows: [
          ['Keamanan Berkas', 'Nol upload ke server', 'Disimpan sementara di cloud'],
          ['Kualitas Halaman', '100% objek asli utuh', 'Sering dikompres ulang'],
          ['Biaya', 'Gratis sepenuhnya', 'Batas jumlah file'],
        ],
        faqs: [
          { q: 'Apakah menggabungkan PDF menurunkan kualitas?', a: 'Tidak. ToolsFlash menggabungkan objek PDF asli tanpa merender ulang.' },
          { q: 'Berapa banyak file PDF yang bisa digabung?', a: 'Tidak ada batas buatan; disarankan total di bawah 100 MB di HP.' },
          { q: 'Bisakah mengatur urutan file sebelum digabung?', a: 'Ya, cukup seret file ke atas atau ke bawah.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'Cara Ubah Foto JPG & PNG ke PDF Gratis Tanpa Upload',
        excerpt: 'Konversi foto dokumen, struk, dan catatan dari HP menjadi PDF A4 rapi dalam hitungan detik.',
        quickAnswer:
          'Gunakan JPG ke PDF di ToolsFlash untuk menggabungkan foto JPG, PNG, atau WebP menjadi file PDF A4 secara lokal di browser tanpa upload dan tanpa watermark.',
        steps: [
          'Buka alat JPG ke PDF lalu pilih satu atau beberapa foto.',
          'Susun urutan foto dan pilih ukuran halaman A4, Letter, atau Fit.',
          'Atur margin serta orientasi potret atau lanskap.',
          'Ekspor dan unduh PDF rapi secara instan.',
        ],
        comparisonRows: [
          ['Privasi Foto', 'Tetap di perangkat Anda', 'Diunggah ke server pihak ketiga'],
          ['Format Didukung', 'JPG, PNG, dan WebP', 'Sering dibatasi'],
          ['Watermark', 'Bebas watermark', 'Beberapa situs memberi watermark'],
        ],
        faqs: [
          { q: 'Bisakah banyak foto dijadikan satu file PDF?', a: 'Ya, semua foto akan menjadi halaman berurutan dalam satu dokumen PDF.' },
          { q: 'Ukuran kertas apa yang pas untuk cetak di Indonesia?', a: 'Gunakan standar A4.' },
          { q: 'Perlu daftar akun?', a: 'Tidak, langsung pakai gratis.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'Cara Kompres Foto ke 50 KB, 100 KB, atau 200 KB Online Gratis',
        excerpt: 'Kecilkan ukuran foto JPG, PNG, atau WebP agar lolos syarat portal CPNS, beasiswa, dan web.',
        quickAnswer:
          'Buka Kompres Gambar di ToolsFlash, geser kontrol kualitas atau perkecil lebar piksel, lalu pantau ukuran KB secara real-time sebelum mengunduh foto bersih tanpa watermark.',
        steps: [
          'Buka Kompres Gambar dan pilih foto JPG, PNG, atau WebP Anda.',
          'Atur kualitas antara 60%–80% sambil melihat ukuran KB langsung.',
          'Jika masih di atas 50 KB, kurangi lebar maksimum ke sekitar 700 px.',
          'Unduh foto siap unggah untuk formulir pendaftaran.',
        ],
        comparisonRows: [
          ['Keamanan Pasfoto', '100% lokal di HTML5 Canvas', 'Diunggah ke cloud'],
          ['Pratinjau KB', 'Akurat secara langsung', 'Baru terlihat setelah unduh'],
          ['Biaya', 'Gratis tanpa batas', 'Kuota terbatas'],
        ],
        faqs: [
          { q: 'Bagaimana mengecilkan foto 2 MB jadi di bawah 50 KB?', a: 'Kombinasikan lebar ~700 px dan kualitas JPG sekitar 70% agar tetap tajam dan ringan.' },
          { q: 'Format mana yang ukurannya paling kecil?', a: 'WebP dan JPG jauh lebih kecil dibanding PNG untuk foto.' },
          { q: 'Apakah pasfoto saya tersimpan di server?', a: 'Tidak pernah. Semua berjalan lokal di browser Anda.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'Cara Ubah Video MP4 ke Audio MP3 Gratis Lokal di Browser',
        excerpt: 'Ekstrak audio MP3 jernih (128–320 kbps) dari video MP4 memakai FFmpeg WebAssembly tanpa upload.',
        quickAnswer:
          'Buka alat MP4 ke MP3 di ToolsFlash, pilih video MP4 Anda, tentukan bitrate 192 kbps atau 320 kbps, dan ekstrak MP3 secara lokal memakai FFmpeg WebAssembly tanpa mengunggah video.',
        steps: [
          'Buka alat MP4 ke MP3 lalu pilih file video dari perangkat.',
          'Pilih bitrate: 128 kbps (suara), 192 kbps (standar), atau 320 kbps (musik jernih).',
          'Mulai ekstraksi lokal dengan FFmpeg WebAssembly.',
          'Unduh file audio MP3 bersih tanpa menunggu upload.',
        ],
        comparisonRows: [
          ['Upload Video', 'Nol upload (lokal WASM)', 'Mengunggah seluruh video'],
          ['Kualitas 320 kbps', 'Gratis sepenuhnya', 'Sering berbayar'],
          ['Privasi', 'Video tetap di perangkat', 'Disimpan sementara di server'],
        ],
        faqs: [
          { q: 'Bitrate MP3 mana yang sebaiknya dipilih?', a: '128 kbps cocok untuk rekaman suara/kuliah; 192 atau 320 kbps untuk musik.' },
          { q: 'Berapa batas ukuran video yang disarankan?', a: 'Maksimal 200 MB di laptop/PC dan 50 MB di HP agar memori tetap lancar.' },
          { q: 'Apakah audio terpotong?', a: 'Tidak, seluruh durasi audio diekstrak utuh.' },
        ],
      },
    },
  },

  fr: {
    stepsHeading: 'Étapes rapides dans votre navigateur',
    comparisonHeading: 'Comparatif : Navigateur local vs. Serveurs cloud',
    comparisonHeaders: ['Critère', 'ToolsFlash (Local)', 'Sites Cloud'],
    privacyHeading: 'Confidentialité et limites réelles du navigateur',
    privacyBody:
      'Tout s’exécute localement dans la mémoire de votre navigateur via pdf-lib, PDF.js, HTML5 Canvas ou FFmpeg WebAssembly. Vos fichiers ne sont jamais envoyés sur nos serveurs ; sur mobile, restez sous 100 Mo par lot.',
    guides: {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'Comment compresser un PDF sans perte de qualité gratuitement (Sans upload)',
        excerpt: 'Réduisez vos PDF sous 2 Mo en gardant un texte net directement dans votre navigateur.',
        quickAnswer:
          'Pour compresser un PDF sans flouter le texte, ouvrez Compresser PDF sur ToolsFlash et choisissez Structure sans perte pour un PDF natif ou Équilibré (150 DPI) pour un scan — 100% en local.',
        steps: [
          'Ouvrez Compresser PDF sur ToolsFlash et déposez votre fichier.',
          'Choisissez Structure sans perte pour le texte vectoriel, ou Équilibré (150 DPI) pour les scans.',
          'Lancez la compression locale et vérifiez le gain de poids en direct.',
          'Téléchargez votre PDF allégé sans filigrane.',
        ],
        comparisonRows: [
          ['Confidentialité', '100% local dans le navigateur', 'Envoyé vers un serveur distant'],
          ['Limites & compte', 'Gratuit et sans inscription', 'Quotas ou compte requis'],
          ['Modes de compression', '3 modes gratuits', 'Compression forte souvent payante'],
        ],
        faqs: [
          { q: 'Comment passer un PDF sous 2 Mo en restant lisible ?', a: 'Le mode Équilibré (150 DPI) réduit les scans de 40% à 70% tout en gardant un texte propre.' },
          { q: 'Mes documents administratifs sont-ils envoyés en ligne ?', a: 'Non, tout se déroule localement dans votre onglet.' },
          { q: 'Cela fonctionne-t-il sur smartphone ?', a: 'Oui, sur Chrome et Safari sans installer d’application.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'Comment fusionner plusieurs PDF gratuitement et en toute confidentialité',
        excerpt: 'Assemblez et réorganisez vos fichiers PDF en un seul document sans envoi vers le cloud.',
        quickAnswer:
          'Utilisez Fusionner PDF sur ToolsFlash : sélectionnez vos documents, glissez-les dans le bon ordre et assemblez-les localement au niveau des objets via pdf-lib sans filigrane.',
        steps: [
          'Ouvrez Fusionner PDF sur ToolsFlash et sélectionnez deux fichiers ou plus.',
          'Réorganisez l’ordre des documents par glisser-déposer.',
          'Cliquez sur Fusionner pour créer le PDF localement en quelques secondes.',
          'Téléchargez le document combiné sans filigrane.',
        ],
        comparisonRows: [
          ['Sécurité', 'Zéro envoi serveur', 'Stockage temporaire distant'],
          ['Qualité', '100% d’origine sans perte', 'Recompression fréquente'],
          ['Tarif', 'Gratuit sans filigrane', 'Limites de fichiers'],
        ],
        faqs: [
          { q: 'La fusion baisse-t-elle la qualité des pages ?', a: 'Non, les objets PDF originaux sont assemblés tels quels.' },
          { q: 'Combien de fichiers puis-je fusionner ?', a: 'Aucune limite artificielle ; restez sous 100 Mo par lot sur mobile.' },
          { q: 'Puis-je changer l’ordre avant l’export ?', a: 'Oui, déplacez chaque fichier avant de cliquer sur fusionner.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'Comment convertir JPG et PNG en PDF gratuitement sans envoi serveur',
        excerpt: 'Transformez photos, justificatifs et notes en un PDF A4 propre directement sur votre appareil.',
        quickAnswer:
          'Ouvrez JPG en PDF sur ToolsFlash, importez vos photos JPG, PNG ou WebP, sélectionnez le format A4 ou Lettre et générez votre PDF localement sans upload ni filigrane.',
        steps: [
          'Ouvrez JPG en PDF et ajoutez une ou plusieurs images.',
          'Triez les photos et choisissez le format A4, Lettre ou Ajusté.',
          'Réglez les marges et l’orientation portrait ou paysage.',
          'Exportez et téléchargez votre PDF immédiatement.',
        ],
        comparisonRows: [
          ['Confidentialité photo', 'Reste sur votre appareil', 'Envoyé à des serveurs tiers'],
          ['Formats acceptés', 'JPG, PNG et WebP', 'Lots souvent limités'],
          ['Filigrane', 'Aucun filigrane', 'Présent sur certains sites'],
        ],
        faqs: [
          { q: 'Puis-je réunir plusieurs photos dans un seul PDF ?', a: 'Oui, chaque image devient une page ordonnée du PDF.' },
          { q: 'Quel format choisir pour imprimer en Europe ?', a: 'Le format standard A4 est recommandé.' },
          { q: 'Faut-il créer un compte ?', a: 'Non, accès immédiat et gratuit.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'Comment compresser une image à 50 Ko, 100 Ko ou 200 Ko gratuitement',
        excerpt: 'Réduisez le poids de vos photos JPG, PNG et WebP pour démarches en ligne et sites web.',
        quickAnswer:
          'Ouvrez Compresser Image sur ToolsFlash, ajustez la qualité ou la largeur en pixels et contrôlez le poids exact en Ko en direct avant de télécharger.',
        steps: [
          'Ouvrez Compresser Image et sélectionnez votre photo JPG, PNG ou WebP.',
          'Réglez la qualité entre 60% et 80% en observant le poids en Ko en temps réel.',
          'Si elle dépasse encore 50 Ko, réduisez la largeur à environ 700 px.',
          'Téléchargez votre photo optimisée sans filigrane.',
        ],
        comparisonRows: [
          ['Photos d’identité', '100% local sur HTML5 Canvas', 'Upload vers le cloud'],
          ['Aperçu en Ko', 'Précis en direct', 'Visible après téléchargement'],
          ['Coût', 'Gratuit et illimité', 'Quotas journaliers'],
        ],
        faqs: [
          { q: 'Comment passer une photo de 2 Mo sous 50 Ko ?', a: 'Réduisez la largeur autour de 700 px avec une qualité JPG proche de 70%.' },
          { q: 'Quel format est le plus léger ?', a: 'WebP et JPG sont bien plus légers que PNG pour les photos.' },
          { q: 'Mes photos sont-elles conservées ?', a: 'Jamais, tout s’exécute dans votre navigateur.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'Comment convertir une vidéo MP4 en MP3 gratuitement dans le navigateur',
        excerpt: 'Extrayez un audio MP3 propre (128–320 kbps) de vos vidéos MP4 localement avec FFmpeg WebAssembly.',
        quickAnswer:
          'Ouvrez MP4 en MP3 sur ToolsFlash, choisissez votre vidéo, sélectionnez 192 ou 320 kbps et extrayez la piste MP3 localement grâce à FFmpeg WebAssembly sans téléversement.',
        steps: [
          'Ouvrez MP4 en MP3 et chargez votre vidéo depuis votre appareil.',
          'Sélectionnez le débit : 128 kbps (voix), 192 kbps (standard) ou 320 kbps (haute fidélité).',
          'Lancez l’extraction locale via FFmpeg WebAssembly.',
          'Téléchargez votre fichier MP3 sans attente d’upload.',
        ],
        comparisonRows: [
          ['Envoi de la vidéo', 'Zéro upload (local WASM)', 'Envoi complet de la vidéo'],
          ['Qualité 320 kbps', 'Entièrement gratuite', 'Souvent payante'],
          ['Confidentialité', 'Vidéo conservée en local', 'Stockage serveur temporaire'],
        ],
        faqs: [
          { q: 'Quel débit MP3 choisir ?', a: '128 kbps suffit pour cours et podcasts ; 192 ou 320 kbps pour la musique.' },
          { q: 'Quelle taille maximale recommandez-vous ?', a: 'Jusqu’à 200 Mo sur ordinateur et 50 Mo sur mobile.' },
          { q: 'La piste audio est-elle complète ?', a: 'Oui, extraite intégralement et sans filigrane.' },
        ],
      },
    },
  },
  ...BLOG_COPY_WAVE2,
};

export function getLocalizedFlagshipBlog(
  slug: string,
  locale: NonDefaultLocale
): LocalizedBlogGuide | null {
  if (!isFlagshipLocalizedBlog(slug)) return null;
  const meta = GUIDE_META[slug];
  const pack = BLOG_COPY[locale];
  const copy = pack.guides[slug];
  if (!copy) return null;

  return {
    slug,
    locale,
    title: copy.title,
    seoTitle: `${copy.title.slice(0, 56)} | ToolsFlash`,
    seoDescription: copy.excerpt.slice(0, 155),
    excerpt: copy.excerpt,
    coverImage: meta.coverImage,
    relatedToolSlug: meta.relatedToolSlug,
    relatedToolCategoryUrl: meta.relatedToolCategoryUrl,
    publishDate: meta.publishDate,
    readingTimeMinutes: meta.readingTimeMinutes,
    quickAnswer: copy.quickAnswer,
    stepsHeading: pack.stepsHeading,
    steps: copy.steps,
    comparisonHeading: pack.comparisonHeading,
    comparisonHeaders: pack.comparisonHeaders,
    comparisonRows: copy.comparisonRows,
    privacyHeading: pack.privacyHeading,
    privacyBody: pack.privacyBody,
    faqs: copy.faqs,
  };
}

export function getLocalizedFlagshipBlogsForLocale(locale: NonDefaultLocale): LocalizedBlogGuide[] {
  return FLAGSHIP_BLOG_SLUGS.map((slug) => getLocalizedFlagshipBlog(slug, locale)).filter(
    (g): g is LocalizedBlogGuide => Boolean(g)
  );
}

export function getAllLocalizedFlagshipBlogs(): LocalizedBlogGuide[] {
  const all: LocalizedBlogGuide[] = [];
  for (const locale of NON_DEFAULT_LOCALES) {
    all.push(...getLocalizedFlagshipBlogsForLocale(locale));
  }
  return all;
}

/**
 * Returns only the 50 indexable flagship localized blog guides (5 guides × 10 core indexed locales)
 * included in /sitemap-i18n.xml to keep domain indexation lean and Scaled-Content-Abuse-free.
 */
export function getIndexedLocalizedFlagshipBlogs(): LocalizedBlogGuide[] {
  const indexed: LocalizedBlogGuide[] = [];
  for (const locale of INDEXED_NON_DEFAULT_LOCALES) {
    indexed.push(...getLocalizedFlagshipBlogsForLocale(locale));
  }
  return indexed;
}

/**
 * Returns bidirectional 11-language hreflang alternates (en + 10 core indexed locales)
 * for flagship localized blogs, or empty array for English-only blog slugs.
 */
export function getBlogAlternates(slug: string): HreflangAlternate[] {
  if (!isFlagshipLocalizedBlog(slug)) return [];
  return buildPageAlternates(`/blog/${slug}`, INDEXED_LOCALES);
}

export function getLocalizedBlogCategoryLabel(locale: NonDefaultLocale): string {
  return LOCALE_META[locale].labels.navBlog;
}
