import { SpellingWordItem, WordEntry } from '../types';
import { SPELLING_LEVELS } from './spellingLevels';

/**
 * Curated, classroom-safe vocabulary bank informed by Dictogram's original reference lists
 * (Dictogram.json, spelling.json, spmeaning.json, vocabgame/index.json), cleaned and enriched
 * with word classes, clear definitions, natural examples, pronunciation, and real-writing tips.
 */
export const DICTIONARY_WORDS: WordEntry[] = [
  {
    word: 'corpulent',
    wordClass: 'adjective',
    meaning: 'very fat',
    example: 'The corpulent cat sat on the mat.',
    realWritingTip:
      'Use "corpulent" when you want a more vivid, literary adjective than "fat" or "heavy" to paint a clear character silhouette.',
    pronunciation: 'KOR-pyoo-luhnt',
    synonyms: ['plump', 'portly', 'stout', 'rounded'],
    category: 'character',
    etymology: 'From Latin corpus, meaning "body".',
    aliases: ['corpulence', 'corpulently'],
    visualPromptNote: 'Notice the round, plump silhouette resting softly on the mat.',
  },
  {
    word: 'serene',
    wordClass: 'adjective',
    meaning: 'calm, peaceful, and untroubled',
    example: 'The serene lake mirrored the quiet evening sky without a single ripple.',
    realWritingTip:
      'Writers choose "serene" to build a tranquil atmosphere—especially right before a calm scene or a sudden contrast.',
    pronunciation: 'suh-REEN',
    synonyms: ['peaceful', 'tranquil', 'calm', 'still'],
    category: 'nature',
    etymology: 'From Latin serenus, meaning "clear, bright, calm".',
    aliases: ['serenity', 'serenely'],
    visualPromptNote: 'Notice the glassy water, balanced shapes, and gentle glowing light.',
  },
  {
    word: 'vivid',
    wordClass: 'adjective',
    meaning: 'bright, clear, and producing strong pictures in the mind',
    example: 'She painted a vivid description of the lantern market in her story.',
    realWritingTip:
      'Pair "vivid" with nouns like "memory", "imagery", or "colours" to show something feels sharp and alive.',
    pronunciation: 'VIV-id',
    synonyms: ['bright', 'vibrant', 'lively', 'striking'],
    category: 'light',
    etymology: 'From Latin vividus, meaning "full of life".',
    aliases: ['vividly', 'vividness'],
    visualPromptNote: 'Notice how radiant purple and amber beams break cleanly from the prism.',
  },
  {
    word: 'exquisite',
    wordClass: 'adjective',
    meaning: 'extremely beautiful, fine, and delicate',
    example: 'An exquisite glass blossom rested at the centre of the display.',
    realWritingTip:
      'Save "exquisite" for rare beauty or craftsmanship so it carries far more weight than "pretty" or "nice".',
    pronunciation: 'EK-skwi-zit',
    synonyms: ['delicate', 'refined', 'graceful', 'magnificent'],
    category: 'treasure',
    etymology: 'From Latin exquisitus, meaning "carefully sought out".',
    aliases: ['exquisitely'],
    visualPromptNote: 'Notice the fine geometric petals surrounding a glowing amber core.',
  },
  {
    word: 'ingenious',
    wordClass: 'adjective',
    meaning: 'clever, original, and inventive',
    example: 'The young builder found an ingenious way to bridge the stream with bamboo.',
    realWritingTip:
      'Use "ingenious" to praise a smart plan, tool, or solution—not to be confused with "ingenuous" (innocent).',
    pronunciation: 'in-JEEN-yuhs',
    synonyms: ['clever', 'inventive', 'resourceful', 'brilliant'],
    category: 'mind',
    etymology: 'From Latin ingenium, meaning "inborn talent or wit".',
    aliases: ['ingenuity', 'ingeniously'],
    visualPromptNote: 'Notice the interlocking gears lighting up a warm bulb of bright ideas.',
  },
  {
    word: 'persevere',
    wordClass: 'verb',
    meaning: 'keep going steadily even when a task is hard or slow',
    example: 'Maya chose to persevere through the tricky puzzle until every piece clicked.',
    realWritingTip:
      'Great for characterization: show a character persevering through obstacles instead of simply calling them "brave".',
    pronunciation: 'pur-suh-VEER',
    synonyms: ['persist', 'endure', 'continue', 'press on'],
    category: 'motion',
    etymology: 'From Latin perseverare, meaning "continue steadfastly".',
    aliases: ['perseverance', 'persevering', 'persevered', 'perseverence'],
    visualPromptNote: 'Notice the steady climb upward toward the warm beacon at the summit.',
  },
  {
    word: 'belligerent',
    wordClass: 'adjective',
    meaning: 'hostile, eager to argue or fight',
    example: 'His belligerent tone quickly turned a simple debate into a shouting match.',
    realWritingTip:
      'Drop "belligerent" into dialogue tags or descriptions to instantly signal tension and conflict.',
    pronunciation: 'buh-LIJ-uh-ruhnt',
    synonyms: ['aggressive', 'hostile', 'combative', 'quarrelsome'],
    category: 'conflict',
    etymology: 'From Latin bellum ("war") + gerere ("to wage").',
    aliases: ['belligerently', 'belligerence'],
  },
  {
    word: 'somnolent',
    wordClass: 'adjective',
    meaning: 'sleepy, drowsy, or making you feel like sleeping',
    example: 'The somnolent hum of afternoon rain drifted across the quiet classroom.',
    realWritingTip:
      'Use "somnolent" in descriptive writing to slow down the reader’s pace and create a drowsy mood.',
    pronunciation: 'SOM-nuh-luhnt',
    synonyms: ['sleepy', 'drowsy', 'sluggish', 'heavy-eyed'],
    category: 'emotion',
    etymology: 'From Latin somnus, meaning "sleep".',
    aliases: ['somnolence'],
  },
  {
    word: 'supercilious',
    wordClass: 'adjective',
    meaning: 'acting proud and superior, looking down on others',
    example: 'The supercilious critic raised one eyebrow and dismissed the sketch.',
    realWritingTip:
      'Shows arrogance in a single precise word—pair it with small gestures like a sigh or a smirk.',
    pronunciation: 'soo-per-SIL-ee-uhs',
    synonyms: ['haughty', 'arrogant', 'scornful', 'snobbish'],
    category: 'character',
    etymology: 'From Latin supercilium, meaning "raised eyebrow".',
    aliases: ['superciliously'],
  },
  {
    word: 'mellifluous',
    wordClass: 'adjective',
    meaning: 'sweet, smooth, and pleasant to hear',
    example: 'The cellist filled the hall with a mellifluous melody.',
    realWritingTip:
      'Ideal when describing voices, music, or rivers—the flowing sound of the word mirrors its meaning.',
    pronunciation: 'muh-LIF-loo-uhs',
    synonyms: ['honeyed', 'smooth', 'melodic', 'soothing'],
    category: 'sound',
    etymology: 'From Latin mel ("honey") + fluere ("to flow").',
    aliases: ['mellifluously'],
  },
  {
    word: 'cogent',
    wordClass: 'adjective',
    meaning: 'clear, logical, and strongly convincing',
    example: 'Tomi gave a cogent argument backed by three real examples.',
    realWritingTip:
      'Strong academic word for non-fiction essays and persuasive writing when praising good reasoning.',
    pronunciation: 'KOH-juhnt',
    synonyms: ['convincing', 'compelling', 'logical', 'clear'],
    category: 'mind',
    etymology: 'From Latin cogere, meaning "to drive together".',
    aliases: ['cogently', 'cogency'],
  },
  {
    word: 'sanguine',
    wordClass: 'adjective',
    meaning: 'hopeful and cheerful, even during a tough moment',
    example: 'Despite the storm clouds, the captain remained sanguine about their journey.',
    realWritingTip:
      'Use "sanguine" to contrast calm optimism with a tense or gloomy setting.',
    pronunciation: 'SANG-gwin',
    synonyms: ['optimistic', 'hopeful', 'positive', 'confident'],
    category: 'emotion',
    etymology: 'From Latin sanguineus, historically linked to warmth and spirit.',
  },
  {
    word: 'taciturn',
    wordClass: 'adjective',
    meaning: 'quiet and reserved, speaking very little',
    example: 'The taciturn watchmaker only nodded when we thanked him.',
    realWritingTip:
      'Memorable way to build mystery around a character—readers wonder what a taciturn person is thinking.',
    pronunciation: 'TAS-i-turn',
    synonyms: ['quiet', 'reserved', 'reticent', 'silent'],
    category: 'character',
    etymology: 'From Latin tacere, meaning "to be silent".',
    aliases: ['taciturnity'],
  },
  {
    word: 'ubiquitous',
    wordClass: 'adjective',
    meaning: 'seeming to appear everywhere at once',
    example: 'Bright yellow bicycles became ubiquitous across the sunlit campus.',
    realWritingTip:
      'Handy in non-fiction reports to explain how common a trend, tool, or habit has become.',
    pronunciation: 'yoo-BIK-wi-tuhs',
    synonyms: ['everywhere', 'widespread', 'omnipresent', 'common'],
    category: 'structure',
    etymology: 'From Latin ubique, meaning "everywhere".',
    aliases: ['ubiquity'],
  },
  {
    word: 'ostentatious',
    wordClass: 'adjective',
    meaning: 'showy and meant to attract attention or impress others',
    example: 'The ostentatious chandelier sparkled with far too many gold rings.',
    realWritingTip:
      'Signals excess without needing a long sentence—useful in both fiction settings and persuasive reviews.',
    pronunciation: 'os-ten-TAY-shuhs',
    synonyms: ['showy', 'flashy', 'extravagant', 'flamboyant'],
    category: 'treasure',
    etymology: 'From Latin ostentare, meaning "to display boldly".',
  },
  {
    word: 'parsimonious',
    wordClass: 'adjective',
    meaning: 'unwilling to spend money or share resources; overly stingy',
    example: 'The parsimonious landlord refused to replace the flickering hall lamp.',
    realWritingTip:
      'A sharp upgrade from "cheap" when sketching a strict or miserly character.',
    pronunciation: 'par-suh-MOH-nee-uhs',
    synonyms: ['stingy', 'frugal', 'miserly', 'tight-fisted'],
    category: 'treasure',
    etymology: 'From Latin parsimonia, meaning "thrift".',
  },
  {
    word: 'prolific',
    wordClass: 'adjective',
    meaning: 'producing a great many works, ideas, or results',
    example: 'She was a prolific storyteller who filled six notebooks every term.',
    realWritingTip:
      'Often paired with artists, authors, scientists, or inventors to highlight steady creative output.',
    pronunciation: 'pruh-LIF-ik',
    synonyms: ['productive', 'fruitful', 'abundant', 'creative'],
    category: 'nature',
    etymology: 'From Latin proles ("offspring") + facere ("to make").',
  },
  {
    word: 'querulous',
    wordClass: 'adjective',
    meaning: 'complaining in a whining or irritable way',
    example: 'A querulous voice rose from the back row about the short break.',
    realWritingTip:
      'Give a character a querulous tone to reveal impatience before they even explain the problem.',
    pronunciation: 'KWER-uh-luhs',
    synonyms: ['whining', 'grumbling', 'petulant', 'fussy'],
    category: 'sound',
    etymology: 'From Latin queri, meaning "to complain".',
  },
  {
    word: 'redolent',
    wordClass: 'adjective',
    meaning: 'strongly scented, or strongly reminding you of something',
    example: 'The kitchen was redolent of warm cinnamon and toasted bread.',
    realWritingTip:
      'Powerful sensory imagery word—triggers smell and memory together in a single phrase.',
    pronunciation: 'RED-uh-luhnt',
    synonyms: ['fragrant', 'scented', 'aromatic', 'evocative'],
    category: 'nature',
    etymology: 'From Latin redolere, meaning "to give off a scent".',
  },
  {
    word: 'flagrant',
    wordClass: 'adjective',
    meaning: 'shockingly obvious and clearly breaking a rule',
    example: 'The referee blew his whistle at once for the flagrant foul.',
    realWritingTip:
      'Stronger than "obvious"—adds a clear note of disapproval in persuasive and journalistic writing.',
    pronunciation: 'FLAY-gruhnt',
    synonyms: ['blatant', 'glaring', 'obvious', 'shameless'],
    category: 'conflict',
    etymology: 'From Latin flagrare, meaning "to blaze or burn".',
    aliases: ['flagrantly'],
  },
  {
    word: 'feeble',
    wordClass: 'adjective',
    meaning: 'weak in physical strength, sound, or effort',
    example: 'A feeble beam of torchlight flickered down the narrow corridor.',
    realWritingTip:
      'Works for both people and objects—a "feeble excuse", a "feeble lamp", or a "feeble breeze".',
    pronunciation: 'FEE-buhl',
    synonyms: ['weak', 'frail', 'faint', 'fragile'],
    category: 'light',
    etymology: 'From Old French feble, from Latin flebilis.',
    aliases: ['feebly'],
  },
  {
    word: 'bulge',
    wordClass: 'verb',
    meaning: 'swell or push outward in a rounded shape',
    example: 'His backpack began to bulge with library books and sketchpads.',
    realWritingTip:
      'Stronger figurative verb than "was full of"—you can immediately picture the stretched fabric.',
    pronunciation: 'BULJ',
    synonyms: ['swell', 'protrude', 'puff out', 'billow'],
    category: 'structure',
    aliases: ['bulging', 'bulged', 'bulges'],
  },
  {
    word: 'gurgle',
    wordClass: 'verb',
    meaning: 'make a soft, hollow, bubbling sound',
    example: 'The mountain stream gurgled cheerfully over smooth purple stones.',
    realWritingTip:
      'This is an onomatopoeic verb—saying it aloud mimics the bubbling sound of water.',
    pronunciation: 'GUR-guhl',
    synonyms: ['bubble', 'babble', 'ripple', 'trickle'],
    category: 'sound',
    aliases: ['gurgled', 'gurgling', 'gurgles'],
  },
  {
    word: 'disproportionate',
    wordClass: 'adjective',
    meaning: 'much too large or too small compared to something else',
    example: 'The giant shadow on the wall looked disproportionate to the tiny beetle.',
    realWritingTip:
      'Useful for explaining unfairness in essays or creating surreal scale in imaginative stories.',
    pronunciation: 'dis-pruh-POR-shuh-nit',
    synonyms: ['unbalanced', 'excessive', 'uneven', 'lopsided'],
    category: 'structure',
    aliases: ['disproportionately'],
  },
  {
    word: 'hoax',
    wordClass: 'noun',
    meaning: 'a clever trick or false story meant to fool people',
    example: 'The viral photo of a flying castle turned out to be a playful hoax.',
    realWritingTip:
      'A crisp, direct noun for journalism, mystery stories, and critical non-fiction reading.',
    pronunciation: 'HOHKS',
    synonyms: ['trick', 'prank', 'deception', 'fraud'],
    category: 'mind',
    aliases: ['hoaxed', 'hoaxes'],
  },
  {
    word: 'pulverize',
    wordClass: 'verb',
    meaning: 'crush or grind something down into fine dust or powder',
    example: 'Heavy waves slowly pulverized the brittle shells along the shore.',
    realWritingTip:
      'An energetic figurative verb that adds force—much more dynamic than "break" or "crush".',
    pronunciation: 'PUL-vuh-rize',
    synonyms: ['crush', 'shatter', 'grind', 'smash'],
    category: 'conflict',
    aliases: ['pulverized', 'pulverise', 'pulverizing'],
  },
  {
    word: 'fluctuate',
    wordClass: 'verb',
    meaning: 'rise and fall or shift back and forth uncertainly',
    example: 'Spring temperatures fluctuate sharply between crisp mornings and warm afternoons.',
    realWritingTip:
      'Essential verb for science reports, graphs, and describing changing moods or seasons.',
    pronunciation: 'FLUK-choo-ayt',
    synonyms: ['vary', 'shift', 'swing', 'oscillate'],
    category: 'motion',
    etymology: 'From Latin fluctuare, meaning "to move in waves".',
    aliases: ['fluctuated', 'fluctuating', 'fluctuation'],
  },
  {
    word: 'grievous',
    wordClass: 'adjective',
    meaning: 'very serious, painful, or causing deep sorrow',
    example: 'Losing the ancient map was a grievous setback for the explorers.',
    realWritingTip:
      'Spelling tip: remember the "ie" in "grievous" and avoid adding an extra "i" after the "v".',
    pronunciation: 'GREE-vuhs',
    synonyms: ['severe', 'serious', 'grave', 'painful'],
    category: 'emotion',
    etymology: 'From Old French grevos, meaning "heavy, burdensome".',
    aliases: ['grievously'],
  },
  {
    word: 'guile',
    wordClass: 'noun',
    meaning: 'clever but sly trickery used to get what you want',
    example: 'With quiet guile, the fox led the hounds away from her den.',
    realWritingTip:
      'Contrasts sharply with honesty—works wonderfully in fables, myths, and suspense fiction.',
    pronunciation: 'GYL',
    synonyms: ['cunning', 'slyness', 'craftiness', 'trickery'],
    category: 'mind',
    etymology: 'From Old French guile, meaning "deceit or wile".',
  },
  {
    word: 'symmetry',
    wordClass: 'noun',
    meaning: 'exact balance where both sides mirror each other cleanly',
    example: 'The butterfly’s wings showed remarkable symmetry in colour and shape.',
    realWritingTip:
      'Great for describing calm architecture, nature patterns, or visual balance in essays.',
    pronunciation: 'SIM-uh-tree',
    synonyms: ['balance', 'harmony', 'proportion', 'evenness'],
    category: 'structure',
    etymology: 'From Greek symmetria, meaning "measured together".',
    aliases: ['symmetrical', 'symmetric'],
  },
  {
    word: 'rhythm',
    wordClass: 'noun',
    meaning: 'a steady, repeated pattern of beats, sounds, or movement',
    example: 'We clapped along to the lively rhythm of the talking drums.',
    realWritingTip:
      'Spelling trick: "Rhythm Helps Your Two Hips Move"—only one vowel (y) inside the whole word!',
    pronunciation: 'RITH-uhm',
    synonyms: ['beat', 'tempo', 'pulse', 'cadence'],
    category: 'sound',
    etymology: 'From Greek rhythmos, meaning "measured flow".',
    aliases: ['rhythmic', 'rhythmically'],
  },
  {
    word: 'camaraderie',
    wordClass: 'noun',
    meaning: 'warm trust and friendship shared among people working together',
    example: 'Months of rehearsals built strong camaraderie across the entire choir.',
    realWritingTip:
      'Elevates stories about teams, classrooms, or journeys by naming the bond in one rich word.',
    pronunciation: 'kah-muh-RAH-duh-ree',
    synonyms: ['fellowship', 'teamwork', 'friendship', 'bond'],
    category: 'emotion',
    etymology: 'From French camarade, meaning "companion".',
  },
  {
    word: 'audacity',
    wordClass: 'noun',
    meaning: 'bold daring, sometimes to the point of being disrespectful',
    example: 'She had the audacity to step onto the stage and rewrite the ending live.',
    realWritingTip:
      'Can feel admirable ("bold courage") or cheeky ("nerve") depending on the words around it.',
    pronunciation: 'aw-DAS-i-tee',
    synonyms: ['boldness', 'daring', 'nerve', 'bravery'],
    category: 'conflict',
    aliases: ['audacious'],
  },
  {
    word: 'calamity',
    wordClass: 'noun',
    meaning: 'a sudden disaster causing widespread trouble or loss',
    example: 'When the bridge washed out, the village worked together to turn calamity into care.',
    realWritingTip:
      'Stronger and more dramatic than "problem"—ideal for turning points in fiction.',
    pronunciation: 'kuh-LAM-i-tee',
    synonyms: ['disaster', 'catastrophe', 'misfortune', 'crisis'],
    category: 'conflict',
    aliases: ['calamities'],
  },
  {
    word: 'despise',
    wordClass: 'verb',
    meaning: 'feel strong dislike or contempt for something',
    example: 'The young inventor despised waste and recycled every scrap of brass.',
    realWritingTip:
      'Reserve "despise" for intense dislike so it reads much sharper than simply "hate".',
    pronunciation: 'di-SPYZ',
    synonyms: ['scorn', 'detest', 'loathe', 'disdain'],
    category: 'emotion',
    aliases: ['despises', 'despised', 'despising'],
  },
  {
    word: 'stationary',
    wordClass: 'adjective',
    meaning: 'standing completely still; not moving from one place',
    example: 'The bright red train stayed stationary while passengers stepped aboard.',
    realWritingTip:
      'Spelling hook: station-ARY has an A for "At rest" — compare with station-ERY ("E" for Envelopes).',
    pronunciation: 'STAY-shuh-ner-ee',
    synonyms: ['still', 'motionless', 'fixed', 'parked'],
    category: 'motion',
  },
  {
    word: 'stationery',
    wordClass: 'noun',
    meaning: 'writing materials such as paper, envelopes, notebooks, and pens',
    example: 'She packed neat purple stationery inside her satchel before the trip.',
    realWritingTip:
      'Spelling hook: station-ERY has an E for "Envelopes" — never mix it with "stationary" (still).',
    pronunciation: 'STAY-shuh-ner-ee',
    synonyms: ['paper', 'supplies', 'notepads', 'writing gear'],
    category: 'structure',
  },
  {
    word: 'collapse',
    wordClass: 'verb',
    meaning: 'fall down or give way suddenly',
    example: 'The tall card tower started to wobble and collapse after one soft breeze.',
    realWritingTip:
      'Double "l" spelling reminder: col-LAPSE. Use it for structures, plans, or sudden exhaustion.',
    pronunciation: 'kuh-LAPS',
    synonyms: ['crumple', 'fall', 'give way', 'topple'],
    category: 'motion',
    aliases: ['collapsed', 'collapsing', 'collapses'],
  },
  {
    word: 'severe',
    wordClass: 'adjective',
    meaning: 'very harsh, strict, or intense',
    example: 'A severe frost coated every rooftop in glittering silver.',
    realWritingTip:
      'Fits weather, tone, rules, and challenges—conveys seriousness cleanly without exaggeration.',
    pronunciation: 'suh-VEER',
    synonyms: ['harsh', 'intense', 'strict', 'acute'],
    category: 'conflict',
    aliases: ['severely', 'severity'],
  },
  {
    word: 'awe-inspiring',
    wordClass: 'adjective',
    meaning: 'so grand or astonishing that it fills you with wonder',
    example: 'The awe-inspiring canyon glowed amber beneath the rising sun.',
    realWritingTip:
      'Use sparingly at the peak of a description so the sense of wonder genuinely lands.',
    pronunciation: 'AW-in-spy-ring',
    synonyms: ['magnificent', 'breathtaking', 'grand', 'astonishing'],
    category: 'light',
    aliases: ['awe inspiring'],
  },
];

