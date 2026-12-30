import { NavItem, TopicMeta } from '../types';

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    path: '/',
    icon: 'home',
  },
  {
    id: 'dictoscope',
    label: 'Dictoscope',
    path: '/dictoscope',
    icon: 'telescope',
  },
  {
    id: 'spelling-bee',
    label: 'Spelling Bee',
    path: '/spelling-bee',
    icon: 'spell',
  },
  {
    id: 'language-devices',
    label: 'Language Devices',
    path: '/language-devices',
    icon: 'sparkles',
    subItems: [
      {
        label: 'Metaphor',
        path: '/language-devices/metaphor',
        slug: 'metaphor',
        summary: 'Compare two unlike things directly to create a vivid image.',
      },
      {
        label: 'Simile',
        path: '/language-devices/simile',
        slug: 'simile',
        summary: 'Compare two things using “like” or “as” so readers see it clearly.',
      },
      {
        label: 'Personification',
        path: '/language-devices/personification',
        slug: 'personification',
        summary: 'Give human actions or feelings to objects, weather, or ideas.',
      },
      {
        label: 'Alliteration',
        path: '/language-devices/alliteration',
        slug: 'alliteration',
        summary: 'Repeat opening consonant sounds for rhythm and memorable impact.',
      },
      {
        label: 'Onomatopoeia',
        path: '/language-devices/onomatopoeia',
        slug: 'onomatopoeia',
        summary: 'Use words that echo real sounds to make scenes feel alive.',
      },
      {
        label: 'Hyperbole',
        path: '/language-devices/hyperbole',
        slug: 'hyperbole',
        summary: 'Use bold exaggeration to emphasize strong feelings or humour.',
      },
      {
        label: 'Imagery',
        path: '/language-devices/imagery',
        slug: 'imagery',
        summary: 'Appeal to sight, sound, touch, smell, and taste in your writing.',
      },
    ],
  },
  {
    id: 'grammatical-techniques',
    label: 'Grammatical Techniques',
    path: '/grammatical-techniques',
    icon: 'type',
    subItems: [
      {
        label: 'Sentences',
        path: '/grammatical-techniques/sentences',
        slug: 'sentences',
        summary: 'Explore sentence length, structure, and purpose through interactive schematics.',
      },
      {
        label: 'Punctuation',
        path: '/grammatical-techniques/punctuation',
        slug: 'punctuation',
        summary: 'Control pace, pause, and tension with deliberate punctuation.',
      },
      {
        label: 'Adverbs',
        path: '/grammatical-techniques/adverbs',
        slug: 'adverbs',
        summary: 'Shape how, when, and where an action happens with precision.',
      },
      {
        label: 'Extended NP',
        path: '/grammatical-techniques/extended-np',
        slug: 'extended-np',
        summary: 'Build richer noun phrases that pack detail before and after the noun.',
      },
      {
        label: 'Extended VP',
        path: '/grammatical-techniques/extended-vp',
        slug: 'extended-vp',
        summary: 'Expand verb phrases to show exact movement, mood, and timing.',
      },
      {
        label: 'Figurative Verbs',
        path: '/grammatical-techniques/figurative-verbs',
        slug: 'figurative-verbs',
        summary: 'Swap flat verbs for vivid actions that paint a picture at once.',
      },
      {
        label: 'Strong Adjectives',
        path: '/grammatical-techniques/strong-adjectives',
        slug: 'strong-adjectives',
        summary: 'Replace vague words like “big” or “nice” with sharper choices.',
      },
      {
        label: 'Style',
        path: '/grammatical-techniques/style',
        slug: 'style',
        summary: 'Shape tone, register, sentence variety, and formality to match your audience.',
      },
    ],
  },
  {
    id: 'reading-techniques',
    label: 'Reading Techniques',
    path: '/reading-techniques',
    icon: 'scan-eye',
    subItems: [
      {
        label: 'Scanning',
        path: '/reading-techniques/scanning',
        slug: 'scanning',
        summary: 'Move your eyes quickly to locate specific facts, names, or numbers.',
      },
      {
        label: 'Scheming',
        path: '/reading-techniques/scheming',
        slug: 'scheming',
        summary: 'Spot the big idea and overall flow of a passage at a glance.',
      },
      {
        label: 'Word Mapping',
        path: '/reading-techniques/word-mapping',
        slug: 'word-mapping',
        summary: 'Connect unfamiliar words to roots, clues, synonyms, and pictures.',
      },
      {
        label: 'Atmosphere',
        path: '/reading-techniques/atmosphere',
        slug: 'atmosphere',
        summary: 'Feel the mood a writer builds through setting, light, and word choice.',
      },
      {
        label: 'Visualization',
        path: '/reading-techniques/visualization',
        slug: 'visualization',
        summary: 'Turn sentences into clear mental pictures as you read.',
      },
      {
        label: 'Characterization',
        path: '/reading-techniques/characterization',
        slug: 'characterization',
        summary: 'Notice how actions, dialogue, and thoughts reveal who someone is.',
      },
      {
        label: 'Explicit Reading',
        path: '/reading-techniques/explicit-reading',
        slug: 'explicit-reading',
        summary: 'Find exact facts and statements written directly on the page.',
      },
      {
        label: 'Implicit Reading',
        path: '/reading-techniques/implicit-reading',
        slug: 'implicit-reading',
        summary: 'Read between the lines using clues to infer hidden meaning.',
      },
    ],
  },
  {
    id: 'text-structure',
    label: 'Text Structure',
    path: '/text-structure',
    icon: 'layout-template',
    subItems: [
      {
        label: 'Fiction',
        path: '/text-structure/fiction',
        slug: 'fiction',
        summary: 'Explore story arcs, openings, shifting tension, and imaginative scene structure.',
      },
      {
        label: 'Non-Fiction',
        path: '/text-structure/non-fiction',
        slug: 'non-fiction',
        summary: 'See how articles, speeches, reports, and arguments organise facts and viewpoints.',
      },
    ],
  },
  {
    id: 'story-mode',
    label: 'Story Mode',
    path: '/story-mode',
    icon: 'feather',
  },
  {
    id: 'practice-questions',
    label: 'Practice Questions',
    path: '/practice-questions',
    icon: 'target',
  },
];

