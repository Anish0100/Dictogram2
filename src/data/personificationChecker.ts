import nlp from 'compromise';

export interface PersonificationExerciseConfig {
  objectLabel: string;
  objectKeywords: string[];
  literalSentences: string[];
  extraHumanWords?: string[];
  /** Optional alternate non-human label if user pairs two inanimate objects in free Stage 3 mode */
  secondaryObjectLabel?: string;
  secondaryObjectKeywords?: string[];
}

export interface PersonificationCheckResult {
  valid: boolean;
  matchedTrait?: string;
  failedStep?: 'short' | 'simile' | 'literal' | 'missing_object' | 'missing_trait' | 'human_subject';
  message: string;
}

/**
 * Curated dictionary of strictly human actions, speech verbs, duties, expressions, and emotions.
 * Kept free of animal-only verbs (like "bark") and ordinary literal object verbs (like "roll" or "tick").
 */
export const HUMAN_TRAITS: string[] = [
  // Speech & vocal expressions
  'whisper',
  'shout',
  'scream',
  'yell',
  'complain',
  'grumble',
  'murmur',
  'mutter',
  'sing',
  'hum',
  'sigh',
  'gasp',
  'cough',
  'groan',
  'moan',
  'laugh',
  'giggle',
  'chuckle',
  'cheer',
  'warn',
  'scold',
  'lecture',
  'apologize',
  'apologise',
  'promise',
  'boast',
  'gossip',
  'argue',
  'beg',
  'plead',
  'announce',
  'tell',
  'speak',
  'talk',
  'shush',
  'sob',
  'cry',
  'weep',

  // Human actions, postures, & social duties
  'dance',
  'march',
  'tiptoe',
  'stride',
  'slump',
  'hug',
  'embrace',
  'wave',
  'beckon',
  'salute',
  'volunteer',
  'serve',
  'guard',
  'protect',
  'hide',
  'peek',
  'wait',
  'watch',
  'sleep',
  'slumber',
  'yawn',
  'wake',
  'snore',
  'stretch',
  'rest',
  'bow',
  'clap',
  'applaud',
  'welcome',
  'greet',
  'comfort',
  'invite',
  'celebrate',
  'listen',
  'teach',

  // Expressions, cognition, & emotions
  'smile',
  'frown',
  'glare',
  'stare',
  'scowl',
  'grin',
  'wink',
  'blush',
  'grieve',
  'mourn',
  'remember',
  'forget',
  'dream',
  'think',
  'decide',
  'refuse',
  'insist',
  'judge',
  'forgive',
  'hate',
  'love',
  'envy',
  'fear',
  'worry',
  'hope',
  'trust',
  'miss',
  'angry',
  'furious',
  'cruel',
  'kind',
  'shy',
  'timid',
  'lonely',
  'proud',
  'stubborn',
  'tired',
  'exhausted',
  'jealous',
  'nervous',
  'patient',
  'cheerful',
  'grumpy',
  'polite',
  'rude',
  'greedy',
  'generous',
  'brave',
  'sad',
  'happy',
  'anxious',
  'eager',
  'reluctant',
  'stern',
  'strict',
  'guilty',
  'jealous',
  'joyful',
  'miserable',
];

const PERSON_SUBJECT_WORDS = new Set([
  'girl',
  'boy',
  'man',
  'woman',
  'person',
  'people',
  'child',
  'children',
  'kid',
  'kids',
  'guard',
  'runner',
  'librarian',
  'waiter',
  'singer',
  'judge',
  'soldier',
  'soldiers',
  'friend',
  'teacher',
  'student',
  'someone',
  'somebody',
  'everyone',
  'everybody',
  'he',
  'she',
  'they',
  'i',
  'we',
  'you',
]);

