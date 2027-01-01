import type { ToolCategory, ToolConfig } from '@/lib/tool-types';
import {
  INDEXED_NON_DEFAULT_LOCALES,
  LOCALE_META,
  type NonDefaultLocale,
} from './locales';
import { getLocalizedToolSummary } from './tool-catalog';
import { WORKFLOW_PACKS_WAVE2 } from './flagship-tools-wave2';

/**
 * Top 15 highest-traffic global utilities across all 20 non-English locales
 * (= 300 indexable localized tool pages in /sitemap-i18n.xml with full 21-language hreflang).
 * All remaining 42 tools are also live and usable in all 20 languages for visitors,
 * while staying `noindex, follow` to protect crawl budget and avoid Scaled Content Abuse.
 */
export const TIER1_FLAGSHIP_TOOL_SLUGS = [
  'merge-pdf',
  'compress-pdf',
  'jpg-to-pdf',
  'pdf-to-word',
  'pdf-to-jpg',
  'split-pdf',
  'compress-image',
  'resize-image',
  'crop-image',
  'background-remover',
  'mp4-to-mp3',
  'ocr-image-to-text',
  'poshan-calculator',
  'chinese-gender-predictor',
  'sun-moon-rising-calculator',
] as const;

const TIER1_SLUG_SET = new Set<string>(TIER1_FLAGSHIP_TOOL_SLUGS);

export function isTier1LocalizedTool(slug: string): boolean {
  return TIER1_SLUG_SET.has(slug);
}

interface NativeToolWorkflowPack {
  privacyBadge: string;
  freeOnlineSuffix: string;
  introTemplate: (name: string, shortDesc: string) => string;
  howToByCategory: Record<ToolCategory, (name: string) => string[]>;
  whyUseByCategory: Record<ToolCategory, (name: string) => string[]>;
  tipsByCategory: Record<ToolCategory, string[]>;
  privacyNoteTemplate: (name: string) => string;
  limitationsByCategory: Record<ToolCategory, string[]>;
  faqBuilder: (name: string, shortDesc: string, category: ToolCategory) => { q: string; a: string }[];
}

