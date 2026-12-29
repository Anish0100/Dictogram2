export type MetaphorTraitCategory = 'sound' | 'speed' | 'light' | 'emotion' | 'strength';

/**
 * Type 1 = Feature / Part swap (e.g. winding river <-> slithering snake, mane <-> wild hair)
 * Type 2 = Whole-scene / Concept swap (e.g. zoo <-> classroom, campfire <-> angry woman)
 */
export type MetaphorPairType = 'type1' | 'type2';

export interface MetaphorImageAsset {
  id: string;
  label: string;
  emoji: string;
  src: string;
  category: 'animal' | 'person' | 'vehicle' | 'nature' | 'object' | 'place';
  alt: string;
}

export interface MetaphorHotspotLink {
  id: 1 | 2 | 3;
  literalA: string;
  metaphorA: string;
  literalB: string;
  metaphorB: string;
  dotA: { x: number; y: number };
  dotB: { x: number; y: number };
}

export interface MetaphorPracticeOption {
  id: string;
  text: string;
  isMetaphor: boolean;
  feedback: string;
}

export interface MetaphorPair {
  id: string;
  pairType: MetaphorPairType;
  imageA: string;
  imageB: string;
  traitCategory: MetaphorTraitCategory;
  sharedTrait: string;
  metaphorSentence: string;
  /** 1 dot when one clear shared point teaches the swap; 2–3 when multiple distinct features apply */
  hotspots: MetaphorHotspotLink[];
  practiceOptions: [MetaphorPracticeOption, MetaphorPracticeOption, MetaphorPracticeOption];
}

/**
 * 40 cohesive, kid-safe illustrations stored locally in public/images/metaphor/.
 * Zero external image URLs.
 */
