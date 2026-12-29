import { ExamExtractLevelId, MetaphorPracticeLevelId } from './metaphorExtracts';
import {
  PersonificationCheckResult,
  PersonificationExerciseConfig,
  checkPersonificationSentence,
} from './personificationChecker';

export interface PersonificationImageAsset {
  id: string;
  label: string;
  emoji: string;
  src: string;
  category: 'object' | 'person' | 'vehicle';
  alt: string;
  objectKeywords: string[];
  literalSentence: string;
  extraHumanWords?: string[];
}

export interface PersonificationHotspotLink {
  id: 1 | 2;
  /** Pair one literal description (Object / Non-human) */
  literalA: string;
  /** Personification sentence applying human trait */
  personificationA: string;
  /** Pair two literal description (Person) */
  literalB: string;
  /** Transferred-trait explanation note shown on Person card */
  noteB: string;
  dotA: { x: number; y: number };
  dotB: { x: number; y: number };
}

export interface PersonificationPracticeOption {
  id: string;
  text: string;
  isPersonification: boolean;
  feedback: string;
}

export interface PersonificationPair {
  id: string;
  orderNumber: number;
  imageA: string;
  imageB: string;
  objectLabel: string;
  objectKeywords: string[];
  literalSentences: [string, string];
  extraHumanWords?: string[];
  transferredTrait: string;
  personificationSentence: string;
  /** Optional trigger for the non-blocking Personification vs. Metaphor corner card */
  triggersCornerTip?: boolean;
  hotspots: [PersonificationHotspotLink];
  practiceOptions: [
    PersonificationPracticeOption,
    PersonificationPracticeOption,
    PersonificationPracticeOption,
  ];
}