// Featured Word of the Day pool (all have curated studio illustrations)
export const FEATURED_WORD_OF_DAY_POOL = ['exquisite', 'ingenious', 'persevere', 'vivid', 'serene'];

function spellingItemToWordEntry(item: SpellingWordItem, originLabel?: string): WordEntry {
  return {
    word: item.word,
    wordClass: item.wordClass,
    meaning: item.meaning,
    example: `Practise "${item.word}" in a sentence: ${item.meaning}.`,
    realWritingTip: item.memoryTip,
    pronunciation: item.word,
    synonyms: [],
    category: 'emotion',
    etymology: item.etymology ?? (originLabel ? `${originLabel} Spelling Bee word` : undefined),
  };
}

export function lookupWord(rawQuery: string): WordEntry | null {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return null;

  const exact = DICTIONARY_WORDS.find((entry) => entry.word.toLowerCase() === query);
  if (exact) return exact;

  const byAlias = DICTIONARY_WORDS.find((entry) =>
    entry.aliases?.some((alias) => alias.toLowerCase() === query)
  );
  if (byAlias) return byAlias;

  for (const level of SPELLING_LEVELS) {
    const found = level.words.find((item) => item.word.toLowerCase() === query);
    if (found) {
      return spellingItemToWordEntry(found, level.group === 'origin' ? level.title : undefined);
    }
  }

  return null;
}