const WORKFLOW_PACKS: Record<NonDefaultLocale, NativeToolWorkflowPack> = {
  es: {
    privacyBadge: '100% en tu navegador — cero subidas',
    freeOnlineSuffix: 'Gratis Online',
    introTemplate: (name, desc) =>
      `${name} te permite completar esta tarea directamente en tu navegador sin subir archivos ni registrarte. ${desc}`,
    howToByCategory: {
      pdf: (n) => [
        `Arrastra o selecciona tus archivos PDF en el área de trabajo de ${n}.`,
        'Ajusta el orden, el rango de páginas o el nivel de compresión según tus necesidades.',
        'Inicia el proceso local dentro de tu navegador y verifica la vista previa al instante.',
        'Descarga el documento limpio sin marcas de agua ni límites diarios.',
      ],
      image: (n) => [
        `Sube o arrastra tus fotos JPG, PNG, WebP o HEIC dentro de ${n}.`,
        'Configura calidad, tamaño en píxeles, proporción de recorte o formato de salida.',
        'Comprueba el peso y la nitidez en tiempo real dentro de tu propio dispositivo.',
        'Descarga la imagen optimizada gratis y sin marcas de agua.',
      ],
      video: (n) => [
        `Selecciona un archivo de video o audio desde tu dispositivo en ${n}.`,
        'Elige el formato, bitrate de audio o nivel de compresión deseado.',
        'Ejecuta FFmpeg WebAssembly directamente en la memoria de tu navegador.',
        'Descarga el archivo MP4, MP3 o GIF terminado sin pasar por servidores externos.',
      ],
      text: (n) => [
        `Pega tu texto o carga una imagen/captura en el panel de ${n}.`,
        'Selecciona las opciones de limpieza, formato o idioma OCR que necesites.',
        'Revisa el resultado generado al instante en pantalla.',
        'Copia el texto limpio en un clic o expórtalo directamente.',
      ],
      calculator: (n) => [
        `Introduce los valores o fechas requeridos en el formulario de ${n}.`,
        'Selecciona tus unidades, modo de cálculo o región cuando corresponda.',
        'Consulta al momento el desglose completo con fórmulas verificadas.',
        'Copia o guarda el resumen sin que tus datos salgan del navegador.',
      ],
      developer: (n) => [
        `Pega tu código, JSON, prompt o entrada técnica en ${n}.`,
        'Configura indentación, parámetros de validación o tasas de cálculo.',
        'Inspecciona los diagnósticos, métricas o salida formateada en tiempo real.',
        'Copia o descarga el resultado localmente sin enviar secretos a ningún servidor.',
      ],
      data: (n) => [
        `Arrastra tu archivo CSV o libro Excel (.xlsx) dentro de ${n}.`,
        'Elige la hoja, codificación UTF-8 o el número de filas por archivo.',
        'Procesa la hoja de cálculo localmente mediante SheetJS en segundos.',
        'Descarga tus archivos convertidos o divididos con total privacidad.',
      ],
    },
    whyUseByCategory: {
      pdf: () => [
        'Procesamiento 100% local con pdf-lib y PDF.js: tus contratos y formularios nunca salen de tu equipo.',
        'Sin marcas de agua, sin límites diarios artificiales y sin necesidad de crear cuenta.',
        'Funciona al instante en Windows, Mac, Android y iPhone sin instalar programas.',
      ],
      image: () => [
        'Optimización local con HTML5 Canvas para proteger fotos personales y documentos.',
        'Control exacto de calidad, dimensiones en píxeles y formato JPG, PNG o WebP.',
        'Descarga gratuita sin marcas de agua ni pérdida innecesaria de nitidez.',
      ],
      video: () => [
        'Conversión local con FFmpeg WebAssembly sin esperar largas colas en la nube.',
        'Tus grabaciones privadas y audios permanecen estrictamente en tu dispositivo.',
        'Exportación gratuita y limpia sin marcas de agua ni registro.',
      ],
      text: () => [
        'Tus borradores, notas y capturas permanecen privados dentro de tu navegador.',
        'Resultados instantáneos al escribir o cargar imágenes sin recargar la página.',
        'Gratuito, ligero y compatible con escritorio y móvil.',
      ],
      calculator: () => [
        'Fórmulas precisas verificadas con resultados claros en tiempo real.',
        'Privacidad local: tus datos financieros, de salud o fechas nunca se almacenan.',
        'Interfaz clara en español compatible con cualquier navegador móvil o PC.',
      ],
      developer: () => [
        'Seguro para JSON de producción, prompts de IA y contraseñas: cero registros en servidor.',
        'Salida formateada y lista para copiar o exportar a CSV/JSON en un clic.',
        'Rápido, gratuito y sin extensiones externas.',
      ],
      data: () => [
        'Tus hojas financieras y listas de clientes se procesan en memoria local con SheetJS.',
        'Preserva acentos y caracteres UTF-8 sin romper columnas ni ceros iniciales.',
        'Sin límites de cuenta ni subidas a servidores de terceros.',
      ],
    },
    tipsByCategory: {
      pdf: [
        'Mantén los lotes por debajo de 100 MB en móviles para una conversión fluida.',
        'Conserva siempre una copia original antes de comprimir documentos escaneados.',
        'Revisa el archivo final en tu visor PDF antes de enviarlo a portales oficiales.',
      ],
      image: [
        'Elige WebP o JPG para fotos ligeras en web, y PNG cuando necesites transparencia.',
        'Comprueba el peso final en KB si el portal exige menos de 50 KB o 100 KB.',
        'Para fotos de iPhone, convierte primero de HEIC a JPG antes de editar.',
      ],
      video: [
        'Mantén los clips por debajo de 200 MB para evitar límites de memoria del navegador.',
        'El bitrate de 192 kbps en MP3 ofrece un equilibrio ideal entre peso y fidelidad.',
        'Deja la pestaña abierta mientras FFmpeg WebAssembly termina la codificación.',
      ],
      text: [
        'En OCR, usa capturas bien iluminadas y con texto horizontal para mayor precisión.',
        'Combina el contador de palabras y la limpieza de duplicados antes de publicar.',
        'Borra el área de texto al terminar si usas un equipo compartido.',
      ],
      calculator: [
        'Verifica unidades métricas o imperiales antes de copiar el resultado final.',
        'Guarda o copia el desglose si necesitas comparar varios escenarios.',
        'Recuerda consultar a un especialista para decisiones médicas o financieras críticas.',
      ],
      developer: [
        'Valida siempre el formato estricto antes de pegar payloads en producción.',
        'Usa la opción de copiar en un clic para evitar errores de espacios ocultos.',
        'Todo corre en tu pestaña: puedes usarlo incluso tras desconectar tu red.',
      ],
      data: [
        'Selecciona UTF-8 con BOM si abrirás el CSV directamente en Microsoft Excel.',
        'Conserva la fila de encabezados en cada parte al dividir archivos CSV grandes.',
        'Comprueba el delimitador (coma o punto y coma) antes de importar a tu CRM.',
      ],
    },
    privacyNoteTemplate: (name) =>
      `${name} ejecuta todo el procesamiento localmente dentro de tu navegador web. Tus archivos y datos personales nunca se suben ni se almacenan en los servidores de ToolsFlash.`,
    limitationsByCategory: {
      pdf: [
        'Los PDF cifrados con contraseña requieren desbloqueo previo antes de procesarse.',
        'Archivos mayores de 100 MB pueden tardar más en teléfonos con poca memoria RAM.',
      ],
      image: [
        'Imágenes superiores a 8000 px por lado pueden consumir mucha memoria en móviles antiguos.',
        'La compresión con pérdida (JPG/WebP) reduce detalles finos si bajas demasiado la calidad.',
      ],
      video: [
        'La primera ejecución descarga el núcleo abierto FFmpeg WebAssembly (~30 MB) en caché.',
        'Videos muy largos (>200 MB) se procesan mejor en un programa de escritorio.',
      ],
      text: [
        'En OCR, la letra manuscrita o fondos muy ruidosos pueden reducir la exactitud.',
        'El procesamiento local depende de la memoria disponible en la pestaña del navegador.',
      ],
      calculator: [
        'Los resultados son estimaciones informativas basadas en fórmulas estándar.',
        'No sustituyen asesoría médica, legal o financiera profesional.',
      ],
      developer: [
        'Payloads extremadamente grandes (>10 MB) pueden ralentizar el editor del navegador.',
        'Las estimaciones de tokens y precios API son de referencia y conviene verificar tarifas vigentes.',
      ],
      data: [
        'Libros Excel muy pesados (>50 MB) pueden requerir varios segundos en memoria local.',
        'Los archivos CSV guardan valores planos sin fórmulas ni estilos visuales de Excel.',
      ],
    },
    faqBuilder: (name, desc) => [
      {
        q: `¿Es gratis usar ${name} en ToolsFlash?`,
        a: `Sí. ${name} es 100% gratis, sin registro, sin marcas de agua y sin límite diario de uso.`,
      },
      {
        q: `¿Se suben mis archivos a algún servidor al usar ${name}?`,
        a: `No. Todo funciona de manera local dentro de tu navegador para proteger tus archivos y datos privados.`,
      },
      {
        q: `¿Para qué sirve ${name}?`,
        a: `${desc} Además funciona directamente desde móvil o computadora sin instalar programas.`,
      },
      {
        q: `¿Funciona ${name} en Android, iPhone, Windows y Mac?`,
        a: 'Sí, es compatible con Chrome, Safari, Edge y Firefox en computadoras y celulares.',
      },
    ],
  },

  zh: {
    privacyBadge: '100% 浏览器本地处理 · 零上传',
    freeOnlineSuffix: '免费在线',
    introTemplate: (name, desc) =>
      `${name} 在您的浏览器本地即时运行，无需上传文件至云端，也无需注册账号。${desc}`,
    howToByCategory: {
      pdf: (n) => [
        `将 PDF 文件拖入或选择上传到 ${n} 的本地工作区。`,
        '按需调整页面顺序、页码范围或压缩清晰度模式。',
        '点击开始处理，所有运算在您的浏览器内存瞬间完成。',
        '一键下载高清无水印结果文件，全程零上传。',
      ],
      image: (n) => [
        `在 ${n} 中选择或拖入您的 JPG、PNG、WebP 或 HEIC 照片。`,
        '设置目标大小、像素宽高、裁剪比例或输出格式。',
        '实时预览压缩前后画质与文件体积变化。',
        '立即保存无水印优化图片到您的设备。',
      ],
      video: (n) => [
        `在 ${n} 中选择本地视频或音频文件。`,
        '选择输出格式、MP3 比特率或压缩质量预设。',
        '通过内置本地 FFmpeg WebAssembly 引擎直接转换。',
        '处理完成后立刻下载文件，无需等待云端排队。',
      ],
      text: (n) => [
        `在 ${n} 输入框中粘贴文本或拖入待识别截图。`,
        '按需切换大小写、去重、对比或 OCR 语言选项。',
        '实时查看处理结果与统计指标。',
        '一键复制或导出干净结果。',
      ],
      calculator: (n) => [
        `在 ${n} 中输入您的日期、数值或基础参数。`,
        '按需选择公制/英制单位、时区或计算模式。',
        '即时查看精确结果、详细公式或评级说明。',
        '一键复制摘要，个人数据绝不离开设备。',
      ],
      developer: (n) => [
        `将 JSON、正则表达式、提示词或数据粘贴到 ${n}。`,
        '调整缩进、模型价格或编码解码参数。',
        '实时检查语法提示、Token 估算或费用明细。',
        '一键复制结果或导出 CSV/JSON 文件。',
      ],
      data: (n) => [
        `将 CSV 或 Excel (.xlsx) 表格文件拖入 ${n}。`,
        '选择工作表、UTF-8 编码或每个拆分文件的行数。',
        '通过本地 SheetJS 引擎秒级完成格式解析与导出。',
        '安全下载结果文件，业务表格数据绝不外传。',
      ],
    },
    whyUseByCategory: {
      pdf: () => [
        '采用本地 pdf-lib 与 PDF.js 引擎，合同、简历和证件绝不上传第三方服务器。',
        '完全免费、无水印、无每日次数限制，打开网页即用。',
        '完美兼容 Windows、macOS、iPhone 与 Android 浏览器。',
      ],
      image: () => [
        '基于 HTML5 Canvas 本地渲染，个人照片与证件照隐私 100% 受保护。',
        '精准控制像素尺寸、裁剪比例与 JPG/PNG/WebP 画质。',
        '免费导出无水印图片，无需安装 Photoshop 等大型软件。',
      ],
      video: () => [
        '本地 FFmpeg WebAssembly 运行，省去漫长的视频上传等待时间。',
        '私人录屏与音视频文件始终保留在您的本地设备中。',
        '免费导出纯净 MP4、MP3 或 GIF 文件。',
      ],
      text: () => [
        '未公开文稿、代码和截图仅在浏览器本地处理，零数据留存。',
        '实时计算并支持一键复制，提升写作与办公效率。',
        '免登录、轻量流畅，电脑手机通用。',
      ],
      calculator: () => [
        '采用公开验证的标准公式与天文/医学数据表，结果透明可靠。',
        '所有个人生日、体重或财务输入均不上传、不记录。',
        '界面清爽直观，手机和电脑均能轻松操作。',
      ],
      developer: () => [
        '适合生产环境 API 数据、大模型 Prompt 与强密码生成，杜绝服务器日志泄露。',
        '支持一键复制与结构化导出，无缝衔接开发工作流。',
        '免安装插件，即开即用。',
      ],
      data: () => [
        '借助 SheetJS 本地处理财务和客户表格，杜绝敏感数据泄露。',
        '支持 UTF-8 编码导出，避免 Excel 打开中文 CSV 时出现乱码。',
        '免费无注册，大表格也能快速完成。',
      ],
    },
    tipsByCategory: {
      pdf: [
        '为确保手机端流畅运行，建议单次处理的 PDF 总大小控制在 100 MB 以内。',
        '压缩重要扫描件前建议保留原始备份文件。',
        '下载后请先核对页码与排版，再提交至正式申报平台。',
      ],
      image: [
        '网页配图推荐转为 WebP 格式，既省流量又保持高清晰度。',
        '报名系统若要求照片小于 50KB，可微调质量滑块实时观察体积。',
        '苹果手机拍摄的 HEIC 照片可先本地转为 JPG 再上传门户网站。',
      ],
      video: [
        '受浏览器内存限制，建议单个视频文件保持在 200 MB 以内。',
        '提取 MP3 时选择 192 kbps 即可兼顾清脆音质与小巧体积。',
        '转换期间请保持当前标签页处于打开状态。',
      ],
      text: [
        '图片 OCR 识别时，尽量使用文字水平、清晰度高的截图以提升准确率。',
        '处理超长名单时可先去重再排序，方便后续导入表格。',
        '公用电脑使用完毕后点击清空即可彻底释放内存。',
      ],
      calculator: [
        '输入前请确认单位（公制/英制）或时区/夏令时设置。',
        '涉及重大医疗或金融决策时，请以专业机构评估为准。',
        '点击一键复制即可轻松保存或分享计算结果。',
      ],
      developer: [
        '格式化 JSON 前可先排查尾随逗号或单引号等非标准写法。',
        '对比大模型 API 费用时可开启提示词缓存折扣模拟真实线上账单。',
        '所有运算纯前端完成，页面加载后断网亦可使用。',
      ],
      data: [
        '在中文版 Excel 中打开 CSV 时，建议使用带 BOM 的 UTF-8 编码以防乱码。',
        '拆分大型 CSV 时开启“保留表头行”可确保每个分片都能直接导入数据库。',
        '导出前请核对工作表名称与列分隔符。',
      ],
    },
    privacyNoteTemplate: (name) =>
      `${name} 在您的浏览器标签页内 100% 本地执行。ToolsFlash 不会上传、查看或保存您的任何文件、文本或个人数据。`,
    limitationsByCategory: {
      pdf: [
        '带有打开密码的加密 PDF 需先解密后才能合并或压缩。',
        '超过 100 MB 的超大型扫描 PDF 在低内存移动设备上速度可能较慢。',
      ],
      image: [
        '边长超过 8000 像素的超大原图在老旧手机上可能占用较多内存。',
        '过低的有损压缩比例会导致文字边缘出现模糊。',
      ],
      video: [
        '首次使用视频工具需下载约 30 MB 的开源 FFmpeg WASM 核心组件并缓存。',
        '超过 200 MB 的长视频建议使用桌面专业软件处理。',
      ],
      text: [
        '手写体或背景杂乱的图片可能会降低浏览器 OCR 识别准确率。',
        '极长文本的处理速度取决于当前设备的浏览器内存。',
      ],
      calculator: [
        '计算结果仅供日常参考、教育或文化娱乐用途。',
        '不构成医疗诊断、法律或投资理财建议。',
      ],
      developer: [
        '超过 10 MB 的超大 JSON 文本可能导致浏览器输入框响应变慢。',
        'AI 模型官方 API 单价可能随时调整，请以供应商最新定价为准。',
      ],
      data: [
        '超过 50 MB 的大型 Excel 文件在本地解析时需要数秒钟。',
        '纯 CSV 格式仅保留表格文本数据，不含 Excel 公式与单元格样式。',
      ],
    },
    faqBuilder: (name, desc) => [
      {
        q: `在 ToolsFlash 使用${name}收费吗？`,
        a: `完全免费。${name}无需注册账号，无水印，也没有每日使用次数限制。`,
      },
      {
        q: `使用${name}时会把我的文件上传到服务器吗？`,
        a: '绝不会。所有处理都在您的浏览器本地完成，文件不会离开您的设备。',
      },
      {
        q: `${name}有哪些核心功能？`,
        a: `${desc} 支持电脑与手机浏览器直接打开即用。`,
      },
      {
        q: '支持手机和电脑吗？',
        a: '支持 Chrome、Safari、Edge 和 Firefox 等所有主流桌面及移动端浏览器。',
      },
    ],
  },

  hi: {
    privacyBadge: '100% लोकल ब्राउज़र — कोई फाइल अपलोड नहीं',
    freeOnlineSuffix: 'मुफ्त ऑनलाइन',
    introTemplate: (name, desc) =>
      `${name} सीधे आपके ब्राउज़र में बिना फाइल अपलोड किए और बिना लॉगिन तुरंत काम करता है। ${desc}`,
    howToByCategory: {
      pdf: (n) => [
        `${n} के वर्कस्पेस में अपनी PDF फाइलें चुनें या ड्रॉप करें।`,
        'आवश्यकतानुसार पेज क्रम, रेंज या कम्प्रेशन स्तर चुनें।',
        'लोकल प्रोसेसिंग शुरू करें — फाइल आपके डिवाइस पर सेकंडों में तैयार हो जाएगी।',
        'बिना वॉटरमार्क की साफ PDF फाइल तुरंत डाउनलोड करें।',
      ],
      image: (n) => [
        `${n} में अपनी JPG, PNG, WebP या HEIC फोटो चुनें।`,
        'लक्ष्य फाइल साइज़ (जैसे 50KB), पिक्सेल आकार, क्रॉप रेशियो या फॉर्मेट सेट करें।',
        'ब्राउज़र में लाइव प्रीव्यू और बचा हुआ साइज़ तुरंत देखें।',
        'बिना वॉटरमार्क की ऑप्टिमाइज़्ड फोटो तुरंत सेव करें।',
      ],
      video: (n) => [
        `${n} में अपने डिवाइस से वीडियो या ऑडियो फाइल चुनें।`,
        'आउटपुट फॉर्मेट, MP3 बिटरेट या कम्प्रेशन प्रीसेट चुनें।',
        'लोकल FFmpeg WebAssembly से सीधे ब्राउज़र में कन्वर्ट करें।',
        'तैयार MP4, MP3 या GIF फाइल तुरंत डाउनलोड करें।',
      ],
      text: (n) => [
        `${n} में अपना टेक्स्ट पेस्ट करें या स्क्रीनशॉट/इमेज चुनें।`,
        'जरूरी फॉर्मेटिंग, तुलना या OCR भाषा विकल्प चुनें।',
        'ब्राउज़र में तुरंत तैयार परिणाम देखें।',
        'एक क्लिक में टेक्स्ट कॉपी या डाउनलोड करें।',
      ],
      calculator: (n) => [
        `${n} के फॉर्म में अपनी तारीख, संख्या या माप दर्ज करें।`,
        'जरूरत के अनुसार यूनिट या कैलकुलेशन मोड चुनें।',
        'तुरंत सटीक परिणाम और फॉर्मूला विवरण देखें।',
        'एक क्लिक में रिपोर्ट कॉपी करें — कोई डेटा सर्वर पर नहीं जाता।',
      ],
      developer: (n) => [
        `${n} एडिटर में अपना JSON, प्रॉम्प्ट, Regex या डेटा पेस्ट करें।`,
        'इंडेंटेशन, मॉडल रेट या एन्कोडिंग विकल्प सेट करें।',
        'रियल-टाइम आउटपुट और एरर जांच तुरंत देखें।',
        'तैयार आउटपुट कॉपी करें या फाइल डाउनलोड करें।',
      ],
      data: (n) => [
        `${n} में अपनी CSV या Excel (.xlsx) फाइल चुनें।`,
        'शीट, UTF-8 एन्कोडिंग या प्रति फाइल रो संख्या सेट करें।',
        'SheetJS के जरिए ब्राउज़र में तुरंत लोकल कन्वर्ज़न करें।',
        'बिना डेटा लीक के तैयार फाइल डाउनलोड करें।',
      ],
    },
    whyUseByCategory: {
      pdf: () => [
        '100% लोकल ब्राउज़र प्रोसेसिंग — आपके आधार, मार्कशीट और दस्तावेज़ सर्वर पर नहीं जाते।',
        'कोई वॉटरमार्क नहीं, कोई लॉगिन नहीं और कोई दैनिक सीमा नहीं।',
        'मोबाइल और कंप्यूटर दोनों पर बिना सॉफ्टवेयर इंस्टॉल किए तेज चलता है।',
      ],
      image: () => [
        'सरकारी और जॉब फॉर्म की 50KB/100KB सीमा के लिए सटीक लोकल इमेज ऑप्टिमाइज़ेशन।',
        'HTML5 Canvas प्रोसेसिंग से आपकी निजी तस्वीरें सुरक्षित रहती हैं।',
        'मुफ्त, तेज और बिना वॉटरमार्क डाउनलोड।',
      ],
      video: () => [
        'लोकल FFmpeg WebAssembly से बिना वीडियो अपलोड किए MP3 निकालें या फॉर्मेट बदलें।',
        'क्लाउड कतार का इंतज़ार खत्म — प्राइवेट रिकॉर्डिंग सुरक्षित रहती हैं।',
        'मुफ्त और बिना वॉटरमार्क आउटपुट।',
      ],
      text: () => [
        'निबंध, नोट्स और स्क्रीनशॉट पूरी गोपनीयता के साथ लोकल प्रोसेस होते हैं।',
        'तुरंत रिजल्ट और वन-क्लिक कॉपी सुविधा।',
        'बिना किसी लॉगिन के हर डिवाइस पर उपलब्ध।',
      ],
      calculator: () => [
        'प्रमाणित फॉर्मूलों पर आधारित सटीक और तुरंत गणना।',
        'कोई निजी जानकारी सेव या शेयर नहीं की जाती।',
        'मोबाइल और डेस्कटॉप पर साफ व आसान इंटरफेस।',
      ],
      developer: () => [
        'API डेटा, AI प्रॉम्प्ट और पासवर्ड सुरक्षित रूप से ब्राउज़र में ही प्रोसेस होते हैं।',
        'एक क्लिक में कॉपी या CSV/JSON डाउनलोड।',
        'मुफ्त और बिना किसी साइनअप के तुरंत उपयोग।',
      ],
      data: () => [
        'SheetJS से ऑफिस और अकाउंटिंग शीट सुरक्षित रूप से लोकल कन्वर्ट होती हैं।',
        'UTF-8 सपोर्ट से हिन्दी व विशेष अक्षर खराब नहीं होते।',
        'कोई सर्वर अपलोड या फाइल सीमा शुल्क नहीं।',
      ],
    },
    tipsByCategory: {
      pdf: [
        'मोबाइल पर तेज स्पीड के लिए एक बार में 100 MB से कम की PDF फाइलें प्रोसेस करें।',
        'कम्प्रेस करने से पहले हमेशा अपनी मूल PDF की कॉपी सुरक्षित रखें।',
        'पोर्टल पर अपलोड करने से पहले डाउनलोड फाइल एक बार जरूर जांच लें।',
      ],
      image: [
        'वेबसाइट के लिए WebP या JPG चुनें और पारदर्शी लोगो के लिए PNG इस्तेमाल करें।',
        'ऑनलाइन फॉर्म के लिए क्वालिटी स्लाइडर से 50KB से कम साइज़ आसानी से सेट करें।',
        'iPhone की HEIC फोटो को पहले JPG में बदलें।',
      ],
      video: [
        'ब्राउज़र मेमोरी सुरक्षित रखने के लिए 200 MB से छोटे वीडियो चुनें।',
        '192 kbps MP3 संगीत और लेक्चर के लिए बेहतरीन गुणवत्ता देता है।',
        'कन्वर्ज़न पूरा होने तक ब्राउज़र टैब खुला रखें।',
      ],
      text: [
        'बेहतर OCR परिणाम के लिए साफ, रोशन और सीधे टेक्स्ट वाली फोटो चुनें।',
        'बड़ी लिस्ट साफ करने के लिए पहले डुप्लीकेट लाइनें हटाएँ।',
        'पब्लिक कंप्यूटर पर काम के बाद क्लियर बटन दबा दें।',
      ],
      calculator: [
        'सही नतीजे के लिए यूनिट और तारीख की दोबारा जांच कर लें।',
        'स्वास्थ्य या वित्तीय निर्णय के लिए विशेषज्ञ की सलाह जरूर लें।',
        'जरूरत होने पर परिणाम को एक क्लिक में कॉपी कर लें।',
      ],
      developer: [
        'JSON वैलिडेट करते समय कॉमा और डबल कोट्स का ध्यान रखें।',
        'LLM लागत कम करने के लिए प्रॉम्प्ट कैशिंग स्लाइडर का उपयोग करें।',
        'सारी गणना लोकल ब्राउज़र में होती है।',
      ],
      data: [
        'हिन्दी टेक्स्ट वाली CSV फाइल को Excel में खोलने के लिए UTF-8 चुनें।',
        'बड़ी CSV बाँटते समय हर फाइल में हेडर रो शामिल रखें।',
        'निर्यात से पहले शीट का नाम जांच लें।',
      ],
    },
    privacyNoteTemplate: (name) =>
      `${name} पूरी तरह आपके ब्राउज़र के अंदर लोकल चलता है। आपकी कोई भी फाइल या व्यक्तिगत जानकारी ToolsFlash के सर्वर पर अपलोड या सेव नहीं होती।`,
    limitationsByCategory: {
      pdf: [
        'पासवर्ड से लॉक PDF फाइलों को पहले अनलॉक करना आवश्यक है।',
        '100 MB से बड़ी स्कैन PDF पुराने मोबाइल फोन में धीमी चल सकती हैं।',
      ],
      image: [
        '8000 पिक्सेल से बड़ी इमेज पुराने डिवाइस पर ज्यादा RAM ले सकती हैं।',
        'बहुत अधिक कम्प्रेशन से छोटे टेक्स्ट की शार्पनेस कम हो सकती है।',
      ],
      video: [
        'पहली बार उपयोग करने पर ~30 MB का ओपन-सोर्स FFmpeg WASM कैश होता है।',
        '200 MB से बड़े लंबे वीडियो के लिए डेस्कटॉप सॉफ्टवेयर बेहतर रहता है।',
      ],
      text: [
        'हस्तलिखित या धुंधली तस्वीरों में OCR सटीकता कम हो सकती है।',
        'बहुत बड़े टेक्स्ट की स्पीड आपके डिवाइस की मेमोरी पर निर्भर करती है।',
      ],
      calculator: [
        'सभी परिणाम सामान्य जानकारी और संदर्भ के लिए हैं।',
        'यह चिकित्सा, कानूनी या वित्तीय परामर्श का विकल्प नहीं है।',
      ],
      developer: [
        '10 MB से बड़े JSON टेक्स्ट ब्राउज़र एडिटर को धीमा कर सकते हैं।',
        'AI API की कीमतें समय-समय पर बदल सकती हैं, कृपया आधिकारिक दरें जांचें।',
      ],
      data: [
        '50 MB से बड़ी Excel फाइलें लोड होने में कुछ सेकंड ले सकती हैं।',
        'CSV फाइलों में केवल डेटा रहता है, Excel के फॉर्मूले या रंग नहीं।',
      ],
    },
    faqBuilder: (name, desc) => [
      {
        q: `क्या ToolsFlash पर ${name} बिल्कुल मुफ्त है?`,
        a: `हाँ, ${name} 100% मुफ्त है — न कोई लॉगिन चाहिए, न कोई वॉटरमार्क लगता है।`,
      },
      {
        q: `क्या ${name} मेरी फाइलों को सर्वर पर अपलोड करता है?`,
        a: 'नहीं। सारी प्रोसेसिंग सीधे आपके ब्राउज़र में होती है और आपकी फाइलें आपके डिवाइस में ही रहती हैं।',
      },
      {
        q: `${name} से क्या किया जा सकता है?`,
        a: `${desc} आप इसे मोबाइल या कंप्यूटर ब्राउज़र में तुरंत चला सकते हैं।`,
      },
      {
        q: 'क्या यह मोबाइल फोन पर काम करता है?',
        a: 'हाँ, यह Android, iPhone, Windows और Mac के सभी आधुनिक ब्राउज़र में काम करता है।',
      },
    ],
  },

  ar: {
    privacyBadge: '100% داخل المتصفح — بدون رفع ملفات',
    freeOnlineSuffix: 'مجاني أونلاين',
    introTemplate: (name, desc) =>
      `تعمل أداة ${name} مباشرة داخل متصفحك بدون رفع ملفاتك إلى أي خادم وبدون الحاجة للتسجيل. ${desc}`,
    howToByCategory: {
      pdf: (n) => [
        `اسحب أو اختر ملفات PDF داخل مساحة عمل ${n}.`,
        'اضبط ترتيب الصفحات أو النطاق أو مستوى الضغط حسب حاجتك.',
        'ابدأ المعالجة المحلية الفورية داخل متصفحك.',
        'حمّل ملف PDF النظيف فوراً بدون علامة مائية.',
      ],
      image: (n) => [
        `اختر صور JPG أو PNG أو WebP أو HEIC داخل أداة ${n}.`,
        'حدّد الجودة أو أبعاد البكسل أو نسبة القص أو الصيغة المطلوبة.',
        'عاين النتيجة والحجم الجديد مباشرة على جهازك.',
        'حمّل الصورة المحسّنة مجاناً وبدون علامة مائية.',
      ],
      video: (n) => [
        `اختر ملف الفيديو أو الصوت من جهازك في ${n}.`,
        'حدّد الصيغة أو جودة صوت MP3 أو إعداد الضغط المناسب.',
        'تتم المعالجة عبر محرك FFmpeg WebAssembly محلياً في المتصفح.',
        'نزّل ملف MP4 أو MP3 أو GIF فوراً دون انتظار السحابة.',
      ],
      text: (n) => [
        `الصق النص أو اختر صورة لاستخراج النص داخل ${n}.`,
        'اضبط خيارات التنسيق أو المقارنة أو لغة OCR.',
        'اطّلع على النتيجة الفورية على الشاشة.',
        'انسخ النتيجة بنقرة واحدة أو صدّرها مباشرة.',
      ],
      calculator: (n) => [
        `أدخل القيم أو التواريخ المطلوبة في نموذج ${n}.`,
        'اختر الوحدات أو نمط الحساب المناسب.',
        'شاهد النتائج التفصيلية والمعادلات فوراً.',
        'انسخ الملخص مع بقاء بياناتك خاصة داخل جهازك.',
      ],
      developer: (n) => [
        `الصق بيانات JSON أو الأوامر أو النمط البرمجي في ${n}.`,
        'عدّل إعدادات التنسيق أو أسعار النماذج أو الترميز.',
        'راجع التشخيص والنتائج لحظياً بدون إرسال أي مفاتيح للخادم.',
        'انسخ الناتج أو حمّله بضغطة زر.',
      ],
      data: (n) => [
        `أضف ملف CSV أو Excel (.xlsx) إلى أداة ${n}.`,
        'اختر الورقة المطلوبة أو ترميز UTF-8 أو عدد الصفوف لكل جزء.',
        'يتم التحويل محلياً باستخدام SheetJS في ثوانٍ.',
        'حمّل الملفات الناتجة بخصوصية كاملة.',
      ],
    },
    whyUseByCategory: {
      pdf: () => [
        'معالجة محلية 100% تحمي مستنداتك الرسمية وعقودك من الرفع للخوادم.',
        'مجاني تماماً بدون علامات مائية أو قيود يومية أو إنشاء حساب.',
        'يعمل بسلاسة على الجوال والكمبيوتر دون تثبيت أي برامج.',
      ],
      image: () => [
        'ضغط وتعديل الصور محلياً عبر HTML5 Canvas مع حماية خصوصية صورك.',
        'تحكم دقيق بالأبعاد ونسب القص وصيغ JPG وPNG وWebP.',
        'تنزيل فوري مجاني بدون علامة مائية.',
      ],
      video: () => [
        'تحويل محلي باستخدام FFmpeg WebAssembly دون انتظار رفع الملفات الكبيرة.',
        'مقاطعك الصوتية والمرئية تبقى على جهازك فقط.',
        'إخراج نظيف ومجاني بالكامل.',
      ],
      text: () => [
        'مسوداتك ونصوصك وصورك تبقى خاصة تماماً داخل المتصفح.',
        'نتائج فورية ونسخ بنقرة واحدة لتوفير الوقت.',
        'خفيف وسريع على جميع الأجهزة.',
      ],
      calculator: () => [
        'معادلات دقيقة وموثوقة تعرض النتائج بشكل فوري وواضح.',
        'لا يتم حفظ أي تواريخ أو أرقام شخصية على خوادم خارجية.',
        'واجهة عربية سهلة بوضوح تام على الجوال والكمبيوتر.',
      ],
      developer: () => [
        'آمن تماماً لبيانات API والأوامر وكلمات المرور مع صفر سجلات خادم.',
        'مخرجات جاهزة للنسخ أو التصدير الفوري.',
        'سريع ومجاني بدون إضافات.',
      ],
      data: () => [
        'يعالج جداول العمل والمالية محلياً عبر SheetJS لحماية سرية البيانات.',
        'يحافظ على الحروف العربية سليمة بترميز UTF-8.',
        'مجاني بالكامل بدون تسجيل.',
      ],
    },
    tipsByCategory: {
      pdf: [
        'لأفضل أداء على الجوال يُنصح بإبقاء حجم الدفعة أقل من 100 ميجابايت.',
        'احتفظ دائماً بنسخة أصلية من المستند قبل ضغط الملفات الممسوحة.',
        'راجع الملف الناتج قبل إرساله إلى البوابات الرسمية.',
      ],
      image: [
        'استخدم WebP أو JPG للويب، وPNG عند الحاجة لخلفية شفافة.',
        'راقب الحجم بالكيلوبايت للوصول بسهولة إلى حدود 50 أو 100 كيلوبايت.',
        'حوّل صور آيفون HEIC إلى JPG أولاً لضمان التوافق.',
      ],
      video: [
        'حافظ على حجم الفيديو أقل من 200 ميجابايت لتفادي قيود ذاكرة المتصفح.',
        'جودة 192 kbps لصوت MP3 تمنحك توازناً ممتازاً بين النقاء والحجم.',
        'أبقِ التبويب مفتوحاً حتى تكتمل عملية التحويل.',
      ],
      text: [
        'لأفضل دقة OCR استخدم صوراً واضحة ذات إضاءة جيدة ونص أفقي.',
        'احذف الأسطر المكررة قبل استيراد القوائم إلى الجداول.',
        'اضغط مسح عند الانتهاء إذا كنت تستخدم جهازاً مشتركاً.',
      ],
      calculator: [
        'تحقق من اختيار الوحدات أو التوقيت الصيفي بدقة قبل نسخ النتيجة.',
        'النتائج استرشادية ولا تغني عن استشارة المختص الطبي أو المالي.',
        'استخدم زر النسخ لحفظ الملخص بسهولة.',
      ],
      developer: [
        'تأكد من صيغة JSON القياسية دون فواصل زائدة في نهاية القوائم.',
        'جرّب شريط التخزين المؤقت (Prompt Cache) لتقدير التوفير الشهري بدقة.',
        'تعمل الأدوات بالكامل في متصفحك دون اتصال بعد التحميل.',
      ],
      data: [
        'استخدم ترميز UTF-8 لفتح الملفات العربية في Excel دون رموز مشوهة.',
        'أبقِ صف العناوين مكرراً عند تقسيم ملفات CSV الكبيرة.',
        'تحقق من الفواصل قبل الاستيراد إلى أنظمة قواعد البيانات.',
      ],
    },
    privacyNoteTemplate: (name) =>
      `تعمل أداة ${name} محلياً بالكامل داخل متصفح الويب الخاص بك. لا يتم رفع أو تخزين أي من ملفاتك أو بياناتك على خوادم ToolsFlash.`,
    limitationsByCategory: {
      pdf: [
        'ملفات PDF المحمية بكلمة مرور تحتاج إلى فك الحماية أولاً.',
        'قد تستغرق الملفات الضخمة (>100 ميجابايت) وقتاً أطول على الهواتف القديمة.',
      ],
      image: [
        'الصور الأكبر من 8000 بكسل قد تستهلك ذاكرة مرتفعة في المتصفح.',
        'تقليل الجودة بشكل مفرط في JPG قد يؤثر على حدة النصوص الدقيقة.',
      ],
      video: [
        'الاستخدام الأول يقوم بتحميل نواة FFmpeg WASM مفتوحة المصدر (~30 ميجابايت).',
        'الفيديوهات الطويلة جداً (>200 ميجابايت) يُفضل تحويلها ببرامج سطح المكتب.',
      ],
      text: [
        'الخط اليدوي أو الخلفيات المشوشة قد تقلل دقة التعرف الضوئي OCR.',
        'تعتمد سرعة النصوص الضخمة جداً على ذاكرة الجهاز.',
      ],
      calculator: [
        'تُقدم النتائج لأغراض معلوماتية وتعليمية عامة فقط.',
        'لا تُعد بديلاً عن الاستشارة الطبية أو القانونية أو المالية المتخصصة.',
      ],
      developer: [
        'ملفات JSON الضخمة جداً (>10 ميجابايت) قد تبطئ محرر المتصفح.',
        'أسعار واجهات الذكاء الاصطناعي مرجعية ويُنصح بمراجعة الأسعار الرسمية.',
      ],
      data: [
        'ملفات Excel الكبيرة (>50 ميجابايت) قد تحتاج لبضع ثوانٍ في الذاكرة المحلية.',
        'صيغة CSV تحفظ القيم النصية فقط دون صيغ أو تنسيقات Excel.',
      ],
    },
    faqBuilder: (name, desc) => [
      {
        q: `هل أداة ${name} مجانية بالكامل؟`,
        a: `نعم، أداة ${name} مجانية 100% بدون تسجيل حساب وبدون علامة مائية أو حدود يومية.`,
      },
      {
        q: `هل يتم رفع ملفاتي عند استخدام ${name}؟`,
        a: 'لا، تتم كل العمليات محلياً داخل متصفحك بحيث تبقى ملفاتك على جهازك فقط.',
      },
      {
        q: `ما الذي تقدمه أداة ${name}؟`,
        a: `${desc} وتعمل مباشرة على الكمبيوتر والجوال دون تثبيت برامج.`,
      },
      {
        q: 'هل تعمل على الهاتف الجوال؟',
        a: 'نعم، تعمل بكفاءة على متصفحات أندرويد وآيفون وويندوز وماك.',
      },
    ],
  },

  pt: {
    privacyBadge: '100% no navegador — zero uploads',
    freeOnlineSuffix: 'Grátis Online',
    introTemplate: (name, desc) =>
      `${name} executa tudo diretamente no seu navegador sem enviar arquivos para servidores e sem cadastro. ${desc}`,
    howToByCategory: {
      pdf: (n) => [
        `Arraste ou selecione seus arquivos PDF na área de ${n}.`,
        'Configure a ordem das páginas, intervalos ou nível de compressão.',
        'Execute o processamento local instantâneo dentro do navegador.',
        'Baixe o documento pronto sem marca d’água e sem limites diários.',
      ],
      image: (n) => [
        `Envie ou arraste suas fotos JPG, PNG, WebP ou HEIC em ${n}.`,
        'Defina qualidade, tamanho em pixels, corte ou formato desejado.',
        'Confira a prévia e o peso final em tempo real no seu aparelho.',
        'Baixe sua imagem otimizada gratuitamente.',
      ],
      video: (n) => [
        `Selecione o arquivo de vídeo ou áudio no dispositivo em ${n}.`,
        'Escolha formato, bitrate de MP3 ou nível de compressão.',
        'Converta localmente com FFmpeg WebAssembly no próprio navegador.',
        'Salve o arquivo MP4, MP3 ou GIF finalizado na hora.',
      ],
      text: (n) => [
        `Cole o texto ou carregue a imagem/captura em ${n}.`,
        'Ajuste as opções de formatação, comparação ou idioma OCR.',
        'Veja o resultado instantaneamente na tela.',
        'Copie com um clique ou baixe o arquivo limpo.',
      ],
      calculator: (n) => [
        `Preencha os valores ou datas solicitadas em ${n}.`,
        'Selecione unidades, modo de cálculo ou região quando aplicável.',
        'Visualize na hora o resultado detalhado com fórmulas.',
        'Copie o resumo com total privacidade no navegador.',
      ],
      developer: (n) => [
        `Cole seu JSON, prompt, regex ou dado técnico em ${n}.`,
        'Escolha indentação, taxas de modelo ou modo de codificação.',
        'Analise diagnósticos, custos e saída formatada em tempo real.',
        'Copie ou exporte o resultado localmente sem logs em servidor.',
      ],
      data: (n) => [
        `Arraste sua planilha CSV ou Excel (.xlsx) para ${n}.`,
        'Defina aba, codificação UTF-8 ou linhas por arquivo dividido.',
        'Processe localmente com SheetJS em poucos segundos.',
        'Baixe os arquivos convertidos sem vazar dados sensíveis.',
      ],
    },
    whyUseByCategory: {
      pdf: () => [
        'Processamento 100% local via pdf-lib e PDF.js: seus contratos nunca deixam seu dispositivo.',
        'Totalmente grátis, sem marca d’água, sem cadastro e sem limite diário.',
        'Funciona perfeitamente no computador, Android e iPhone.',
      ],
      image: () => [
        'Edição e compressão locais via HTML5 Canvas mantendo suas fotos privadas.',
        'Controle preciso de qualidade, dimensões e formato JPG, PNG ou WebP.',
        'Download imediato sem marca d’água.',
      ],
      video: () => [
        'Conversão local com FFmpeg WebAssembly sem filas na nuvem.',
        'Gravações pessoais permanecem estritamente no seu computador ou celular.',
        'Exportação gratuita e limpa.',
      ],
      text: () => [
        'Seus rascunhos e capturas nunca são enviados a servidores externos.',
        'Atualização instantânea e cópia em um clique.',
        'Leve, rápido e sem necessidade de login.',
      ],
      calculator: () => [
        'Fórmulas verificadas com resultados claros e imediatos.',
        'Privacidade total: nenhum dado pessoal é gravado ou transmitido.',
        'Design amigável para celular e desktop.',
      ],
      developer: () => [
        'Seguro para JSON de produção, prompts de IA e senhas sem registro em servidor.',
        'Cópia rápida e exportação em CSV/JSON.',
        'Pronto para uso sem extensões.',
      ],
      data: () => [
        'Planilhas financeiras e bases de clientes ficam 100% no seu navegador com SheetJS.',
        'Codificação UTF-8 preserva acentos e caracteres do português.',
        'Sem assinatura ou limite de uso.',
      ],
    },
    tipsByCategory: {
      pdf: [
        'Mantenha lotes abaixo de 100 MB no celular para máxima fluidez.',
        'Guarde uma cópia original antes de comprimir documentos digitalizados.',
        'Verifique o arquivo baixado antes de anexá-lo em portais oficiais.',
      ],
      image: [
        'Prefira WebP ou JPG para web e PNG quando precisar de fundo transparente.',
        'Ajuste a qualidade para atingir facilmente metas de 50 KB ou 100 KB.',
        'Converta fotos HEIC do iPhone para JPG antes de enviar em cadastros.',
      ],
      video: [
        'Prefira clipes até 200 MB para respeitar a memória do navegador.',
        '192 kbps em MP3 oferece ótimo equilíbrio entre fidelidade e tamanho.',
        'Mantenha a aba aberta enquanto o FFmpeg conclui a conversão.',
      ],
      text: [
        'Para melhor OCR, use capturas nítidas e com texto alinhado.',
        'Remova linhas duplicadas antes de importar listas em planilhas.',
        'Limpe o campo ao terminar em computadores compartilhados.',
      ],
      calculator: [
        'Confirme unidades métricas ou fuso horário antes de copiar o resultado.',
        'Para decisões médicas ou financeiras críticas, consulte um especialista.',
        'Use o botão copiar para guardar o resumo facilmente.',
      ],
      developer: [
        'Verifique aspas duplas e vírgulas extras em JSON estrito.',
        'Simule cache de prompts para estimar economia real em APIs de IA.',
        'Tudo roda localmente na sua aba do navegador.',
      ],
      data: [
        'Use UTF-8 para abrir CSV no Excel mantendo acentos intactos.',
        'Mantenha a linha de cabeçalho ao dividir arquivos CSV grandes.',
        'Confira o separador antes de importar em bancos de dados.',
      ],
    },
    privacyNoteTemplate: (name) =>
      `${name} realiza todo o processamento localmente dentro do seu navegador. Seus arquivos e informações nunca são enviados ou armazenados nos servidores do ToolsFlash.`,
    limitationsByCategory: {
      pdf: [
        'PDFs protegidos por senha precisam ser desbloqueados antes.',
        'Arquivos acima de 100 MB podem levar mais tempo em celulares com pouca RAM.',
      ],
      image: [
        'Fotos acima de 8000 px podem exigir bastante memória em aparelhos antigos.',
        'Qualidade muito baixa em JPG reduz a nitidez de textos pequenos.',
      ],
      video: [
        'O primeiro uso baixa o núcleo aberto FFmpeg WebAssembly (~30 MB) no cache.',
        'Vídeos muito longos (>200 MB) funcionam melhor em editores desktop.',
      ],
      text: [
        'Texto manuscrito ou imagens borradas podem reduzir a precisão do OCR.',
        'Textos gigantescos dependem da memória disponível na aba.',
      ],
      calculator: [
        'Resultados servem apenas para referência informativa e educacional.',
        'Não substituem aconselhamento médico, jurídico ou financeiro.',
      ],
      developer: [
        'Payloads maiores que 10 MB podem deixar o editor do navegador mais lento.',
        'Tarifas de APIs de IA são valores de referência sujeitos a alterações.',
      ],
      data: [
        'Planilhas Excel acima de 50 MB podem levar alguns segundos para abrir.',
        'Arquivos CSV armazenam apenas dados puros, sem fórmulas nem cores.',
      ],
    },
    faqBuilder: (name, desc) => [
      {
        q: `O ${name} é totalmente gratuito?`,
        a: `Sim. O ${name} é 100% grátis, sem cadastro, sem marca d’água e sem limite diário.`,
      },
      {
        q: `Meus arquivos são enviados para um servidor ao usar ${name}?`,
        a: 'Não. Todo o processamento acontece localmente no seu navegador.',
      },
      {
        q: `O que posso fazer com ${name}?`,
        a: `${desc} Funciona direto no navegador do computador ou celular.`,
      },
      {
        q: 'Funciona no celular Android e iPhone?',
        a: 'Sim, compatível com Chrome, Safari, Edge e Firefox sem baixar aplicativos.',
      },
    ],
  },

  ur: {
    privacyBadge: '100% لوکل براؤزر — کوئی فائل اپ لوڈ نہیں',
    freeOnlineSuffix: 'مفت آن لائن',
    introTemplate: (name, desc) =>
      `${name} براہِ راست آپ کے براؤزر میں بغیر فائل اپ لوڈ کیے اور بغیر لاگ ان فوری کام کرتا ہے۔ ${desc}`,
    howToByCategory: {
      pdf: (n) => [
        `${n} میں اپنی PDF فائلیں منتخب کریں یا ڈراپ کریں۔`,
        'ضرورت کے مطابق صفحات کی ترتیب یا کمپریشن لیول منتخب کریں۔',
        'براؤزر میں فوری مقامی پروسیسنگ شروع کریں۔',
        'بغیر واٹر مارک کے صاف PDF فائل فوراً ڈاؤن لوڈ کریں۔',
      ],
      image: (n) => [
        `${n} میں اپنی JPG، PNG، WebP یا HEIC تصویر شامل کریں۔`,
        'کوالٹی، پکسل سائز، کراپ یا مطلوبہ فارمیٹ سیٹ کریں۔',
        'اپنے ڈیوائس پر فوری نتیجہ اور نیا سائز دیکھیں۔',
        'مفت اور صاف تصویر ڈاؤن لوڈ کریں۔',
      ],
      video: (n) => [
        `${n} میں اپنے ڈیوائس سے ویڈیو یا آڈیو فائل منتخب کریں۔`,
        'فارمیٹ، MP3 بٹ ریٹ یا کمپریشن کا انتخاب کریں۔',
        'لوکل FFmpeg WebAssembly کے ذریعے براؤزر میں تبدیل کریں۔',
        'تیار MP4، MP3 یا GIF فائل فوراً محفوظ کریں۔',
      ],
      text: (n) => [
        `${n} میں اپنا متن پیسٹ کریں یا تصویر منتخب کریں۔`,
        'ضروری فارمیٹنگ یا OCR زبان منتخب کریں۔',
        'فوری نتیجہ اسکرین پر دیکھیں۔',
        'ایک کلک میں کاپی یا ڈاؤن لوڈ کریں۔',
      ],
      calculator: (n) => [
        `${n} کے فارم میں مطلوبہ تاریخ یا اعداد درج کریں۔`,
        'ضرورت کے مطابق یونٹ یا طریقہ منتخب کریں۔',
        'فوری درست نتیجہ اور تفصیل دیکھیں۔',
        'بغیر کسی سرور اپ لوڈ کے خلاصہ کاپی کریں۔',
      ],
      developer: (n) => [
        `${n} میں اپنا JSON، پرامپٹ یا کوڈ پیسٹ کریں۔`,
        'انڈینٹیشن، ماڈل ریٹ یا کوڈنگ آپشنز منتخب کریں۔',
        'لائیو نتیجہ اور ایرر چیکنگ فوری دیکھیں۔',
        'نتیجہ کاپی یا ڈاؤن لوڈ کریں۔',
      ],
      data: (n) => [
        `${n} میں اپنی CSV یا Excel (.xlsx) فائل منتخب کریں۔`,
        'شیٹ، UTF-8 انکوڈنگ یا ہر حصے کی سطریں مقرر کریں۔',
        'SheetJS کے ذریعے براؤزر میں فوری مقامی تبدیلی کریں۔',
        'مکمل رازداری کے ساتھ نتیجہ ڈاؤن لوڈ کریں۔',
      ],
    },
    whyUseByCategory: {
      pdf: () => [
        '100% لوکل پروسیسنگ — آپ کے دستاویزات کسی سرور پر نہیں جاتے۔',
        'مکمل مفت، بغیر واٹر مارک اور بغیر رجسٹریشن۔',
        'موبائل اور کمپیوٹر پر بغیر کسی سافٹ ویئر کے تیز چلتا ہے۔',
      ],
      image: () => [
        'HTML5 Canvas پر مقامی امیج ایڈیٹنگ سے ذاتی تصاویر محفوظ رہتی ہیں۔',
        '50KB اور 100KB فارمز کے لیے درست سائز کنٹرول۔',
        'مفت اور صاف ڈاؤن لوڈ۔',
      ],
      video: () => [
        'لوکل FFmpeg WebAssembly کے ساتھ بغیر اپ لوڈ کیے تیز تبدیلی۔',
        'آپ کی ویڈیوز صرف آپ کے ڈیوائس پر رہتی ہیں۔',
        'مکمل مفت اور واٹر مارک سے پاک۔',
      ],
      text: () => [
        'تحریریں اور اسکرین شاٹس مکمل رازداری سے لوکل پروسیس ہوتے ہیں۔',
        'فوری نتیجہ اور ون کلک کاپی سہولت۔',
        'بغیر لاگ ان ہر ڈیوائس پر دستیاب۔',
      ],
      calculator: () => [
        'مستند فارمولوں پر مبنی درست اور فوری حساب۔',
        'کوئی ذاتی ڈیٹا محفوظ یا شیئر نہیں ہوتا۔',
        'اردو RTL سپورٹ کے ساتھ صاف انٹرفیس۔',
      ],
      developer: () => [
        'API ڈیٹا، پرامپٹس اور پاس ورڈز سرور پر لاگ نہیں ہوتے۔',
        'فوری کاپی اور CSV/JSON ایکسپورٹ۔',
        'بغیر ایکسٹینشن فوری استعمال۔',
      ],
      data: () => [
        'SheetJS کے ساتھ حساس مالی شیٹس لوکل تبدیل ہوتی ہیں۔',
        'UTF-8 سپورٹ سے اردو حروف درست رہتے ہیں۔',
        'مکمل مفت اور بغیر اکاؤنٹ۔',
      ],
    },
    tipsByCategory: {
      pdf: [
        'موبائل پر تیز رفتار کے لیے 100 MB سے کم فائلیں استعمال کریں۔',
        'کمپریس کرنے سے پہلے اصل فائل کی کاپی محفوظ رکھیں۔',
        'اپ لوڈ کرنے سے پہلے تیار شدہ فائل ضرور چیک کریں۔',
      ],
      image: [
        'ویب کے لیے WebP یا JPG اور شفاف پس منظر کے لیے PNG چنیں۔',
        'کوالٹی سلائیڈر سے آسانی سے 50KB سے کم سائز بنائیں۔',
        'آئی فون کی HEIC تصاویر پہلے JPG میں بدلیں۔',
      ],
      video: [
        'براؤزر میموری کے لیے 200 MB سے چھوٹی ویڈیوز استعمال کریں۔',
        '192 kbps MP3 بہترین آواز اور مناسب سائز دیتا ہے۔',
        'تبدیلی مکمل ہونے تک ٹیب کھلا رکھیں۔',
      ],
      text: [
        'بہتر OCR کے لیے صاف اور واضح تصویر استعمال کریں۔',
        'بڑی فہرستوں سے پہلے ڈپلیکیٹ لائنز صاف کریں۔',
        'مشترکہ کمپیوٹر پر کام کے بعد ڈیٹا صاف کر دیں۔',
      ],
      calculator: [
        'نتیجہ کاپی کرنے سے پہلے یونٹس اور تاریخ چیک کر لیں۔',
        'طبی یا مالی فیصلوں کے لیے ماہر سے مشورہ ضرور کریں۔',
        'ایک کلک میں خلاصہ کاپی کریں۔',
      ],
      developer: [
        'JSON میں فالتو کامے اور سنگل کوٹس چیک کریں۔',
        'LLM خرچ بچانے کے لیے پرامپٹ کیشنگ آپشن آزمائیں۔',
        'تمام عمل لوکل براؤزر میں ہوتا ہے۔',
      ],
      data: [
        'اردو متن والی CSV کو Excel میں کھولنے کے لیے UTF-8 منتخب کریں۔',
        'بڑی CSV تقسیم کرتے وقت ہیڈر رو شامل رکھیں۔',
        'ایکسپورٹ سے پہلے شیٹ کا انتخاب چیک کریں۔',
      ],
    },
    privacyNoteTemplate: (name) =>
      `${name} مکمل طور پر آپ کے براؤزر میں لوکل چلتا ہے۔ آپ کی فائلیں یا ذاتی ڈیٹا کبھی ToolsFlash کے سرور پر اپ لوڈ یا محفوظ نہیں ہوتا۔`,
    limitationsByCategory: {
      pdf: [
        'پاس ورڈ والی PDF فائلوں کو پہلے ان لاک کرنا ضروری ہے۔',
        '100 MB سے بڑی فائلیں پرانے موبائل پر سست ہو سکتی ہیں۔',
      ],
      image: [
        '8000 پکسل سے بڑی تصاویر زیادہ RAM استعمال کر سکتی ہیں۔',
        'بہت کم کوالٹی پر باریک تحریر دھندلی ہو سکتی ہے۔',
      ],
      video: [
        'پہلی بار تقریباً 30 MB کا FFmpeg WASM کیش ہوتا ہے۔',
        '200 MB سے بڑی ویڈیوز کے لیے ڈیسک ٹاپ سافٹ ویئر بہتر ہے۔',
      ],
      text: [
        'ہاتھ کی لکھائی یا دھندلی تصویر پر OCR درستگی کم ہو سکتی ہے۔',
        'بہت بڑے متن کی رفتار ڈیوائس کی میموری پر منحصر ہے۔',
      ],
      calculator: [
        'نتائج صرف عمومی معلومات اور رہنمائی کے لیے ہیں۔',
        'یہ طبی، قانونی یا مالی مشورے کا متبادل نہیں۔',
      ],
      developer: [
        '10 MB سے بڑے JSON براؤزر ایڈیٹر کو سست کر سکتے ہیں۔',
        'AI API ریٹس وقت کے ساتھ بدل سکتے ہیں۔',
      ],
      data: [
        '50 MB سے بڑی Excel فائلیں لوڈ ہونے میں چند سیکنڈ لے سکتی ہیں۔',
        'CSV میں صرف ڈیٹا محفوظ ہوتا ہے، فارمولے یا رنگ نہیں۔',
      ],
    },
    faqBuilder: (name, desc) => [
      {
        q: `کیا ToolsFlash پر ${name} بالکل مفت ہے؟`,
        a: `جی ہاں، ${name} مکمل مفت ہے، نہ اکاؤنٹ کی ضرورت ہے اور نہ کوئی واٹر مارک لگتا ہے۔`,
      },
      {
        q: `کیا ${name} میری فائلیں سرور پر اپ لوڈ کرتا ہے؟`,
        a: 'نہیں، تمام پروسیسنگ آپ کے براؤزر میں مقامی طور پر ہوتی ہے۔',
      },
      {
        q: `${name} کس کام آتا ہے؟`,
        a: `${desc} یہ موبائل اور کمپیوٹر دونوں پر فوراً چلتا ہے۔`,
      },
      {
        q: 'کیا یہ موبائل فون پر چلتا ہے؟',
        a: 'جی ہاں، اینڈرائیڈ، آئی فون، ونڈوز اور میک سب پر بغیر ایپ کے چلتا ہے۔',
      },
    ],
  },

  tr: {
    privacyBadge: '%100 Tarayıcıda Yerel — Dosya Yükleme Yok',
    freeOnlineSuffix: 'Ücretsiz Online',
    introTemplate: (name, desc) =>
      `${name}, dosyalarınızı hiçbir sunucuya yüklemeden ve üyelik istemeden doğrudan tarayıcınızda çalışır. ${desc}`,
    howToByCategory: {
      pdf: (n) => [
        `PDF dosyalarınızı ${n} çalışma alanına sürükleyin veya seçin.`,
        'Sayfa sırasını, aralığını veya sıkıştırma seviyesini ayarlayın.',
        'İşlemi cihazınızda yerel olarak anında başlatın.',
        'Filigransız, temiz PDF belgenizi hemen indirin.',
      ],
      image: (n) => [
        `JPG, PNG, WebP veya HEIC fotoğraflarınızı ${n} aracına bırakın.`,
        'Kaliteyi, piksel boyutunu, kırpma oranını veya hedef formatı seçin.',
        'Önizleme ve yeni dosya boyutunu cihazınızda canlı kontrol edin.',
        'Optimize edilmiş görseli ücretsiz ve filigransız indirin.',
      ],
      video: (n) => [
        `${n} içine cihazınızdan video veya ses dosyasını seçin.`,
        'Çıktı formatını, MP3 bit hızını veya sıkıştırma ön ayarını belirleyin.',
        'Yerel FFmpeg WebAssembly motoru ile tarayıcınızda dönüştürün.',
        'Hazır MP4, MP3 veya GIF dosyasını sunucu beklemeden indirin.',
      ],
      text: (n) => [
        `Metninizi yapıştırın veya OCR için görselinizi ${n} alanına yükleyin.`,
        'Biçimlendirme, karşılaştırma veya OCR dil ayarını seçin.',
        'Anında oluşturulan sonucu ekranda inceleyin.',
        'Tek tıkla kopyalayın veya dosya olarak indirin.',
      ],
      calculator: (n) => [
        `${n} formuna gerekli tarih, sayı veya ölçüleri girin.`,
        'Birimleri, hesaplama modunu veya bölge/saat dilimini seçin.',
        'Doğrulanmış formüllerle anlık sonuç detaylarını görün.',
        'Özetinizi verileriniz cihazdan çıkmadan tek tıkla kopyalayın.',
      ],
      developer: (n) => [
        `JSON, prompt, regex veya teknik verinizi ${n} editörüne yapıştırın.`,
        'Girinti, model fiyatı veya kodlama seçeneklerini ayarlayın.',
        'Hata kontrollerini ve canlı çıktıyı tarayıcınızda inceleyin.',
        'Sonucu sunucu kaydı olmadan kopyalayın veya dışa aktarın.',
      ],
      data: (n) => [
        `CSV veya Excel (.xlsx) dosyanızı ${n} içine sürükleyin.`,
        'Sayfa, UTF-8 kodlaması veya parça başına satır sayısını belirleyin.',
        'SheetJS ile tarayıcıda saniyeler içinde yerel dönüştürün.',
        'Tablo dosyalarınızı gizlilik içinde indirin.',
      ],
    },
    whyUseByCategory: {
      pdf: () => [
        'pdf-lib ve PDF.js ile %100 yerel işlem: sözleşme ve belgeleriniz cihazınızdan çıkmaz.',
        'Filigransız, üyeliksiz ve günlük kullanım sınırı olmadan tamamen ücretsiz.',
        'Windows, Mac, Android ve iPhone tarayıcılarında kurulumsuz çalışır.',
      ],
      image: () => [
        'HTML5 Canvas ile yerel sıkıştırma ve kırpma sayesinde özel fotoğraflarınız korunur.',
        '50KB/100KB başvuru limitleri için tam boyut ve kalite kontrolü.',
        'Filigransız ve anında indirme.',
      ],
      video: () => [
        'FFmpeg WebAssembly ile bulut yükleme kuyruğu olmadan hızlı dönüşüm.',
        'Kişisel kayıtlarınız yalnızca kendi cihazınızda işlenir.',
        'Tamamen ücretsiz ve temiz çıktı.',
      ],
      text: () => [
        'Taslaklarınız ve ekran görüntüleriniz asla dış sunuculara gönderilmez.',
        'Anlık analiz ve tek tıkla kopyalama kolaylığı.',
        'Hafif, hızlı ve mobil uyumlu.',
      ],
      calculator: () => [
        'Standart formüllerle doğrulanmış net ve anlık hesaplama sonuçları.',
        'Hiçbir kişisel veri veya doğum tarihi kaydedilmez.',
        'Türkçe, sade ve her ekrana uyumlu arayüz.',
      ],
      developer: () => [
        'Üretim JSON verileri, AI promptları ve şifreler için sunucu kayıtsız güvenlik.',
        'Tek tıkla kopyalama ve CSV/JSON dışa aktarımı.',
        'Eklenti gerektirmeden anında kullanım.',
      ],
      data: () => [
        'SheetJS ile finansal tablolarınız ve müşteri listeleriniz cihazınızda kalır.',
        'UTF-8 desteği Türkçe karakterlerin (ğ, ş, ı, İ, ö, ü, ç) bozulmasını önler.',
        'Üyeliksiz ve tamamen ücretsiz.',
      ],
    },
    tipsByCategory: {
      pdf: [
        'Mobilde akıcı hız için tek seferde 100 MB altındaki PDF dosyalarını işleyin.',
        'Taranmış belgeleri küçültmeden önce orijinal yedeği saklayın.',
        'Resmi başvuruya yüklemeden önce indirilen PDF’yi kontrol edin.',
      ],
      image: [
        'Web için WebP/JPG, şeffaf arka plan için PNG formatını seçin.',
        'Başvuru portalları için kalite kaydırıcısıyla 50 KB altına kolayca inin.',
        'iPhone HEIC fotoğraflarını önce JPG’ye çevirin.',
      ],
      video: [
        'Tarayıcı belleği için 200 MB altındaki kliplerle çalışmanız önerilir.',
        'MP3 için 192 kbps ses netliği ve dosya boyutu açısından idealdir.',
        'Dönüştürme bitene kadar tarayıcı sekmesini açık tutun.',
      ],
      text: [
        'Daha doğru OCR için net, aydınlık ve düz metinli görseller kullanın.',
        'Büyük listeleri içe aktarmadan önce yinelenen satırları temizleyin.',
        'Ortak bilgisayarlarda işiniz bitince metni temizleyin.',
      ],
      calculator: [
        'Sonucu kopyalamadan önce birim ve yaz saati/dilim seçimini kontrol edin.',
        'Kritik tıbbi veya finansal kararlarda mutlaka uzmana danışın.',
        'Özeti tek tıkla kopyalayıp saklayabilirsiniz.',
      ],
      developer: [
        'Katı JSON doğrulamada sondaki fazla virgüllere dikkat edin.',
        'LLM maliyetini düşürmek için Prompt Cache oranını test edin.',
        'Sayfa yüklendikten sonra tüm hesaplamalar çevrimdışı da çalışır.',
      ],
      data: [
        'Excel’de Türkçe harflerin düzgün açılması için UTF-8 kodlamasını seçin.',
        'Büyük CSV bölme işleminde başlık satırını her parçada koruyun.',
        'İçe aktarma öncesi ayırıcı karakteri kontrol edin.',
      ],
    },
    privacyNoteTemplate: (name) =>
      `${name} tüm işlemleri yalnızca tarayıcı sekmenizde yerel olarak yürütür. Dosyalarınız ve kişisel verileriniz ToolsFlash sunucularına asla yüklenmez.`,
    limitationsByCategory: {
      pdf: [
        'Şifre korumalı PDF dosyalarının önce kilidi açılmalıdır.',
        '100 MB üzeri çok büyük taramalar eski telefonlarda yavaşlayabilir.',
      ],
      image: [
        '8000 pikselden büyük görseller eski cihazlarda yüksek bellek kullanabilir.',
        'Aşırı sıkıştırma küçük yazılarda netliği azaltabilir.',
      ],
      video: [
        'İlk kullanımda ~30 MB boyutunda açık kaynak FFmpeg WASM çekirdeği önbelleğe alınır.',
        '200 MB üzeri uzun videolar için masaüstü yazılım daha uygundur.',
      ],
      text: [
        'El yazısı veya bulanık görseller OCR doğruluğunu düşürebilir.',
        'Çok büyük metinlerde hız cihaz belleğine bağlıdır.',
      ],
      calculator: [
        'Sonuçlar genel bilgi ve eğitim amaçlı tahminlerdir.',
        'Tıbbi, hukuki veya profesyonel mali tavsiye yerine geçmez.',
      ],
      developer: [
        '10 MB üzeri dev JSON dosyaları tarayıcı metin kutusunu yavaşlatabilir.',
        'AI API fiyatları referans niteliğindedir; güncel sağlayıcı tarifelerini doğrulayın.',
      ],
      data: [
        '50 MB üzeri Excel çalışma kitapları birkaç saniye sürebilir.',
        'CSV yalnızca ham veriyi saklar; Excel formüllerini ve renklerini içermez.',
      ],
    },
    faqBuilder: (name, desc) => [
      {
        q: `ToolsFlash üzerinde ${name} ücretsiz mi?`,
        a: `Evet, ${name} üyeliksiz, filigransız ve günlük limit olmadan %100 ücretsizdir.`,
      },
      {
        q: `${name} kullanırken dosyalarım sunucuya yükleniyor mu?`,
        a: 'Hayır. Tüm işlemler cihazınızda tarayıcı içinde yerel olarak gerçekleşir.',
      },
      {
        q: `${name} ne işe yarar?`,
        a: `${desc} Kurulum gerektirmeden hem telefon hem bilgisayarda çalışır.`,
      },
      {
        q: 'Telefonda çalışıyor mu?',
        a: 'Evet, Android, iPhone, Windows ve Mac tarayıcılarının tamamında sorunsuz çalışır.',
      },
    ],
  },

  tl: {
    privacyBadge: '100% Lokal sa Browser — Walang Upload',
    freeOnlineSuffix: 'Libre Online',
    introTemplate: (name, desc) =>
      `Direktang gumagana ang ${name} sa loob ng iyong browser nang walang server upload at walang signup. ${desc}`,
    howToByCategory: {
      pdf: (n) => [
        `Piliin o i-drag ang iyong mga PDF file sa workspace ng ${n}.`,
        'Ayusin ang pagkakasunod-sunod ng pahina, page range, o antas ng compression.',
        'Simulan ang lokal na pagproseso sa loob mismo ng iyong browser.',
        'I-download agad ang malinis na PDF nang walang watermark.',
      ],
      image: (n) => [
        `Pumili ng JPG, PNG, WebP, o HEIC na larawan sa ${n}.`,
        'Itakda ang kalidad, pixel size, crop ratio, o format ng output.',
        'Suriin ang live preview at bagong laki ng file sa iyong device.',
        'I-download nang libre at walang watermark.',
      ],
      video: (n) => [
        `Piliin ang video o audio file mula sa iyong device sa ${n}.`,
        'Pumili ng format, MP3 bitrate, o compression preset.',
        'I-convert nang lokal gamit ang FFmpeg WebAssembly sa browser.',
        'I-save agad ang natapos na MP4, MP3, o GIF file.',
      ],
      text: (n) => [
        `I-paste ang teksto o maglagay ng larawan para sa OCR sa ${n}.`,
        'Piliin ang kailangan mong format, comparison, o wika.',
        'Tingnan agad ang resulta sa screen.',
        'Kopyahin sa isang click o i-download ang file.',
      ],
      calculator: (n) => [
        `Ilagay ang kailangang petsa, numero, o sukat sa ${n}.`,
        'Piliin ang tamang unit, mode, o lokasyon kung kinakailangan.',
        'Basahin agad ang tumpak na resulta at formula.',
        'Kopyahin ang buod nang hindi umaalis sa browser ang iyong data.',
      ],
      developer: (n) => [
        `I-paste ang JSON, prompt, regex, o technical data sa ${n}.`,
        'Itakda ang indentation, model rate, o encoding options.',
        'Suriin ang live output at diagnostics nang walang server logging.',
        'Kopyahin o i-export ang resulta agad.',
      ],
      data: (n) => [
        `Ilagay ang iyong CSV o Excel (.xlsx) file sa ${n}.`,
        'Piliin ang sheet, UTF-8 encoding, o bilang ng rows bawat file.',
        'Iproseso nang lokal gamit ang SheetJS sa loob ng ilang segundo.',
        'I-download ang malinis na spreadsheet nang pribado.',
      ],
    },
    whyUseByCategory: {
      pdf: () => [
        '100% lokal gamit ang pdf-lib at PDF.js — hindi lumalabas ng device ang iyong dokumento.',
        'Libreng gamitin, walang watermark, walang signup, at walang daily cap.',
        'Gumagana sa Android, iPhone, Windows, at Mac nang walang app download.',
      ],
      image: () => [
        'Lokal na pag-edit sa HTML5 Canvas para manatiling pribado ang iyong mga litrato.',
        'Eksaktong kontrol sa 50KB/100KB file size at pixel dimensions.',
        'Agarang download nang walang watermark.',
      ],
      video: () => [
        'FFmpeg WebAssembly sa browser — walang mabagal na cloud upload queue.',
        'Mananatiling pribado ang iyong mga video at audio sa device.',
        'Libre at malinis na resulta.',
      ],
      text: () => [
        'Hindi ipinapadala sa server ang iyong mga draft, notes, o screenshot.',
        'Mabilis na resulta at one-click copy.',
        'Gumagana sa cellphone at computer nang walang login.',
      ],
      calculator: () => [
        'Beripikadong mga formula na nagbibigay ng malinaw at agarang sagot.',
        'Walang iniimbak na personal na petsa o numero.',
        'Madaling basahin at gamitin sa mobile.',
      ],
      developer: () => [
        'Ligtas para sa API JSON, AI prompts, at passwords — zero server logs.',
        'May one-click copy at CSV/JSON export.',
        'Mabilis at walang kailangang extension.',
      ],
      data: () => [
        'Pinoproseso ng SheetJS nang lokal ang mga spreadsheet upang iwas data leak.',
        'Pinapanatili ng UTF-8 ang malinis na teksto at numero.',
        'Libre at walang limitasyon sa account.',
      ],
    },
    tipsByCategory: {
      pdf: [
        'Panatilihing mas mababa sa 100 MB bawat batch sa cellphone para mabilis.',
        'Magtago ng orihinal na kopya bago paliitin ang mga scanned PDF.',
        'Suriin ang na-download na PDF bago ipasa sa online portal.',
      ],
      image: [
        'Gamitin ang WebP o JPG para sa web, at PNG kung kailangan ng transparent background.',
        'Ayusin ang quality slider para maabot ang 50 KB o 100 KB limit ng forms.',
        'I-convert muna ang iPhone HEIC photos sa JPG bago i-upload.',
      ],
      video: [
        'Gumamit ng video na mababa sa 200 MB para hindi maubos ang browser memory.',
        'Ang 192 kbps MP3 ay nagbibigay ng malinaw na tunog at magaan na laki.',
        'Huwag isara ang tab habang nagko-convert ang FFmpeg.',
      ],
      text: [
        'Gumamit ng malinaw at tuwid na screenshot para mas tumpak ang OCR.',
        'Alisin muna ang duplicate lines bago i-import ang listahan.',
        'I-clear ang text box pagkatapos kung gumagamit ng public computer.',
      ],
      calculator: [
        'Siguraduhing tama ang unit o timezone bago kopyahin ang resulta.',
        'Para sa medikal o pinansyal na desisyon, kumonsulta sa propesyonal.',
        'Gamitin ang copy button para madaling ma-save ang summary.',
      ],
      developer: [
        'Iwasan ang sobrang kuwit o single quotes sa strict JSON validation.',
        'Subukan ang prompt cache slider para makita ang tipid sa LLM API bill.',
        'Lokal tumatakbo lahat sa loob ng iyong browser tab.',
      ],
      data: [
        'Piliin ang UTF-8 para maayos na mabuksan ang CSV sa Excel.',
        'Isama ang header row sa bawat hati kapag nag-split ng malaking CSV.',
        'Suriin ang delimiter bago i-import sa database.',
      ],
    },
    privacyNoteTemplate: (name) =>
      `Ang ${name} ay tumatakbo nang 100% lokal sa loob ng iyong browser. Hindi kailanman ina-upload o sine-save ang iyong mga file sa server ng ToolsFlash.`,
    limitationsByCategory: {
      pdf: [
        'Kailangan munang i-unlock ang mga password-protected PDF bago iproseso.',
        'Maaaring bumagal ang mga PDF na higit 100 MB sa lumang cellphone.',
      ],
      image: [
        'Ang mga larawang higit 8000 px ay maaaring gumamit ng malaking RAM.',
        'Ang sobrang babang kalidad ay maaaring makalabo ng maliliit na letra.',
      ],
      video: [
        'Sa unang gamit, nagda-download ng ~30 MB open-source FFmpeg WASM core.',
        'Para sa mahahabang video (>200 MB), mas mainam ang desktop app.',
      ],
      text: [
        'Maaaring bumaba ang OCR accuracy sa sulat-kamay o malabong larawan.',
        'Nakadepende sa memory ng device ang bilis sa napakahabang teksto.',
      ],
      calculator: [
        'Para sa pangkalahatang impormasyon at gabay lamang ang mga resulta.',
        'Hindi ito pamalit sa propesyonal na payong medikal, legal, o pinansyal.',
      ],
      developer: [
        'Maaaring bumagal ang editor sa JSON payloads na higit 10 MB.',
        'Reference lamang ang public AI API rates at maaaring magbago.',
      ],
      data: [
        'Ang Excel files na higit 50 MB ay maaaring mangailangan ng ilang segundo.',
        'Purong data lang ang nai-save sa CSV, walang Excel formulas o kulay.',
      ],
    },
    faqBuilder: (name, desc) => [
      {
        q: `Libre ba talagang gamitin ang ${name}?`,
        a: `Oo, 100% libre ang ${name} — walang signup, walang watermark, at walang daily limit.`,
      },
      {
        q: `Ina-upload ba ang file ko kapag ginamit ang ${name}?`,
        a: 'Hindi. Lahat ng pagproseso ay nangyayari nang lokal sa iyong browser.',
      },
      {
        q: `Ano ang magagawa ng ${name}?`,
        a: `${desc} Diretso itong gumagana sa cellphone at computer browser.`,
      },
      {
        q: 'Pwede ba ito sa Android at iPhone?',
        a: 'Oo, gumagana ito nang maayos sa Chrome, Safari, Edge, at Firefox.',
      },
    ],
  },

  id: {
    privacyBadge: '100% Lokal di Browser — Tanpa Upload',
    freeOnlineSuffix: 'Gratis Online',
    introTemplate: (name, desc) =>
      `${name} berjalan langsung di dalam browser Anda tanpa mengunggah file ke server dan tanpa perlu daftar. ${desc}`,
    howToByCategory: {
      pdf: (n) => [
        `Pilih atau seret file PDF Anda ke area kerja ${n}.`,
        'Atur urutan halaman, rentang halaman, atau tingkat kompresi sesuai kebutuhan.',
        'Mulai pemrosesan lokal yang cepat langsung di browser Anda.',
        'Unduh dokumen PDF bersih tanpa watermark secara instan.',
      ],
      image: (n) => [
        `Pilih foto JPG, PNG, WebP, atau HEIC ke dalam ${n}.`,
        'Atur kualitas, ukuran piksel, rasio crop, atau format keluaran.',
        'Lihat pratinjau langsung dan penghematan ukuran di perangkat Anda.',
        'Unduh gambar hasil optimasi secara gratis tanpa watermark.',
      ],
      video: (n) => [
        `Pilih file video atau audio dari perangkat Anda di ${n}.`,
        'Tentukan format, bitrate MP3, atau preset kompresi.',
        'Proses secara lokal menggunakan FFmpeg WebAssembly di browser.',
        'Simpan file MP4, MP3, atau GIF tanpa antrean server.',
      ],
      text: (n) => [
        `Tempel teks atau pilih gambar/screenshot untuk OCR di ${n}.`,
        'Atur opsi pemformatan, perbandingan, atau bahasa OCR.',
        'Lihat hasil instan langsung di layar.',
        'Salin dalam satu klik atau unduh hasilnya.',
      ],
      calculator: (n) => [
        `Masukkan tanggal, angka, atau ukuran yang diperlukan pada ${n}.`,
        'Pilih satuan, mode perhitungan, atau zona waktu bila perlu.',
        'Baca hasil lengkap beserta rumus secara seketika.',
        'Salin ringkasan tanpa data Anda meninggalkan browser.',
      ],
      developer: (n) => [
        `Tempel JSON, prompt, regex, atau data teknis ke ${n}.`,
        'Sesuaikan indentasi, tarif model AI, atau opsi encoding.',
        'Periksa hasil dan diagnostik secara real-time tanpa log server.',
        'Salin atau ekspor hasilnya dalam satu klik.',
      ],
      data: (n) => [
        `Seret file CSV atau Excel (.xlsx) Anda ke ${n}.`,
        'Pilih sheet, encoding UTF-8, atau jumlah baris per bagian.',
        'Konversi secara lokal melalui SheetJS dalam hitungan detik.',
        'Unduh file hasil dengan keamanan data penuh.',
      ],
    },
    whyUseByCategory: {
      pdf: () => [
        'Pemrosesan 100% lokal dengan pdf-lib & PDF.js — dokumen pribadi tidak pernah keluar perangkat.',
        'Sepenuhnya gratis, tanpa watermark, tanpa login, dan tanpa batas harian.',
        'Lancar di Windows, Mac, Android, dan iPhone tanpa instal aplikasi.',
      ],
      image: () => [
        'Kompresi dan crop lokal lewat HTML5 Canvas menjaga privasi foto Anda.',
        'Mudah mencapai target 50KB/100KB untuk portal lamaran kerja dan CPNS.',
        'Unduh cepat tanpa watermark.',
      ],
      video: () => [
        'Konversi lokal via FFmpeg WebAssembly tanpa menunggu antrean unggah cloud.',
        'Rekaman pribadi tetap aman di perangkat Anda sendiri.',
        'Gratis dan hasil bersih.',
      ],
      text: () => [
        'Draf tulisan dan tangkapan layar tetap privat di dalam browser.',
        'Hasil langsung muncul dengan tombol salin cepat.',
        'Ringan dan ramah ponsel.',
      ],
      calculator: () => [
        'Rumus terverifikasi dengan tampilan hasil yang jelas dan cepat.',
        'Tidak ada tanggal lahir atau data keuangan yang disimpan server.',
        'Antarmuka bersih di HP maupun laptop.',
      ],
      developer: () => [
        'Aman untuk payload JSON produksi, prompt AI, dan kata sandi — nol log server.',
        'Salin cepat serta ekspor CSV/JSON.',
        'Langsung pakai tanpa ekstensi.',
      ],
      data: () => [
        'Spreadsheet keuangan diproses lokal lewat SheetJS tanpa risiko kebocoran.',
        'Encoding UTF-8 menjaga karakter tetap rapi saat dibuka di Excel.',
        'Gratis tanpa registrasi.',
      ],
    },
    tipsByCategory: {
      pdf: [
        'Jaga ukuran batch di bawah 100 MB di HP agar pemrosesan tetap lancar.',
        'Simpan salinan asli sebelum mengompres dokumen hasil pindaian.',
        'Periksa hasil PDF sebelum mengunggahnya ke portal resmi.',
      ],
      image: [
        'Pilih WebP atau JPG untuk web, dan PNG jika butuh latar transparan.',
        'Geser kontrol kualitas untuk menyesuaikan target ukuran 50 KB atau 100 KB.',
        'Konversi foto HEIC iPhone ke JPG dulu sebelum diunggah ke formulir.',
      ],
      video: [
        'Gunakan klip di bawah 200 MB agar memori browser tetap lega.',
        'Bitrate 192 kbps MP3 memberi keseimbangan terbaik antara jernih dan ringan.',
        'Biarkan tab tetap terbuka hingga konversi FFmpeg selesai.',
      ],
      text: [
        'Untuk akurasi OCR tertinggi, pakai gambar tajam dengan teks horizontal.',
        'Hapus baris duplikat sebelum mengimpor daftar ke spreadsheet.',
        'Bersihkan kolom teks jika memakai komputer umum.',
      ],
      calculator: [
        'Pastikan satuan dan zona waktu sudah sesuai sebelum menyalin hasil.',
        'Untuk keputusan medis atau finansial penting, konsultasikan ke ahli.',
        'Gunakan tombol salin untuk menyimpan ringkasan dengan mudah.',
      ],
      developer: [
        'Periksa koma berlebih atau tanda kutip tunggal saat validasi JSON ketat.',
        'Gunakan penggeser Prompt Cache untuk melihat penghematan biaya API LLM.',
        'Semua berjalan lokal di browser bahkan saat offline setelah dimuat.',
      ],
      data: [
        'Pilih UTF-8 agar file CSV terbaca rapi di Microsoft Excel.',
        'Pertahankan baris header di setiap file saat memecah CSV besar.',
        'Cek pemisah kolom sebelum impor ke database.',
      ],
    },
    privacyNoteTemplate: (name) =>
      `${name} menjalankan seluruh proses secara lokal di dalam tab browser Anda. File maupun data pribadi Anda tidak pernah diunggah atau disimpan di server ToolsFlash.`,
    limitationsByCategory: {
      pdf: [
        'PDF yang dilindungi kata sandi harus dibuka kuncinya terlebih dahulu.',
        'File pindaian di atas 100 MB bisa sedikit lebih lambat di ponsel lama.',
      ],
      image: [
        'Gambar di atas 8000 px dapat memakai RAM tinggi pada perangkat lama.',
        'Kualitas JPG terlalu rendah bisa mengurangi ketajaman teks kecil.',
      ],
      video: [
        'Penggunaan pertama mengunduh inti open-source FFmpeg WASM (~30 MB) ke cache.',
        'Video sangat panjang (>200 MB) lebih ideal diproses di aplikasi desktop.',
      ],
      text: [
        'Tulisan tangan atau foto buram dapat menurunkan akurasi OCR.',
        'Kecepatan teks sangat besar bergantung pada memori perangkat.',
      ],
      calculator: [
        'Hasil perhitungan bersifat informatif dan edukatif.',
        'Bukan pengganti nasihat medis, hukum, atau keuangan profesional.',
      ],
      developer: [
        'Payload JSON di atas 10 MB dapat memperlambat editor browser.',
        'Tarif API AI adalah harga referensi dan dapat berubah sewaktu-waktu.',
      ],
      data: [
        'File Excel di atas 50 MB membutuhkan beberapa detik untuk diproses lokal.',
        'Format CSV hanya menyimpan data mentah tanpa rumus atau warna Excel.',
      ],
    },
    faqBuilder: (name, desc) => [
      {
        q: `Apakah ${name} di ToolsFlash benar-benar gratis?`,
        a: `Ya, ${name} 100% gratis tanpa daftar, tanpa watermark, dan tanpa batas harian.`,
      },
      {
        q: `Apakah file saya diunggah ke server saat memakai ${name}?`,
        a: 'Tidak. Semua proses berlangsung secara lokal di browser sehingga file tetap di perangkat Anda.',
      },
      {
        q: `Apa kegunaan ${name}?`,
        a: `${desc} Bisa langsung dipakai di HP maupun laptop tanpa instal aplikasi.`,
      },
      {
        q: 'Apakah bisa dipakai di HP Android dan iPhone?',
        a: 'Ya, kompatibel penuh dengan Chrome, Safari, Edge, dan Firefox.',
      },
    ],
  },

  fr: {
    privacyBadge: '100% local dans le navigateur — zéro envoi',
    freeOnlineSuffix: 'Gratuit en Ligne',
    introTemplate: (name, desc) =>
      `${name} fonctionne directement dans votre navigateur sans téléverser vos fichiers sur un serveur et sans inscription. ${desc}`,
    howToByCategory: {
      pdf: (n) => [
        `Glissez ou sélectionnez vos fichiers PDF dans l’espace ${n}.`,
        'Réglez l’ordre des pages, la plage ou le niveau de compression.',
        'Lancez le traitement local instantané dans votre navigateur.',
        'Téléchargez le PDF propre sans filigrane ni plafond quotidien.',
      ],
      image: (n) => [
        `Déposez vos photos JPG, PNG, WebP ou HEIC dans ${n}.`,
        'Ajustez la qualité, les pixels exacts, le recadrage ou le format de sortie.',
        'Vérifiez l’aperçu et le poids en direct sur votre appareil.',
        'Téléchargez votre image optimisée gratuitement sans filigrane.',
      ],
      video: (n) => [
        `Sélectionnez un fichier vidéo ou audio local dans ${n}.`,
        'Choisissez le format, le débit MP3 ou le profil de compression.',
        'Convertissez localement grâce au moteur FFmpeg WebAssembly.',
        'Téléchargez votre MP4, MP3 ou GIF sans file d’attente serveur.',
      ],
      text: (n) => [
        `Collez votre texte ou importez une image/capture dans ${n}.`,
        'Choisissez les options de formatage, de comparaison ou de langue OCR.',
        'Consultez immédiatement le résultat affiché à l’écran.',
        'Copiez en un clic ou exportez le résultat propre.',
      ],
      calculator: (n) => [
        `Saisissez les dates, montants ou mesures dans le formulaire ${n}.`,
        'Sélectionnez vos unités, le mode ou le fuseau horaire.',
        'Obtenez instantanément le détail complet et la formule.',
        'Copiez le résumé en gardant vos données strictement locales.',
      ],
      developer: (n) => [
        `Collez votre JSON, prompt, regex ou donnée technique dans ${n}.`,
        'Réglez l’indentation, les tarifs de modèle ou les options d’encodage.',
        'Consultez les diagnostics et la sortie formatée en temps réel.',
        'Copiez ou exportez le résultat sans aucun journal serveur.',
      ],
      data: (n) => [
        `Glissez votre fichier CSV ou classeur Excel (.xlsx) dans ${n}.`,
        'Choisissez la feuille, l’encodage UTF-8 ou le nombre de lignes par lot.',
        'Convertissez localement via SheetJS en quelques secondes.',
        'Téléchargez vos fichiers en toute confidentialité.',
      ],
    },
    whyUseByCategory: {
      pdf: () => [
        'Traitement 100% local avec pdf-lib et PDF.js : vos contrats restent sur votre appareil.',
        'Gratuit, sans filigrane, sans inscription et sans limite journalière.',
        'Fonctionne sur Windows, macOS, Linux, iPhone et Android sans logiciel.',
      ],
      image: () => [
        'Optimisation locale sur HTML5 Canvas protégeant vos photos privées.',
        'Contrôle exact du poids (50 Ko / 100 Ko) et des dimensions en pixels.',
        'Export gratuit et sans filigrane.',
      ],
      video: () => [
        'Moteur FFmpeg WebAssembly local sans attente d’envoi vers le cloud.',
        'Vos vidéos et pistes audio restent strictement sur votre appareil.',
        'Gratuit et sans filigrane.',
      ],
      text: () => [
        'Vos brouillons et captures restent privés dans l’onglet de votre navigateur.',
        'Résultat instantané et copie en un clic.',
        'Léger, rapide et adapté au mobile.',
      ],
      calculator: () => [
        'Formules vérifiées et résultats détaillés en temps réel.',
        'Aucune donnée personnelle n’est enregistrée ni transmise.',
        'Interface claire en français sur ordinateur et smartphone.',
      ],
      developer: () => [
        'Sûr pour vos JSON de production, prompts IA et mots de passe : zéro log serveur.',
        'Copie rapide et export CSV/JSON.',
        'Prêt à l’emploi sans extension.',
      ],
      data: () => [
        'Vos tableurs financiers sont traités localement via SheetJS sans fuite de données.',
        'L’encodage UTF-8 préserve parfaitement les accents français.',
        'Gratuit et sans création de compte.',
      ],
    },
    tipsByCategory: {
      pdf: [
        'Restez sous 100 Mo par lot sur mobile pour une exécution fluide.',
        'Conservez une copie originale avant de compresser un document scanné.',
        'Vérifiez le PDF téléchargé avant un envoi administratif.',
      ],
      image: [
        'Choisissez WebP ou JPG pour le web, et PNG si vous avez besoin de transparence.',
        'Réglez le curseur de qualité pour passer facilement sous 50 Ko ou 100 Ko.',
        'Convertissez d’abord vos photos iPhone HEIC en JPG si besoin.',
      ],
      video: [
        'Privilégiez des clips de moins de 200 Mo pour la mémoire du navigateur.',
        'Un débit MP3 de 192 kbps offre un excellent compromis qualité/poids.',
        'Gardez l’onglet ouvert pendant l’encodage FFmpeg.',
      ],
      text: [
        'Pour l’OCR, utilisez une capture nette et horizontale pour maximiser la précision.',
        'Supprimez les doublons avant d’importer une liste dans un tableur.',
        'Effacez le champ après usage sur un ordinateur partagé.',
      ],
      calculator: [
        'Vérifiez les unités et l’heure d’été avant de copier le résultat.',
        'Consultez un professionnel pour toute décision médicale ou financière importante.',
        'Utilisez le bouton copier pour conserver facilement votre synthèse.',
      ],
      developer: [
        'Vérifiez les virgules finales et guillemets doubles en JSON strict.',
        'Testez le curseur de cache de prompt pour estimer les économies API LLM.',
        'Tout tourne localement dans votre onglet.',
      ],
      data: [
        'Privilégiez UTF-8 pour ouvrir vos CSV dans Excel sans casser les accents.',
        'Conservez la ligne d’en-tête lors du découpage d’un gros CSV.',
        'Vérifiez le séparateur avant import dans un CRM.',
      ],
    },
    privacyNoteTemplate: (name) =>
      `${name} exécute l’ensemble du traitement localement dans votre navigateur. Vos fichiers et données personnelles ne sont jamais téléversés ni stockés sur les serveurs de ToolsFlash.`,
    limitationsByCategory: {
      pdf: [
        'Les PDF protégés par mot de passe doivent être déverrouillés au préalable.',
        'Les fichiers scannés de plus de 100 Mo peuvent être plus lents sur mobile.',
      ],
      image: [
        'Les images dépassant 8000 px peuvent consommer beaucoup de mémoire vive.',
        'Une compression trop forte en JPG réduit la netteté des petits textes.',
      ],
      video: [
        'La première utilisation met en cache le noyau open-source FFmpeg WASM (~30 Mo).',
        'Pour des vidéos longues (>200 Mo), un logiciel bureau reste préférable.',
      ],
      text: [
        'L’écriture manuscrite ou les images floues réduisent la précision OCR.',
        'Les textes très volumineux dépendent de la mémoire de l’appareil.',
      ],
      calculator: [
        'Les résultats sont fournis à titre informatif et éducatif.',
        'Ils ne remplacent pas un avis médical, juridique ou financier.',
      ],
      developer: [
        'Les fichiers JSON de plus de 10 Mo peuvent ralentir la zone de texte.',
        'Les tarifs API IA sont indicatifs et peuvent évoluer chez les fournisseurs.',
      ],
      data: [
        'Les classeurs Excel de plus de 50 Mo demandent quelques secondes en local.',
        'Le format CSV conserve uniquement les valeurs brutes sans formules ni styles.',
      ],
    },
    faqBuilder: (name, desc) => [
      {
        q: `L’outil ${name} est-il vraiment gratuit ?`,
        a: `Oui. ${name} est 100% gratuit, sans compte, sans filigrane et sans limite quotidienne.`,
      },
      {
        q: `Mes fichiers sont-ils envoyés sur un serveur avec ${name} ?`,
        a: 'Non. Tout est exécuté localement dans votre navigateur afin de protéger votre vie privée.',
      },
      {
        q: `À quoi sert ${name} ?`,
        a: `${desc} Il fonctionne directement sur ordinateur et smartphone sans installation.`,
      },
      {
        q: 'Est-ce compatible avec iPhone et Android ?',
        a: 'Oui, il fonctionne sur Chrome, Safari, Edge et Firefox sur tous les appareils.',
      },
    ],
  },
  ...WORKFLOW_PACKS_WAVE2,
};

