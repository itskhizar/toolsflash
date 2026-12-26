export interface KeywordStat {
  word: string;
  count: number;
  density: number;
}

export interface WordCounterStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  readingTimeSec: number;
  speakingTimeSec: number;
  topKeywords: KeywordStat[];
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were', 'have', 'has',
  'had', 'but', 'not', 'you', 'your', 'our', 'can', 'will', 'all', 'one', 'about', 'into',
  'out', 'its', 'they', 'their', 'what', 'when', 'where', 'which', 'who', 'how', 'more',
  'also', 'just', 'than', 'then', 'into', 'over', 'some', 'such', 'only', 'very',
]);

export function analyzeText(input: string): WordCounterStats {
  const characters = input.length;
  const charactersNoSpaces = input.replace(/\s/g, '').length;
  const trimmed = input.trim();

  if (!trimmed) {
    return {
      words: 0,
      characters,
      charactersNoSpaces,
      sentences: 0,
      paragraphs: 0,
      readingTimeSec: 0,
      speakingTimeSec: 0,
      topKeywords: [],
    };
  }

  const wordTokens = trimmed.match(/[\p{L}\p{N}'-]+/gu) ?? [];
  const words = wordTokens.length;
  const sentences = trimmed
    .split(/[.!?]+(?:\s|$)/)
    .map((s) => s.trim())
    .filter(Boolean).length;
  const paragraphs = trimmed
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean).length;

  const readingTimeSec = Math.ceil((words / 200) * 60);
  const speakingTimeSec = Math.ceil((words / 130) * 60);

  const freq = new Map<string, number>();
  for (const raw of wordTokens) {
    const w = raw.toLowerCase().replace(/^['-]+|['-]+$/g, '');
    if (w.length < 3 || STOP_WORDS.has(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }

  const topKeywords: KeywordStat[] = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([word, count]) => ({
      word,
      count,
      density: words > 0 ? Number(((count / words) * 100).toFixed(1)) : 0,
    }));

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    readingTimeSec,
    speakingTimeSec,
    topKeywords,
  };
}

export function formatDurationSeconds(seconds: number): string {
  if (seconds <= 0) return '0s';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}