export const METAPHOR_IMAGES: MetaphorImageAsset[] = [
  { id: 'winding-river', label: 'Winding River', emoji: '🏞️', src: '/images/metaphor/winding-river.png', category: 'nature', alt: 'A winding blue river seen from above curving through green land' },
  { id: 'snake', label: 'Slithering Snake', emoji: '🐍', src: '/images/metaphor/snake.png', category: 'animal', alt: 'A green snake slithering in curves across the ground' },
  { id: 'zoo', label: 'Zoo', emoji: '🦁', src: '/images/metaphor/zoo.png', category: 'place', alt: 'A lively zoo full of animals including a giraffe, elephant, and monkey' },
  { id: 'classroom', label: 'Classroom', emoji: '🏫', src: '/images/metaphor/classroom.png', category: 'place', alt: 'A lively noisy classroom full of students at desks' },
  { id: 'lion', label: 'Lion', emoji: '🦁', src: '/images/metaphor/lion.png', category: 'animal', alt: 'A male lion with a thick golden mane' },
  { id: 'boxer', label: 'Fierce Boxer', emoji: '🥊', src: '/images/metaphor/boxer.png', category: 'person', alt: 'A boxer in red gloves with wild bushy hair' },
  { id: 'ice-cube', label: 'Melting Ice Cube', emoji: '🧊', src: '/images/metaphor/ice-cube.png', category: 'object', alt: 'An ice cube melting into drops in the warm sun' },
  { id: 'crying-person', label: 'Crying Lad', emoji: '😢', src: '/images/metaphor/crying-person.png', category: 'person', alt: 'A tearful boy with glistening tears rolling down his cheeks' },
  { id: 'oak-tree', label: 'Oak Tree', emoji: '🌳', src: '/images/metaphor/oak-tree.png', category: 'nature', alt: 'A large oak tree with wide spreading branches' },
  { id: 'outstretched-man', label: 'Standing Man', emoji: '🧍', src: '/images/metaphor/outstretched-man.png', category: 'person', alt: 'A man standing outdoors with outstretched arms' },
  { id: 'campfire', label: 'Raging Fire', emoji: '🔥', src: '/images/metaphor/campfire.png', category: 'nature', alt: 'A roaring campfire with blazing orange-gold flames' },
  { id: 'angry-woman', label: 'Angry Woman', emoji: '😠', src: '/images/metaphor/angry-woman.png', category: 'person', alt: 'An angry woman shouting with fiery energy' },
  { id: 'storm-cloud', label: 'Storm Cloud', emoji: '⛈️', src: '/images/metaphor/storm-cloud.png', category: 'nature', alt: 'A heavy dark storm cloud in the sky' },
  { id: 'scowling-boy', label: 'Scowling Boy', emoji: '😡', src: '/images/metaphor/scowling-boy.png', category: 'person', alt: 'A boy with deeply furrowed scowling eyebrows' },
  { id: 'beehive', label: 'Busy Beehive', emoji: '🐝', src: '/images/metaphor/beehive.png', category: 'nature', alt: 'A golden beehive swarming with busy bees' },
  { id: 'crowded-kitchen', label: 'Crowded Kitchen', emoji: '👨‍🍳', src: '/images/metaphor/crowded-kitchen.png', category: 'place', alt: 'A crowded kitchen full of rushing chefs and steaming pots' },
  { id: 'tortoise', label: 'Tortoise', emoji: '🐢', src: '/images/metaphor/tortoise.png', category: 'animal', alt: 'A tortoise creeping slowly along a dirt path' },
  { id: 'slow-hiker', label: 'Slow Hiker', emoji: '🥾', src: '/images/metaphor/slow-hiker.png', category: 'person', alt: 'A tired hiker trudging slowly up a steep hill' },
  { id: 'clock', label: 'Ticking Clock', emoji: '🕰️', src: '/images/metaphor/clock.png', category: 'object', alt: 'A round wall clock with moving hands' },
  { id: 'feelings-boy', label: 'Beating Heart', emoji: '💓', src: '/images/metaphor/feelings-boy.png', category: 'person', alt: 'A person holding a hand over their beating heart' },
  { id: 'crumbling-wall', label: 'Crumbling Wall', emoji: '🧱', src: '/images/metaphor/crumbling-wall.png', category: 'object', alt: 'An old brick wall cracking and falling apart' },
  { id: 'tired-runner', label: 'Tired Runner', emoji: '🏃', src: '/images/metaphor/tired-runner.png', category: 'person', alt: 'An exhausted marathon runner slumped over at the finish line' },
  { id: 'horse', label: 'Horse', emoji: '🐎', src: '/images/metaphor/horse.png', category: 'animal', alt: 'A chestnut brown horse standing proudly in a sunny meadow' },
  { id: 'girl', label: 'Girl', emoji: '👧', src: '/images/metaphor/girl.png', category: 'person', alt: 'A young girl with flowing braided hair and sneakers' },
  { id: 'car', label: 'City Car', emoji: '🚗', src: '/images/metaphor/car.png', category: 'vehicle', alt: 'A bright red car screeching along a winding road' },
  { id: 'angry-writer', label: 'Screaming Writer', emoji: '😤', src: '/images/metaphor/angry-writer.png', category: 'person', alt: 'A frustrated writer shouting while pressing a giant pencil' },
  { id: 'cheetah', label: 'Cheetah', emoji: '🐆', src: '/images/metaphor/cheetah.png', category: 'animal', alt: 'A spotted cheetah sprinting swiftly across golden grass' },
  { id: 'race-car', label: 'Racing Car', emoji: '🏎️', src: '/images/metaphor/race-car.png', category: 'vehicle', alt: 'A purple-and-gold racing car speeding along a curved track' },
  { id: 'candle', label: 'Candle', emoji: '🕯️', src: '/images/metaphor/candle.png', category: 'object', alt: 'A warm glowing candle with a bright flame on a twilight table' },
  { id: 'idea-spark', label: 'Bright Idea', emoji: '💡', src: '/images/metaphor/idea-spark.png', category: 'object', alt: 'A glowing golden lightbulb surrounded by warm stars' },
  { id: 'ocean-waves', label: 'Ocean Waves', emoji: '🌊', src: '/images/metaphor/ocean-waves.png', category: 'nature', alt: 'Deep turquoise ocean waves curling high beneath a sunset sky' },
  { id: 'owl', label: 'Night Owl', emoji: '🦉', src: '/images/metaphor/owl.png', category: 'animal', alt: 'A wide-eyed owl perched on a moonlit branch under glowing stars' },
  { id: 'lighthouse', label: 'Lighthouse', emoji: '🗼', src: '/images/metaphor/lighthouse.png', category: 'object', alt: 'A coastal lighthouse shining a golden beam across twilight waves' },
  { id: 'tiger', label: 'Tiger', emoji: '🐯', src: '/images/metaphor/tiger.png', category: 'animal', alt: 'A bold striped tiger standing strong on a mossy boulder' },
  { id: 'rocket', label: 'Rocket', emoji: '🚀', src: '/images/metaphor/rocket.png', category: 'vehicle', alt: 'A purple-and-gold space rocket blasting upward with bright flames' },
  { id: 'volcano', label: 'Volcano', emoji: '🌋', src: '/images/metaphor/volcano.png', category: 'nature', alt: 'An island volcano with glowing amber lava streams' },
  { id: 'wind-mill', label: 'Windmill', emoji: '🌬️', src: '/images/metaphor/wind-mill.png', category: 'object', alt: 'A countryside wooden windmill spinning in swirling wind ribbons' },
  { id: 'drum', label: 'Drum', emoji: '🥁', src: '/images/metaphor/drum.png', category: 'object', alt: 'A vibrant patterned drum sending glowing sound waves outward' },
  { id: 'sunflower', label: 'Sunflower', emoji: '🌻', src: '/images/metaphor/sunflower.png', category: 'nature', alt: 'A cheerful golden sunflower turning toward warm morning sunbeams' },
  { id: 'bear', label: 'Grizzly Bear', emoji: '🐻', src: '/images/metaphor/bear.png', category: 'animal', alt: 'A big brown bear standing steadily on a forest boulder' },
];

