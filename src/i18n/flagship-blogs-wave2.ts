import type { FlagshipBlogSlug } from './flagship-blogs';
import type { Wave2Locale } from './locales-wave2';

export interface Wave2LocaleBlogCopyPack {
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

function buildWave2Pack(
  labels: {
    stepsHeading: string;
    comparisonHeading: string;
    comparisonHeaders: [string, string, string];
    privacyHeading: string;
    privacyBody: string;
    rowPrivacy: [string, string, string];
    rowLimits: [string, string, string];
    rowQuality: [string, string, string];
  },
  guides: Record<
    FlagshipBlogSlug,
    {
      title: string;
      excerpt: string;
      quickAnswer: string;
      steps: string[];
      faqs: { q: string; a: string }[];
    }
  >
): Wave2LocaleBlogCopyPack {
  const rows: [string, string, string][] = [labels.rowPrivacy, labels.rowLimits, labels.rowQuality];
  return {
    stepsHeading: labels.stepsHeading,
    comparisonHeading: labels.comparisonHeading,
    comparisonHeaders: labels.comparisonHeaders,
    privacyHeading: labels.privacyHeading,
    privacyBody: labels.privacyBody,
    guides: {
      'how-to-compress-pdf-without-losing-quality': {
        ...guides['how-to-compress-pdf-without-losing-quality'],
        comparisonRows: rows,
      },
      'how-to-merge-pdf-files-privately': {
        ...guides['how-to-merge-pdf-files-privately'],
        comparisonRows: rows,
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        ...guides['how-to-convert-jpg-to-pdf-free-without-uploading'],
        comparisonRows: rows,
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        ...guides['how-to-compress-image-to-50kb-100kb-200kb-online-free'],
        comparisonRows: rows,
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        ...guides['how-to-convert-mp4-to-mp3-locally-in-browser'],
        comparisonRows: rows,
      },
    },
  };
}

export const BLOG_COPY_WAVE2: Record<Wave2Locale, Wave2LocaleBlogCopyPack> = {
  de: buildWave2Pack(
    {
      stepsHeading: 'Schnelle Schritte im Browser',
      comparisonHeading: 'Vergleich: Lokal im Browser vs. Cloud-Upload-Dienste',
      comparisonHeaders: ['Kriterium', 'ToolsFlash (Lokal)', 'Cloud-Websites'],
      privacyHeading: 'Datenschutz & ehrliche Browser-Grenzen',
      privacyBody:
        'Alle Schritte laufen lokal im Arbeitsspeicher deines Browsers (pdf-lib, PDF.js, HTML5 Canvas, FFmpeg WASM). Keine Datei verlässt dein Gerät; für Mobilgeräte empfehlen wir Batches unter 100 MB.',
      rowPrivacy: ['Datenschutz', '100% lokal im Browser', 'Upload auf fremde Server'],
      rowLimits: ['Konto & Limits', 'Kostenlos, kein Limit', 'Tageslimit oder Login'],
      rowQuality: ['Qualität & Wasserzeichen', 'Sauber ohne Wasserzeichen', 'Oft Premium-Sperren'],
    },
    {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'PDF kostenlos komprimieren ohne Qualitätsverlust (Kein Upload)',
        excerpt: 'Verkleinere PDFs unter 2 MB bei scharfem Text direkt lokal im Browser.',
        quickAnswer:
          'Öffne PDF komprimieren auf ToolsFlash und wähle Verlustfrei für Text-PDFs oder Ausgewogen (150 DPI) für Scans — 100% lokal im Browser ohne Server-Upload.',
        steps: [
          'Öffne PDF komprimieren auf ToolsFlash und ziehe deine Datei hinein.',
          'Wähle Verlustfrei für Vektortext oder Ausgewogen (150 DPI) für gescannte Seiten.',
          'Starte die Komprimierung und prüfe die Einsparung live.',
          'Lade das kompakte PDF ohne Wasserzeichen herunter.',
        ],
        faqs: [
          { q: 'Wie verkleinere ich ein PDF unter 2 MB?', a: 'Der Modus Ausgewogen (150 DPI) reduziert Scans meist um 40%–70% bei klar lesbarem Text.' },
          { q: 'Werden Verträge hochgeladen?', a: 'Nein, alles läuft lokal in deinem Browser.' },
          { q: 'Funktioniert das am Smartphone?', a: 'Ja, direkt in Safari oder Chrome ohne App.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'Mehrere PDFs privat & kostenlos zusammenfügen',
        excerpt: 'Verbinde und sortiere Bewerbungen, Zeugnisse und Verträge lokal ohne Cloud-Upload.',
        quickAnswer:
          'Mit ToolsFlash PDF zusammenfügen kombinierst du beliebig viele PDF-Dateien per pdf-lib direkt im Browser — inklusive Drag-and-Drop-Sortierung und ohne Wasserzeichen.',
        steps: [
          'Öffne PDF zusammenfügen und wähle mindestens zwei PDF-Dateien.',
          'Sortiere die Reihenfolge per Drag-and-Drop.',
          'Klicke auf Zusammenfügen für sofortige lokale Verarbeitung.',
          'Lade dein kombiniertes PDF sauber herunter.',
        ],
        faqs: [
          { q: 'Bleibt die Originalqualität erhalten?', a: 'Ja, Seitenobjekte werden verlustfrei zusammengeführt.' },
          { q: 'Gibt es ein Datei-Limit?', a: 'Kein künstliches Limit; mobil empfehlen wir unter 100 MB pro Durchgang.' },
          { q: 'Brauche ich ein Konto?', a: 'Nein, sofort kostenlos nutzbar.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'JPG & PNG kostenlos in PDF umwandeln ohne Datei-Upload',
        excerpt: 'Erstelle aus Handyfotos, Belegen und Scans in Sekunden ein sauberes A4-PDF.',
        quickAnswer:
          'Öffne JPG in PDF auf ToolsFlash, wähle deine Fotos, stelle A4 oder Bildgröße ein und erzeuge dein PDF lokal per pdf-lib ohne Upload.',
        steps: [
          'Wähle in JPG in PDF ein oder mehrere JPG-, PNG- oder WebP-Bilder.',
          'Lege die Reihenfolge sowie A4, US Letter oder Originalgröße fest.',
          'Stelle Ränder und Hoch- oder Querformat ein.',
          'Exportiere und lade dein fertiges PDF herunter.',
        ],
        faqs: [
          { q: 'Kann ich mehrere Fotos in ein PDF packen?', a: 'Ja, jedes Foto wird eine geordnete Seite im selben PDF.' },
          { q: 'Welches Format eignet sich zum Drucken?', a: 'In Europa ist DIN A4 die beste Wahl.' },
          { q: 'Erscheint ein Wasserzeichen?', a: 'Nein, das PDF ist 100% sauber.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'Bilder kostenlos auf 50 KB, 100 KB oder 200 KB verkleinern',
        excerpt: 'Optimiere Bewerbungsfotos, Passbilder und Webgrafiken lokal auf die exakte KB-Grenze.',
        quickAnswer:
          'Öffne Bild komprimieren auf ToolsFlash, regle die Qualität oder Bildbreite und sieh die genaue KB-Größe live vor dem Download.',
        steps: [
          'Lade dein JPG-, PNG- oder WebP-Foto in Bild komprimieren.',
          'Stelle die Qualität auf 60%–80% und prüfe den Live-KB-Wert.',
          'Reduziere bei Bedarf die Breite auf ca. 700 px für unter 50 KB.',
          'Lade das optimierte Bild lokal herunter.',
        ],
        faqs: [
          { q: 'Wie bekomme ich ein 2-MB-Foto unter 50 KB?', a: 'Skaliere auf ca. 700 px Breite bei 70% JPG- oder WebP-Qualität.' },
          { q: 'JPG oder PNG für kleine Dateigrößen?', a: 'WebP und JPG sind für Fotos deutlich kleiner als PNG.' },
          { q: 'Bleiben meine Passfotos privat?', a: 'Ja, alles läuft in HTML5 Canvas auf deinem Gerät.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'MP4 kostenlos direkt im Browser in MP3 umwandeln',
        excerpt: 'Extrahiere klaren 128–320 kbps MP3-Ton aus MP4-Videos per FFmpeg WebAssembly.',
        quickAnswer:
          'Wähle dein Video in ToolsFlash MP4 in MP3, stelle 192 oder 320 kbps ein und extrahiere die MP3-Spur lokal via FFmpeg WebAssembly ohne Upload.',
        steps: [
          'Öffne MP4 in MP3 und wähle deine lokale Videodatei.',
          'Wähle 128 kbps (Sprache), 192 kbps (Standard) oder 320 kbps (Musik).',
          'Starte die lokale Konvertierung mit FFmpeg WebAssembly.',
          'Speichere die fertige MP3-Datei sofort ab.',
        ],
        faqs: [
          { q: 'Welche Bitrate ist ideal?', a: '128 kbps für Podcasts/Vorlesungen, 192–320 kbps für Musik.' },
          { q: 'Wie groß darf das Video sein?', a: 'Bis ca. 200 MB am PC und 50 MB am Smartphone.' },
          { q: 'Wird mein Video hochgeladen?', a: 'Nein, die Umwandlung erfolgt komplett lokal.' },
        ],
      },
    }
  ),

  ja: buildWave2Pack(
    {
      stepsHeading: 'ブラウザ内での簡単ステップ',
      comparisonHeading: '比較：ブラウザ内ローカル処理 vs クラウド送信サイト',
      comparisonHeaders: ['比較項目', 'ToolsFlash（ローカル）', 'クラウド型サイト'],
      privacyHeading: 'プライバシーとブラウザの現実的な制限',
      privacyBody:
        'pdf-lib・PDF.js・HTML5 Canvas・FFmpeg WebAssembly を使い端末内で完結します。ファイルは外部送信されません。スマホでは 100 MB 以内を目安にご利用ください。',
      rowPrivacy: ['プライバシー', '100% 端末内で完結', '外部サーバーへ送信'],
      rowLimits: ['登録・回数制限', '完全無料・無制限', '回数制限やログイン必須'],
      rowQuality: ['品質・透かし', '透かしなし高画質', '有料プラン限定あり'],
    },
    {
      'how-to-compress-pdf-without-losing-quality': {
        title: '画質を落とさず PDF を無料で圧縮する方法（サーバー送信なし）',
        excerpt: 'メール添付や提出用に PDF を 2MB 以下へ鮮明なまま軽量化する手順。',
        quickAnswer:
          'ToolsFlash の PDF 圧縮を開き、文字中心なら可逆構造モード、スキャン PDF ならバランス (150 DPI) を選ぶだけで、ファイルを送信せず端末内で軽量化できます。',
        steps: [
          'ToolsFlash の PDF 圧縮を開きファイルを選択します。',
          'テキスト PDF は可逆モード、スキャン書類は 150 DPI を選択します。',
          '圧縮を実行し、削減率をリアルタイムで確認します。',
          '透かしなしの軽量 PDF をすぐ保存します。',
        ],
        faqs: [
          { q: 'PDF を 2MB 以下にきれいに圧縮できますか？', a: '150 DPI モードならスキャン PDF を 40%〜70% 削減しつつ文字を読みやすく保てます。' },
          { q: '履歴書や契約書は送信されますか？', a: 'いいえ、ブラウザ内で完結します。' },
          { q: 'スマホでも使えますか？', a: 'はい、アプリ不要で利用できます。' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: '複数の PDF を安全かつ無料で1つに結合する方法',
        excerpt: '資料や履歴書 PDF を外部サーバーへ送らず順番通りに結合します。',
        quickAnswer:
          'ToolsFlash の PDF 結合なら pdf-lib を使って複数の PDF を元の画質のままローカル結合でき、並び替えや透かしなし保存も無料です。',
        steps: [
          'PDF 結合を開き、2つ以上の PDF を選びます。',
          'ドラッグして結合順を整えます。',
          '結合ボタンを押し、端末内で瞬時にまとめます。',
          '完成した PDF をそのままダウンロードします。',
        ],
        faqs: [
          { q: '結合で画質が劣化しますか？', a: 'いいえ、元の PDF オブジェクトをそのまま結合します。' },
          { q: 'ファイル数に制限はありますか？', a: '回数制限はありません（スマホでは合計 100 MB 以内推奨）。' },
          { q: '登録は必要ですか？', a: '不要です。' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'JPG・PNG 写真をアップロードなしで無料 PDF 変換する方法',
        excerpt: 'スマホ写真や領収書を A4・レターサイズのきれいな PDF にまとめます。',
        quickAnswer:
          'ToolsFlash の JPG から PDF 変換に写真を選び、A4 または画像に合わせる設定にするだけで、ブラウザ内で安全に PDF 化できます。',
        steps: [
          'JPG から PDF 変換で複数枚の JPG・PNG・WebP を選びます。',
          '順番を整え、A4 や画像フィットなどの用紙サイズを選択します。',
          '余白と縦横の向きを設定します。',
          '生成して透かしなし PDF を保存します。',
        ],
        faqs: [
          { q: '複数枚の写真を1冊の PDF にできますか？', a: 'はい、選択した順に1つの PDF へまとまります。' },
          { q: '印刷向けのおすすめサイズは？', a: '日本では標準の A4 サイズが最適です。' },
          { q: '透かしは入りますか？', a: '一切入りません。' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: '画像を 50KB・100KB・200KB 以下に無料圧縮する方法',
        excerpt: '証明写真や Web 申請フォームの容量制限にぴったり合わせる手順。',
        quickAnswer:
          'ToolsFlash の画像圧縮で品質スライダーと横幅を調整すれば、正確な KB 容量をリアルタイム確認しながら 50KB/100KB 以下に軽量化できます。',
        steps: [
          '画像圧縮を開き JPG・PNG・WebP を選択します。',
          '品質を 60%〜80% に調整しながらリアルタイムの KB 数を確認します。',
          '50KB を超える場合は横幅を 700 px 前後に縮小します。',
          '最適化された画像を保存します。',
        ],
        faqs: [
          { q: '2MB の写真を 50KB 以下にするコツは？', a: '横幅を 700 px 程度にし JPG/WebP 品質を 70% 前後にすると鮮明に収まります。' },
          { q: '一番軽くなる形式は？', a: '写真なら WebP または JPG が PNG より圧倒的に軽量です。' },
          { q: '証明写真が保存されますか？', a: 'いいえ、すべて端末内処理です。' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'MP4 動画をブラウザ内ローカルで無料 MP3 変換する方法',
        excerpt: '大容量動画を送信せず FFmpeg WebAssembly で 128〜320 kbps の MP3 を抽出。',
        quickAnswer:
          'ToolsFlash の MP4 から MP3 抽出で動画とビットレート（192/320 kbps）を選ぶだけで、FFmpeg WebAssembly が端末内で音声を直接抽出します。',
        steps: [
          'MP4 から MP3 抽出を開き動画ファイルを選択します。',
          '128 kbps（会話）、192 kbps（標準）、320 kbps（高音質）から選びます。',
          'ローカル FFmpeg で変換を開始します。',
          '抽出された MP3 をすぐダウンロードします。',
        ],
        faqs: [
          { q: 'おすすめのビットレートは？', a: '講義や音声は 128 kbps、音楽は 192〜320 kbps が最適です。' },
          { q: '対応できる動画サイズの目安は？', a: 'PC は 200 MB、スマホは 50 MB 以内が安定します。' },
          { q: '動画はアップロードされますか？', a: 'いいえ、端末内だけで変換されます。' },
        ],
      },
    }
  ),

  ko: buildWave2Pack(
    {
      stepsHeading: '브라우저에서 따라 하는 단계',
      comparisonHeading: '비교: 로컬 브라우저 vs 클라우드 업로드 사이트',
      comparisonHeaders: ['항목', 'ToolsFlash (로컬)', '클라우드 사이트'],
      privacyHeading: '개인정보 보호 및 브라우저 메모리 안내',
      privacyBody:
        'pdf-lib, PDF.js, HTML5 Canvas, FFmpeg WebAssembly로 내 기기에서 직접 처리됩니다. 파일은 서버로 전송되지 않으며 모바일에서는 100 MB 이하 작업을 권장합니다.',
      rowPrivacy: ['파일 보안', '100% 브라우저 로컬', '외부 서버 업로드'],
      rowLimits: ['가입·제한', '무료·무제한·비회원', '일일 제한·로그인'],
      rowQuality: ['품질·워터마크', '워터마크 없음', '유료 제한 흔함'],
    },
    {
      'how-to-compress-pdf-without-losing-quality': {
        title: '화질 저하 없이 무료로 PDF 용량 줄이기 (업로드 없음)',
        excerpt: '이메일과 취업 포털 제출용 PDF를 선명하게 2MB 이하로 압축하는 방법.',
        quickAnswer:
          'ToolsFlash PDF 용량 줄이기에서 문서 PDF는 무손실 모드, 스캔 PDF는 균형(150 DPI) 모드를 선택하면 파일 업로드 없이 브라우저에서 즉시 용량을 줄일 수 있습니다.',
        steps: [
          'ToolsFlash PDF 용량 줄이기에 파일을 끌어다 놓습니다.',
          '텍스트 문서는 무손실, 스캔본은 균형(150 DPI)을 선택합니다.',
          '압축을 눌러 실시간 용량 절감률을 확인합니다.',
          '워터마크 없는 가벼운 PDF를 바로 저장합니다.',
        ],
        faqs: [
          { q: 'PDF를 2MB 이하로 선명하게 줄일 수 있나요?', a: '150 DPI 모드로 스캔 PDF 용량을 40~70% 줄이면서 글자를 선명하게 유지합니다.' },
          { q: '이력서나 계약서가 서버에 올라가나요?', a: '아니요, 브라우저 탭 안에서만 처리됩니다.' },
          { q: '모바일에서도 되나요?', a: '네, 앱 설치 없이 바로 작동합니다.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: '여러 PDF 파일을 안전하고 무료로 하나로 합치기',
        excerpt: '증명서와 보고서 PDF를 서버 업로드 없이 원하는 순서대로 병합합니다.',
        quickAnswer:
          'ToolsFlash PDF 합치기에서 파일을 선택하고 드래그로 순서를 정하면 pdf-lib가 원본 화질 그대로 로컬에서 병합해 줍니다.',
        steps: [
          'PDF 합치기에서 2개 이상의 PDF를 선택합니다.',
          '드래그로 페이지 순서를 원하는 대로 조정합니다.',
          '합치기를 클릭해 기기에서 즉시 결합합니다.',
          '깔끔한 병합 PDF를 다운로드합니다.',
        ],
        faqs: [
          { q: '합치면 화질이 떨어지나요?', a: '아니요, 원본 PDF 페이지를 그대로 결합합니다.' },
          { q: '몇 개까지 합칠 수 있나요?', a: '인위적 제한은 없으며 모바일은 총 100 MB 이하를 권장합니다.' },
          { q: '회원가입이 필요한가요?', a: '필요 없습니다.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'JPG · PNG 사진을 서버 업로드 없이 무료 PDF 변환하기',
        excerpt: '스마트폰 사진, 영수증, 필기를 깔끔한 A4 PDF 한 파일로 정리합니다.',
        quickAnswer:
          'ToolsFlash JPG PDF 변환에 사진을 넣고 A4 또는 이미지 맞춤을 선택하면 브라우저 로컬에서 워터마크 없는 PDF가 생성됩니다.',
        steps: [
          'JPG PDF 변환에서 사진 1장 이상을 선택합니다.',
          '순서를 정렬하고 A4, Letter 또는 이미지 맞춤을 고릅니다.',
          '여백과 세로/가로 방향을 설정합니다.',
          '생성 후 PDF를 바로 저장합니다.',
        ],
        faqs: [
          { q: '사진 여러 장을 PDF 한 개로 만들 수 있나요?', a: '네, 선택한 순서대로 페이지가 구성됩니다.' },
          { q: '인쇄용 추천 크기는?', a: '국내 표준인 A4 크기를 추천합니다.' },
          { q: '워터마크가 생기나요?', a: '절대 생기지 않습니다.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: '이미지 용량을 50KB · 100KB · 200KB 이하로 무료 압축하기',
        excerpt: '입사 지원, 자격증 접수, 웹사이트용 사진 용량을 정확히 맞추는 가이드.',
        quickAnswer:
          'ToolsFlash 이미지 용량 줄이기에서 품질 슬라이더와 가로 픽셀을 조절하면 실시간 KB 크기를 보면서 50KB/100KB 이하로 정확히 맞출 수 있습니다.',
        steps: [
          '이미지 용량 줄이기에 JPG, PNG, WebP 사진을 넣습니다.',
          '품질을 60~80%로 조절하며 실시간 KB 숫자를 확인합니다.',
          '50KB를 넘으면 가로 폭을 700px 전후로 줄입니다.',
          '최적화된 사진을 다운로드합니다.',
        ],
        faqs: [
          { q: '2MB 사진을 50KB 이하로 선명하게 줄이려면?', a: '가로 700px 수준과 JPG/WebP 품질 70% 조합이 가장 선명합니다.' },
          { q: '어느 포맷이 가장 가볍나요?', a: '사진은 WebP와 JPG가 PNG보다 훨씬 작습니다.' },
          { q: '증명사진이 저장되나요?', a: '아니요, 내 기기에서만 처리됩니다.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'MP4 동영상을 브라우저에서 무료로 MP3 오디오 변환하기',
        excerpt: '대용량 영상 업로드 없이 FFmpeg WebAssembly로 128~320 kbps MP3 추출.',
        quickAnswer:
          'ToolsFlash MP4 MP3 추출기에서 영상을 고르고 192 또는 320 kbps를 선택하면 FFmpeg WebAssembly가 브라우저 내에서 바로 음원을 추출합니다.',
        steps: [
          'MP4 MP3 추출기에서 동영상 파일을 선택합니다.',
          '128 kbps(강의), 192 kbps(표준), 320 kbps(음악) 중 선택합니다.',
          '로컬 FFmpeg 변환을 실행합니다.',
          '추출된 MP3 파일을 즉시 저장합니다.',
        ],
        faqs: [
          { q: '어떤 음질(비트레이트)이 좋나요?', a: '음성·강의는 128 kbps, 음악은 192~320 kbps를 권장합니다.' },
          { q: '권장 영상 크기는?', a: 'PC 200 MB, 모바일 50 MB 이하에서 가장 빠릅니다.' },
          { q: '영상이 서버로 전송되나요?', a: '아니요, 100% 기기 로컬 처리입니다.' },
        ],
      },
    }
  ),

  ru: buildWave2Pack(
    {
      stepsHeading: 'Быстрые шаги в браузере',
      comparisonHeading: 'Сравнение: Локально в браузере vs Облачные сервисы',
      comparisonHeaders: ['Критерий', 'ToolsFlash (Локально)', 'Облачные сайты'],
      privacyHeading: 'Приватность и реальные ограничения браузера',
      privacyBody:
        'Обработка выполняется в памяти вашего браузера (pdf-lib, PDF.js, HTML5 Canvas, FFmpeg WASM) без передачи файлов на сервер. На смартфоне рекомендуем пакеты до 100 МБ.',
      rowPrivacy: ['Приватность', '100% локально на устройстве', 'Загрузка на чужой сервер'],
      rowLimits: ['Аккаунт и лимиты', 'Бесплатно и без лимитов', 'Квоты или вход'],
      rowQuality: ['Качество и знаки', 'Без водяных знаков', 'Часто платные опции'],
    },
    {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'Как сжать PDF без потери качества бесплатно (без загрузки)',
        excerpt: 'Уменьшите PDF до 2 МБ с чётким текстом прямо в окне браузера.',
        quickAnswer:
          'Откройте «Сжать PDF» на ToolsFlash: выберите режим без потерь для текстовых PDF или сбалансированный (150 DPI) для сканов — всё выполняется локально без отправки файлов.',
        steps: [
          'Откройте «Сжать PDF» на ToolsFlash и перетащите файл.',
          'Выберите режим без потерь для текста или 150 DPI для сканов.',
          'Нажмите «Сжать» и проверьте экономию веса в реальном времени.',
          'Скачайте лёгкий PDF без водяных знаков.',
        ],
        faqs: [
          { q: 'Как уменьшить PDF ниже 2 МБ без размытия?', a: 'Режим 150 DPI сокращает сканы на 40%–70%, сохраняя чёткость шрифта.' },
          { q: 'Отправляются ли документы на сервер?', a: 'Нет, всё обрабатывается внутри вашего браузера.' },
          { q: 'Работает ли на телефоне?', a: 'Да, прямо в Chrome или Safari.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'Как объединить несколько PDF-файлов приватно и бесплатно',
        excerpt: 'Соедините и отсортируйте документы в один PDF без загрузки в облако.',
        quickAnswer:
          'В инструменте «Объединить PDF» на ToolsFlash выберите файлы, перетащите их в нужном порядке и соедините локально с помощью pdf-lib без потери качества.',
        steps: [
          'Откройте «Объединить PDF» и добавьте два или более файлов.',
          'Перетащите карточки в нужном порядке.',
          'Нажмите «Объединить» для мгновенной локальной сборки.',
          'Скачайте итоговый чистый PDF.',
        ],
        faqs: [
          { q: 'Снижается ли качество страниц?', a: 'Нет, объединяются исходные объекты PDF без перекодирования.' },
          { q: 'Сколько файлов можно склеить?', a: 'Ограничений по количеству нет; на телефоне лучше до 100 МБ за раз.' },
          { q: 'Нужна ли регистрация?', a: 'Нет, инструмент открыт сразу.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'Как перевести JPG и PNG в PDF бесплатно без загрузки фото',
        excerpt: 'Соберите фото документов, чеки и заметки в аккуратный PDF формата A4.',
        quickAnswer:
          'Откройте «JPG в PDF» на ToolsFlash, добавьте изображения JPG/PNG/WebP, выберите A4 и создайте PDF локально через pdf-lib.',
        steps: [
          'Выберите одну или несколько картинок в «JPG в PDF».',
          'Задайте порядок и размер страницы (A4, Letter или по фото).',
          'Настройте поля и ориентацию.',
          'Скачайте готовый PDF без водяных знаков.',
        ],
        faqs: [
          { q: 'Можно ли собрать много фото в один PDF?', a: 'Да, каждое фото станет отдельной страницей в одном файле.' },
          { q: 'Какой формат выбрать для печати?', a: 'Стандарт A4 подходит для большинства принтеров.' },
          { q: 'Добавляются ли водяные знаки?', a: 'Никогда.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'Как сжать фото до 50 КБ, 100 КБ или 200 КБ онлайн бесплатно',
        excerpt: 'Подгоните вес фото для анкет, паспортов, вузов и сайтов локально.',
        quickAnswer:
          'Откройте «Сжать изображение» на ToolsFlash, настройте качество и ширину и контролируйте точный вес в КБ в реальном времени до скачивания.',
        steps: [
          'Загрузите JPG, PNG или WebP в «Сжать изображение».',
          'Установите качество 60%–80% и смотрите актуальный размер в КБ.',
          'Если вес выше 50 КБ, уменьшите ширину до ~700 пикс.',
          'Скачайте оптимизированное фото.',
        ],
        faqs: [
          { q: 'Как уменьшить фото с 2 МБ до 50 КБ?', a: 'Сочетание ширины ~700 px и качества JPG/WebP около 70% даёт отличный результат.' },
          { q: 'Какой формат весит меньше?', a: 'WebP и JPG значительно легче PNG для фотографий.' },
          { q: 'Сохраняются ли фото документов?', a: 'Нет, всё остаётся на вашем устройстве.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'Как перевести MP4 в MP3 бесплатно прямо в браузере',
        excerpt: 'Извлекайте чистый MP3 (128–320 кбит/с) из видео локально с FFmpeg WebAssembly.',
        quickAnswer:
          'Выберите видео в инструменте «MP4 в MP3» на ToolsFlash, укажите 192 или 320 кбит/с и извлеките аудиодорожку локально без загрузки видео на сервер.',
        steps: [
          'Откройте «MP4 в MP3» и выберите видеофайл.',
          'Выберите битрейт: 128 (речь), 192 (стандарт) или 320 кбит/с (музыка).',
          'Запустите локальную конвертацию через FFmpeg WASM.',
          'Скачайте готовый MP3.',
        ],
        faqs: [
          { q: 'Какой битрейт выбрать?', a: '128 кбит/с для лекций и подкастов, 192–320 кбит/с для музыки.' },
          { q: 'Какой максимальный размер видео?', a: 'До 200 МБ на ПК и до 50 МБ на смартфоне.' },
          { q: 'Видео загружается в интернет?', a: 'Нет, обработка идёт локально.' },
        ],
      },
    }
  ),

  vi: buildWave2Pack(
    {
      stepsHeading: 'Các bước thực hiện nhanh trên trình duyệt',
      comparisonHeading: 'So sánh: Trình duyệt cục bộ vs Trang web tải lên đám mây',
      comparisonHeaders: ['Tiêu chí', 'ToolsFlash (Cục bộ)', 'Web tải lên Cloud'],
      privacyHeading: 'Quyền riêng tư & giới hạn trình duyệt',
      privacyBody:
        'Mọi thao tác chạy trực tiếp trên bộ nhớ trình duyệt bằng pdf-lib, PDF.js, HTML5 Canvas hoặc FFmpeg WebAssembly. Không gửi tệp lên máy chủ; trên điện thoại nên xử lý dưới 100 MB mỗi lượt.',
      rowPrivacy: ['Bảo mật tệp', '100% cục bộ trên máy', 'Tải lên máy chủ ngoài'],
      rowLimits: ['Tài khoản & giới hạn', 'Miễn phí, không giới hạn', 'Giới hạn ngày hoặc đăng nhập'],
      rowQuality: ['Chất lượng & watermark', 'Sạch, không watermark', 'Thường khóa tính năng cao'],
    },
    {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'Cách nén PDF không bị mờ miễn phí (Không tải tệp lên máy chủ)',
        excerpt: 'Giảm dung lượng PDF xuống dưới 2 MB giữ nguyên độ sắc nét cho email và hồ sơ.',
        quickAnswer:
          'Mở công cụ Nén PDF trên ToolsFlash, chọn chế độ Không mất nét cho PDF chữ hoặc Cân bằng (150 DPI) cho bản scan — xử lý 100% cục bộ tại trình duyệt.',
        steps: [
          'Mở Nén PDF trên ToolsFlash và chọn tệp của bạn.',
          'Chọn Không mất nét cho văn bản số hoặc 150 DPI cho tài liệu scan.',
          'Nhấn Nén và xem mức giảm dung lượng ngay lập tức.',
          'Tải xuống tệp PDF nhẹ, không watermark.',
        ],
        faqs: [
          { q: 'Làm sao nén PDF dưới 2 MB vẫn đọc rõ?', a: 'Chế độ Cân bằng (150 DPI) giảm 40%–70% dung lượng bản scan mà chữ vẫn rõ.' },
          { q: 'Hồ sơ cá nhân có bị tải lên mạng không?', a: 'Không, mọi thứ chạy ngay trong trình duyệt của bạn.' },
          { q: 'Dùng trên điện thoại được không?', a: 'Được, chạy trực tiếp trên Chrome và Safari.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'Cách ghép nhiều tệp PDF thành một tệp riêng tư và miễn phí',
        excerpt: 'Gộp và sắp xếp CV, bằng cấp, báo cáo PDF ngay trên thiết bị không lo lộ dữ liệu.',
        quickAnswer:
          'Mở Ghép PDF trên ToolsFlash, chọn các tệp PDF, kéo thả sắp xếp thứ tự và ghép cục bộ bằng pdf-lib giữ nguyên 100% chất lượng gốc.',
        steps: [
          'Mở Ghép PDF và chọn từ hai tệp PDF trở lên.',
          'Kéo thả để sắp xếp đúng thứ tự mong muốn.',
          'Nhấn Ghép PDF để nối tệp tức thì tại máy.',
          'Tải tệp PDF hoàn chỉnh không watermark.',
        ],
        faqs: [
          { q: 'Ghép PDF có làm giảm chất lượng chữ không?', a: 'Không, các trang gốc được giữ nguyên vẹn.' },
          { q: 'Ghép tối đa bao nhiêu tệp?', a: 'Không giới hạn số lần; trên điện thoại nên giữ tổng dưới 100 MB.' },
          { q: 'Có cần tạo tài khoản không?', a: 'Không cần đăng ký.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'Cách chuyển ảnh JPG, PNG sang PDF miễn phí không tải ảnh lên',
        excerpt: 'Gộp ảnh chụp điện thoại, hóa đơn và bài tập thành tệp PDF A4 chuyên nghiệp.',
        quickAnswer:
          'Dùng công cụ JPG sang PDF của ToolsFlash để chọn ảnh JPG, PNG hoặc WebP, chọn khổ A4 và xuất PDF ngay trong trình duyệt không watermark.',
        steps: [
          'Mở JPG sang PDF và chọn một hoặc nhiều hình ảnh.',
          'Sắp xếp thứ tự và chọn khổ giấy A4, Letter hoặc Vừa ảnh.',
          'Tùy chỉnh lề và chiều dọc/ngang.',
          'Xuất và tải xuống tệp PDF sạch trong vài giây.',
        ],
        faqs: [
          { q: 'Có gộp nhiều ảnh vào một PDF được không?', a: 'Có, mỗi ảnh sẽ là một trang theo đúng thứ tự.' },
          { q: 'Khổ giấy nào chuẩn để in ấn?', a: 'Khổ A4 là tiêu chuẩn phổ biến nhất tại Việt Nam.' },
          { q: 'Tệp xuất ra có đóng dấu watermark không?', a: 'Hoàn toàn không có watermark.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'Cách nén ảnh xuống 50KB, 100KB hoặc 200KB online miễn phí',
        excerpt: 'Chỉnh dung lượng ảnh thẻ, hồ sơ trực tuyến và website chuẩn từng KB.',
        quickAnswer:
          'Mở Nén ảnh trên ToolsFlash, kéo thanh chất lượng hoặc giảm nhẹ chiều rộng và xem chính xác dung lượng KB trực tiếp trước khi tải.',
        steps: [
          'Mở Nén ảnh và chọn ảnh JPG, PNG hoặc WebP.',
          'Chỉnh chất lượng khoảng 60%–80% và theo dõi số KB hiển thị trực tiếp.',
          'Nếu vẫn trên 50KB, giảm chiều rộng xuống khoảng 700 px.',
          'Tải ảnh nhẹ và rõ nét về máy.',
        ],
        faqs: [
          { q: 'Làm sao nén ảnh 2 MB xuống dưới 50KB không vỡ nét?', a: 'Giảm chiều rộng khoảng 700 px cùng chất lượng JPG/WebP tầm 70%.' },
          { q: 'Định dạng nào nhẹ nhất?', a: 'WebP và JPG nhẹ hơn PNG rất nhiều đối với ảnh chụp.' },
          { q: 'Ảnh thẻ cá nhân có bị lưu lại không?', a: 'Không bao giờ, xử lý 100% tại trình duyệt.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'Cách chuyển video MP4 sang MP3 miễn phí ngay tại trình duyệt',
        excerpt: 'Tách nhạc MP3 sắc nét (128–320 kbps) từ MP4 cục bộ bằng FFmpeg WebAssembly.',
        quickAnswer:
          'Mở MP4 sang MP3 trên ToolsFlash, chọn video, đặt bitrate 192 hoặc 320 kbps và tách âm thanh cục bộ bằng FFmpeg WebAssembly không cần tải video lên mạng.',
        steps: [
          'Mở công cụ MP4 sang MP3 và chọn tệp video.',
          'Chọn 128 kbps (giọng nói), 192 kbps (tiêu chuẩn) hoặc 320 kbps (nhạc chất lượng cao).',
          'Chạy tách âm thanh cục bộ bằng FFmpeg WASM.',
          'Tải tệp MP3 hoàn chỉnh ngay lập tức.',
        ],
        faqs: [
          { q: 'Nên chọn bitrate MP3 nào?', a: '128 kbps phù hợp bài giảng/podcast; 192–320 kbps cho âm nhạc.' },
          { q: 'Dung lượng video tối đa khuyên dùng?', a: 'Dưới 200 MB trên máy tính và 50 MB trên điện thoại.' },
          { q: 'Video có bị tải lên máy chủ không?', a: 'Không, xử lý hoàn toàn tại máy bạn.' },
        ],
      },
    }
  ),

  th: buildWave2Pack(
    {
      stepsHeading: 'ขั้นตอนง่ายๆ บนเบราว์เซอร์',
      comparisonHeading: 'เปรียบเทียบ: ประมวลผลในเบราว์เซอร์ vs เว็บอัปโหลดขึ้นคลาวด์',
      comparisonHeaders: ['เกณฑ์', 'ToolsFlash (ในเครื่อง)', 'เว็บอัปโหลดคลาวด์'],
      privacyHeading: 'ความเป็นส่วนตัวและข้อจำกัดเบราว์เซอร์',
      privacyBody:
        'ทำงานในหน่วยความจำเบราว์เซอร์ด้วย pdf-lib, PDF.js, HTML5 Canvas และ FFmpeg WASM ไม่อัปโหลดไฟล์ขึ้นเซิร์ฟเวอร์ สำหรับมือถือแนะนำขนาดรวมไม่เกิน 100 MB ต่อครั้ง',
      rowPrivacy: ['ความเป็นส่วนตัว', '100% บนอุปกรณ์ของคุณ', 'อัปโหลดขึ้นเซิร์ฟเวอร์นอก'],
      rowLimits: ['บัญชีและข้อจำกัด', 'ฟรีไม่จำกัด ไม่ต้องสมัคร', 'จำกัดรายวันหรือต้องล็อกอิน'],
      rowQuality: ['คุณภาพและลายน้ำ', 'คมชัด ไม่มีลายน้ำ', 'มักติดแพ็กเกจเสียเงิน'],
    },
    {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'วิธีบีบอัดไฟล์ PDF ฟรีโดยไม่เสียความคมชัด (ไม่อัปโหลดไฟล์)',
        excerpt: 'ลดขนาด PDF ให้ต่ำกว่า 2 MB เพื่อส่งอีเมลและแนบใบสมัครงานอย่างปลอดภัย',
        quickAnswer:
          'เปิดเครื่องมือบีบอัด PDF บน ToolsFlash เลือกโหมด Lossless สำหรับเอกสารข้อความ หรือ Balanced (150 DPI) สำหรับไฟล์สแกน — ทำงานในเบราว์เซอร์ 100% ไม่อัปโหลด',
        steps: [
          'เปิดหน้าบีบอัด PDF บน ToolsFlash แล้วเลือกไฟล์ของคุณ',
          'เลือก Lossless สำหรับข้อความดิจิทัล หรือ Balanced (150 DPI) สำหรับเอกสารสแกน',
          'กดบีบอัดและดูเปอร์เซ็นต์ขนาดที่ลดลงทันที',
          'ดาวน์โหลดไฟล์ PDF ขนาดเบาไร้ลายน้ำ',
        ],
        faqs: [
          { q: 'ทำอย่างไรให้ PDF เล็กกว่า 2 MB โดยตัวหนังสือไม่เบลอ?', a: 'โหมด Balanced (150 DPI) ลดขนาดไฟล์สแกนได้ 40%–70% โดยยังอ่านชัดเจน' },
          { q: 'เอกสารสำคัญถูกอัปโหลดหรือไม่?', a: 'ไม่เลย ทุกขั้นตอนเกิดในเบราว์เซอร์ของคุณ' },
          { q: 'ใช้งานบนมือถือได้ไหม?', a: 'ได้ ใช้ผ่าน Chrome หรือ Safari โดยไม่ต้องโหลดแอป' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'วิธีรวมไฟล์ PDF หลายไฟล์เป็นไฟล์เดียวอย่างปลอดภัยและฟรี',
        excerpt: 'จัดเรียงและรวมไฟล์เอกสาร สมัครงาน หรือรายงาน PDF ในเบราว์เซอร์โดยไม่อัปโหลด',
        quickAnswer:
          'ใช้เครื่องมือรวมไฟล์ PDF ของ ToolsFlash เลือกไฟล์ ลากเรียงลำดับ และรวมไฟล์ด้วย pdf-lib ในเครื่องโดยคงคุณภาพต้นฉบับ 100%',
        steps: [
          'เปิดเครื่องมือรวมไฟล์ PDF และเลือกไฟล์อย่างน้อย 2 ไฟล์',
          'ลากสลับลำดับเอกสารตามต้องการ',
          'กดรวมไฟล์เพื่อประมวลผลในเครื่องทันที',
          'ดาวน์โหลดไฟล์ PDF รวมที่สะอาดไร้ลายน้ำ',
        ],
        faqs: [
          { q: 'รวม PDF แล้วความชัดลดลงไหม?', a: 'ไม่ลดครับ ระบบรวมหน้าต้นฉบับโดยตรง' },
          { q: 'รวมได้กี่ไฟล์?', a: 'ไม่จำกัดจำนวนครั้ง แนะนำขนาดรวมไม่เกิน 100 MB บนมือถือ' },
          { q: 'ต้องสมัครสมาชิกไหม?', a: 'ไม่ต้องสมัครครับ' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'วิธีแปลงรูป JPG และ PNG เป็น PDF ฟรีโดยไม่อัปโหลดรูป',
        excerpt: 'เปลี่ยนรูปถ่ายเอกสาร ใบเสร็จ และโน้ตจากมือถือเป็นไฟล์ PDF ขนาด A4 ในไม่กี่วินาที',
        quickAnswer:
          'เปิดเครื่องมือแปลง JPG เป็น PDF บน ToolsFlash เลือกรูปภาพ กำหนดขนาด A4 และสร้าง PDF ในเบราว์เซอร์ทันทีโดยไม่อัปโหลดและไม่มีลายน้ำ',
        steps: [
          'เลือกรูป JPG, PNG หรือ WebP ในเครื่องมือแปลง JPG เป็น PDF',
          'จัดลำดับรูปและเลือกขนาดหน้า A4, Letter หรือพอดีรูป',
          'ตั้งค่าขอบกระดาษและแนวตั้ง/แนวนอน',
          'กดสร้างและดาวน์โหลดไฟล์ PDF ทันที',
        ],
        faqs: [
          { q: 'รวมหลายรูปเป็น PDF ไฟล์เดียวได้ไหม?', a: 'ได้ ทุกรูปจะเรียงเป็นหน้าต่อเนื่องในไฟล์เดียว' },
          { q: 'ขนาดไหนเหมาะสำหรับสั่งพิมพ์?', a: 'ขนาดมาตรฐาน A4 เหมาะที่สุดในประเทศไทย' },
          { q: 'มีลายน้ำติดไหม?', a: 'ไม่มีลายน้ำ 100%' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'วิธีย่อขนาดรูปภาพให้เหลือ 50KB, 100KB หรือ 200KB ฟรีออนไลน์',
        excerpt: 'ปรับน้ำหนักรูปสมัครสอบ รูปติดบัตร และรูปเว็บไซต์ให้ตรงเกณฑ์แบบเรียลไทม์',
        quickAnswer:
          'เปิดเครื่องมือบีบอัดรูปภาพบน ToolsFlash ปรับแถบคุณภาพหรือลดความกว้างพิกเซล พร้อมดูขนาดเป็น KB แบบเรียลไทม์ก่อนดาวน์โหลด',
        steps: [
          'เปิดบีบอัดรูปภาพแล้วเลือกรูป JPG, PNG หรือ WebP',
          'ปรับคุณภาพช่วง 60%–80% พร้อมดูขนาด KB ทันที',
          'หากยังเกิน 50KB ให้ปรับความกว้างประมาณ 700 พิกเซล',
          'ดาวน์โหลดรูปที่พร้อมแนบฟอร์มสมัครทันที',
        ],
        faqs: [
          { q: 'ย่อรูป 2 MB ให้ต่ำกว่า 50KB ไม่ให้แตกทำอย่างไร?', a: 'ปรับความกว้างราว 700 px คู่กับคุณภาพ JPG/WebP ประมาณ 70%' },
          { q: 'ไฟล์แบบไหนเล็กที่สุด?', a: 'WebP และ JPG เล็กกว่า PNG มากสำหรับภาพถ่าย' },
          { q: 'รูปบัตรประจำตัวถูกเก็บไว้ไหม?', a: 'ไม่เก็บเลย ประมวลผลในเบราว์เซอร์เท่านั้น' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'วิธีแปลงวิดีโอ MP4 เป็นไฟล์เสียง MP3 ฟรีในเบราว์เซอร์',
        excerpt: 'แยกเสียง MP3 คมชัด 128–320 kbps จาก MP4 ด้วย FFmpeg WebAssembly โดยไม่อัปโหลด',
        quickAnswer:
          'เปิดเครื่องมือแปลง MP4 เป็น MP3 บน ToolsFlash เลือกวิดีโอ กำหนดบิตเรต 192 หรือ 320 kbps แล้วให้ FFmpeg WebAssembly แยกเสียงในเครื่องได้ทันที',
        steps: [
          'เปิดเครื่องมือแปลง MP4 เป็น MP3 และเลือกไฟล์วิดีโอ',
          'เลือกคุณภาพเสียง 128 kbps (เสียงพูด), 192 kbps (มาตรฐาน) หรือ 320 kbps (เพลง)',
          'เริ่มการแยกเสียงผ่าน FFmpeg WASM ในเบราว์เซอร์',
          'ดาวน์โหลดไฟล์ MP3 ทันทีโดยไม่ต้องรออัปโหลด',
        ],
        faqs: [
          { q: 'ควรเลือกบิตเรต MP3 เท่าไหร่ดี?', a: '128 kbps เหมาะกับเสียงบรรยาย และ 192–320 kbps เหมาะกับเพลง' },
          { q: 'ขนาดวิดีโอสูงสุดที่แนะนำ?', a: 'ไม่เกิน 200 MB บนคอมพิวเตอร์ และ 50 MB บนมือถือ' },
          { q: 'วิดีโอถูกส่งขึ้นเซิร์ฟเวอร์ไหม?', a: 'ไม่ครับ ประมวลผลในเครื่อง 100%' },
        ],
      },
    }
  ),

  it: buildWave2Pack(
    {
      stepsHeading: 'Passaggi rapidi nel browser',
      comparisonHeading: 'Confronto: Browser locale vs. Siti cloud',
      comparisonHeaders: ['Criterio', 'ToolsFlash (Locale)', 'Siti Cloud'],
      privacyHeading: 'Privacy e limiti reali del browser',
      privacyBody:
        'Ogni operazione gira nella memoria locale del browser (pdf-lib, PDF.js, HTML5 Canvas, FFmpeg WASM). Nessun file viene inviato ai server; da smartphone resta sotto 100 MB per lotto.',
      rowPrivacy: ['Privacy file', '100% locale sul dispositivo', 'Caricati su server esterni'],
      rowLimits: ['Account e limiti', 'Gratis, senza limiti', 'Quote giornaliere o login'],
      rowQuality: ['Qualità e filigrane', 'Pulito senza filigrana', 'Spesso funzioni a pagamento'],
    },
    {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'Come comprimere un PDF senza perdere qualità gratis (Zero upload)',
        excerpt: 'Riduci i tuoi PDF sotto i 2 MB mantenendo testi nitidi direttamente nel browser.',
        quickAnswer:
          'Apri Comprimi PDF su ToolsFlash e scegli Struttura senza perdita per PDF testuali o Bilanciato (150 DPI) per scansioni — tutto in locale nel browser.',
        steps: [
          'Apri Comprimi PDF su ToolsFlash e trascina il file.',
          'Scegli Senza perdita per testo digitale o 150 DPI per scansioni.',
          'Avvia la compressione e verifica il risparmio in tempo reale.',
          'Scarica il PDF leggero senza filigrana.',
        ],
        faqs: [
          { q: 'Come portare un PDF sotto i 2 MB leggibile?', a: 'La modalità 150 DPI riduce le scansioni del 40%–70% mantenendo i testi chiari.' },
          { q: 'I documenti vengono caricati online?', a: 'No, tutto resta nel tuo browser.' },
          { q: 'Funziona su smartphone?', a: 'Sì, su Chrome e Safari senza app.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'Come unire più file PDF in modo privato e gratuito',
        excerpt: 'Combina e riordina contratti, CV e allegati PDF senza inviarli nel cloud.',
        quickAnswer:
          'Con Unisci PDF di ToolsFlash puoi selezionare, riordinare e combinare più PDF a livello di oggetti tramite pdf-lib nel browser senza perdita di qualità.',
        steps: [
          'Apri Unisci PDF e seleziona due o più file.',
          'Trascina i documenti nell’ordine esatto.',
          'Clicca su Unisci PDF per combinare localmente in pochi secondi.',
          'Scarica il file unico senza filigrane.',
        ],
        faqs: [
          { q: 'Unire i PDF riduce la qualità?', a: 'No, le pagine originali vengono unite intatte.' },
          { q: 'Quanti PDF posso unire?', a: 'Nessun limite artificiale; su mobile consigliamo sotto i 100 MB.' },
          { q: 'Serve registrarsi?', a: 'Mai, è gratis e immediato.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'Come convertire JPG e PNG in PDF gratis senza caricare foto',
        excerpt: 'Trasforma foto, ricevute e appunti in un PDF A4 ordinato in pochi secondi.',
        quickAnswer:
          'Apri JPG in PDF su ToolsFlash, seleziona le immagini JPG, PNG o WebP, imposta A4 e crea il PDF localmente senza upload né filigrana.',
        steps: [
          'Seleziona una o più immagini in JPG in PDF.',
          'Ordina le foto e scegli formato A4, Letter o Adatta.',
          'Imposta margini e orientamento verticale o orizzontale.',
          'Esporta e scarica subito il PDF.',
        ],
        faqs: [
          { q: 'Posso mettere più foto in un solo PDF?', a: 'Sì, ogni immagine diventa una pagina del PDF.' },
          { q: 'Quale formato è meglio per stampare?', a: 'Il formato standard A4.' },
          { q: 'Aggiunge filigrane?', a: 'Mai, 100% pulito.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'Come comprimere un’immagine a 50 KB, 100 KB o 200 KB gratis',
        excerpt: 'Riduci il peso di foto per concorsi, documenti e siti web al KB esatto.',
        quickAnswer:
          'Apri Comprimi Immagine su ToolsFlash, regola qualità e larghezza e controlla il peso esatto in KB in tempo reale prima di scaricare.',
        steps: [
          'Carica la foto JPG, PNG o WebP in Comprimi Immagine.',
          'Regola la qualità tra 60% e 80% osservando i KB live.',
          'Se supera ancora 50 KB, riduci la larghezza a circa 700 px.',
          'Scarica la foto pronta per qualsiasi portale.',
        ],
        faqs: [
          { q: 'Come ridurre una foto da 2 MB sotto 50 KB?', a: 'Imposta larghezza ~700 px e qualità JPG/WebP intorno al 70%.' },
          { q: 'Quale formato pesa meno?', a: 'WebP e JPG sono molto più leggeri di PNG per le fotografie.' },
          { q: 'Le fototessere vengono salvate?', a: 'Mai, tutto gira in locale nel browser.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'Come convertire MP4 in MP3 gratis direttamente nel browser',
        excerpt: 'Estrai audio MP3 pulito (128–320 kbps) da video MP4 localmente con FFmpeg WASM.',
        quickAnswer:
          'Apri MP4 in MP3 su ToolsFlash, scegli il video, seleziona 192 o 320 kbps ed estrai la traccia MP3 localmente con FFmpeg WebAssembly senza upload.',
        steps: [
          'Apri MP4 in MP3 e seleziona il tuo video locale.',
          'Scegli 128 kbps (voce), 192 kbps (standard) o 320 kbps (musica).',
          'Avvia la conversione locale tramite FFmpeg WASM.',
          'Scarica subito il file MP3 pulito.',
        ],
        faqs: [
          { q: 'Quale bitrate MP3 conviene?', a: '128 kbps per lezioni/podcast, 192–320 kbps per musica.' },
          { q: 'Dimensione massima consigliata?', a: 'Fino a 200 MB su PC e 50 MB su smartphone.' },
          { q: 'Il video viene caricato online?', a: 'No, tutto avviene sul tuo dispositivo.' },
        ],
      },
    }
  ),

  bn: buildWave2Pack(
    {
      stepsHeading: 'ব্রাউজারে সহজ ধাপসমূহ',
      comparisonHeading: 'তুলনা: লোকাল ব্রাউজার টুল বনাম ক্লাউড আপলোড ওয়েবসাইট',
      comparisonHeaders: ['মানদণ্ড', 'ToolsFlash (লোকাল)', 'ক্লাউড সাইট'],
      privacyHeading: 'গোপনীয়তা ও ব্রাউজারের সীমাবদ্ধতা',
      privacyBody:
        'pdf-lib, PDF.js, HTML5 Canvas ও FFmpeg WebAssembly-র মাধ্যমে সব কাজ আপনার ব্রাউজারেই হয়। কোনো ফাইল সার্ভারে যায় না; মোবাইলে ১০০ MB-এর কম ফাইল ব্যবহার করা উত্তম।',
      rowPrivacy: ['ফাইলের নিরাপত্তা', '১০০% লোকাল ডিভাইসে', 'সার্ভারে আপলোড হয়'],
      rowLimits: ['লগইন ও সীমা', 'সম্পূর্ণ ফ্রি ও সীমাহীন', 'দৈনিক সীমা বা লগইন'],
      rowQuality: ['মান ও ওয়াটারমার্ক', 'ওয়াটারমার্কমুক্ত পরিষ্কার', 'প্রিমিয়াম লক থাকে'],
    },
    {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'মান নষ্ট না করে ফ্রি PDF কমপ্রেস করার নিয়ম (আপলোড ছাড়াই)',
        excerpt: 'ইমেইল ও চাকরির পোর্টালের জন্য PDF-কে পরিষ্কার রেখে ২ MB-এর নিচে নামিয়ে আনুন।',
        quickAnswer:
          'ToolsFlash PDF কমপ্রেসর খুলে টেক্সট PDF-এর জন্য Lossless এবং স্ক্যান করা ফাইলের জন্য Balanced (150 DPI) নির্বাচন করুন — সম্পূর্ণ লোকালভাবে।',
        steps: [
          'ToolsFlash PDF কমপ্রেসরে আপনার PDF ফাইলটি নির্বাচন করুন।',
          'টেক্সট PDF হলে Lossless বা স্ক্যান হলে Balanced (150 DPI) বেছে নিন।',
          'কমপ্রেস বাটনে ক্লিক করে তাৎক্ষণিক সাশ্রয় দেখুন।',
          'ওয়াটারমার্ক ছাড়া হালকা PDF ডাউনলোড করুন।',
        ],
        faqs: [
          { q: 'কীভাবে PDF ২ MB-এর নিচে পরিষ্কার রাখবো?', a: 'Balanced (150 DPI) মোডে স্ক্যান PDF ৪০%–৭০% ছোট হয় এবং লেখা স্পষ্ট থাকে।' },
          { q: 'আমার নথি কি সার্ভারে জমা হয়?', a: 'না, সব কাজ আপনার ব্রাউজারেই হয়।' },
          { q: 'মোবাইলে কাজ করে?', a: 'হ্যাঁ, কোনো অ্যাপ ছাড়াই।' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'একাধিক PDF ফাইল একসাথে মার্জ করার নিরাপদ ও ফ্রি উপায়',
        excerpt: 'সিভি, সনদ ও রিপোর্টের আলাদা PDF-গুলো ক্লাউডে না পাঠিয়েই একটি ফাইলে জোড়া দিন।',
        quickAnswer:
          'ToolsFlash PDF মার্জ টুলে ফাইলগুলো নির্বাচন করে ক্রম সাজিয়ে নিন এবং pdf-lib-এর মাধ্যমে ব্রাউজারেই মূল মান অক্ষুণ্ণ রেখে জোড়া লাগান।',
        steps: [
          'PDF মার্জ টুলে ২ বা ততোধিক ফাইল নির্বাচন করুন।',
          'টেনে নিয়ে সঠিক ক্রম সাজান।',
          'মার্জ ক্লিক করলে কয়েক সেকেন্ডেই ফাইল যুক্ত হবে।',
          'পরিষ্কার নতুন PDF ডাউনলোড করুন।',
        ],
        faqs: [
          { q: 'জোড়া লাগালে কি মান কমে?', a: 'না, মূল PDF পৃষ্ঠা অবিকৃত থাকে।' },
          { q: 'কতটি ফাইল জোড়া দেওয়া যাবে?', a: 'কৃত্রিম সীমা নেই; মোবাইলে মোট ১০০ MB-এর মধ্যে রাখা ভালো।' },
          { q: 'অ্যাকাউন্ট লাগবে?', a: 'না, সম্পূর্ণ ফ্রি।' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'ছবি (JPG ও PNG) থেকে ফ্রি PDF বানানোর নিয়ম (আপলোড ছাড়া)',
        excerpt: 'মোবাইলে তোলা নোট, রসিদ ও ডকুমেন্ট ছবিকে দ্রুত A4 PDF বানান।',
        quickAnswer:
          'ToolsFlash JPG থেকে PDF টুলে ছবি নির্বাচন করে A4 মাপ ঠিক করুন এবং ব্রাউজারেই ওয়াটারমার্ক ছাড়া PDF ডাউনলোড করুন।',
        steps: [
          'JPG থেকে PDF টুলে এক বা একাধিক ছবি বেছে নিন।',
          'ছবির ক্রম সাজান এবং A4 বা Fit-to-Image নির্বাচন করুন।',
          'মার্জিন ও পেজের দিক ঠিক করুন।',
          'তৈরি হওয়া PDF সাথে সাথে ডাউনলোড করুন।',
        ],
        faqs: [
          { q: 'অনেক ছবি একটি PDF করা যাবে?', a: 'হ্যাঁ, প্রতিটি ছবি ক্রমানুসারে এক PDF-এ যুক্ত হবে।' },
          { q: 'প্রিন্টের জন্য কোন সাইজ ভালো?', a: 'স্ট্যান্ডার্ড A4 সাইজ সবচেয়ে উপযুক্ত।' },
          { q: 'কোনো ওয়াটারমার্ক থাকবে?', a: 'কখনই না।' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'ছবির সাইজ ৫০KB, ১০০KB বা ২০০KB করার ফ্রি অনলাইন উপায়',
        excerpt: 'চাকরি, ভর্তি ও পাসপোর্ট ফর্মের জন্য ছবির সঠিক KB সাইজ সহজেই ঠিক করুন।',
        quickAnswer:
          'ToolsFlash ছবি কমপ্রেসরে ছবি নিয়ে কোয়ালিটি স্লাইডার ও প্রস্থ সামঞ্জস্য করুন এবং লাইভ KB দেখে ৫০KB বা ১০০KB-এর নিচে নামিয়ে নিন।',
        steps: [
          'ছবি কমপ্রেসরে আপনার JPG, PNG বা WebP ছবি নির্বাচন করুন।',
          'কোয়ালিটি ৬০%–৮০% রেখে লাইভ KB সাইজ দেখুন।',
          '৫০KB-এর বেশি হলে প্রস্থ প্রায় ৭০০ px-এ নামান।',
          'ফর্মে আপলোডের উপযোগী ছবি ডাউনলোড করুন।',
        ],
        faqs: [
          { q: '২ MB ছবি ৫০KB-এর নিচে কীভাবে আনবো?', a: 'প্রস্থ প্রায় ৭০০ px এবং JPG/WebP কোয়ালিটি ৭০% রাখলে ছবি স্পষ্ট ও হালকা হয়।' },
          { q: 'কোন ফরম্যাট সবচেয়ে ছোট হয়?', a: 'ছবির জন্য WebP ও JPG, PNG-এর চেয়ে অনেক ছোট।' },
          { q: 'আমার ছবি কি সেভ হয়?', a: 'না, সবকিছু ব্রাউজারেই লোকাল থাকে।' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'ব্রাউজারে লোকালভাবে MP4 ভিডিও থেকে MP3 অডিও তৈরির ফ্রি উপায়',
        excerpt: 'ভিডিও আপলোড ছাড়াই FFmpeg WebAssembly দিয়ে ১২৮–৩২০ kbps MP3 বের করুন।',
        quickAnswer:
          'ToolsFlash MP4 থেকে MP3 কনভার্টারে ভিডিও বেছে ১৯২ বা ৩২০ kbps নির্বাচন করুন এবং আপলোড ছাড়াই সরাসরি ব্রাউজারে MP3 ডাউনলোড করুন।',
        steps: [
          'MP4 থেকে MP3 টুলে ভিডিও ফাইল নির্বাচন করুন।',
          '১২৮ kbps (বক্তৃতা), ১৯২ kbps (সাধারণ) বা ৩২০ kbps (গান) বেছে নিন।',
          'লোকাল FFmpeg WASM দিয়ে রূপান্তর শুরু করুন।',
          'পরিষ্কার MP3 অডিও ডাউনলোড করুন।',
        ],
        faqs: [
          { q: 'কোন বিটরেট সবচেয়ে ভালো?', a: 'কথাবার্তার জন্য ১২৮ kbps এবং গানের জন্য ১৯২–৩২০ kbps উত্তম।' },
          { q: 'ভিডিওর সর্বোচ্চ সাইজ কত হওয়া উচিত?', a: 'কম্পিউটারে ২০০ MB ও মোবাইলে ৫০ MB পর্যন্ত সবচেয়ে ভালো চলে।' },
          { q: 'ভিডিও কি সার্ভারে আপলোড হয়?', a: 'না, সম্পূর্ণ লোকাল প্রসেসিং।' },
        ],
      },
    }
  ),

  pl: buildWave2Pack(
    {
      stepsHeading: 'Szybkie kroki w przeglądarce',
      comparisonHeading: 'Porównanie: Przeglądarka lokalnie vs Serwisy w chmurze',
      comparisonHeaders: ['Kryterium', 'ToolsFlash (Lokalnie)', 'Strony w chmurze'],
      privacyHeading: 'Prywatność i realne limity przeglądarki',
      privacyBody:
        'Wszystko działa w pamięci Twojej przeglądarki (pdf-lib, PDF.js, HTML5 Canvas, FFmpeg WASM) bez wysyłania plików na serwer. Na smartfonie zalecamy paczki poniżej 100 MB.',
      rowPrivacy: ['Prywatność plików', '100% lokalnie na urządzeniu', 'Wysyłane na obce serwery'],
      rowLimits: ['Konto i limity', 'Za darmo bez limitów', 'Limity dzienne lub login'],
      rowQuality: ['Jakość i znaki', 'Bez znaków wodnych', 'Często opcje płatne'],
    },
    {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'Jak skompresować PDF bez utraty jakości za darmo (Bez wysyłania)',
        excerpt: 'Zmniejsz pliki PDF poniżej 2 MB zachowując ostry tekst bezpośrednio w przeglądarce.',
        quickAnswer:
          'Otwórz Kompresuj PDF w ToolsFlash i wybierz tryb Bezstratny dla tekstu lub Zrównoważony (150 DPI) dla skanów — 100% lokalnie bez wysyłania na serwer.',
        steps: [
          'Otwórz Kompresuj PDF na ToolsFlash i upuść swój dokument.',
          'Wybierz Bezstratny dla tekstu wektorowego lub 150 DPI dla skanów.',
          'Uruchom kompresję i sprawdź zmniejszenie rozmiaru na żywo.',
          'Pobierz lekki plik PDF bez znaku wodnego.',
        ],
        faqs: [
          { q: 'Jak zmniejszyć PDF poniżej 2 MB bez rozmycia?', a: 'Tryb 150 DPI zmniejsza skany o 40%–70%, zachowując dobrą czytelność.' },
          { q: 'Czy umowy są wysyłane w sieć?', a: 'Nie, wszystko odbywa się lokalnie w przeglądarce.' },
          { q: 'Czy działa na telefonie?', a: 'Tak, w Chrome i Safari bez aplikacji.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'Jak połączyć wiele plików PDF prywatnie i za darmo',
        excerpt: 'Scalaj i układaj dokumenty PDF w jeden plik lokalnie bez wysyłania do chmury.',
        quickAnswer:
          'W narzędziu Połącz PDF na ToolsFlash wybierz pliki, przeciągnij je we właściwej kolejności i połącz lokalnie przez pdf-lib w oryginalnej jakości.',
        steps: [
          'Otwórz Połącz PDF i wskaż co najmniej dwa pliki.',
          'Ustaw kolejność dokumentów metodą przeciągnij i upuść.',
          'Kliknij Połącz, aby złożyć plik lokalnie w kilka sekund.',
          'Pobierz gotowy PDF bez znaku wodnego.',
        ],
        faqs: [
          { q: 'Czy łączenie obniża jakość stron?', a: 'Nie, łączone są oryginalne obiekty PDF.' },
          { q: 'Ile plików można połączyć?', a: 'Brak sztucznych limitów; na telefonie zalecamy do 100 MB.' },
          { q: 'Czy trzeba się logować?', a: 'Nie, działa od razu za darmo.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'Jak zamienić zdjęcia JPG i PNG na PDF za darmo bez wysyłania',
        excerpt: 'Przekształć zdjęcia z telefonu, paragony i notatki w uporządkowany PDF A4.',
        quickAnswer:
          'Otwórz JPG na PDF na ToolsFlash, wybierz zdjęcia JPG/PNG/WebP, ustaw format A4 i wygeneruj PDF lokalnie bez wysyłania i bez znaków wodnych.',
        steps: [
          'Wybierz jedno lub więcej zdjęć w narzędziu JPG na PDF.',
          'Ustaw kolejność i rozmiar strony (A4, Letter lub Dopasuj).',
          'Dobierz marginesy oraz orientację pionową lub poziomą.',
          'Pobierz czysty plik PDF w kilka sekund.',
        ],
        faqs: [
          { q: 'Czy mogę połączyć wiele zdjęć w jeden PDF?', a: 'Tak, każde zdjęcie stanie się kolejną stroną PDF.' },
          { q: 'Jaki rozmiar wybrać do druku?', a: 'Standardowy format A4.' },
          { q: 'Czy plik ma znak wodny?', a: 'Nigdy.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'Jak zmniejszyć zdjęcie do 50 KB, 100 KB lub 200 KB online za darmo',
        excerpt: 'Dopasuj wagę zdjęć do formularzy rekrutacyjnych, dokumentów i stron WWW.',
        quickAnswer:
          'Otwórz Kompresja Zdjęć na ToolsFlash, wyreguluj jakość lub szerokość w pikselach i obserwuj dokładny rozmiar w KB na żywo przed pobraniem.',
        steps: [
          'Wskaż zdjęcie JPG, PNG lub WebP w Kompresji Zdjęć.',
          'Ustaw jakość 60%–80% i sprawdź rozmiar w KB na żywo.',
          'Jeśli nadal przekracza 50 KB, zmniejsz szerokość do ~700 px.',
          'Pobierz zoptymalizowane zdjęcie.',
        ],
        faqs: [
          { q: 'Jak zejść ze zdjęcia 2 MB poniżej 50 KB?', a: 'Szerokość ~700 px przy jakości JPG/WebP około 70% daje najlepszy efekt.' },
          { q: 'Który format zajmuje najmniej miejsca?', a: 'WebP i JPG są znacznie lżejsze niż PNG dla fotografii.' },
          { q: 'Czy zdjęcia dokumentów są zapisywane?', a: 'Nie, przetwarzanie odbywa się lokalnie.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'Jak zamienić wideo MP4 na MP3 za darmo lokalnie w przeglądarce',
        excerpt: 'Wyciągnij czysty dźwięk MP3 (128–320 kbps) z MP4 dzięki FFmpeg WebAssembly.',
        quickAnswer:
          'Otwórz MP4 na MP3 na ToolsFlash, wskaż wideo, wybierz 192 lub 320 kbps i wyodrębnij ścieżkę MP3 lokalnie przez FFmpeg WebAssembly bez wysyłania pliku.',
        steps: [
          'Otwórz MP4 na MP3 i wybierz plik wideo z dysku.',
          'Wybierz bitrate: 128 kbps (mowa), 192 kbps (standard) lub 320 kbps (muzyka).',
          'Rozpocznij lokalną konwersję FFmpeg WASM.',
          'Pobierz gotowy plik MP3 bez czekania na upload.',
        ],
        faqs: [
          { q: 'Jaki bitrate MP3 wybrać?', a: '128 kbps dla wykładów i podcastów, 192–320 kbps dla muzyki.' },
          { q: 'Jaki maksymalny rozmiar wideo?', a: 'Do 200 MB na komputerze i 50 MB na smartfonie.' },
          { q: 'Czy plik jest wysyłany na serwer?', a: 'Nie, wszystko zachodzi lokalnie.' },
        ],
      },
    }
  ),

  ms: buildWave2Pack(
    {
      stepsHeading: 'Langkah Pantas dalam Pelayar',
      comparisonHeading: 'Perbandingan: Pelayar Tempatan vs Laman Muat Naik Awan',
      comparisonHeaders: ['Kriteria', 'ToolsFlash (Tempatan)', 'Laman Awan'],
      privacyHeading: 'Privasi & Had Sebenar Pelayar',
      privacyBody:
        'Semua proses berjalan dalam memori pelayar anda menggunakan pdf-lib, PDF.js, HTML5 Canvas atau FFmpeg WASM. Tiada fail dimuat naik ke pelayan; pada telefon kekalkan di bawah 100 MB setiap sesi.',
      rowPrivacy: ['Privasi Fail', '100% tempatan di peranti', 'Dimuat naik ke pelayan luar'],
      rowLimits: ['Akaun & Had', 'Percuma tanpa had', 'Kuota harian atau log masuk'],
      rowQuality: ['Kualiti & Tera Air', 'Bersih tanpa tera air', 'Sering berbayar'],
    },
    {
      'how-to-compress-pdf-without-losing-quality': {
        title: 'Cara Mampatkan PDF Tanpa Hilang Kualiti Percuma (Tanpa Muat Naik)',
        excerpt: 'Kecilkan saiz fail PDF bawah 2 MB dengan teks kekal tajam terus dalam pelayar.',
        quickAnswer:
          'Buka Mampatkan PDF di ToolsFlash, pilih Lossless untuk teks digital atau Balanced (150 DPI) untuk imbasan — 100% tempatan dalam pelayar tanpa muat naik.',
        steps: [
          'Buka Mampatkan PDF di ToolsFlash dan pilih fail anda.',
          'Pilih Lossless untuk dokumen teks atau Balanced (150 DPI) untuk PDF imbasan.',
          'Klik Mampat dan lihat pengurangan saiz secara langsung.',
          'Muat turun PDF ringan tanpa tera air.',
        ],
        faqs: [
          { q: 'Bagaimana kecilkan PDF bawah 2 MB supaya kekal jelas?', a: 'Mod Balanced (150 DPI) mengurangkan 40%–70% saiz imbasan sambil mengekalkan kejelasan teks.' },
          { q: 'Adakah dokumen rasmi saya dimuat naik?', a: 'Tidak, semua proses kekal di pelayar anda.' },
          { q: 'Boleh guna di telefon pintar?', a: 'Ya, terus pada Chrome dan Safari tanpa aplikasi.' },
        ],
      },
      'how-to-merge-pdf-files-privately': {
        title: 'Cara Gabungkan Beberapa Fail PDF Secara Peribadi & Percuma',
        excerpt: 'Satukan dan susun dokumen PDF kerja atau sijil terus di peranti tanpa awan.',
        quickAnswer:
          'Buka Gabung PDF di ToolsFlash, pilih fail PDF anda, seret untuk menyusun urutan dan gabungkan secara tempatan dengan pdf-lib tanpa tera air.',
        steps: [
          'Buka Gabung PDF dan pilih dua atau lebih fail PDF.',
          'Seret kad fail mengikut susunan halaman yang dikehendaki.',
          'Klik Gabung untuk penyatuan segera secara tempatan.',
          'Muat turun satu fail PDF bersih tanpa tera air.',
        ],
        faqs: [
          { q: 'Adakah kualiti PDF menurun selepas digabung?', a: 'Tidak, objek PDF asal digabungkan tanpa perubahan.' },
          { q: 'Berapa banyak fail boleh digabung?', a: 'Tiada had buatan; disaran bawah 100 MB setiap kelompok di telefon.' },
          { q: 'Perlu daftar akaun?', a: 'Tidak perlu, percuma serta-merta.' },
        ],
      },
      'how-to-convert-jpg-to-pdf-free-without-uploading': {
        title: 'Cara Tukar Foto JPG & PNG ke PDF Percuma Tanpa Muat Naik',
        excerpt: 'Gabungkan gambar telefon, resit dan nota menjadi dokumen PDF A4 kemas.',
        quickAnswer:
          'Gunakan JPG ke PDF di ToolsFlash untuk memilih gambar JPG, PNG atau WebP, tetapkan saiz A4 dan jana PDF tempatan tanpa muat naik atau tera air.',
        steps: [
          'Buka JPG ke PDF dan pilih satu atau beberapa gambar.',
          'Susun gambar dan pilih saiz halaman A4, Letter atau Muat Gambar.',
          'Tetapkan jidar serta orientasi potret atau landskap.',
          'Eksport dan muat turun PDF dalam beberapa saat.',
        ],
        faqs: [
          { q: 'Bolehkah banyak gambar dijadikan satu PDF?', a: 'Ya, setiap gambar menjadi halaman tersusun dalam satu PDF.' },
          { q: 'Saiz kertas apa sesuai untuk cetakan?', a: 'Saiz standard A4 paling sesuai di Malaysia.' },
          { q: 'Adakah tera air ditambah?', a: 'Tidak sekali-kali.' },
        ],
      },
      'how-to-compress-image-to-50kb-100kb-200kb-online-free': {
        title: 'Cara Mampatkan Gambar ke 50 KB, 100 KB atau 200 KB Percuma',
        excerpt: 'Laraskan berat foto untuk borang permohonan rasmi, pasport dan laman web.',
        quickAnswer:
          'Buka Mampatkan Imej di ToolsFlash, laraskan peluncur kualiti atau lebar piksel dan pantau saiz KB secara langsung sebelum memuat turun.',
        steps: [
          'Buka Mampatkan Imej dan pilih foto JPG, PNG atau WebP.',
          'Tetapkan kualiti antara 60%–80% sambil melihat saiz KB langsung.',
          'Jika masih melebihi 50 KB, kecilkan lebar kepada sekitar 700 px.',
          'Muat turun gambar sedia digunakan pada portal rasmi.',
        ],
        faqs: [
          { q: 'Bagaimana kecilkan foto 2 MB bawah 50 KB tanpa kabur?', a: 'Gabungkan lebar ~700 px dengan kualiti JPG/WebP sekitar 70%.' },
          { q: 'Format mana paling kecil?', a: 'WebP dan JPG jauh lebih ringan berbanding PNG bagi foto.' },
          { q: 'Adakah gambar pasport saya disimpan?', a: 'Tidak pernah, semua berjalan tempatan di pelayar.' },
        ],
      },
      'how-to-convert-mp4-to-mp3-locally-in-browser': {
        title: 'Cara Tukar Video MP4 ke Audio MP3 Percuma dalam Pelayar',
        excerpt: 'Ekstrak audio MP3 jelas (128–320 kbps) daripada MP4 secara tempatan dengan FFmpeg WASM.',
        quickAnswer:
          'Buka MP4 ke MP3 di ToolsFlash, pilih video anda, tetapkan kadar bit 192 atau 320 kbps dan ekstrak MP3 secara tempatan menggunakan FFmpeg WebAssembly tanpa muat naik.',
        steps: [
          'Buka alat MP4 ke MP3 dan pilih fail video anda.',
          'Pilih 128 kbps (suara), 192 kbps (standard) atau 320 kbps (muzik).',
          'Mulakan pengekstrakan tempatan menerusi FFmpeg WASM.',
          'Muat turun fail audio MP3 bersih serta-merta.',
        ],
        faqs: [
          { q: 'Kadar bit MP3 mana paling sesuai?', a: '128 kbps untuk kuliah/podcast; 192–320 kbps untuk muzik.' },
          { q: 'Saiz maksimum video yang disarankan?', a: 'Sehingga 200 MB di PC dan 50 MB di telefon.' },
          { q: 'Adakah video dimuat naik ke pelayan?', a: 'Tidak, semua diproses secara tempatan.' },
        ],
      },
    }
  ),
};