/**
 * Hand-crafted deep overrides already indexed and ranking in Google Search Console
 * (Poshan Calculator in HI/UR/ES + Chinese Gender Predictor in ES/PT/HI/AR/UR).
 */
const HANDCRAFTED_OVERRIDES: Partial<Record<string, Partial<Record<NonDefaultLocale, Partial<ToolConfig>>>>> = {
  'poshan-calculator': {
    hi: {
      name: 'पोषण कैलकुलेटर और ग्रोथ मॉनिटरिंग टूल',
      privacyBadge: '100% लोकल ब्राउज़र — बच्चे का डेटा सर्वर पर नहीं जाता',
      seoTitle: 'पोषण कैलकुलेटर (Poshan Calculator) — WHO ग्रोथ टूल | ToolsFlash',
      seoDescription:
        'मुफ्त पोषण कैलकुलेटर (0–5 वर्ष): WHO 2006 जेड-स्कोर से बच्चे का अंडरवेट (WAZ), स्टंटिंग (HAZ), SAM/MAM वेस्टिंग (WHZ) और MUAC तुरंत जांचें।',
      h1: 'पोषण कैलकुलेटर और चाइल्ड ग्रोथ मॉनिटरिंग टूल (WHO 2006)',
      intro:
        'पोषण कैलकुलेटर 0 से 60 महीने (0–5 वर्ष) के बच्चों के लिए WHO चाइल्ड ग्रोथ मानकों के अनुसार Weight-for-Age (WAZ), Height-for-Age (HAZ), Weight-for-Height (SAM/MAM), BMI-for-Age और MUAC की जांच आपके ब्राउज़र में तुरंत करता है।',
      faq: [
        {
          q: 'पोषण कैलकुलेटर क्या है और कैसे काम करता है?',
          a: 'पोषण कैलकुलेटर WHO चाइल्ड ग्रोथ स्टैंडर्ड्स और पोषण ट्रैकर श्रेणियों के आधार पर बच्चे की उम्र, वजन और लंबाई से WAZ, HAZ, WHZ और BMI-for-Age जेड-स्कोर निकालता है।',
        },
        {
          q: 'SAM और MAM में क्या अंतर है?',
          a: 'SAM (गंभीर तीव्र कुपोषण) तब होता है जब Weight-for-Height जेड-स्कोर -3 SD से कम या MUAC 11.5 सेमी से कम हो। MAM -3 SD से -2 SD (या MUAC 11.5–12.4 सेमी) के बीच होता है।',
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
    },
    ur: {
      name: 'پوشن کیلکولیٹر اور چائلڈ گروتھ مانیٹر',
      seoTitle: 'پوشن کیلکولیٹر (Poshan Calculator) — WHO گروتھ ٹول | ToolsFlash',
      seoDescription:
        'مفت پوشن کیلکولیٹر اور WHO چائلڈ گروتھ مانیٹرنگ ٹول (0–5 سال): بچے کا وزن، قد، زیڈ اسکور، SAM/MAM اور MUAC براؤزر میں فوری چیک کریں۔',
      h1: 'پوشن کیلکولیٹر اور بچوں کی نشوونما مانیٹرنگ ٹول (WHO 2006)',
    },
    es: {
      name: 'Calculadora de Crecimiento Infantil OMS (Poshan)',
      seoTitle: 'Calculadora de Crecimiento Infantil OMS (Z-Score) | ToolsFlash',
      seoDescription:
        'Calculadora gratuita de crecimiento infantil OMS (0–5 años): puntuación Z de peso/edad, talla/edad, peso/talla (SAM/MAM), IMC y MUAC en tu navegador.',
      h1: 'Calculadora de Crecimiento Infantil OMS y Monitoreo Poshan',
    },
  },
  'chinese-gender-predictor': {
    es: {
      name: 'Calculadora Tabla China de Embarazo 2027',
      seoTitle: 'Tabla China Embarazo 2027: Calculadora Niño o Niña | ToolsFlash',
      seoDescription:
        'Calculadora gratis de Tabla China de Embarazo 2026–2027 con edad lunar china automática, fecha de concepción o parto y tabla interactiva 18–45.',
      h1: 'Calculadora Tabla China de Embarazo 2026–2027 (Niño o Niña)',
    },
    pt: {
      name: 'Calculadora Tabela Chinesa da Gravidez 2027',
      seoTitle: 'Tabela Chinesa 2027: Calculadora Menino ou Menina | ToolsFlash',
      seoDescription:
        'Calculadora grátis da Tabela Chinesa da Gravidez 2026–2027 com idade lunar chinesa automática, data da concepção ou DPP e tabela interativa 18–45.',
      h1: 'Calculadora Tabela Chinesa da Gravidez 2026–2027 (Menino ou Menina)',
    },
    hi: {
      name: 'चाइनीज जेंडर प्रेडिक्टर कैलकुलेटर 2027',
      seoTitle: 'चाइनीज जेंडर कैलेंडर 2027: लूनर एज कैलकुलेटर | ToolsFlash',
      seoDescription:
        'मुफ्त चाइनीज जेंडर प्रेडिक्टर कैलकुलेटर 2026–2027: जन्म तिथि से ऑटोमैटिक चाइनीज लूनर एज, गर्भधारण माह और इंटरैक्टिव 18–45 चार्ट देखें (केवल मनोरंजन)।',
      h1: 'चाइनीज जेंडर प्रेडिक्टर कैलकुलेटर और लूनर चार्ट (2026–2027)',
    },
    ar: {
      name: 'حاسبة الجدول الصيني لمعرفة نوع الجنين 2027',
      seoTitle: 'حاسبة الجدول الصيني للحمل 2027 (ولد أم بنت) | ToolsFlash',
      seoDescription:
        'حاسبة الجدول الصيني 2026–2027 المجانية: حساب العمر القمري الصيني تلقائياً، شهر الحمل القمري والجدول التفاعلي من 18 إلى 45 سنة (للترفيه فقط).',
      h1: 'حاسبة الجدول الصيني للحمل والعمر القمري (2026–2027)',
    },
    ur: {
      name: 'چائنیز جینڈر پریڈکٹر کیلکولیٹر 2027',
      seoTitle: 'چائنیز جینڈر کیلنڈر 2027 — قمری عمر کیلکولیٹر | ToolsFlash',
      seoDescription:
        'مفت چائنیز جینڈر پریڈکٹر کیلکولیٹر 2026–2027: خودکار چائنیز قمری عمر، حمل کا قمری مہینہ اور انٹرایکٹو 18–45 چارٹ (صرف تفریح کے لیے)۔',
      h1: 'چائنیز جینڈر پریڈکٹر کیلکولیٹر اور قمری چارٹ (2026–2027)',
    },
  },
};

function trimText(value: string, maxLen: number): string {
  if (value.length <= maxLen) return value;
  return `${value.slice(0, maxLen - 1).trim()}…`;
}

/**
 * Generates a complete, 100% native-language ToolConfig for ANY live tool in ANY of the 20 non-English locales.
 * Preserves handcrafted GSC-ranking overrides while seamlessly covering all 66 tools.
 */
export function buildLocalizedToolConfig(
  baseConfig: ToolConfig,
  locale: NonDefaultLocale
): ToolConfig {
  const summary = getLocalizedToolSummary(baseConfig, locale);
  const pack = WORKFLOW_PACKS[locale];
  const override = HANDCRAFTED_OVERRIDES[baseConfig.slug]?.[locale];
  const catMeta = LOCALE_META[locale].labels.categories[baseConfig.category];

  const name = override?.name ?? summary.name;
  const shortDescription = override?.shortDescription ?? summary.shortDescription;
  const seoTitle =
    override?.seoTitle ??
    trimText(`${name} — ${pack.freeOnlineSuffix} | ToolsFlash`, 68);
  const seoDescription =
    override?.seoDescription ??
    trimText(`${shortDescription} ${pack.privacyBadge}.`, 158);
  const h1 = override?.h1 ?? `${name} (${pack.freeOnlineSuffix})`;

  return {
    ...baseConfig,
    name,
    shortDescription,
    seoTitle,
    seoDescription,
    h1,
    privacyBadge: override?.privacyBadge ?? pack.privacyBadge,
    intro: override?.intro ?? pack.introTemplate(name, shortDescription),
    howTo: override?.howTo ?? pack.howToByCategory[baseConfig.category](name),
    whyUse: override?.whyUse ?? pack.whyUseByCategory[baseConfig.category](name),
    tips: override?.tips ?? pack.tipsByCategory[baseConfig.category],
    privacyNote: override?.privacyNote ?? pack.privacyNoteTemplate(name),
    limitations: override?.limitations ?? pack.limitationsByCategory[baseConfig.category],
    faq: override?.faq ?? pack.faqBuilder(name, shortDescription, baseConfig.category),
    keywords: override?.keywords ?? [
      name,
      `${name} ${pack.freeOnlineSuffix}`,
      catMeta.name,
      ...baseConfig.keywords.slice(0, 3),
    ],
  };
}

export interface LocalizedToolEntry {
  locale: NonDefaultLocale;
  baseConfig: ToolConfig;
  config: ToolConfig;
}

/**
 * Returns all 150 Tier-1 indexable flagship localized tool entries (15 tools × 10 core indexed locales).
 * Secondary locales remain live for visitors with `noindex, follow` to prevent Scaled Content Abuse.
 */
export function buildTier1LocalizedTools(liveTools: ToolConfig[]): LocalizedToolEntry[] {
  const tier1Bases = liveTools.filter((t) => isTier1LocalizedTool(t.slug));
  const entries: LocalizedToolEntry[] = [];
  for (const baseConfig of tier1Bases) {
    for (const locale of INDEXED_NON_DEFAULT_LOCALES) {
      entries.push({
        locale,
        baseConfig,
        config: buildLocalizedToolConfig(baseConfig, locale),
      });
    }
  }
  return entries;
}