function normalizeForComparison(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findKeywordPosition(normSentence: string, keywords: string[]): { keyword: string; index: number } | null {
  let best: { keyword: string; index: number } | null = null;
  for (const kw of keywords) {
    const cleanKw = normalizeForComparison(kw);
    if (!cleanKw) continue;
    const regex = new RegExp(`\\b${escapeRegExp(cleanKw)}\\b`, 'i');
    const match = regex.exec(normSentence);
    if (match && (best === null || match.index < best.index)) {
      best = { keyword: kw, index: match.index };
    }
  }
  return best;
}

/**
 * Simple morphological normalization paired with Tier 2 compromise lemmatization
 * so inflected traits ("stood guard", "sang", "hid", "coughed", "weeping") match reliably.
 */
const IRREGULAR_TRAIT_ROOTS: Record<string, string> = {
  sang: 'sing',
  sung: 'sing',
  hid: 'hide',
  hidden: 'hide',
  wept: 'weep',
  slept: 'sleep',
  woke: 'wake',
  woken: 'wake',
  stood: 'stand',
  spoke: 'speak',
  spoken: 'speak',
  told: 'tell',
  forgot: 'forget',
  forgotten: 'forget',
  forgave: 'forgive',
  forgiven: 'forgive',
  cried: 'cry',
  crying: 'cry',
  worried: 'worry',
  worrying: 'worry',
  envied: 'envy',
  studied: 'study',
  happier: 'happy',
  happiest: 'happy',
  lonelier: 'lonely',
  angrier: 'angry',
  shyer: 'shy',
};

function lemmatizeWithCompromise(rawSentence: string): {
  lemmas: string[];
  failedParser: boolean;
} {
  try {
    const doc = nlp(rawSentence);
    const verbInfinitives = doc
      .verbs()
      .toInfinitive()
      .out('array')
      .flatMap((chunk: string) => normalizeForComparison(chunk).split(' '))
      .filter(Boolean);
    const adjTerms = doc
      .adjectives()
      .out('array')
      .flatMap((chunk: string) => normalizeForComparison(chunk).split(' '))
      .filter(Boolean);
    return {
      lemmas: [...verbInfinitives, ...adjTerms],
      failedParser: false,
    };
  } catch {
    return { lemmas: [], failedParser: true };
  }
}

function findTraitMatch(
  rawSentence: string,
  normSentence: string,
  extraHumanWords: string[] = []
): { displayTerm: string; index: number } | null {
  const traitSet = new Set(HUMAN_TRAITS.map((w) => w.toLowerCase()));
  const extraList = extraHumanWords.map((w) => normalizeForComparison(w)).filter(Boolean);
  const extraMultiWord = extraList.filter((w) => w.includes(' '));
  const extraSingleWord = new Set(extraList.filter((w) => !w.includes(' ')));

  // 1) Tier 1: Direct phrase matches from pair's extraHumanWords (e.g. "stood guard", "waved goodbye")
  for (const phrase of extraMultiWord) {
    const regex = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, 'i');
    const m = regex.exec(normSentence);
    if (m) {
      return { displayTerm: m[0], index: m.index };
    }
  }

  // 2) Tier 1: Token matches against HUMAN_TRAITS & extraHumanWords (raw + common inflection normalization)
  const rawTokens = normSentence.split(' ').filter(Boolean);
  let scanOffset = 0;
  for (const token of rawTokens) {
    const idx = normSentence.indexOf(token, scanOffset);
    scanOffset = idx + token.length;

    const candidates = new Set<string>([token]);
    if (IRREGULAR_TRAIT_ROOTS[token]) {
      candidates.add(IRREGULAR_TRAIT_ROOTS[token]);
    }
    if (token.endsWith('ing') && token.length > 5) {
      const base = token.slice(0, -3);
      candidates.add(base);
      candidates.add(`${base}e`);
    } else if (token.endsWith('ed') && token.length > 4) {
      const base = token.slice(0, -2);
      candidates.add(base);
      candidates.add(`${base}e`);
      candidates.add(token.slice(0, -1));
    } else if (token.endsWith('es') && token.length > 4) {
      candidates.add(token.slice(0, -2));
      candidates.add(token.slice(0, -1));
    } else if (token.endsWith('s') && token.length > 3) {
      candidates.add(token.slice(0, -1));
    }

    for (const c of candidates) {
      if (traitSet.has(c) || extraSingleWord.has(c)) {
        return { displayTerm: token, index: idx };
      }
    }
  }

  // 3) Tier 2: Local NLP lemmatization via compromise (safe fallback; never returns green on error)
  const { lemmas, failedParser } = lemmatizeWithCompromise(rawSentence);
  if (failedParser) return null;

  for (const lemma of lemmas) {
    const mapped = IRREGULAR_TRAIT_ROOTS[lemma] ?? lemma;
    if (traitSet.has(mapped) || extraSingleWord.has(mapped)) {
      const idx = normSentence.indexOf(mapped);
      return {
        displayTerm: mapped,
        index: idx >= 0 ? idx : Math.max(0, Math.floor(normSentence.length / 2)),
      };
    }
  }

  return null;
}

/**
 * Tier 2 subject verification: ensures a person (e.g. "The girl watched the coffee mug")
 * isn't mistakenly credited as personifying the inanimate object.
 */