export const TOPICS: TopicMeta[] = [
  {
    id: 'spelling-bee',
    title: 'Spelling Bee',
    path: '/spelling-bee',
    icon: 'spell',
    thumbnailSrc: '/images/cards/spelling-bee.png',
    thumbnailAlt: 'Golden bee with glowing hexagon tiles',
    oneLine: 'Hear words clearly, spot tricky patterns, and master spelling with confidence.',
    defaultStatus: 'Seen',
    learnPreview: [
      'Split tricky words like “persevere” into memorable sound chunks.',
      'Spot silent letters and double consonants such as “rhythm” and “symmetry”.',
      'Connect spelling to meaning with quick roots and homophone pairs.',
    ],
    tryPreview: '5 short audio-and-clue spelling rounds with gentle hint feedback.',
    reviewPreview: 'Highlights the exact letters missed and explains the pattern to remember.',
  },
  {
    id: 'language-devices',
    title: 'Language Devices',
    path: '/language-devices',
    icon: 'sparkles',
    thumbnailSrc: '/images/cards/language-devices.png',
    thumbnailAlt: 'Glowing paintbrush linking sun and crescent moon with golden stardust',
    oneLine: 'Explore metaphor, simile, imagery, and more to make your writing unforgettable.',
    defaultStatus: 'Practising',
    learnPreview: [
      'Metaphor: “The clouds were heavy curtains hiding the morning sun.”',
      'Simile: “His voice trembled like a dry leaf in the wind.”',
      'Personification: “The old gate groaned as evening crept down the lane.”',
    ],
    tryPreview: '5 interactive spot-the-device and craft-your-own-line prompts.',
    reviewPreview: 'Explains why each device fits the mood and how to sharpen weak choices.',
  },
  {
    id: 'grammatical-techniques',
    title: 'Grammatical Techniques',
    path: '/grammatical-techniques',
    icon: 'type',
    thumbnailSrc: '/images/cards/grammatical-tech.png',
    thumbnailAlt: 'Brass fountain pen nib beside purple and gold building blocks',
    oneLine: 'Sharpen punctuation, adverbs, extended phrases, figurative verbs, and adjectives.',
    defaultStatus: 'Not started',
    learnPreview: [
      'Extended NP: “The sleepy ginger cat with a bright amber collar.”',
      'Figurative Verb: “Rain hammered the rooftop” instead of “rain fell.”',
      'Punctuation: Use a short pause or dash to spotlight a surprise.',
    ],
    tryPreview: '5 sentence-upgrade challenges turning flat lines into crisp prose.',
    reviewPreview: 'Side-by-side comparison showing how each tweak improves clarity and rhythm.',
  },
  {
    id: 'fiction',
    title: 'Fiction',
    path: '/text-structure/fiction',
    icon: 'book-open',
    thumbnailSrc: '/images/cards/fiction.png',
    thumbnailAlt: 'Open storybook rising into a glowing floating lantern island',
    oneLine: 'Dive into short stories, vivid characters, tension, and imaginary worlds.',
    defaultStatus: 'Not started',
    learnPreview: [
      'Track how a writer opens a scene with atmosphere and immediate curiosity.',
      'Watch character choices shift when an unexpected problem arrives.',
      'Spot sensory words that make the setting feel close enough to touch.',
    ],
    tryPreview: '5 passage-based questions exploring mood, plot turns, and dialogue.',
    reviewPreview: 'Quotes the key clue from the text and shows how it supports the answer.',
  },
  {
    id: 'non-fiction',
    title: 'Non-Fiction',
    path: '/text-structure/non-fiction',
    icon: 'newspaper',
    thumbnailSrc: '/images/cards/non-fiction.svg',
    thumbnailAlt: 'Brass globe beside an illustrated article dispatch',
    oneLine: 'Read articles, reports, and real-world texts with sharp critical thinking.',
    defaultStatus: 'Not started',
    learnPreview: [
      'Separate proven facts from opinions, persuasion, and emotional language.',
      'Notice how headings, captions, and topic sentences guide the reader.',
      'Identify purpose: to inform, explain, persuade, or advise.',
    ],
    tryPreview: '5 real-world excerpt questions testing evidence, tone, and audience.',
    reviewPreview: 'Breaks down why misleading options fall short and points to exact evidence.',
  },
  {
    id: 'reading-techniques',
    title: 'Reading Techniques',
    path: '/reading-techniques',
    icon: 'scan-eye',
    thumbnailSrc: '/images/cards/reading-tech.svg',
    thumbnailAlt: 'Magnifying glass focusing golden light over a passage',
    oneLine: 'Master Scanning, Scheming, Word Mapping, Atmosphere, Visualization, and more.',
    defaultStatus: 'Seen',
    learnPreview: [
      'Scanning: Hunt quickly for dates, names, and exact clues without rereading everything.',
      'Scheming: Read headings, openers, and key words to grasp the main idea fast.',
      'Implicit Reading: Combine story clues with what you know to uncover hidden feelings.',
    ],
    tryPreview: '5 timed-free Focus-mode reading drills, one calm question at a time.',
    reviewPreview: 'Shows the exact strategy step that unlocks each question.',
  },
  {
    id: 'text-structure',
    title: 'Text Structure',
    path: '/text-structure',
    icon: 'layout-template',
    thumbnailSrc: '/images/cards/text-structure.png',
    thumbnailAlt: 'Golden bridges and purple pillars linking structured cards',
    oneLine: 'See how strong paragraphs, shifts, openings, and endings hold a piece together.',
    defaultStatus: 'Not started',
    learnPreview: [
      'Spot cause-and-effect, problem-and-solution, and chronological order.',
      'See how a shift in focus or setting changes the reader’s attention.',
      'Link opening hooks to satisfying circular endings.',
    ],
    tryPreview: '5 ordering and structure-analysis tasks on clean short extracts.',
    reviewPreview: 'Explains the signal words and structural signposts behind each move.',
  },
  {
    id: 'story-mode',
    title: 'Story Mode',
    path: '/story-mode',
    icon: 'feather',
    thumbnailSrc: '/images/cards/story-mode.png',
    thumbnailAlt: 'Feather quill writing golden constellations across parchment',
    oneLine: 'Apply vocabulary, atmosphere, and comprehension inside interactive mini-stories.',
    defaultStatus: 'Not started',
    learnPreview: [
      'Read a short atmospheric scene featuring words from your Dictoscope history.',
      'Choose precise words that shift tone from calm to suspenseful.',
      'See instantly how a single strong verb or adjective transforms a story.',
    ],
    tryPreview: '5 branching story checkpoints combining meaning, tone, and inference.',
    reviewPreview: 'Recaps the choices you made and what made each sentence shine.',
  },
  {
    id: 'practice-questions',
    title: 'Practice Questions',
    path: '/practice-questions',
    icon: 'target',
    thumbnailSrc: '/images/cards/practice-questions.png',
    thumbnailAlt: 'Open workbook beside a golden checkmark trophy',
    oneLine: 'Cambridge Checkpoint · IGCSE, GCSE & WAEC coming soon.',
    defaultStatus: 'Practising',
    learnPreview: [
      'Short mixed warm-ups drawing on vocabulary, grammar, and reading clues.',
      'Colour with meaning: green for right, amber to try again, red only when wrong.',
      'Zero clutter—flat dark charcoal Focus mode built for concentration.',
    ],
    tryPreview: '5 focused questions with instant teaching notes after every attempt.',
    reviewPreview: 'Summarises what felt easy, what to revisit, and links straight to Dictoscope.',
  },
];

export function findNavByPath(pathname: string): {
  title: string;
  summary: string;
  parent?: TopicMeta;
  subLabel?: string;
} | null {
  const exactTopic = TOPICS.find((t) => t.path === pathname);
  if (exactTopic) {
    return {
      title: exactTopic.title,
      summary: exactTopic.oneLine,
      parent: exactTopic,
    };
  }

  for (const item of NAV_ITEMS) {
    if (item.subItems) {
      const sub = item.subItems.find((s) => s.path === pathname);
      if (sub) {
        const parent = TOPICS.find((t) => t.id === item.id);
        return {
          title: sub.label,
          summary: sub.summary,
          parent,
          subLabel: item.label,
        };
      }
    }
  }

  return null;
}
