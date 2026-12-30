export type CauldronCategory = 'noun' | 'adjective' | 'verb';

export interface CauldronWord {
  id: string;
  word: string;
  category: CauldronCategory;
  partOfSpeech: 'Visual Noun' | 'Visual Adjective' | 'Visual Verb';
  imageSrc: string;
  imageAlt: string;
  sentence: string;
}

export const CAULDRON_SHELVES: {
  category: CauldronCategory;
  title: string;
  smokeTone: 'amber' | 'cyan' | 'purple';
}[] = [
  { category: 'noun', title: 'Visual Nouns', smokeTone: 'amber' },
  { category: 'adjective', title: 'Visual Adjectives', smokeTone: 'cyan' },
  { category: 'verb', title: 'Visual Verbs', smokeTone: 'purple' },
];

export const CAULDRON_WORDS: CauldronWord[] = [
  // Visual Nouns (6)
  {
    id: 'behemoth',
    word: 'behemoth',
    category: 'noun',
    partOfSpeech: 'Visual Noun',
    imageSrc: '/images/cauldron/behemoth.jpg',
    imageAlt: 'A colossal ancient stone castle looming over tiny pine trees under twilight mist',
    sentence: 'A dark behemoth of stone towered silently above the fragile pine forest.',
  },
  {
    id: 'elegance',
    word: 'elegance',
    category: 'noun',
    partOfSpeech: 'Visual Noun',
    imageSrc: '/images/cauldron/elegance.jpg',
    imageAlt: 'A graceful swan gliding across mirror-still water at dusk',
    sentence: 'The swan moved with effortless elegance across the glassy twilight lake.',
  },
  {
    id: 'labyrinth',
    word: 'labyrinth',
    category: 'noun',
    partOfSpeech: 'Visual Noun',
    imageSrc: '/images/cauldron/labyrinth.jpg',
    imageAlt: 'An aerial view of a misty, overgrown ancient stone hedge maze',
    sentence: 'We stepped cautiously into the twisting stone labyrinth veiled in silver mist.',
  },
  {
    id: 'silhouette',
    word: 'silhouette',
    category: 'noun',
    partOfSpeech: 'Visual Noun',
    imageSrc: '/images/cauldron/silhouette.jpg',
    imageAlt: 'A lone dark figure standing against a fiery orange sunset',
    sentence: 'Only a solitary silhouette remained against the burning amber horizon.',
  },
  {
    id: 'minotaur',
    word: 'minotaur',
    category: 'noun',
    partOfSpeech: 'Visual Noun',
    imageSrc: '/images/cauldron/minotaur.jpg',
    imageAlt: 'A towering bronze-armored minotaur guardian standing inside a torchlit stone archway',
    sentence: 'A bronze-armored minotaur stood motionless beneath the flickering torchlight.',
  },
  {
    id: 'radiance',
    word: 'radiance',
    category: 'noun',
    partOfSpeech: 'Visual Noun',
    imageSrc: '/images/cauldron/radiance.jpg',
    imageAlt: 'Golden sunbeams breaking through dark storm clouds into a misty ancient forest glade',
    sentence: 'Golden radiance spilled through the storm clouds into the quiet forest glade.',
  },

  // Visual Adjectives (6)
  {
    id: 'haunted',
    word: 'haunted',
    category: 'adjective',
    partOfSpeech: 'Visual Adjective',
    imageSrc: '/images/cauldron/haunted.jpg',
    imageAlt: 'A crooked Victorian house under a pale full moon with fog',
    sentence: 'The haunted house groaned under the weight of the midnight wind.',
  },
  {
    id: 'grotesque',
    word: 'grotesque',
    category: 'adjective',
    partOfSpeech: 'Visual Adjective',
    imageSrc: '/images/cauldron/grotesque.jpg',
    imageAlt: 'A weathered stone gargoyle statue on a dark cathedral ledge',
    sentence: 'A grotesque gargoyle stared down from the rain-slick cathedral ledge.',
  },
  {
    id: 'luminous',
    word: 'luminous',
    category: 'adjective',
    partOfSpeech: 'Visual Adjective',
    imageSrc: '/images/cauldron/luminous.jpg',
    imageAlt: 'A forest pond glowing softly with blue bioluminescence at night',
    sentence: 'Luminous ripples of blue light shimmered quietly across the midnight pond.',
  },
  {
    id: 'dilapidated',
    word: 'dilapidated',
    category: 'adjective',
    partOfSpeech: 'Visual Adjective',
    imageSrc: '/images/cauldron/dilapidated.jpg',
    imageAlt: 'A crumbling wooden pier sinking into calm misty water',
    sentence: 'A dilapidated wooden pier sagged gently into the silent, fog-wrapped bay.',
  },
  {
    id: 'jagged',
    word: 'jagged',
    category: 'adjective',
    partOfSpeech: 'Visual Adjective',
    imageSrc: '/images/cauldron/jagged.jpg',
    imageAlt: 'Sharp jagged black obsidian mountain peaks piercing through cold cyan mist',
    sentence: 'Jagged peaks of black obsidian tore upward through the frozen twilight mist.',
  },
  {
    id: 'glittering',
    word: 'glittering',
    category: 'adjective',
    partOfSpeech: 'Visual Adjective',
    imageSrc: '/images/cauldron/glittering.jpg',
    imageAlt: 'A moonlit crystal cavern filled with glittering cyan frost gemstones',
    sentence: 'Glittering veins of crystal lit the cavern walls like captured starlight.',
  },

  // Visual Verbs (6)
  {
    id: 'slithering',
    word: 'slithering',
    category: 'verb',
    partOfSpeech: 'Visual Verb',
    imageSrc: '/images/cauldron/slithering.jpg',
    imageAlt: 'A glistening emerald snake weaving through mossy twigs',
    sentence: 'An emerald serpent went slithering through the wet carpet of moss.',
  },
  {
    id: 'billowing',
    word: 'billowing',
    category: 'verb',
    partOfSpeech: 'Visual Verb',
    imageSrc: '/images/cauldron/billowing.jpg',
    imageAlt: 'Massive dark storm clouds swelling in the wind',
    sentence: 'Thunderclouds came billowing across the ridge like dark galleon sails.',
  },
  {
    id: 'shattering',
    word: 'shattering',
    category: 'verb',
    partOfSpeech: 'Visual Verb',
    imageSrc: '/images/cauldron/shattering.jpg',
    imageAlt: 'A clear glass sphere cracking into sparkling shards mid-air',
    sentence: 'The frost sphere cracked, shattering into a thousand glittering stars.',
  },
  {
    id: 'flickering',
    word: 'flickering',
    category: 'verb',
    partOfSpeech: 'Visual Verb',
    imageSrc: '/images/cauldron/flickering.jpg',
    imageAlt: 'A single warm candle flame trembling inside a dark stone room',
    sentence: 'A lonely candle stayed flickering inside the cavernous stone hall.',
  },
  {
    id: 'crumbling',
    word: 'crumbling',
    category: 'verb',
    partOfSpeech: 'Visual Verb',
    imageSrc: '/images/cauldron/crumbling.jpg',
    imageAlt: 'An ancient cliffside stone watchtower crumbling into crashing white sea waves',
    sentence: 'Mossy cliffside stones went crumbling down into the churning silver tide.',
  },
  {
    id: 'whirling',
    word: 'whirling',
    category: 'verb',
    partOfSpeech: 'Visual Verb',
    imageSrc: '/images/cauldron/whirling.jpg',
    imageAlt: 'Glowing violet-gold autumn leaves whirling in a spiral vortex through twilight trees',
    sentence: 'Autumn leaves went whirling through the hollow in a glowing silver spiral.',
  },
];
