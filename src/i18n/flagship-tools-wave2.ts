import type { ToolCategory } from '@/lib/tool-types';
import type { Wave2Locale } from './locales-wave2';

export interface NativeToolWorkflowPack {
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

function makePack(opts: {
  privacyBadge: string;
  freeOnlineSuffix: string;
  intro: (n: string, d: string) => string;
  step1: (n: string) => string;
  step2: string;
  step3: string;
  step4: string;
  why1: string;
  why2: string;
  why3: string;
  tip1: string;
  tip2: string;
  tip3: string;
  privacyNote: (n: string) => string;
  lim1: string;
  lim2: string;
  faq1Q: (n: string) => string;
  faq1A: (n: string) => string;
  faq2Q: (n: string) => string;
  faq2A: string;
  faq3Q: (n: string) => string;
  faq3A: (d: string) => string;
  faq4Q: string;
  faq4A: string;
}): NativeToolWorkflowPack {
  const steps = (n: string) => [opts.step1(n), opts.step2, opts.step3, opts.step4];
  const why = () => [opts.why1, opts.why2, opts.why3];
  const tips = [opts.tip1, opts.tip2, opts.tip3];
  const lims = [opts.lim1, opts.lim2];
  return {
    privacyBadge: opts.privacyBadge,
    freeOnlineSuffix: opts.freeOnlineSuffix,
    introTemplate: opts.intro,
    howToByCategory: {
      pdf: steps,
      image: steps,
      video: steps,
      text: steps,
      calculator: steps,
      developer: steps,
      data: steps,
    },
    whyUseByCategory: {
      pdf: why,
      image: why,
      video: why,
      text: why,
      calculator: why,
      developer: why,
      data: why,
    },
    tipsByCategory: {
      pdf: tips,
      image: tips,
      video: tips,
      text: tips,
      calculator: tips,
      developer: tips,
      data: tips,
    },
    privacyNoteTemplate: opts.privacyNote,
    limitationsByCategory: {
      pdf: lims,
      image: lims,
      video: lims,
      text: lims,
      calculator: lims,
      developer: lims,
      data: lims,
    },
    faqBuilder: (n, d) => [
      { q: opts.faq1Q(n), a: opts.faq1A(n) },
      { q: opts.faq2Q(n), a: opts.faq2A },
      { q: opts.faq3Q(n), a: opts.faq3A(d) },
      { q: opts.faq4Q, a: opts.faq4A },
    ],
  };
}

export const WORKFLOW_PACKS_WAVE2: Record<Wave2Locale, NativeToolWorkflowPack> = {
  de: makePack({
    privacyBadge: '100% lokal im Browser — kein Upload',
    freeOnlineSuffix: 'Kostenlos Online',
    intro: (n, d) => `${n} läuft direkt in deinem Browser ohne Server-Upload und ohne Anmeldung. ${d}`,
    step1: (n) => `Wähle deine Datei oder gib deine Daten direkt in ${n} ein.`,
    step2: 'Passe Optionen wie Qualität, Format, Reihenfolge oder Parameter an.',
    step3: 'Starte die lokale Verarbeitung — das Ergebnis erscheint sofort im Browser.',
    step4: 'Lade die fertige Datei ohne Wasserzeichen herunter oder kopiere das Ergebnis.',
    why1: '100% lokale Verarbeitung im Browser-Tab: sensible Dateien verlassen dein Gerät nie.',
    why2: 'Vollständig kostenlos, ohne Wasserzeichen, ohne Tageslimit und ohne Konto.',
    why3: 'Läuft auf Windows, macOS, Linux, iPhone und Android ohne Software-Installation.',
    tip1: 'Halte Dateistapel auf Smartphones unter 100 MB für flüssige Verarbeitung.',
    tip2: 'Bewahre bei wichtigen Dokumenten immer eine Originalkopie auf.',
    tip3: 'Prüfe das Ergebnis kurz vor dem Hochladen in offizielle Portale.',
    privacyNote: (n) =>
      `${n} führt sämtliche Berechnungen und Konvertierungen lokal in deinem Browser aus. Es werden keine Dateien an ToolsFlash-Server gesendet.`,
    lim1: 'Passwortgeschützte Dateien müssen vorab entsperrt werden; sehr große Dateien hängen vom Gerätespeicher ab.',
    lim2: 'Rechner-Ergebnisse dienen der allgemeinen Orientierung und ersetzen keine Fachberatung.',
    faq1Q: (n) => `Ist ${n} auf ToolsFlash wirklich kostenlos?`,
    faq1A: (n) => `Ja, ${n} ist 100% kostenlos — ohne Anmeldung, ohne Wasserzeichen und ohne Limit.`,
    faq2Q: (n) => `Werden meine Dateien bei ${n} hochgeladen?`,
    faq2A: 'Nein. Alle Schritte laufen lokal direkt in deinem Webbrowser.',
    faq3Q: (n) => `Wofür eignet sich ${n}?`,
    faq3A: (d) => `${d} Funktioniert direkt auf PC und Smartphone.`,
    faq4Q: 'Funktioniert das Tool auf dem Handy?',
    faq4A: 'Ja, in allen modernen Browsern auf iOS, Android, Windows und macOS.',
  }),

  ja: makePack({
    privacyBadge: '100% ブラウザ内処理・アップロード不要',
    freeOnlineSuffix: '無料オンライン',
    intro: (n, d) => `${n}はファイルを外部サーバーへ送信せず、登録不要でブラウザ内ですぐ実行できます。${d}`,
    step1: (n) => `${n}のワークスペースにファイルを選択するか数値を入力します。`,
    step2: '画質・出力形式・ページ順などのオプションを必要に応じて調整します。',
    step3: 'ローカル処理を実行すると、数秒以内に端末内で結果が表示されます。',
    step4: '透かしなしのファイルや計算結果をワンクリックで保存・コピーします。',
    why1: 'すべてブラウザ内で完結するため、大切な書類や写真がサーバーへ送信されません。',
    why2: '会員登録不要・透かしなし・回数制限なしで完全無料です。',
    why3: 'PC・iPhone・Android のブラウザからアプリ不要ですぐ利用できます。',
    tip1: 'スマートフォンで快適に処理するため、1回の合計は 100 MB 以内がおすすめです。',
    tip2: '大切な原本ファイルは変換前にバックアップを残しておくと安心です。',
    tip3: '提出用ファイルは保存後に内容を確認してから送信してください。',
    privacyNote: (n) =>
      `${n}はすべての変換・計算をブラウザ内でローカル実行します。ToolsFlash のサーバーへファイルが送信・保存されることはありません。`,
    lim1: 'パスワード保護 PDF は事前に解除が必要です。大容量ファイルは端末メモリに依存します。',
    lim2: '計算ツールやカレンダーの結果は一般的な参考情報であり、医療・法的助言ではありません。',
    faq1Q: (n) => `${n}は本当に無料で使えますか？`,
    faq1A: (n) => `はい。${n}は登録不要・透かしなし・回数制限なしで完全無料です。`,
    faq2Q: (n) => `${n}を使うとファイルはサーバーに送信されますか？`,
    faq2A: 'いいえ。すべての処理はお使いのブラウザ内でローカルに完結します。',
    faq3Q: (n) => `${n}で何ができますか？`,
    faq3A: (d) => `${d} ソフトのインストール不要でそのまま利用できます。`,
    faq4Q: 'スマートフォンでも利用できますか？',
    faq4A: 'はい。iPhone・Android の Chrome や Safari で快適に動作します。',
  }),

  ko: makePack({
    privacyBadge: '100% 브라우저 로컬 처리 · 업로드 없음',
    freeOnlineSuffix: '무료 온라인',
    intro: (n, d) => `${n}는 파일을 서버에 올리지 않고 회원가입 없이 브라우저에서 즉시 실행됩니다. ${d}`,
    step1: (n) => `${n} 작업 공간에 파일을 올리거나 필요한 값을 입력하세요.`,
    step2: '화질, 출력 형식, 페이지 순서 등 원하는 옵션을 설정합니다.',
    step3: '로컬 처리를 실행하면 몇 초 안에 기기에서 바로 결과가 표시됩니다.',
    step4: '워터마크 없는 결과 파일을 저장하거나 원클릭으로 복사하세요.',
    why1: '모든 작업이 브라우저 탭 안에서만 실행되어 민감한 파일이 외부로 유출되지 않습니다.',
    why2: '회원가입·워터마크·일일 횟수 제한 없이 100% 무료입니다.',
    why3: '별도 앱 설치 없이 PC, 아이폰, 안드로이드에서 바로 쓸 수 있습니다.',
    tip1: '모바일에서는 원활한 속도를 위해 한 번에 100 MB 이내로 작업하는 것이 좋습니다.',
    tip2: '중요 문서는 압축·변환 전 원본 사본을 보관해 두세요.',
    tip3: '공식 제출 전 다운로드한 결과 파일을 한 번 확인하세요.',
    privacyNote: (n) =>
      `${n}는 모든 변환과 계산을 브라우저 내부에서 로컬로 처리합니다. 파일이나 개인 데이터가 ToolsFlash 서버로 전송되지 않습니다.`,
    lim1: '암호화된 PDF는 잠금 해제 후 사용할 수 있으며, 대용량 파일 속도는 기기 메모리에 따라 달라집니다.',
    lim2: '계산 결과는 일반 참고용이며 전문 의료·법률·재무 자문을 대체하지 않습니다.',
    faq1Q: (n) => `ToolsFlash의 ${n}는 무료인가요?`,
    faq1A: (n) => `네, ${n}는 가입·워터마크·횟수 제한 없이 완전 무료입니다.`,
    faq2Q: (n) => `${n} 사용 시 내 파일이 서버에 저장되나요?`,
    faq2A: '아니요. 모든 작업은 사용자의 브라우저 안에서만 로컬 처리됩니다.',
    faq3Q: (n) => `${n}의 주요 기능은 무엇인가요?`,
    faq3A: (d) => `${d} 프로그램 설치 없이 웹에서 바로 사용 가능합니다.`,
    faq4Q: '모바일에서도 작동하나요?',
    faq4A: '네, 안드로이드와 아이폰의 모든 최신 브라우저에서 완벽하게 작동합니다.',
  }),

  ru: makePack({
    privacyBadge: '100% локально в браузере — без загрузки',
    freeOnlineSuffix: 'Бесплатно Онлайн',
    intro: (n, d) => `${n} работает прямо в вашем браузере без отправки файлов на сервер и без регистрации. ${d}`,
    step1: (n) => `Выберите файлы или введите данные в рабочую область «${n}».`,
    step2: 'Настройте нужные параметры: качество, формат, порядок страниц или единицы.',
    step3: 'Запустите локальную обработку — результат появится мгновенно на вашем устройстве.',
    step4: 'Скачайте готовый файл без водяных знаков или скопируйте результат.',
    why1: '100% локальная обработка в браузере: ваши документы и фото не покидают устройство.',
    why2: 'Полностью бесплатно, без водяных знаков, лимитов и создания аккаунта.',
    why3: 'Работает на Windows, macOS, Linux, iPhone и Android без установки программ.',
    tip1: 'На смартфонах старайтесь обрабатывать файлы объёмом до 100 МБ за раз.',
    tip2: 'Всегда сохраняйте копию оригинала перед сжатием сканов.',
    tip3: 'Проверьте итоговый файл перед отправкой на официальные порталы.',
    privacyNote: (n) =>
      `Инструмент «${n}» выполняет все вычисления и конвертацию локально в вашем браузере. Файлы не передаются на серверы ToolsFlash.`,
    lim1: 'Защищённые паролем PDF нужно предварительно разблокировать; скорость больших файлов зависит от ОЗУ.',
    lim2: 'Результаты калькуляторов носят информационный характер и не заменяют консультацию специалиста.',
    faq1Q: (n) => `Бесплатен ли инструмент «${n}»?`,
    faq1A: (n) => `Да, «${n}» полностью бесплатен — без регистрации, водяных знаков и ограничений.`,
    faq2Q: (n) => `Загружаются ли файлы на сервер при работе с «${n}»?`,
    faq2A: 'Нет. Вся обработка происходит локально внутри вашей вкладки браузера.',
    faq3Q: (n) => `Что умеет «${n}»?`,
    faq3A: (d) => `${d} Работает на компьютере и телефоне без установки.`,
    faq4Q: 'Работает ли инструмент на телефоне?',
    faq4A: 'Да, совместим с Chrome, Safari, Edge и Firefox на iOS и Android.',
  }),

  vi: makePack({
    privacyBadge: '100% cục bộ trên trình duyệt — không tải lên',
    freeOnlineSuffix: 'Miễn Phí Trực Tuyến',
    intro: (n, d) => `${n} chạy trực tiếp trong trình duyệt mà không tải tệp lên máy chủ và không cần đăng ký. ${d}`,
    step1: (n) => `Chọn tệp hoặc nhập dữ liệu vào không gian làm việc của ${n}.`,
    step2: 'Điều chỉnh chất lượng, định dạng, thứ tự trang hoặc tùy chọn phù hợp.',
    step3: 'Bắt đầu xử lý cục bộ — kết quả hiển thị tức thì ngay trên thiết bị của bạn.',
    step4: 'Tải xuống tệp sạch không watermark hoặc sao chép kết quả trong một cú nhấp.',
    why1: 'Xử lý 100% tại trình duyệt giúp tài liệu và ảnh riêng tư luôn an toàn.',
    why2: 'Hoàn toàn miễn phí, không watermark, không giới hạn ngày và không cần tài khoản.',
    why3: 'Chạy mượt trên Windows, Mac, Android và iPhone không cần cài ứng dụng.',
    tip1: 'Trên điện thoại, nên giữ tổng dung lượng mỗi lượt dưới 100 MB để xử lý nhanh nhất.',
    tip2: 'Luôn giữ bản sao gốc trước khi nén tài liệu quan trọng.',
    tip3: 'Kiểm tra lại kết quả trước khi nộp lên cổng hồ sơ trực tuyến.',
    privacyNote: (n) =>
      `${n} thực hiện mọi phép tính và chuyển đổi cục bộ trên trình duyệt của bạn. Không có tệp nào được gửi tới máy chủ ToolsFlash.`,
    lim1: 'PDF có mật khẩu cần mở khóa trước; tệp quá lớn phụ thuộc vào RAM của thiết bị.',
    lim2: 'Kết quả máy tính chỉ mang tính tham khảo, không thay thế tư vấn chuyên môn.',
    faq1Q: (n) => `Dùng ${n} trên ToolsFlash có mất phí không?`,
    faq1A: (n) => `Không. ${n} hoàn toàn miễn phí, không watermark và không cần đăng ký.`,
    faq2Q: (n) => `Tệp của tôi có bị tải lên máy chủ khi dùng ${n} không?`,
    faq2A: 'Không. Toàn bộ quá trình diễn ra cục bộ ngay trong trình duyệt của bạn.',
    faq3Q: (n) => `${n} dùng để làm gì?`,
    faq3A: (d) => `${d} Dùng ngay trên điện thoại và máy tính không cần cài đặt.`,
    faq4Q: 'Có hỗ trợ điện thoại Android và iPhone không?',
    faq4A: 'Có, tương thích hoàn toàn với Chrome, Safari, Edge và Firefox.',
  }),

  th: makePack({
    privacyBadge: '100% ในเบราว์เซอร์เครื่องคุณ — ไม่อัปโหลดไฟล์',
    freeOnlineSuffix: 'ฟรีออนไลน์',
    intro: (n, d) => `${n} ทำงานโดยตรงในเบราว์เซอร์ของคุณโดยไม่อัปโหลดไฟล์ขึ้นเซิร์ฟเวอร์และไม่ต้องสมัครสมาชิก ${d}`,
    step1: (n) => `เลือกไฟล์หรือกรอกข้อมูลลงในพื้นที่ทำงานของ ${n}`,
    step2: 'ปรับแต่งคุณภาพ รูปแบบไฟล์ ลำดับหน้า หรือหน่วยวัดตามต้องการ',
    step3: 'เริ่มประมวลผลในเครื่อง ระบบจะแสดงผลลัพธ์ภายในไม่กี่วินาที',
    step4: 'ดาวน์โหลดไฟล์สะอาดไม่มีลายน้ำหรือคัดลอกผลลัพธ์ได้ทันที',
    why1: 'ประมวลผลในเบราว์เซอร์ 100% เอกสารสำคัญและรูปภาพส่วนตัวไม่หลุดออกจากเครื่อง',
    why2: 'ใช้งานฟรีทั้งหมด ไม่มีลายน้ำ ไม่จำกัดจำนวนครั้ง และไม่ต้องลงทะเบียน',
    why3: 'ใช้งานได้ทันทีทั้งบนคอมพิวเตอร์และมือถือโดยไม่ต้องติดตั้งโปรแกรม',
    tip1: 'บนมือถือแนะนำให้เลือกไฟล์รวมไม่เกิน 100 MB ต่อครั้งเพื่อความลื่นไหล',
    tip2: 'เก็บสำเนาไฟล์ต้นฉบับไว้เสมอเมื่อทำการบีบอัดเอกสารสำคัญ',
    tip3: 'ตรวจสอบความเรียบร้อยของไฟล์ก่อนส่งเข้าระบบหรืออีเมล',
    privacyNote: (n) =>
      `${n} ประมวลผลทั้งหมดภายในแท็บเบราว์เซอร์ของคุณ ไม่มีการอัปโหลดหรือจัดเก็บไฟล์บนเซิร์ฟเวอร์ของ ToolsFlash`,
    lim1: 'ไฟล์ PDF ที่ติดรหัสผ่านต้องปลดล็อกก่อน และไฟล์ขนาดใหญ่มากจะขึ้นอยู่กับหน่วยความจำอุปกรณ์',
    lim2: 'ผลการคำนวณเป็นข้อมูลอ้างอิงทั่วไป ไม่ใช้แทนคำแนะนำทางการแพทย์หรือการเงิน',
    faq1Q: (n) => `ใช้งาน ${n} ฟรีทั้งหมดจริงหรือไม่?`,
    faq1A: (n) => `จริงครับ ${n} ฟรี 100% ไม่มีลายน้ำ ไม่ต้องสมัครสมาชิก และไม่จำกัดจำนวนครั้ง`,
    faq2Q: (n) => `ไฟล์จะถูกอัปโหลดขึ้นเซิร์ฟเวอร์เมื่อใช้ ${n} หรือไม่?`,
    faq2A: 'ไม่ครับ การทำงานทั้งหมดเกิดขึ้นภายในเบราว์เซอร์บนอุปกรณ์ของคุณเท่านั้น',
    faq3Q: (n) => `${n} ทำอะไรได้บ้าง?`,
    faq3A: (d) => `${d} ใช้งานได้ทันทีทั้งบนมือถือและคอมพิวเตอร์`,
    faq4Q: 'ใช้บนมือถือ Android และ iPhone ได้ไหม?',
    faq4A: 'ได้ รองรับเบราว์เซอร์ Chrome, Safari, Edge และ Firefox ครบถ้วน',
  }),

  it: makePack({
    privacyBadge: '100% locale nel browser — zero upload',
    freeOnlineSuffix: 'Gratis Online',
    intro: (n, d) => `${n} funziona direttamente nel tuo browser senza caricare file su server e senza registrazione. ${d}`,
    step1: (n) => `Seleziona i tuoi file o inserisci i dati nell’area di ${n}.`,
    step2: 'Regola qualità, formato, ordine delle pagine o unità desiderate.',
    step3: 'Avvia l’elaborazione locale istantanea direttamente sul tuo dispositivo.',
    step4: 'Scarica il file pulito senza filigrana o copia il risultato in un clic.',
    why1: 'Elaborazione 100% locale nel browser: documenti e foto private non lasciano il dispositivo.',
    why2: 'Completamente gratuito, senza filigrane, senza limiti giornalieri e senza account.',
    why3: 'Funziona su Windows, Mac, Linux, iPhone e Android senza installazioni.',
    tip1: 'Su smartphone mantieni i lotti sotto i 100 MB per la massima fluidità.',
    tip2: 'Conserva sempre una copia originale prima di comprimere documenti scansionati.',
    tip3: 'Controlla il file finale prima di inviarlo su portali ufficiali.',
    privacyNote: (n) =>
      `${n} esegue ogni operazione localmente nella scheda del browser. Nessun file o dato personale viene inviato ai server di ToolsFlash.`,
    lim1: 'I PDF protetti da password vanno sbloccati prima; file enormi dipendono dalla RAM del dispositivo.',
    lim2: 'I risultati dei calcolatori sono a scopo informativo e non sostituiscono consulenze professionali.',
    faq1Q: (n) => `${n} su ToolsFlash è davvero gratuito?`,
    faq1A: (n) => `Sì, ${n} è gratis al 100%, senza account, senza filigrana e senza limiti giornalieri.`,
    faq2Q: (n) => `I miei file vengono caricati su un server usando ${n}?`,
    faq2A: 'No. Tutto avviene localmente nel tuo browser.',
    faq3Q: (n) => `A cosa serve ${n}?`,
    faq3A: (d) => `${d} Funziona subito su computer e cellulare.`,
    faq4Q: 'Funziona su Android e iPhone?',
    faq4A: 'Sì, su Chrome, Safari, Edge e Firefox senza scaricare alcuna app.',
  }),

  bn: makePack({
    privacyBadge: '১০০% লোকাল ব্রাউজার — কোনো আপলোড নেই',
    freeOnlineSuffix: 'ফ্রি অনলাইন',
    intro: (n, d) => `${n} কোনো ফাইল সার্ভারে আপলোড না করেই এবং লগইন ছাড়াই সরাসরি আপনার ব্রাউজারে চলে। ${d}`,
    step1: (n) => `${n}-এর ওয়ার্কস্পেসে আপনার ফাইল নির্বাচন করুন বা তথ্য লিখুন।`,
    step2: 'প্রয়োজন অনুযায়ী কোয়ালিটি, ফরম্যাট, পৃষ্ঠার ক্রম বা অপশন ঠিক করুন।',
    step3: 'লোকাল প্রসেসিং শুরু করুন — কয়েক সেকেন্ডেই আপনার ডিভাইসে ফলাফল তৈরি হবে।',
    step4: 'ওয়াটারমার্ক ছাড়া পরিষ্কার ফাইল ডাউনলোড করুন বা এক ক্লিকে কপি করুন।',
    why1: '১০০% লোকাল ব্রাউজার প্রসেসিং — আপনার ডকুমেন্ট ও ছবি কখনো ডিভাইসের বাইরে যায় না।',
    why2: 'সম্পূর্ণ ফ্রি, কোনো ওয়াটারমার্ক নেই, কোনো লগইন বা দৈনিক সীমা নেই।',
    why3: 'সফটওয়্যার ছাড়াই মোবাইল ও কম্পিউটারের সব আধুনিক ব্রাউজারে দ্রুত চলে।',
    tip1: 'মোবাইলে দ্রুত কাজের জন্য একবারে ১০০ MB-এর কম ফাইল ব্যবহার করুন।',
    tip2: 'গুরুত্বপূর্ণ ডকুমেন্ট কমপ্রেস করার আগে মূল কপি সংরক্ষণ রাখুন।',
    tip3: 'সরকারি বা চাকরির পোর্টালে জমা দেওয়ার আগে ডাউনলোড করা ফাইল যাচাই করে নিন।',
    privacyNote: (n) =>
      `${n} সম্পূর্ণভাবে আপনার ব্রাউজারের ভেতরে লোকালভাবে কাজ করে। ToolsFlash সার্ভারে কোনো ফাইল বা ব্যক্তিগত তথ্য পাঠানো হয় না।`,
    lim1: 'পাসওয়ার্ড দেওয়া PDF আগে আনলক করতে হবে; খুব বড় ফাইলের গতি ডিভাইসের RAM-এর ওপর নির্ভর করে।',
    lim2: 'ক্যালকুলেটরের ফলাফল সাধারণ তথ্যের জন্য এবং এটি চিকিৎসা বা আর্থিক পরামর্শের বিকল্প নয়।',
    faq1Q: (n) => `ToolsFlash-এ ${n} কি সম্পূর্ণ ফ্রি?`,
    faq1A: (n) => `হ্যাঁ, ${n} ১০০% ফ্রি — কোনো লগইন, ওয়াটারমার্ক বা দৈনিক সীমা নেই।`,
    faq2Q: (n) => `${n} ব্যবহার করলে আমার ফাইল কি সার্ভারে আপলোড হয়?`,
    faq2A: 'না। সব প্রসেসিং সরাসরি আপনার ব্রাউজারেই হয়।',
    faq3Q: (n) => `${n} দিয়ে কী করা যায়?`,
    faq3A: (d) => `${d} এটি মোবাইল ও কম্পিউটারে সাথে সাথেই চলে।`,
    faq4Q: 'এটি কি মোবাইল ফোনে চলে?',
    faq4A: 'হ্যাঁ, Android ও iPhone-এর Chrome ও Safari ব্রাউজারে নির্বিঘ্নে চলে।',
  }),

  pl: makePack({
    privacyBadge: '100% lokalnie w przeglądarce — zero wysyłania',
    freeOnlineSuffix: 'Za Darmo Online',
    intro: (n, d) => `${n} działa bezpośrednio w Twojej przeglądarce bez wysyłania plików na serwer i bez rejestracji. ${d}`,
    step1: (n) => `Wybierz pliki lub wprowadź dane w panelu narzędzia ${n}.`,
    step2: 'Dostosuj jakość, format, kolejność stron lub wybrane opcje.',
    step3: 'Uruchom lokalne przetwarzanie — wynik pojawi się od razu na urządzeniu.',
    step4: 'Pobierz czysty plik bez znaku wodnego lub skopiuj wynik jednym kliknięciem.',
    why1: '100% przetwarzania lokalnego w przeglądarce: poufne pliki nie opuszczają urządzenia.',
    why2: 'Całkowicie za darmo, bez znaków wodnych, konta i dziennych limitów.',
    why3: 'Działa na Windows, macOS, Linux, iPhone i Android bez instalacji.',
    tip1: 'Na telefonie przetwarzaj paczki poniżej 100 MB dla maksymalnej płynności.',
    tip2: 'Zachowaj kopię oryginału przed mocną kompresją skanów.',
    tip3: 'Sprawdź pobrany plik przed wysłaniem go na portal urzędowy.',
    privacyNote: (n) =>
      `Narzędzie ${n} wykonuje wszystkie operacje lokalnie w Twojej przeglądarce. Żadne pliki ani dane nie trafiają na serwery ToolsFlash.`,
    lim1: 'Pliki PDF chronione hasłem wymagają wcześniejszego odblokowania; szybkość dużych plików zależy od RAM.',
    lim2: 'Wyniki kalkulatorów mają charakter informacyjny i nie zastępują porady specjalisty.',
    faq1Q: (n) => `Czy ${n} na ToolsFlash jest naprawdę darmowe?`,
    faq1A: (n) => `Tak, ${n} jest w 100% darmowe — bez rejestracji, bez znaków wodnych i bez limitów.`,
    faq2Q: (n) => `Czy moje pliki są wysyłane na serwer w ${n}?`,
    faq2A: 'Nie. Cały proces zachodzi lokalnie w oknie Twojej przeglądarki.',
    faq3Q: (n) => `Do czego służy ${n}?`,
    faq3A: (d) => `${d} Działa od razu na komputerze i telefonie.`,
    faq4Q: 'Czy działa na smartfonie?',
    faq4A: 'Tak, w Chrome, Safari, Edge i Firefox na iOS i Androidzie.',
  }),

  ms: makePack({
    privacyBadge: '100% Tempatan dalam Pelayar — Tiada Muat Naik',
    freeOnlineSuffix: 'Percuma Dalam Talian',
    intro: (n, d) => `${n} berjalan terus di dalam pelayar anda tanpa muat naik ke pelayan dan tanpa pendaftaran. ${d}`,
    step1: (n) => `Pilih fail atau masukkan data anda ke ruang kerja ${n}.`,
    step2: 'Laraskan kualiti, format, susunan halaman atau pilihan yang diperlukan.',
    step3: 'Mulakan pemprosesan tempatan — keputusan siap dalam beberapa saat di peranti anda.',
    step4: 'Muat turun fail bersih tanpa tera air atau salin hasil dengan satu klik.',
    why1: 'Pemprosesan 100% tempatan dalam pelayar memastikan dokumen peribadi kekal selamat.',
    why2: 'Percuma sepenuhnya tanpa tera air, tanpa had harian dan tanpa akaun.',
    why3: 'Berfungsi lancar pada Windows, Mac, Android dan iPhone tanpa pasang aplikasi.',
    tip1: 'Pada telefon pintar, kekalkan saiz kelompok di bawah 100 MB supaya lebih pantas.',
    tip2: 'Simpan salinan asal sebelum memampatkan dokumen imbasan penting.',
    tip3: 'Semak fail hasil sebelum memuat naik ke portal rasmi.',
    privacyNote: (n) =>
      `${n} melaksanakan semua penukaran dan kiraan secara tempatan dalam tab pelayar anda. Fail anda tidak pernah dimuat naik ke pelayan ToolsFlash.`,
    lim1: 'Fail PDF berkunci kata laluan perlu dibuka dahulu; fail sangat besar bergantung pada memori peranti.',
    lim2: 'Hasil kalkulator adalah untuk rujukan umum dan bukan nasihat perubatan atau kewangan rasmi.',
    faq1Q: (n) => `Adakah ${n} di ToolsFlash benar-benar percuma?`,
    faq1A: (n) => `Ya, ${n} 100% percuma tanpa daftar, tanpa tera air dan tanpa had harian.`,
    faq2Q: (n) => `Adakah fail saya dimuat naik ke pelayan semasa menggunakan ${n}?`,
    faq2A: 'Tidak. Semua proses berjalan secara tempatan di dalam pelayar anda.',
    faq3Q: (n) => `Apakah kegunaan ${n}?`,
    faq3A: (d) => `${d} Boleh digunakan terus di telefon dan komputer.`,
    faq4Q: 'Bolehkah ia digunakan pada telefon Android dan iPhone?',
    faq4A: 'Ya, serasi sepenuhnya dengan Chrome, Safari, Edge dan Firefox.',
  }),
};