export function getWordSuggestions(rawQuery: string, limit = 5): WordEntry[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];

  const matches = DICTIONARY_WORDS.filter((entry) => {
    if (entry.word.toLowerCase().includes(query)) return true;
    if (entry.meaning.toLowerCase().includes(query)) return true;
    return entry.aliases?.some((alias) => alias.toLowerCase().includes(query)) ?? false;
  });

  if (matches.length >= limit) {
    return matches.slice(0, limit);
  }

  const seen = new Set(matches.map((m) => m.word.toLowerCase()));
  for (const level of SPELLING_LEVELS) {
    for (const item of level.words) {
      const lower = item.word.toLowerCase();
      if (seen.has(lower)) continue;
      if (lower.includes(query) || item.meaning.toLowerCase().includes(query)) {
        seen.add(lower);
        matches.push(spellingItemToWordEntry(item, level.group === 'origin' ? level.title : undefined));
        if (matches.length >= limit) {
          return matches;
        }
      }
    }
  }

  return matches.slice(0, limit);
}

export function getWordOfTheDay(): WordEntry {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const wordKey = FEATURED_WORD_OF_DAY_POOL[dayIndex % FEATURED_WORD_OF_DAY_POOL.length];
  return lookupWord(wordKey) ?? DICTIONARY_WORDS[0];
}
