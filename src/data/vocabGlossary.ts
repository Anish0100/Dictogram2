// Offline student vocabulary & simple-synonym guide (no external dictionary URLs at runtime)

export interface VocabLookupResult {
  word: string;
  synonyms: string;
  source: 'Insert Glossary' | 'Synonyms & Meaning';
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'any', 'can', 'had',
  'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how',
  'its', 'may', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'did', 'let',
  'put', 'say', 'she', 'too', 'use', 'with', 'that', 'this', 'from', 'they',
  'have', 'were', 'been', 'what', 'when', 'make', 'like', 'time', 'just',
  'know', 'take', 'into', 'year', 'your', 'good', 'some', 'could', 'them',
  'than', 'then', 'look', 'only', 'come', 'over', 'also', 'back', 'work',
  'well', 'even', 'want', 'give', 'most', 'only', 'made', 'said', 'will',
  'much', 'very', 'more', 'once', 'many', 'such', 'here', 'each', 'both',
]);

const VOCAB_BANK: Record<string, string> = {
  enormous: 'big, giant',
  vast: 'huge, wide, massive',
  contemporary: 'modern, current, from the same time period',
  slapstick: 'silly physical comedy (falling, chasing, throwing things)',
  preserved: 'saved, protected, kept safe',
  classic: 'famous old favourite, timeless work',
  genius: 'brilliant talent, great skill',
  popularity: 'being liked by many people, fame',
  dialogue: 'spoken conversation, talk',
  talkie: 'early film with spoken sound',
  express: 'show, share feelings or ideas',
  interacts: 'communicates, connects with others',
  shabby: 'worn-out, scruffy, tattered',
  outcast: 'outsider, person left out by others',
  onlooker: 'watcher, spectator, bystander',
  loner: 'person who stays alone',
  encounters: 'meetings, brief visits',
  ignores: 'pays no attention to, overlooks',
  treasure: 'value deeply, cherish',
  deservedly: 'rightly, fairly earned',
  emotional: 'full of strong feelings, moving',
  restored: 'brought back, repaired',
  globally: 'worldwide, across the earth',
  barrier: 'block, wall, obstacle',
  witnessed: 'saw in person, watched',
  widespread: 'common everywhere, far-reaching',
  treasured: 'much-loved, special, cherished',
  snuffling: 'quiet crying, breathing softly through the nose',
  spotlight: 'bright beam of stage light focusing on one person',
  bowed: 'bent forward politely to thank an audience',
  magical: 'wonderful, enchanting, extraordinary',
  comedian: 'funny performer, comic actor',
  decades: 'periods of ten years, many years',
  era: 'age, period of history',
  identified: 'found, named, spotted',
  promote: 'advertise, publicise',
  billboards: 'large outdoor advertising boards',
  adopting: 'choosing, taking on',
  debut: 'first public appearance',
  producer: 'person who organises and pays for making a film',
  fortune: 'great wealth, big success',
  soulful: 'deeply expressive, full of feeling',
  handful: 'small number, a few',
  influence: 'effect, inspiration on someone else',
  arguably: 'possibly, could be reasoned',
  disciple: 'loyal follower, student, pupil',
  professor: 'expert teacher, master',
  translation: 'changing words from one language into another',
  // Additional words across the other Checkpoint passages
  estuary: 'wide mouth of a river where fresh water meets sea tides',
  migrating: 'travelling seasonally from one region to another',
  deceptively: 'misleadingly, seeming one way when the truth is different',
  teeming: 'packed full, overflowing',
  pantry: 'food store, cupboard',
  salinity: 'saltiness of water',
  curlew: 'long-legged coastal bird with a curved beak',
  silt: 'fine mud carried by water',
  wasteland: 'empty, ruined land',
  critics: 'people who point out faults or disagree',
  orchards: 'fields planted with fruit trees',
  chronometer: 'very accurate timekeeping watch or clock',
  apprentice: 'learner training under a skilled master',
  pendulum: 'swinging weight that keeps a clock steady',
  calibrating: 'adjusting carefully for exact measurement',
  precision: 'exactness, great accuracy',
  resilience: 'strength to recover quickly from difficulties',
};

function capitalizeWord(w: string): string {
  if (!w) return '';
  return w.charAt(0).toUpperCase() + w.slice(1);
}

function parseInsertGlossary(glossaryTexts: string[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const raw of glossaryTexts) {
    // Handles lines like "(*Glossary — slapstick comedy: a type of comedy...)"
    const cleaned = raw
      .replace(/^\(\*?glossary[\s—–:-]*/i, '')
      .replace(/^\*?glossary[\s—–:-]*/i, '')
      .replace(/\)$/g, '')
      .trim();
    const colonIdx = cleaned.indexOf(':');
    if (colonIdx > 0) {
      const term = cleaned.slice(0, colonIdx).replace(/^translation of\s+/i, '').trim();
      const def = cleaned.slice(colonIdx + 1).trim();
      if (term && def) {
        map.set(term.toLowerCase(), def);
        for (const sub of term.toLowerCase().split(/\s+/)) {
          if (sub.length >= 4 && !STOP_WORDS.has(sub)) {
            if (!map.has(sub)) map.set(sub, `${term}: ${def}`);
          }
        }
      }
    }
  }
  return map;
}

function findStemMatch(lower: string): string | null {
  if (VOCAB_BANK[lower]) return lower;
  const suffixes = ['ies', 'es', 's', 'ied', 'ed', 'ing', 'ly'];
  for (const suf of suffixes) {
    if (lower.endsWith(suf) && lower.length - suf.length >= 4) {
      const base =
        suf === 'ies' || suf === 'ied'
          ? `${lower.slice(0, -suf.length)}y`
          : lower.slice(0, -suf.length);
      if (VOCAB_BANK[base]) return base;
      if (VOCAB_BANK[`${base}e`]) return `${base}e`;
    }
  }
  return null;
}

export function lookupVocabularyWord(
  rawWord: string,
  glossaryTexts: string[] = []
): VocabLookupResult | null {
  const cleaned = rawWord.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '');
  const lower = cleaned.toLowerCase();
  if (lower.length < 3 || STOP_WORDS.has(lower)) return null;

  const insertMap = parseInsertGlossary(glossaryTexts);
  if (insertMap.has(lower)) {
    return {
      word: capitalizeWord(cleaned),
      synonyms: insertMap.get(lower)!,
      source: 'Insert Glossary',
    };
  }

  const matchedKey = findStemMatch(lower);
  if (matchedKey) {
    return {
      word: capitalizeWord(cleaned),
      synonyms: VOCAB_BANK[matchedKey],
      source: 'Synonyms & Meaning',
    };
  }

  return null;
}
