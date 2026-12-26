export type LoremUnit = 'paragraphs' | 'sentences' | 'words';
export type LoremFormat = 'plain' | 'html';

export interface LoremOptions {
  unit: LoremUnit;
  count: number;
  startWithClassic?: boolean;
  format?: LoremFormat;
  variation?: number;
}

export interface LoremResult {
  output: string;
  paragraphs: number;
  sentences: number;
  words: number;
  characters: number;
}

const CLASSIC_OPENING =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

const LATIN_SENTENCES: readonly string[] = [
  'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
  'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
  'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam.',
  'Eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.',
  'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos.',
  'Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.',
  'Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam, nisi ut aliquid ex ea commodi consequatur.',
  'Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur.',
  'At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti.',
  'Et harum quidem rerum facilis est et expedita distinctio nam libero tempore, cum soluta nobis est eligendi optio.',
  'Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet ut et voluptates repudiandae sint.',
  'Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias consequatur aut perferendis doloribus.',
  'Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime placeat facere possimus.',
  'Omnis voluptas assumenda est, omnis dolor repellendus temporibus autem quibusdam et aut officiis debitis.',
  'Curabitur pretium tincidunt lacus nulla gravida orci a odio nullam varius turpis et commodo pharetra.',
  'Est eros bibendum elit, nec luctus magna felis sollicitudin mauris integer in mauris eu nibh euismod gravida.',
  'Duis ac tellus et risus vulputate vehicula donec lobortis risus a elit et etiam tempor.',
  'Ut ullamcorper ligula eu tempor congue, eros est euismod turpis, id tincidunt sapien risus a quam.',
  'Maecenas fermentum consequat mi donec fermentum pellentesque malesuada nulla a mi.',
  'Duis sapien sem, aliquet nec, commodo eget, consequat quis, neque aliquam faucibus elit ut dictum aliquet.',
  'Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas.',
  'Vestibulum tortor quam, feugiat vitae, ultricies eget, tempor sit amet, ante donec eu libero sit amet quam egestas semper.',
  'Aenean ultricies mi vitae est mauris placerat eleifend leo quisque sit amet est et sapien ullamcorper pharetra.',
  'Praesent dapibus, neque id cursus faucibus, tortor neque egestas augue, eu vulputate magna eros eu erat.',
  'Aliquam erat volutpat nam dui mi, tincidunt quis, accumsan porttitor, facilisis luctus, metus.',
  'Phasellus ultrices nulla quis nibh quisque a lectus donec consectetuer ligula vulputate sem tristique cursus.',
  'Nam nulla quam, gravida non, commodo a, sodales sit amet, nisi pellentesque fermentum dolor.',
  'Aliquam quam lectus, facilisis auctor, ultrices ut, elementum vulputate, nunc sed adipiscing ornare risus.',
  'Morbi est est, blandit sit amet, sagittis vel, euismod vel, velit pellentesque egestas sem.',
];

const CLASSIC_WORDS: readonly string[] = CLASSIC_OPENING.replace(/[.,]/g, '').split(/\s+/);

const LATIN_WORD_POOL: readonly string[] = LATIN_SENTENCES.join(' ')
  .replace(/[.,]/g, '')
  .split(/\s+/)
  .filter(Boolean);

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function getSentenceAt(index: number, offset: number): string {
  const poolIndex = (index + offset) % LATIN_SENTENCES.length;
  return LATIN_SENTENCES[poolIndex];
}

function capitalizeFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Generates authentic Latin Lorem Ipsum paragraphs, sentences, or exact word counts.
 */
export function generateLoremIpsum(opts: LoremOptions): LoremResult {
  const {
    unit,
    startWithClassic = true,
    format = 'plain',
    variation = 0,
  } = opts;

  const offset = Math.abs(Math.floor(variation)) % LATIN_SENTENCES.length;
  const paragraphList: string[] = [];

  if (unit === 'paragraphs') {
    const count = clamp(opts.count, 1, 20);
    let sentenceCursor = 0;

    for (let p = 0; p < count; p += 1) {
      const targetSentences = 4 + ((p + offset) % 2);
      const sentences: string[] = [];

      for (let s = 0; s < targetSentences; s += 1) {
        if (p === 0 && s === 0 && startWithClassic) {
          sentences.push(CLASSIC_OPENING);
        } else {
          sentences.push(getSentenceAt(sentenceCursor, offset));
          sentenceCursor += 1;
        }
      }
      paragraphList.push(sentences.join(' '));
    }
  } else if (unit === 'sentences') {
    const count = clamp(opts.count, 1, 50);
    const sentences: string[] = [];
    let cursor = 0;
    for (let s = 0; s < count; s += 1) {
      if (s === 0 && startWithClassic) {
        sentences.push(CLASSIC_OPENING);
      } else {
        sentences.push(getSentenceAt(cursor, offset));
        cursor += 1;
      }
    }
    paragraphList.push(sentences.join(' '));
  } else {
    const count = clamp(opts.count, 5, 500);
    const words: string[] = [];

    if (startWithClassic) {
      for (let i = 0; i < Math.min(count, CLASSIC_WORDS.length); i += 1) {
        words.push(CLASSIC_WORDS[i]);
      }
    }

    let poolIdx = (offset * 7) % LATIN_WORD_POOL.length;
    while (words.length < count) {
      const nextWord = LATIN_WORD_POOL[poolIdx % LATIN_WORD_POOL.length];
      words.push(words.length === 0 ? capitalizeFirst(nextWord) : nextWord.toLowerCase());
      poolIdx += 1;
    }

    // Add natural sentence breaks roughly every 12-16 words
    const formattedWords = words.map((word, idx) => {
      const isLast = idx === words.length - 1;
      if (isLast) {
        return `${word}.`;
      }
      if (idx > 0 && idx % 14 === 13 && idx < words.length - 3) {
        return `${word}.`;
      }
      if (idx > 0 && (idx - 1) % 14 === 13 && idx < words.length - 2) {
        return capitalizeFirst(word);
      }
      return word;
    });

    paragraphList.push(formattedWords.join(' '));
  }

  const plainJoined = paragraphList.join('\n\n');
  const output =
    format === 'html'
      ? paragraphList.map((p) => `<p>${p}</p>`).join('\n')
      : plainJoined;

  const wordsCount = plainJoined.trim() ? plainJoined.trim().split(/\s+/).length : 0;
  const sentencesCount = (plainJoined.match(/[.!?]+/g) ?? []).length;

  return {
    output,
    paragraphs: paragraphList.length,
    sentences: sentencesCount,
    words: wordsCount,
    characters: output.length,
  };
}