export const METAPHOR_IMAGE_MAP: Record<string, MetaphorImageAsset> = Object.fromEntries(
  METAPHOR_IMAGES.map((img) => [img.id, img])
);

/**
 * 16 smart pre-designed pairs alternating Type 1 (feature/part transfer) and Type 2 (whole-scene transfer),
 * covering sound, speed, light, emotion, and strength with 1 meaningful dot (or 2–3 where warranted).
 */
export const METAPHOR_PAIRS: MetaphorPair[] = [
  // 1. Type 1 — Winding River vs. Slithering Snake
  {
    id: 'river-snake',
    pairType: 'type1',
    imageA: 'winding-river',
    imageB: 'snake',
    traitCategory: 'speed',
    sharedTrait: 'winding slither',
    metaphorSentence: 'The river is a silver snake slithering through the valley.',
    hotspots: [
      {
        id: 1,
        literalA: 'The winding river',
        metaphorA: 'The slithering river',
        literalB: 'The slithering snake',
        metaphorB: 'The winding snake',
        dotA: { x: 47, y: 48 },
        dotB: { x: 52, y: 63 },
      },
    ],
    practiceOptions: [
      {
        id: 'rs-1',
        text: 'The river is a green snake slithering across the valley.',
        isMetaphor: true,
        feedback:
          'Spot on! The snake’s slithering motion is transferred directly onto the river without "like" or "as".',
      },
      {
        id: 'rs-2',
        text: 'The river curved through the grass like a slithering snake.',
        isMetaphor: false,
        feedback:
          'Watch out for "like" — comparing two things with "like" or "as" is a simile, not a metaphor.',
      },
      {
        id: 'rs-3',
        text: 'The blue river flowed between sandy banks and green trees.',
        isMetaphor: false,
        feedback:
          'This describes the river literally without transferring any snake traits.',
      },
    ],
  },

  // 2. Type 2 — Zoo vs. Classroom
  {
    id: 'zoo-classroom',
    pairType: 'type2',
    imageA: 'zoo',
    imageB: 'classroom',
    traitCategory: 'sound',
    sharedTrait: 'noisy chaos',
    metaphorSentence: 'The classroom was a zoo.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a zoo',
        metaphorA: 'The zoo is a classroom of beasts',
        literalB: 'This is a classroom',
        metaphorB: 'The classroom is a zoo',
        dotA: { x: 50, y: 52 },
        dotB: { x: 50, y: 56 },
      },
    ],
    practiceOptions: [
      {
        id: 'zc-1',
        text: 'The noisy classroom was a wild zoo before the bell rang.',
        isMetaphor: true,
        feedback:
          'Correct! Calling the classroom a zoo transfers wild, noisy energy onto the room.',
      },
      {
        id: 'zc-2',
        text: 'The classroom was as loud as a zoo at feeding time.',
        isMetaphor: false,
        feedback:
          '"As loud as" uses "as" — that makes it a simile instead of a metaphor.',
      },
      {
        id: 'zc-3',
        text: 'Students shouted across their desks while paper planes flew.',
        isMetaphor: false,
        feedback:
          'That describes the noisy room literally without comparing it to a zoo.',
      },
    ],
  },

  // 3. Type 1 — Lion vs. Fierce Boxer
  {
    id: 'lion-boxer',
    pairType: 'type1',
    imageA: 'lion',
    imageB: 'boxer',
    traitCategory: 'strength',
    sharedTrait: 'untamed mane',
    metaphorSentence: 'The fierce boxer stepped into the ring wearing a lion’s thick mane.',
    hotspots: [
      {
        id: 1,
        literalA: "The lion's thick mane",
        metaphorA: "The lion's wild hair",
        literalB: "The boxer's wild hair",
        metaphorB: "The boxer's thick mane",
        dotA: { x: 46, y: 24 },
        dotB: { x: 50, y: 19 },
      },
    ],
    practiceOptions: [
      {
        id: 'lb-1',
        text: 'The fierce boxer shook his thick lion’s mane before the bell.',
        isMetaphor: true,
        feedback:
          'Yes! The lion’s mane is transferred directly onto the boxer’s wild hair.',
      },
      {
        id: 'lb-2',
        text: 'The boxer’s hair looked like a lion’s thick mane.',
        isMetaphor: false,
        feedback:
          'Watch out for "like" — that turns the comparison into a simile!',
      },
      {
        id: 'lb-3',
        text: 'The boxer stood in the ring wearing red gloves and a gold jersey.',
        isMetaphor: false,
        feedback:
          'This only states literal details without comparing his hair to a lion’s mane.',
      },
    ],
  },

  // 4. Type 2 — Melting Ice Cube vs. Tearful Person
  {
    id: 'ice-tears',
    pairType: 'type2',
    imageA: 'ice-cube',
    imageB: 'crying-person',
    traitCategory: 'emotion',
    sharedTrait: 'weeping drops',
    metaphorSentence: 'The sad ice cube wept in the warm sun.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a melting ice cube',
        metaphorA: 'The ice cube is weeping',
        literalB: 'This is a crying lad',
        metaphorB: "The lad's tears are melting ice cubes",
        dotA: { x: 52, y: 50 },
        dotB: { x: 44, y: 46 },
      },
    ],
    practiceOptions: [
      {
        id: 'it-1',
        text: 'The melting ice cube wept silently onto the warm table.',
        isMetaphor: true,
        feedback:
          'Great catch! Giving human weeping to the melting ice cube transfers emotion directly.',
      },
      {
        id: 'it-2',
        text: 'Tears rolled down his face like melting ice in the sun.',
        isMetaphor: false,
        feedback:
          'Using "like melting ice" creates a simile rather than a metaphor.',
      },
      {
        id: 'it-3',
        text: 'The cold ice cube slowly turned into water under the sun.',
        isMetaphor: false,
        feedback:
          'That states what happened physically without transferring tears or emotion.',
      },
    ],
  },

  // 5. Type 1 — Tall Tree vs. Standing Man
  {
    id: 'tree-man',
    pairType: 'type1',
    imageA: 'oak-tree',
    imageB: 'outstretched-man',
    traitCategory: 'strength',
    sharedTrait: 'outstretched reach',
    metaphorSentence: 'He stood firm, his outstretched arms sturdy oak branches.',
    hotspots: [
      {
        id: 1,
        literalA: "The tree's spreading branches",
        metaphorA: "The tree's outstretched arms",
        literalB: "The man's outstretched arms",
        metaphorB: "The man's arms are nothing but branches",
        dotA: { x: 35, y: 34 },
        dotB: { x: 28, y: 37 },
      },
    ],
    practiceOptions: [
      {
        id: 'tm-1',
        text: 'The old oak stretched its tired wooden arms toward the sky.',
        isMetaphor: true,
        feedback:
          'Spot on! Calling the oak’s branches "arms" transfers human traits onto the tree.',
      },
      {
        id: 'tm-2',
        text: 'His wide arms looked like oak branches in the meadow.',
        isMetaphor: false,
        feedback:
          '"Like oak branches" uses "like", which makes this a simile.',
      },
      {
        id: 'tm-3',
        text: 'The man stood in the green field holding both arms out wide.',
        isMetaphor: false,
        feedback:
          'This describes how he stood literally without any metaphor.',
      },
    ],
  },

  // 6. Type 2 — Raging Fire vs. Angry Woman
  {
    id: 'fire-woman',
    pairType: 'type2',
    imageA: 'campfire',
    imageB: 'angry-woman',
    traitCategory: 'emotion',
    sharedTrait: 'blazing fury',
    metaphorSentence: 'The furious woman is a raging fire.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a roaring fire',
        metaphorA: 'The fire is furious',
        literalB: 'This is an angry woman',
        metaphorB: 'The woman is a raging fire',
        dotA: { x: 50, y: 45 },
        dotB: { x: 50, y: 46 },
      },
    ],
    practiceOptions: [
      {
        id: 'fw-1',
        text: 'The furious woman is a raging fire in the middle of the room.',
        isMetaphor: true,
        feedback:
          'Exactly right! Blazing heat and danger are transferred directly onto her anger.',
      },
      {
        id: 'fw-2',
        text: 'Her anger burned as fiercely as a blazing campfire.',
        isMetaphor: false,
        feedback:
          '"As fiercely as" uses "as", which turns it into a simile!',
      },
      {
        id: 'fw-3',
        text: 'She shouted loudly with a red face when her plans went wrong.',
        isMetaphor: false,
        feedback:
          'That describes her anger literally without swapping it for fire.',
      },
    ],
  },

  // 7. Type 1 — Dark Storm Cloud vs. Scowling Boy
  {
    id: 'cloud-scowl',
    pairType: 'type1',
    imageA: 'storm-cloud',
    imageB: 'scowling-boy',
    traitCategory: 'emotion',
    sharedTrait: 'thunderous frown',
    metaphorSentence: 'The boy’s furrowed brows are dark storm clouds.',
    hotspots: [
      {
        id: 1,
        literalA: 'The dark storm cloud',
        metaphorA: 'The frowning storm cloud',
        literalB: "The boy's furrowed eyebrows",
        metaphorB: "The boy's brows are dark clouds",
        dotA: { x: 49, y: 34 },
        dotB: { x: 50, y: 35 },
      },
    ],
    practiceOptions: [
      {
        id: 'cs-1',
        text: 'Heavy dark clouds gathered across the boy’s scowling brow.',
        isMetaphor: true,
        feedback:
          'Great catch! The heavy storm cloud is transferred directly onto his furrowed brows.',
      },
      {
        id: 'cs-2',
        text: 'His eyebrows were dark like a storm cloud before rain.',
        isMetaphor: false,
        feedback:
          'Watch out for "like" — comparing with "like" or "as" creates a simile.',
      },
      {
        id: 'cs-3',
        text: 'The boy frowned deeply with both eyebrows pulled together.',
        isMetaphor: false,
        feedback:
          'This describes his face literally with no storm-cloud swap.',
      },
    ],
  },

  // 8. Type 2 — Busy Beehive vs. Crowded Kitchen
  {
    id: 'beehive-kitchen',
    pairType: 'type2',
    imageA: 'beehive',
    imageB: 'crowded-kitchen',
    traitCategory: 'sound',
    sharedTrait: 'bustling buzz',
    metaphorSentence: 'The crowded kitchen is a buzzing beehive.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a busy beehive',
        metaphorA: 'The beehive is a bustling kitchen',
        literalB: 'This is a crowded kitchen',
        metaphorB: 'The kitchen is a beehive',
        dotA: { x: 50, y: 46 },
        dotB: { x: 50, y: 50 },
      },
    ],
    practiceOptions: [
      {
        id: 'bk-1',
        text: 'Before dinner, the crowded kitchen is a buzzing beehive.',
        isMetaphor: true,
        feedback:
          'Spot on! Busy buzzing energy is transferred from the beehive directly onto the kitchen.',
      },
      {
        id: 'bk-2',
        text: 'The chefs rushed around like busy bees in a hive.',
        isMetaphor: false,
        feedback:
          '"Like busy bees" is a simile! Drop "like" to make it a direct metaphor.',
      },
      {
        id: 'bk-3',
        text: 'Three chefs cooked soup in big pots across the kitchen counter.',
        isMetaphor: false,
        feedback:
          'This states kitchen facts literally without comparing it to a beehive.',
      },
    ],
  },

  // 9. Type 2 — Tortoise vs. Slow Walker
  {
    id: 'tortoise-hiker',
    pairType: 'type2',
    imageA: 'tortoise',
    imageB: 'slow-hiker',
    traitCategory: 'speed',
    sharedTrait: 'plodding pace',
    metaphorSentence: 'The tired hiker is a creeping tortoise on the trail.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a creeping tortoise',
        metaphorA: 'The tortoise is trudging along',
        literalB: 'This is a slow hiker',
        metaphorB: 'The hiker is a creeping tortoise',
        dotA: { x: 50, y: 56 },
        dotB: { x: 50, y: 52 },
      },
    ],
    practiceOptions: [
      {
        id: 'th-1',
        text: 'Up the steep hill, the tired hiker is a creeping tortoise.',
        isMetaphor: true,
        feedback:
          'Yes! The tortoise’s slow creeping pace is transferred directly onto the hiker.',
      },
      {
        id: 'th-2',
        text: 'The tired hiker moved as slowly as a tortoise on the path.',
        isMetaphor: false,
        feedback:
          '"As slowly as" uses "as", which makes this a simile.',
      },
      {
        id: 'th-3',
        text: 'The hiker carried a heavy purple backpack up the steep dirt trail.',
        isMetaphor: false,
        feedback:
          'This only describes the hiker literally without a tortoise comparison.',
      },
    ],
  },

  // 10. Type 2 — Ticking Clock vs. Beating Heart
  {
    id: 'clock-heart',
    pairType: 'type2',
    imageA: 'clock',
    imageB: 'feelings-boy',
    traitCategory: 'sound',
    sharedTrait: 'steady pulse',
    metaphorSentence: 'Her heart is a ticking clock inside her chest.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a ticking clock',
        metaphorA: 'The clock has a steady pulse',
        literalB: 'This is a beating heart',
        metaphorB: 'Her heart is a ticking clock',
        dotA: { x: 50, y: 47 },
        dotB: { x: 50, y: 57 },
      },
    ],
    practiceOptions: [
      {
        id: 'ch-1',
        text: 'Waiting in the dark, her heart is a fast ticking clock.',
        isMetaphor: true,
        feedback:
          'Wonderful! The steady mechanical tick of the clock is transferred onto her heartbeat.',
      },
      {
        id: 'ch-2',
        text: 'His heartbeat sounded like a loud clock on the wall.',
        isMetaphor: false,
        feedback:
          'Watch out for "like" — that turns it into a simile!',
      },
      {
        id: 'ch-3',
        text: 'The round wooden clock ticked quietly above the shelf.',
        isMetaphor: false,
        feedback:
          'This describes the clock literally without comparing it to a heartbeat.',
      },
    ],
  },

  // 11. Type 2 — Crumbling Wall vs. Exhausted Runner
  {
    id: 'wall-runner',
    pairType: 'type2',
    imageA: 'crumbling-wall',
    imageB: 'tired-runner',
    traitCategory: 'strength',
    sharedTrait: 'worn-out collapse',
    metaphorSentence: 'At the finish line, the exhausted runner is a crumbling wall.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a crumbling wall',
        metaphorA: 'The wall is exhausted',
        literalB: 'This is a tired runner',
        metaphorB: 'The runner is a crumbling wall',
        dotA: { x: 50, y: 52 },
        dotB: { x: 50, y: 52 },
      },
    ],
    practiceOptions: [
      {
        id: 'wr-1',
        text: 'After twenty miles, the runner is a crumbling brick wall.',
        isMetaphor: true,
        feedback:
          'Spot on! The cracking, collapsing weakness of the old wall is transferred onto the tired runner.',
      },
      {
        id: 'wr-2',
        text: 'The runner slumped over like a crumbling brick wall.',
        isMetaphor: false,
        feedback:
          'Remember: "like a crumbling brick wall" uses "like", making it a simile.',
      },
      {
        id: 'wr-3',
        text: 'The marathon runner bent forward with hands on his knees.',
        isMetaphor: false,
        feedback:
          'This describes the runner literally without transferring wall traits.',
      },
    ],
  },

  // 12. Type 1 — Horse vs. Young Girl (2 dots: mane/hair + hoofs/toes)
  {
    id: 'horse-girl',
    pairType: 'type1',
    imageA: 'horse',
    imageB: 'girl',
    traitCategory: 'strength',
    sharedTrait: 'flowing grace',
    metaphorSentence: 'She is a wild horse running free with a flowing mane.',
    hotspots: [
      {
        id: 1,
        literalA: "the horse's mane",
        metaphorA: "the horse's braided hair",
        literalB: "the girl's braided hair",
        metaphorB: "the girl's braided mane",
        dotA: { x: 39, y: 25 },
        dotB: { x: 41, y: 31 },
      },
      {
        id: 2,
        literalA: "the horse's hoofs",
        metaphorA: "the horse's toes",
        literalB: "the girl's toes",
        metaphorB: "the girl's hoofs",
        dotA: { x: 45, y: 84 },
        dotB: { x: 56, y: 86 },
      },
    ],
    practiceOptions: [
      {
        id: 'hg-1',
        text: 'She is a proud horse galloping freely across the field.',
        isMetaphor: true,
        feedback:
          'Correct! The horse’s grace and speed are transferred directly onto the girl.',
      },
      {
        id: 'hg-2',
        text: "Her brown hair streamed behind her like a horse's mane.",
        isMetaphor: false,
        feedback:
          'Watch out for "like"! Comparing with "like" or "as" creates a simile.',
      },
      {
        id: 'hg-3',
        text: 'The horse stood calmly among yellow and white wildflowers.',
        isMetaphor: false,
        feedback:
          'This is a literal observation with no trait transferred between horse and girl.',
      },
    ],
  },

  // 13. Type 1 — City Car vs. Screaming Writer (2 dots: pencil/tyres + screech/horn)
  {
    id: 'car-angry-writer',
    pairType: 'type1',
    imageA: 'car',
    imageB: 'angry-writer',
    traitCategory: 'sound',
    sharedTrait: 'ear-splitting screech',
    metaphorSentence: "The pencil screeched, deafening the writer's ear.",
    hotspots: [
      {
        id: 1,
        literalA: "the car's screeching tyres",
        metaphorA: "the car's scratching pencil tips",
        literalB: "the writer's scratching pencil",
        metaphorB: "the pencil's screeching tyres",
        dotA: { x: 39, y: 75 },
        dotB: { x: 50, y: 66 },
      },
      {
        id: 2,
        literalA: "the car's blaring horn",
        metaphorA: "the car's screaming voice",
        literalB: "the writer's screaming voice",
        metaphorB: "the writer's blaring horn",
        dotA: { x: 76, y: 62 },
        dotB: { x: 50, y: 39 },
      },
    ],
    practiceOptions: [
      {
        id: 'cw-1',
        text: 'The pencil was as loud as a screeching car tyre.',
        isMetaphor: false,
        feedback:
          'Close, but "as loud as" makes this a simile! Remove "as" to transfer the screech directly.',
      },
      {
        id: 'cw-2',
        text: "The pencil screeched, deafening the writer's ear.",
        isMetaphor: true,
        feedback:
          'Correct! The screeching sound of a car tyre is transferred directly onto the pencil.',
      },
      {
        id: 'cw-3',
        text: 'The boy yelled loudly while pressing his pencil onto the page.',
        isMetaphor: false,
        feedback:
          'That describes what happened literally without transferring any traits.',
      },
    ],
  },

  // 14. Type 1 — Cheetah vs. Racing Car (1 dot)
  {
    id: 'cheetah-race-car',
    pairType: 'type1',
    imageA: 'cheetah',
    imageB: 'race-car',
    traitCategory: 'speed',
    sharedTrait: 'blazing speed',
    metaphorSentence: 'The racing car is a cheetah tearing down the track.',
    hotspots: [
      {
        id: 1,
        literalA: "the cheetah's sprinting legs",
        metaphorA: "the cheetah's racing wheels",
        literalB: "the race car's spinning wheels",
        metaphorB: "the race car's sprinting legs",
        dotA: { x: 28, y: 74 },
        dotB: { x: 25, y: 68 },
      },
    ],
    practiceOptions: [
      {
        id: 'cr-1',
        text: 'The purple race car is as fast as a hunting cheetah.',
        isMetaphor: false,
        feedback: 'Remember: "as fast as" uses "as", which makes it a simile!',
      },
      {
        id: 'cr-2',
        text: 'The purple race car is a cheetah flying around every bend.',
        isMetaphor: true,
        feedback: 'Yes! The cheetah’s wild speed is transferred directly onto the race car.',
      },
      {
        id: 'cr-3',
        text: 'The race car has four wide tyres and a bright gold wing.',
        isMetaphor: false,
        feedback: 'This simply describes parts of the car literally without any comparison.',
      },
    ],
  },

  // 15. Type 2 — Candle vs. Bright Idea (1 dot)
  {
    id: 'candle-idea',
    pairType: 'type2',
    imageA: 'candle',
    imageB: 'idea-spark',
    traitCategory: 'light',
    sharedTrait: 'flicker in the dark',
    metaphorSentence: 'A hopeful idea is a candle glowing in the dark.',
    hotspots: [
      {
        id: 1,
        literalA: "the candle's warm flame",
        metaphorA: 'the candle is a sudden bright idea',
        literalB: 'a sudden bright idea',
        metaphorB: 'the idea is a glowing candle',
        dotA: { x: 50, y: 29 },
        dotB: { x: 50, y: 36 },
      },
    ],
    practiceOptions: [
      {
        id: 'ci-1',
        text: 'A tiny hope shone like a candle on a dark table.',
        isMetaphor: false,
        feedback: 'Watch out for "like"! That makes it a simile instead of a metaphor.',
      },
      {
        id: 'ci-2',
        text: 'A sudden idea is a warm candle lighting up a dark room.',
        isMetaphor: true,
        feedback: 'Exactly right! The candle’s warm glow is transferred onto the sudden idea.',
      },
      {
        id: 'ci-3',
        text: 'The wax candle melted slowly inside its golden holder.',
        isMetaphor: false,
        feedback: 'That only describes the candle physically without comparing it to an idea.',
      },
    ],
  },

  // 16. Type 1 — Lighthouse vs. Night Owl (1 dot)
  {
    id: 'lighthouse-owl',
    pairType: 'type1',
    imageA: 'lighthouse',
    imageB: 'owl',
    traitCategory: 'light',
    sharedTrait: 'night watch beam',
    metaphorSentence: 'The wise owl is a living lighthouse watching the night.',
    hotspots: [
      {
        id: 1,
        literalA: "the lighthouse's golden beam",
        metaphorA: "the lighthouse's watchful owl eyes",
        literalB: "the owl's glowing eyes",
        metaphorB: "the owl's sweeping searchlight beams",
        dotA: { x: 33, y: 22 },
        dotB: { x: 46, y: 37 },
      },
    ],
    practiceOptions: [
      {
        id: 'lo-1',
        text: 'The watchful owl is a quiet lighthouse above the dark trees.',
        isMetaphor: true,
        feedback: 'Yes! The lighthouse’s watchful beam is transferred directly onto the owl.',
      },
      {
        id: 'lo-2',
        text: 'The owl’s eyes glowed as bright as a lighthouse beam.',
        isMetaphor: false,
        feedback: '"As bright as" is a simile! Remove "as" to state what the owl IS.',
      },
      {
        id: 'lo-3',
        text: 'An owl perched on a mossy branch under the crescent moon.',
        isMetaphor: false,
        feedback: 'This is a literal description of the scene, not a metaphor.',
      },
    ],
  },
];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Smart alternating random pairing for Stage 1:
 * Alternates Type 1 (part/feature swap) and Type 2 (whole-scene swap) across 5 pairs:
 * Type 1 -> Type 2 -> Type 1 -> Type 2 -> Type 1,
 * never repeating a pair or sharedTrait, and spanning diverse traits.
 */