export const PERSONIFICATION_IMAGES: PersonificationImageAsset[] = [
  { id: 'ball', label: 'Ball', emoji: '⚽', src: '/images/personification/ball.svg', category: 'object', alt: 'A bright patterned ball rolling joyfully across a sunlit wooden floor', objectKeywords: ['ball', 'football', 'soccer ball', 'playball'], literalSentence: 'The ball is rolling', extraHumanWords: ['dance', 'danced', 'dancing', 'twirl', 'tiptoe', 'prance'] },
  { id: 'dancing-girl', label: 'Girl', emoji: '💃', src: '/images/personification/dancing-girl.svg', category: 'person', alt: 'A cheerful girl dancing with raised arms in a purple and gold dress', objectKeywords: ['girl', 'dancer'], literalSentence: 'The girl is dancing', extraHumanWords: ['dance', 'danced', 'dancing'] },
  { id: 'alarm-clock', label: 'Alarm Clock', emoji: '⏰', src: '/images/personification/alarm-clock.svg', category: 'object', alt: 'A twin-bell alarm clock at 6 a.m. in early morning light', objectKeywords: ['alarm clock', 'clock', 'alarm', 'timepiece'], literalSentence: 'The alarm clock is ticking', extraHumanWords: ['stood guard', 'stand guard', 'guard', 'guarded', 'shout', 'shouted', 'shouting', 'yell', 'scream'] },
  { id: 'door-guard', label: 'Guard', emoji: '🛡️', src: '/images/personification/door-guard.svg', category: 'person', alt: 'A uniformed guard standing alert watching beside an oak door', objectKeywords: ['guard', 'watchman'], literalSentence: 'The guard is watching the door', extraHumanWords: ['stood guard', 'guard', 'watch'] },
  { id: 'old-car', label: 'Old Car', emoji: '🚗', src: '/images/personification/old-car.svg', category: 'vehicle', alt: 'A vintage red car sputtering puffs of smoke up a steep green hill', objectKeywords: ['old car', 'car', 'engine', 'jalopy', 'vehicle'], literalSentence: 'The old car is sputtering', extraHumanWords: ['cough', 'coughed', 'coughing', 'gasp', 'gasped', 'gasping', 'pant', 'panted', 'wheeze', 'groan'] },
  { id: 'runner', label: 'Runner', emoji: '🏃', src: '/images/personification/runner.png', category: 'person', alt: 'A tired runner panting from exhaustion after a race', objectKeywords: ['runner', 'athlete'], literalSentence: 'The runner is panting from exhaustion', extraHumanWords: ['pant', 'gasp', 'cough'] },
  { id: 'envelope', label: 'Envelope', emoji: '✉️', src: '/images/personification/envelope.png', category: 'object', alt: 'A cream envelope tucked halfway beneath a woven brown doormat', objectKeywords: ['envelope', 'letter', 'mail', 'note'], literalSentence: 'The envelope is tucked under the mat', extraHumanWords: ['hid', 'hide', 'hiding', 'wait', 'waited', 'waiting', 'peek', 'peeked', 'shy'] },
  { id: 'hiding-child', label: 'Child', emoji: '🙈', src: '/images/personification/hiding-child.svg', category: 'person', alt: 'A smiling child hiding playfully behind a purple window curtain', objectKeywords: ['child', 'kid'], literalSentence: 'The child is hiding behind a curtain', extraHumanWords: ['hide', 'hid', 'hiding'] },
  { id: 'floorboards', label: 'Floorboards', emoji: '🪵', src: '/images/personification/floorboards.svg', category: 'object', alt: 'Wooden hallway floorboards creaking gently beneath a footstep', objectKeywords: ['floorboards', 'floorboard', 'planks', 'boards', 'floor'], literalSentence: 'The floorboards are creaking', extraHumanWords: ['complain', 'complained', 'complaining', 'grumble', 'grumbled', 'protest', 'whine', 'groan', 'shush'] },
  { id: 'librarian', label: 'Librarian', emoji: '🤫', src: '/images/personification/librarian.svg', category: 'person', alt: 'A librarian holding one finger to their lips to shush the room', objectKeywords: ['librarian'], literalSentence: 'The librarian is shushing the room', extraHumanWords: ['shush', 'shushed', 'complain'] },
  { id: 'coffee-mug', label: 'Coffee Mug', emoji: '☕', src: '/images/personification/coffee-mug.svg', category: 'object', alt: 'A steaming full golden coffee mug resting warmly on a table', objectKeywords: ['coffee mug', 'mug', 'cup', 'coffee cup'], literalSentence: 'The coffee mug is sitting full', extraHumanWords: ['volunteer', 'volunteered', 'volunteering', 'offer', 'offered', 'serve', 'served', 'warm', 'warmed', 'welcome', 'comfort'] },
  { id: 'waiter', label: 'Waiter', emoji: '🍽️', src: '/images/personification/waiter.svg', category: 'person', alt: 'A smiling waiter carrying serving trays briskly across a dining room', objectKeywords: ['waiter', 'server'], literalSentence: 'The waiter is serving trays nonstop', extraHumanWords: ['serve', 'volunteer', 'offer'] },
  { id: 'kettle', label: 'Kettle', emoji: '🫖', src: '/images/personification/kettle.svg', category: 'object', alt: 'A shiny golden stovetop kettle whistling bright clouds of steam', objectKeywords: ['kettle', 'teapot', 'pot'], literalSentence: 'The kettle is whistling', extraHumanWords: ['sang', 'sing', 'singing', 'hum', 'hummed', 'belt', 'belted', 'perform', 'shout'] },
  { id: 'singer', label: 'Singer', emoji: '🎤', src: '/images/personification/singer.svg', category: 'person', alt: 'A joyful stage singer belting out a song into a microphone', objectKeywords: ['singer'], literalSentence: 'The singer is belting out a song', extraHumanWords: ['sing', 'sang', 'belt'] },
  { id: 'wall-clock', label: 'Wall Clock', emoji: '🕰️', src: '/images/personification/wall-clock.png', category: 'object', alt: 'A round classic wall clock hanging above with moving hands', objectKeywords: ['wall clock', 'clock', 'timepiece'], literalSentence: 'The wall clock is hanging above', extraHumanWords: ['glare', 'glared', 'glaring', 'stare', 'stared', 'scowl', 'scowled', 'frown', 'judge', 'stern'] },
  { id: 'judge', label: 'Judge', emoji: '⚖️', src: '/images/personification/judge.svg', category: 'person', alt: 'A stern courtroom judge in dark robes glaring down from the bench', objectKeywords: ['judge'], literalSentence: 'The judge is staring down the room', extraHumanWords: ['glare', 'stare', 'judge'] },
  { id: 'textbooks', label: 'Textbooks', emoji: '📚', src: '/images/personification/textbooks.svg', category: 'object', alt: 'Colourful hardcover textbooks stacked neatly in a straight row on a shelf', objectKeywords: ['textbooks', 'textbook', 'books', 'book'], literalSentence: 'The textbooks are stacked neatly', extraHumanWords: ['march', 'marched', 'marching', 'salute', 'saluted', 'obey', 'obeyed', 'stand guard'] },
  { id: 'soldier', label: 'Soldier', emoji: '💂', src: '/images/personification/soldier.png', category: 'person', alt: 'Ceremonial soldiers marching smartly in a straight parade line', objectKeywords: ['soldier', 'soldiers'], literalSentence: 'The soldier is marching in line', extraHumanWords: ['march', 'marched', 'salute'] },
  { id: 'scarf', label: 'Scarf', emoji: '🧣', src: '/images/personification/scarf.svg', category: 'object', alt: 'A striped scarf fluttering in the breeze from the back of a wooden chair', objectKeywords: ['scarf', 'shawl', 'wrap'], literalSentence: 'The scarf is fluttering in the breeze', extraHumanWords: ['wave', 'waved', 'waving', 'goodbye', 'greet', 'greeted', 'beckon', 'whisper'] },
  { id: 'waving-friend', label: 'Friend', emoji: '👋', src: '/images/personification/waving-friend.svg', category: 'person', alt: 'A smiling friend by a garden gate waving goodbye cheerfully', objectKeywords: ['friend'], literalSentence: 'The friend is waving goodbye', extraHumanWords: ['wave', 'waved', 'greet'] },
];

