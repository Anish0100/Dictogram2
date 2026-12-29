import { SpellingWordItem } from '../types';

/**
 * Generates live teaching feedback that explains WHY an answer was right or wrong,
 * never just saying "Wrong".
 */
export function buildTeachingFeedback(
  item: SpellingWordItem,
  rawAttempt: string,
  timedOut: boolean
): { correct: boolean; title: string; detail: string } {
  const target = item.word.trim().toLowerCase();
  const cleanAttempt = rawAttempt.replace(/\s+/g, '').toLowerCase();

  if (timedOut) {
    return {
      correct: false,
      title: 'Time ran out — good try!',
      detail: `The word is "${item.word}" (${item.meaning}). ${item.memoryTip}`,
    };
  }

  if (cleanAttempt === target) {
    // Praise a real pattern inside the word!
    const doubleMatch = target.match(/([a-z])\1/);
    if (doubleMatch) {
      return {
        correct: true,
        title: `Great! You got the double ${doubleMatch[1].toUpperCase()}!`,
        detail: `"${item.word}" means ${item.meaning}. Spot-on spelling.`,
      };
    }
    if (target.includes('ie')) {
      return {
        correct: true,
        title: 'Nice work — you nailed the IE order!',
        detail: `"${item.word}" means ${item.meaning}. Remembered cleanly.`,
      };
    }
    if (target.includes('ph')) {
      return {
        correct: true,
        title: 'Brilliant! You remembered the PH sound!',
        detail: `"${item.word}" means ${item.meaning}. Sharp eye and ear.`,
      };
    }
    return {
      correct: true,
      title: 'Spot on! Clean spelling.',
      detail: `"${item.word}" means ${item.meaning}. ${item.memoryTip}`,
    };
  }

  // Wrong answer: pinpoint the exact first mismatch cleanly
  let mismatchNote = '';
  const minLen = Math.min(target.length, cleanAttempt.length);
  let diffIdx = -1;
  for (let i = 0; i < minLen; i++) {
    if (target[i] !== cleanAttempt[i]) {
      diffIdx = i;
      break;
    }
  }

  if (diffIdx >= 0) {
    const prevChar = diffIdx > 0 ? target[diffIdx - 1].toUpperCase() : null;
    const expectedChar = target[diffIdx].toUpperCase();
    const gotChar = cleanAttempt[diffIdx].toUpperCase();
    mismatchNote = prevChar
      ? `It has a ${expectedChar} after ${prevChar}, not an ${gotChar}. `
      : `It starts with ${expectedChar}, not ${gotChar}. `;
  } else if (cleanAttempt.length < target.length) {
    const missing = target.slice(cleanAttempt.length).toUpperCase();
    mismatchNote = `You stopped a little early — it ends with "${missing}". `;
  } else if (cleanAttempt.length > target.length) {
    const extra = cleanAttempt.slice(target.length).toUpperCase();
    mismatchNote = `Watch out for the extra "${extra}" at the end. `;
  }

  return {
    correct: false,
    title: `Not quite — ${item.word} means ${item.meaning}.`,
    detail: `${mismatchNote}${item.memoryTip}`,
  };
}

/**
 * Converts spoken letter-by-letter transcripts (e.g. "see oh are pea you ell ee en tee"
 * or "C, O, R, P, U, L, E, N, T" or "double L") into joined letters for Say It mode.
 * Returns empty string if speech looks unclear or noisy.
 */
const SPOKEN_LETTER_MAP: Record<string, string> = {
  a: 'a', ay: 'a', hey: 'a', alpha: 'a',
  b: 'b', bee: 'b', be: 'b', bravo: 'b',
  c: 'c', see: 'c', sea: 'c', charlie: 'c',
  d: 'd', dee: 'd', delta: 'd',
  e: 'e', ee: 'e', echo: 'e',
  f: 'f', ef: 'f', eff: 'f', foxtrot: 'f',
  g: 'g', gee: 'g', golf: 'g',
  h: 'h', aitch: 'h', haitch: 'h', hotel: 'h',
  i: 'i', eye: 'i', aye: 'i', india: 'i',
  j: 'j', jay: 'j', juliett: 'j',
  k: 'k', kay: 'k', okay: 'k', kilo: 'k',
  l: 'l', el: 'l', ell: 'l', lima: 'l',
  m: 'm', em: 'm', mike: 'm',
  n: 'n', en: 'n', november: 'n',
  o: 'o', oh: 'o', owe: 'o', oscar: 'o',
  p: 'p', pee: 'p', pea: 'p', papa: 'p',
  q: 'q', cue: 'q', queue: 'q', quebec: 'q',
  r: 'r', are: 'r', ar: 'r', romeo: 'r',
  s: 's', es: 's', ess: 's', sierra: 's',
  t: 't', tee: 't', tea: 't', tango: 't',
  u: 'u', you: 'u', ewe: 'u', uniform: 'u',
  v: 'v', vee: 'v', victor: 'v',
  w: 'w', doubleu: 'w', doubleyou: 'w', whiskey: 'w',
  x: 'x', ex: 'x', xray: 'x',
  y: 'y', why: 'y', wye: 'y', yankee: 'y',
  z: 'z', zee: 'z', zed: 'z', zulu: 'z',
};

export function parseSpokenLetters(transcript: string): string {
  const cleaned = transcript
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\bdouble\s+u\b/g, 'w')
    .replace(/\bdouble\s+you\b/g, 'w')
    .trim();

  if (!cleaned) return '';

  const tokens = cleaned.split(/\s+/).filter(Boolean);
  const letters: string[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok === 'double' && i + 1 < tokens.length) {
      const next = SPOKEN_LETTER_MAP[tokens[i + 1]] ?? (tokens[i + 1].length === 1 ? tokens[i + 1] : '');
      if (next) {
        letters.push(next, next);
        i++;
        continue;
      }
    }
    if (tok.length === 1) {
      letters.push(tok);
      continue;
    }
    if (SPOKEN_LETTER_MAP[tok]) {
      letters.push(SPOKEN_LETTER_MAP[tok]);
      continue;
    }
    // If the user said the whole spelled-out string with no spaces (rare fallback)
    if (tokens.length === 1 && tok.length >= 2 && tok.length <= 18) {
      return tok;
    }
  }

  return letters.join('');
}