export function selectSessionPairs(): MetaphorPair[] {
  const pattern: MetaphorPairType[] = ['type1', 'type2', 'type1', 'type2', 'type1'];
  const usedIds = new Set<string>();
  const usedTraits = new Set<string>();
  const usedCategories = new Set<MetaphorTraitCategory>();
  const picked: MetaphorPair[] = [];

  for (const desiredType of pattern) {
    // Prefer unused traitCategory + unused sharedTrait + unused pair id
    const strictCandidates = shuffleArray(
      METAPHOR_PAIRS.filter(
        (p) =>
          p.pairType === desiredType &&
          !usedIds.has(p.id) &&
          !usedTraits.has(p.sharedTrait) &&
          !usedCategories.has(p.traitCategory)
      )
    );

    const fallbackCandidates = shuffleArray(
      METAPHOR_PAIRS.filter(
        (p) =>
          p.pairType === desiredType &&
          !usedIds.has(p.id) &&
          !usedTraits.has(p.sharedTrait)
      )
    );

    const choice = strictCandidates[0] ?? fallbackCandidates[0];
    if (choice) {
      usedIds.add(choice.id);
      usedTraits.add(choice.sharedTrait);
      usedCategories.add(choice.traitCategory);
      picked.push(choice);
    }
  }

  return picked;
}