function hasHumanSubjectDoingTraitInstead(
  normSentence: string,
  objectMatchIndex: number,
  traitIndex: number,
  traitLength: number
): boolean {
  // If object appears before the trait, object is subject/carrier
  if (objectMatchIndex <= traitIndex) return false;

  // If trait immediately pre-modifies the object (e.g. "smiling coffee mug"), it personifies the object
  if (objectMatchIndex - (traitIndex + traitLength) <= 4) return false;

  // Object appears only AFTER the trait — check if a person noun/pronoun precedes the trait
  const beforeTrait = normSentence.slice(0, traitIndex).trim().split(' ');
  return beforeTrait.some((word) => PERSON_SUBJECT_WORDS.has(word));
}

/**
 * Deterministic two-tier rule + local `compromise` NLP validator for Stage 3 Personification.
 * Zero external AI API calls. Runs checks strictly in required order.
 */
export function checkPersonificationSentence(
  rawSentence: string,
  config: PersonificationExerciseConfig | null
): PersonificationCheckResult {
  const trimmed = rawSentence.trim();
  if (!config) {
    return {
      valid: false,
      failedStep: 'missing_object',
      message: 'Pick two different pictures first so you can personify an inanimate object.',
    };
  }

  // Tier 1 Check 1: Too short (< 3 words)
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length < 3) {
    return {
      valid: false,
      failedStep: 'short',
      message: `Write a full sentence (at least 3 words) giving ${config.objectLabel} a human action, duty, or feeling.`,
    };
  }

  // Tier 1 Check 2: Simile guard ("like" or "as" with word boundaries)
  if (/\b(like|as)\b/i.test(trimmed)) {
    return {
      valid: false,
      failedStep: 'simile',
      message: `Careful — using "like" or "as" makes a simile! Give the human action directly to ${config.objectLabel} without "like" or "as".`,
    };
  }

  const normInput = normalizeForComparison(trimmed);

  // Tier 1 Check 3: Literal copy check against normalized literal sentences
  const matchesLiteral = config.literalSentences.some((lit) => {
    const normLit = normalizeForComparison(lit);
    return normLit.length > 0 && normInput === normLit;
  });
  if (matchesLiteral) {
    return {
      valid: false,
      failedStep: 'literal',
      message: `You copied the literal picture description! Transfer the human action directly onto ${config.objectLabel} instead.`,
    };
  }

  // Tier 1 Check 4: Missing target inanimate object keyword
  const primaryMatch = findKeywordPosition(normInput, config.objectKeywords);
  const secondaryMatch =
    !primaryMatch && config.secondaryObjectKeywords
      ? findKeywordPosition(normInput, config.secondaryObjectKeywords)
      : null;

  const chosenObjectLabel = primaryMatch
    ? config.objectLabel
    : secondaryMatch && config.secondaryObjectLabel
      ? config.secondaryObjectLabel
      : config.objectLabel;
  const objectMatch = primaryMatch ?? secondaryMatch;

  if (!objectMatch) {
    const hintWord = config.objectKeywords[0] ?? config.objectLabel.toLowerCase();
    return {
      valid: false,
      failedStep: 'missing_object',
      message: `Include the target object's name ("${hintWord}") in your sentence so we know what is being personified.`,
    };
  }

  // Tier 1 Check 5 + Tier 2 compromise lemmatization: Human trait check
  const traitMatch = findTraitMatch(trimmed, normInput, config.extraHumanWords);
  if (!traitMatch) {
    const sampleTraits = (config.extraHumanWords ?? ['whispered', 'danced', 'complained'])
      .slice(0, 3)
      .join(', ');
    return {
      valid: false,
      failedStep: 'missing_trait',
      message: `Add a clear human action, feeling, or duty for ${chosenObjectLabel} (for example: ${sampleTraits}).`,
    };
  }

  // Tier 2 Subject verification: reject "The girl is dancing near the coffee mug" / "The waiter served the mug"
  if (
    hasHumanSubjectDoingTraitInstead(
      normInput,
      objectMatch.index,
      traitMatch.index,
      traitMatch.displayTerm.length
    )
  ) {
    return {
      valid: false,
      failedStep: 'human_subject',
      message: `Right now a person is doing '${traitMatch.displayTerm}'! Make ${chosenObjectLabel} perform that human action directly instead.`,
    };
  }

  return {
    valid: true,
    matchedTrait: traitMatch.displayTerm,
    message: `Nice personification! You gave ${chosenObjectLabel} a human quality ('${traitMatch.displayTerm}') directly without 'like' or 'as'.`,
  };
}