export const PERSONIFICATION_IMAGE_MAP: Record<string, PersonificationImageAsset> =
  Object.fromEntries(PERSONIFICATION_IMAGES.map((img) => [img.id, img]));

export const PERSONIFICATION_PAIRS: PersonificationPair[] = [
  {
    id: 'ball-girl',
    orderNumber: 1,
    imageA: 'ball',
    imageB: 'dancing-girl',
    objectLabel: 'Ball',
    objectKeywords: ['ball', 'football', 'soccer ball', 'playball'],
    literalSentences: ['The ball is rolling', 'The girl is dancing'],
    extraHumanWords: ['dance', 'danced', 'dancing', 'twirl', 'tiptoe', 'prance'],
    transferredTrait: 'dancing',
    personificationSentence: 'The ball is dancing across the floor.',
    hotspots: [
      {
        id: 1,
        literalA: 'The ball is rolling',
        personificationA: 'The ball is dancing across the floor.',
        literalB: 'The girl is dancing',
        noteB: 'The action "dancing" is transferred to the ball.',
        dotA: { x: 55, y: 64 },
        dotB: { x: 50, y: 48 },
      },
    ],
    practiceOptions: [
      {
        id: 'bg-1',
        text: 'The bright ball danced playfully across the wooden floor.',
        isPersonification: true,
        feedback:
          'Spot on! Giving the human action "danced" to an inanimate ball is personification.',
      },
      {
        id: 'bg-2',
        text: 'The ball spun across the floor like a joyful dancer.',
        isPersonification: false,
        feedback:
          'Watch out for "like" — comparing with "like" makes it a simile rather than personification.',
      },
      {
        id: 'bg-3',
        text: 'The orange ball rolled across the sunlit floor.',
        isPersonification: false,
        feedback:
          'Rolling is a normal literal action for a ball, not a human trait.',
      },
    ],
  },
  {
    id: 'clock-guard',
    orderNumber: 2,
    imageA: 'alarm-clock',
    imageB: 'door-guard',
    objectLabel: 'Alarm Clock',
    objectKeywords: ['alarm clock', 'clock', 'alarm', 'timepiece'],
    literalSentences: ['The alarm clock is ticking', 'The guard is watching the door'],
    extraHumanWords: ['stood guard', 'stand guard', 'guard', 'guarded', 'shout', 'shouted', 'shouting', 'yell', 'scream'],
    transferredTrait: 'standing guard',
    personificationSentence: 'The alarm clock stood guard and shouted at 6 a.m.',
    triggersCornerTip: true,
    hotspots: [
      {
        id: 1,
        literalA: 'The alarm clock is ticking',
        personificationA: 'The alarm clock stood guard and shouted at 6 a.m.',
        literalB: 'The guard is watching the door',
        noteB: 'The duty "standing guard" is transferred to the alarm clock.',
        dotA: { x: 50, y: 50 },
        dotB: { x: 36, y: 48 },
      },
    ],
    practiceOptions: [
      {
        id: 'cg-1',
        text: 'The alarm clock stood guard all night and shouted at 6 a.m.',
        isPersonification: true,
        feedback:
          'Yes! Standing guard and shouting are human duties transferred onto the alarm clock.',
      },
      {
        id: 'cg-2',
        text: 'The noisy alarm clock was a barking watchdog beside the bed.',
        isPersonification: false,
        feedback:
          'Barking is an animal sound rather than a human duty — that makes it a metaphor!',
      },
      {
        id: 'cg-3',
        text: 'The twin-bell clock rang loudly at six o’clock sharp.',
        isPersonification: false,
        feedback:
          'Ringing at six o’clock is literal description with no human quality added.',
      },
    ],
  },
  {
    id: 'car-runner',
    orderNumber: 3,
    imageA: 'old-car',
    imageB: 'runner',
    objectLabel: 'Old Car',
    objectKeywords: ['old car', 'car', 'engine', 'jalopy', 'vehicle'],
    literalSentences: ['The old car is sputtering', 'The runner is panting from exhaustion'],
    extraHumanWords: ['cough', 'coughed', 'coughing', 'gasp', 'gasped', 'gasping', 'pant', 'panted', 'wheeze', 'groan'],
    transferredTrait: 'gasping',
    personificationSentence: 'The old car coughed and gasped up the hill.',
    hotspots: [
      {
        id: 1,
        literalA: 'The old car is sputtering',
        personificationA: 'The old car coughed and gasped up the hill.',
        literalB: 'The runner is panting from exhaustion',
        noteB: 'The action "gasping" is transferred to the old car.',
        dotA: { x: 54, y: 58 },
        dotB: { x: 52, y: 42 },
      },
    ],
    practiceOptions: [
      {
        id: 'cr-1',
        text: 'The old car coughed and gasped as it climbed the steep hill.',
        isPersonification: true,
        feedback:
          'Exactly right! Coughing and gasping transfer human exhaustion to the struggling car.',
      },
      {
        id: 'cr-2',
        text: 'The old car climbed the hill as slowly as an exhausted runner.',
        isPersonification: false,
        feedback:
          '"As slowly as" uses "as", which turns the comparison into a simile.',
      },
      {
        id: 'cr-3',
        text: 'Grey exhaust smoke drifted from the old car’s bumper.',
        isPersonification: false,
        feedback:
          'This describes the car’s exhaust literally without human actions.',
      },
    ],
  },
  {
    id: 'envelope-child',
    orderNumber: 4,
    imageA: 'envelope',
    imageB: 'hiding-child',
    objectLabel: 'Envelope',
    objectKeywords: ['envelope', 'letter', 'mail', 'note'],
    literalSentences: ['The envelope is tucked under the mat', 'The child is hiding behind a curtain'],
    extraHumanWords: ['hid', 'hide', 'hiding', 'wait', 'waited', 'waiting', 'peek', 'peeked', 'shy'],
    transferredTrait: 'hiding',
    personificationSentence: 'The envelope hid under the mat, waiting to be found.',
    hotspots: [
      {
        id: 1,
        literalA: 'The envelope is tucked under the mat',
        personificationA: 'The envelope hid under the mat, waiting to be found.',
        literalB: 'The child is hiding behind a curtain',
        noteB: 'The action "hiding" is transferred to the envelope.',
        dotA: { x: 64, y: 74 },
        dotB: { x: 62, y: 44 },
      },
    ],
    practiceOptions: [
      {
        id: 'ec-1',
        text: 'The shy envelope hid under the doormat, waiting to be found.',
        isPersonification: true,
        feedback:
          'Spot on! Deliberately hiding and waiting are human behaviours given to an envelope.',
      },
      {
        id: 'ec-2',
        text: 'The white envelope was a buried treasure beneath the woven mat.',
        isPersonification: false,
        feedback:
          'Calling the envelope "buried treasure" swaps objects directly — that is a metaphor.',
      },
      {
        id: 'ec-3',
        text: 'The paper envelope lay flat halfway under the brown doormat.',
        isPersonification: false,
        feedback:
          'That states literally where the envelope rested.',
      },
    ],
  },
  {
    id: 'floorboards-librarian',
    orderNumber: 5,
    imageA: 'floorboards',
    imageB: 'librarian',
    objectLabel: 'Floorboards',
    objectKeywords: ['floorboards', 'floorboard', 'planks', 'boards', 'floor'],
    literalSentences: ['The floorboards are creaking', 'The librarian is shushing the room'],
    extraHumanWords: ['complain', 'complained', 'complaining', 'grumble', 'grumbled', 'protest', 'whine', 'groan', 'shush'],
    transferredTrait: 'complaining',
    personificationSentence: 'The floorboards complained every time someone stepped.',
    hotspots: [
      {
        id: 1,
        literalA: 'The floorboards are creaking',
        personificationA: 'The floorboards complained every time someone stepped.',
        literalB: 'The librarian is shushing the room',
        noteB: 'The human response "complaining" is transferred to the floorboards.',
        dotA: { x: 52, y: 62 },
        dotB: { x: 50, y: 54 },
      },
    ],
    practiceOptions: [
      {
        id: 'fl-1',
        text: 'The grumpy floorboards complained loudly beneath every heavy step.',
        isPersonification: true,
        feedback:
          'Great catch! Complaining is a human vocal response transferred onto wooden planks.',
      },
      {
        id: 'fl-2',
        text: 'The hallway floorboards creaked like a rusty gate.',
        isPersonification: false,
        feedback:
          '"Like a rusty gate" uses "like", making this a simile rather than personification.',
      },
      {
        id: 'fl-3',
        text: 'Old wooden boards bent slightly when someone crossed the hall.',
        isPersonification: false,
        feedback:
          'That is a literal physical description with no human feelings or speech.',
      },
    ],
  },
  {
    id: 'mug-waiter',
    orderNumber: 6,
    imageA: 'coffee-mug',
    imageB: 'waiter',
    objectLabel: 'Coffee Mug',
    objectKeywords: ['coffee mug', 'mug', 'cup', 'coffee cup'],
    literalSentences: ['The coffee mug is sitting full', 'The waiter is serving trays nonstop'],
    extraHumanWords: ['volunteer', 'volunteered', 'volunteering', 'offer', 'offered', 'serve', 'served', 'warm', 'warmed', 'welcome', 'comfort'],
    transferredTrait: 'volunteering',
    personificationSentence: 'The coffee mug volunteered to warm my cold hands.',
    hotspots: [
      {
        id: 1,
        literalA: 'The coffee mug is sitting full',
        personificationA: 'The coffee mug volunteered to warm my cold hands.',
        literalB: 'The waiter is serving trays nonstop',
        noteB: 'The quality "volunteering" is transferred to the coffee mug.',
        dotA: { x: 50, y: 56 },
        dotB: { x: 50, y: 46 },
      },
    ],
    practiceOptions: [
      {
        id: 'mw-1',
        text: 'The kind coffee mug volunteered to warm my cold hands at once.',
        isPersonification: true,
        feedback:
          'Yes! Choosing to volunteer is a generous human trait given to a mug.',
      },
      {
        id: 'mw-2',
        text: 'The steaming mug glowed like a tiny camp lantern on the desk.',
        isPersonification: false,
        feedback:
          '"Like a tiny camp lantern" uses "like", so it is a simile.',
      },
      {
        id: 'mw-3',
        text: 'Warm steam drifted gently above the full yellow coffee mug.',
        isPersonification: false,
        feedback:
          'This describes rising steam literally without human choice.',
      },
    ],
  },
  {
    id: 'kettle-singer',
    orderNumber: 7,
    imageA: 'kettle',
    imageB: 'singer',
    objectLabel: 'Kettle',
    objectKeywords: ['kettle', 'teapot', 'pot'],
    literalSentences: ['The kettle is whistling', 'The singer is belting out a song'],
    extraHumanWords: ['sang', 'sing', 'singing', 'hum', 'hummed', 'belt', 'belted', 'perform', 'shout'],
    transferredTrait: 'singing',
    personificationSentence: 'The kettle sang loudly until someone poured the tea.',
    hotspots: [
      {
        id: 1,
        literalA: 'The kettle is whistling',
        personificationA: 'The kettle sang loudly until someone poured the tea.',
        literalB: 'The singer is belting out a song',
        noteB: 'The action "singing" is transferred to the kettle.',
        dotA: { x: 64, y: 44 },
        dotB: { x: 50, y: 46 },
      },
    ],
    practiceOptions: [
      {
        id: 'ks-1',
        text: 'The kettle sang cheerfully from the stove until we poured tea.',
        isPersonification: true,
        feedback:
          'Spot on! Giving the human performance of singing cheerfully to a kettle is personification.',
      },
      {
        id: 'ks-2',
        text: 'The copper kettle boiled like a miniature steam train.',
        isPersonification: false,
        feedback:
          'Using "like a miniature steam train" creates a simile instead of personification.',
      },
      {
        id: 'ks-3',
        text: 'White steam puffed from the kettle spout over the blue burner.',
        isPersonification: false,
        feedback:
          'This describes boiling water literally.',
      },
    ],
  },
  {
    id: 'clock-judge',
    orderNumber: 8,
    imageA: 'wall-clock',
    imageB: 'judge',
    objectLabel: 'Wall Clock',
    objectKeywords: ['wall clock', 'clock', 'timepiece'],
    literalSentences: ['The wall clock is hanging above', 'The judge is staring down the room'],
    extraHumanWords: ['glare', 'glared', 'glaring', 'stare', 'stared', 'scowl', 'scowled', 'frown', 'judge', 'stern'],
    transferredTrait: 'glaring',
    personificationSentence: 'The wall clock glared down at everyone running late.',
    hotspots: [
      {
        id: 1,
        literalA: 'The wall clock is hanging above',
        personificationA: 'The wall clock glared down at everyone running late.',
        literalB: 'The judge is staring down the room',
        noteB: 'The expression "glaring" is transferred to the wall clock.',
        dotA: { x: 50, y: 50 },
        dotB: { x: 50, y: 42 },
      },
    ],
    practiceOptions: [
      {
        id: 'cj-1',
        text: 'The stern wall clock glared down at everyone arriving late.',
        isPersonification: true,
        feedback:
          'Correct! Sternly glaring is a human expression transferred onto the round clock face.',
      },
      {
        id: 'cj-2',
        text: 'Above the doorway, the wall clock was a golden moon.',
        isPersonification: false,
        feedback:
          'Saying the clock "was a golden moon" swaps two objects — that is a metaphor.',
      },
      {
        id: 'cj-3',
        text: 'Both black hands on the wall clock pointed past nine o’clock.',
        isPersonification: false,
        feedback:
          'This tells the time literally with no human emotion.',
      },
    ],
  },
  {
    id: 'textbooks-soldier',
    orderNumber: 9,
    imageA: 'textbooks',
    imageB: 'soldier',
    objectLabel: 'Textbooks',
    objectKeywords: ['textbooks', 'textbook', 'books', 'book'],
    literalSentences: ['The textbooks are stacked neatly', 'The soldier is marching in line'],
    extraHumanWords: ['march', 'marched', 'marching', 'salute', 'saluted', 'obey', 'obeyed', 'stand guard'],
    transferredTrait: 'marching',
    personificationSentence: 'The textbooks marched in a straight row on the shelf.',
    hotspots: [
      {
        id: 1,
        literalA: 'The textbooks are stacked neatly',
        personificationA: 'The textbooks marched in a straight row on the shelf.',
        literalB: 'The soldier is marching in line',
        noteB: 'The action "marching" is transferred to the textbooks.',
        dotA: { x: 50, y: 54 },
        dotB: { x: 54, y: 52 },
      },
    ],
    practiceOptions: [
      {
        id: 'ts-1',
        text: 'Tidy textbooks marched in a straight line across the top shelf.',
        isPersonification: true,
        feedback:
          'Yes! Marching in formation is a human military action transferred to books.',
      },
      {
        id: 'ts-2',
        text: 'The tall textbooks stood neatly like soldiers on parade.',
        isPersonification: false,
        feedback:
          '"Like soldiers on parade" compares with "like", making it a simile.',
      },
      {
        id: 'ts-3',
        text: 'Eight colourful schoolbooks sat side by side on a wooden shelf.',
        isPersonification: false,
        feedback:
          'This describes where the books are placed literally.',
      },
    ],
  },
  {
    id: 'scarf-friend',
    orderNumber: 10,
    imageA: 'scarf',
    imageB: 'waving-friend',
    objectLabel: 'Scarf',
    objectKeywords: ['scarf', 'shawl', 'wrap'],
    literalSentences: ['The scarf is fluttering in the breeze', 'The friend is waving goodbye'],
    extraHumanWords: ['wave', 'waved', 'waving', 'goodbye', 'greet', 'greeted', 'beckon', 'whisper'],
    transferredTrait: 'waving goodbye',
    personificationSentence: 'The scarf waved goodbye from the back of the chair.',
    hotspots: [
      {
        id: 1,
        literalA: 'The scarf is fluttering in the breeze',
        personificationA: 'The scarf waved goodbye from the back of the chair.',
        literalB: 'The friend is waving goodbye',
        noteB: 'The gesture "waving goodbye" is transferred to the scarf.',
        dotA: { x: 64, y: 34 },
        dotB: { x: 64, y: 34 },
      },
    ],
    practiceOptions: [
      {
        id: 'sf-1',
        text: 'The striped scarf waved goodbye cheerfully from the wooden chair.',
        isPersonification: true,
        feedback:
          'Spot on! Waving goodbye cheerfully is a human greeting transferred onto the scarf.',
      },
      {
        id: 'sf-2',
        text: 'The purple scarf fluttered in the breeze like a bright banner.',
        isPersonification: false,
        feedback:
          '"Like a bright banner" uses "like", making it a simile.',
      },
      {
        id: 'sf-3',
        text: 'Cool air from the window lifted the ends of the wool scarf.',
        isPersonification: false,
        feedback:
          'That describes physical air movement literally without human intention.',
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
 * Selects 5 Stage 1 pairs, guaranteeing Example 1 (Ball vs. Girl) and Example 2 (Alarm Clock vs. Guard)
 * appear first so the Personification vs. Metaphor corner card naturally triggers on Example 2,
 * followed by 3 fresh distinct examples from Pairs 3–10.
 */
export function selectPersonificationSessionPairs(): PersonificationPair[] {
  const firstTwo = [PERSONIFICATION_PAIRS[0], PERSONIFICATION_PAIRS[1]];
  const remaining = shuffleArray(PERSONIFICATION_PAIRS.slice(2)).slice(0, 3);
  return [...firstTwo, ...remaining];
}

export function selectPersonificationStage2PracticePair(
  excludeIds: string[]
): PersonificationPair {
  const excluded = new Set(excludeIds);
  const pool = shuffleArray(PERSONIFICATION_PAIRS.filter((p) => !excluded.has(p.id)));
  return pool[0] ?? shuffleArray(PERSONIFICATION_PAIRS)[0];
}

export function pickTwoDistinctPersonificationImages(): [
  PersonificationImageAsset,
  PersonificationImageAsset,
] {
  const objects = shuffleArray(PERSONIFICATION_IMAGES.filter((img) => img.category !== 'person'));
  const people = shuffleArray(PERSONIFICATION_IMAGES.filter((img) => img.category === 'person'));
  const first = objects[0] ?? PERSONIFICATION_IMAGES[0];
  const partner = people[0] ?? PERSONIFICATION_IMAGES.find((img) => img.id !== first.id) ?? PERSONIFICATION_IMAGES[1];
  return [first, partner];
}

export function buildExerciseConfigFromImages(
  imageA: PersonificationImageAsset | null,
  imageB: PersonificationImageAsset | null
): PersonificationExerciseConfig | null {
  if (!imageA || !imageB || imageA.id === imageB.id) {
    return null;
  }

  // Exact canonical pair match if chosen together
  const canonicalPair = PERSONIFICATION_PAIRS.find(
    (p) =>
      (p.imageA === imageA.id && p.imageB === imageB.id) ||
      (p.imageA === imageB.id && p.imageB === imageA.id)
  );
  if (canonicalPair) {
    return {
      objectLabel: canonicalPair.objectLabel,
      objectKeywords: canonicalPair.objectKeywords,
      literalSentences: canonicalPair.literalSentences,
      extraHumanWords: canonicalPair.extraHumanWords,
    };
  }

  // Custom Stage 3 two-image combination: choose the inanimate object as the primary target
  const nonHumanAssets = [imageA, imageB].filter((img) => img.category !== 'person');
  const primary = nonHumanAssets[0] ?? imageA;
  const secondary = nonHumanAssets[1];

  const mergedExtra = Array.from(
    new Set([
      ...(imageA.extraHumanWords ?? []),
      ...(imageB.extraHumanWords ?? []),
    ])
  );

  return {
    objectLabel: primary.label,
    objectKeywords: primary.objectKeywords,
    literalSentences: [imageA.literalSentence, imageB.literalSentence],
    extraHumanWords: mergedExtra,
    secondaryObjectLabel: secondary?.label,
    secondaryObjectKeywords: secondary?.objectKeywords,
  };
}

/**
 * Validates Stage 3 user-written personification via deterministic Tier 1 rules + Tier 2 compromise NLP.
 * Zero external AI API calls.
 */
export function validateUserPersonification(
  rawSentence: string,
  imageA: PersonificationImageAsset | null,
  imageB: PersonificationImageAsset | null
): PersonificationCheckResult {
  const config = buildExerciseConfigFromImages(imageA, imageB);
  return checkPersonificationSentence(rawSentence, config);
}

export type { ExamExtractLevelId, MetaphorPracticeLevelId };