/**
 * Picks a fresh unseen pair for Stage 2 Practise (never repeating Stage 1 pairs).
 */
export function selectStage2PracticePair(excludePairIds: string[]): MetaphorPair {
  const excluded = new Set(excludePairIds);
  const pool = shuffleArray(METAPHOR_PAIRS.filter((p) => !excluded.has(p.id)));
  return pool[0] ?? shuffleArray(METAPHOR_PAIRS)[0];
}

/**
 * Picks 2 distinct images from the 40-image pool, avoiding identical or same-category trivial pairs.
 */
export function pickTwoDistinctImages(): [MetaphorImageAsset, MetaphorImageAsset] {
  const shuffled = shuffleArray(METAPHOR_IMAGES);
  const first = shuffled[0];
  const differentCategory = shuffled.find(
    (img) => img.id !== first.id && img.category !== first.category
  );
  const second = differentCategory ?? shuffled.find((img) => img.id !== first.id) ?? shuffled[1];
  return [first, second];
}

export interface MetaphorValidationResult {
  valid: boolean;
  message: string;
}

/**
 * Validates Stage 3 user-written metaphor:
 * - Must not use "like" or "as" (similes)
 * - Must contain "is"
 * - Must be a meaningful sentence
 */
export function validateUserMetaphor(
  rawSentence: string,
  imageA: MetaphorImageAsset | null,
  imageB: MetaphorImageAsset | null
): MetaphorValidationResult {
  const trimmed = rawSentence.trim();
  if (!imageA || !imageB || imageA.id === imageB.id) {
    return {
      valid: false,
      message: 'Pick two different images first so you have two things to compare.',
    };
  }

  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length < 4) {
    return {
      valid: false,
      message: `Write a full sentence comparing ${imageA.label} and ${imageB.label} (for example: "The ${imageA.label.toLowerCase()} is a ...").`,
    };
  }

  if (/\b(like|as)\b/i.test(trimmed)) {
    return {
      valid: false,
      message:
        'Not quite — your sentence uses "like" or "as", which makes a simile! Try saying one thing IS the other instead.',
    };
  }

  if (!/\bis\b/i.test(trimmed)) {
    return {
      valid: false,
      message:
        'Almost there! A direct metaphor says one thing IS another — include the word "is" to connect your two images.',
    };
  }

  return {
    valid: true,
    message: `Brilliant metaphor! You connected ${imageA.label} and ${imageB.label} directly using "is" without "like" or "as".`,
  };
}
