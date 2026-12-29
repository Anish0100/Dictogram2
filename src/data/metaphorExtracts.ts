// To add your own extracts, copy this format and add a new object.

export type MetaphorPracticeLevelId = 'basic' | 'sats' | 'checkpoint' | 'igcse' | 'gcse';

export type ExamExtractLevelId = Exclude<MetaphorPracticeLevelId, 'basic'>;

export interface PracticeLevelMeta {
  id: MetaphorPracticeLevelId;
  number: number;
  title: string;
  subtitle: string;
}

export type ExtractOptionKind = 'metaphor' | 'simile' | 'personification' | 'literal';

export interface ExtractClickablePhrase {
  /** Exact substring inside `text` */
  phrase: string;
  kind: ExtractOptionKind;
  feedback: string;
}

export interface ExtractQuestionOption {
  id: string;
  text: string;
  kind: ExtractOptionKind;
  feedback: string;
}

export interface MetaphorExtract {
  id: string;
  level: ExamExtractLevelId;
  title: string;
  sourceType: string;
  /** 60 to 100 words containing 1 or 2 clear metaphors, 1 simile distractor, and human-only personification */
  text: string;
  /** 1 or 2 exact metaphor phrases in `text` */
  metaphorPhrases: string[];
  /** Distractor & metaphor phrases inside `text` */
  clickablePhrases: ExtractClickablePhrase[];
  question: string;
  /** 4 options below the extract (matching the 1–2 metaphors plus distractors) */
  options: [
    ExtractQuestionOption,
    ExtractQuestionOption,
    ExtractQuestionOption,
    ExtractQuestionOption,
  ];
  correctAnswer: string;
  explanation: string;
}

export const PRACTICE_LEVELS: PracticeLevelMeta[] = [
  { id: 'basic', number: 1, title: 'Basic', subtitle: 'fun and easy' },
  { id: 'sats', number: 2, title: 'SATs', subtitle: 'UK, years 2 to 6' },
  { id: 'checkpoint', number: 3, title: 'Cambridge Checkpoint', subtitle: 'Years 7 to 9' },
  { id: 'igcse', number: 4, title: 'IGCSE', subtitle: 'Years 10 to 11' },
  { id: 'gcse', number: 5, title: 'GCSE', subtitle: 'UK, years 10 to 11' },
];

/**
 * 12 curated exam-style extracts (3 per level: SATs, Cambridge Checkpoint, IGCSE, GCSE).
 * Each extract has 1 or 2 metaphors, 4 options below, 1 simile distractor ("like"/"as"),
 * and personification using strictly human-only actions.
 */
export const METAPHOR_EXTRACTS: MetaphorExtract[] = [
  // ==================== SATs (3 extracts) ====================
  {
    id: 'sats-library-silence',
    level: 'sats',
    title: 'Morning in the Old Library',
    sourceType: 'UK SATs Reading Sample',
    text:
      'At eight o’clock, the school library was a quiet fortress tucked away from the noisy corridor. Tall oak bookshelves stood like silent guards along the walls. The dusty globe in the corner whispered secrets about distant lands whenever someone turned it. Sunlight through the high window was a golden ribbon across the wooden floor, while eager students waited calmly beside the front desk.',
    metaphorPhrases: [
      'the school library was a quiet fortress',
      'Sunlight through the high window was a golden ribbon',
    ],
    clickablePhrases: [
      {
        phrase: 'the school library was a quiet fortress',
        kind: 'metaphor',
        feedback:
          'Calling the library "a quiet fortress" transfers strength and shelter onto the room without "like" or "as".',
      },
      {
        phrase: 'stood like silent guards',
        kind: 'simile',
        feedback: '"Stood like silent guards" uses "like" — that makes it a simile.',
      },
      {
        phrase: 'The dusty globe in the corner whispered secrets',
        kind: 'personification',
        feedback:
          'Whispering secrets is a human-only action! Giving it to a globe is personification.',
      },
      {
        phrase: 'Sunlight through the high window was a golden ribbon',
        kind: 'metaphor',
        feedback:
          'Sunlight is directly called "a golden ribbon", painting a bright strip across the floor.',
      },
    ],
    question: 'Select the 2 metaphors in the passage or from the 4 options below:',
    options: [
      {
        id: 's1-a',
        text: 'At eight o’clock, the school library was a quiet fortress tucked away from the corridor.',
        kind: 'metaphor',
        feedback:
          'Calling the library "a quiet fortress" transfers calm protection onto the room.',
      },
      {
        id: 's1-b',
        text: 'Sunlight through the high window was a golden ribbon across the wooden floor.',
        kind: 'metaphor',
        feedback:
          'Saying sunlight "was a golden ribbon" swaps the bright beam for a ribbon directly.',
      },
      {
        id: 's1-c',
        text: 'Tall oak bookshelves stood like silent guards along the walls.',
        kind: 'simile',
        feedback:
          'Look again, a metaphor says one thing IS another thing, it does not use like or as.',
      },
      {
        id: 's1-d',
        text: 'The dusty globe in the corner whispered secrets about distant lands.',
        kind: 'personification',
        feedback:
          'This action/quality is only shared by humans — whispering secrets is personification.',
      },
    ],
    correctAnswer:
      'Sunlight through the high window was a golden ribbon across the wooden floor.',
    explanation:
      'Both "quiet fortress" and "golden ribbon" compare directly without "like" or "as", unlike "like silent guards" (simile) and "whispered secrets" (human-only personification).',
  },
  {
    id: 'sats-playground-storm',
    level: 'sats',
    title: 'Before the Rain Bell',
    sourceType: 'UK SATs Reading Sample',
    text:
      'After lunchtime, dark clouds above the roof were bruised pillows swelling across the grey sky. A cold gust of wind scolded the loose posters pinned to the noticeboard until they fluttered flat. Suddenly, one bright puddle near the gate shone like a silver mirror, and the teacher’s whistle was a sharp silver needle slicing cleanly through the noisy afternoon chatter.',
    metaphorPhrases: [
      'dark clouds above the roof were bruised pillows',
      'the teacher’s whistle was a sharp silver needle',
    ],
    clickablePhrases: [
      {
        phrase: 'dark clouds above the roof were bruised pillows',
        kind: 'metaphor',
        feedback:
          'Saying dark clouds "were bruised pillows" transfers purple-grey shading and softness directly.',
      },
      {
        phrase: 'A cold gust of wind scolded the loose posters',
        kind: 'personification',
        feedback:
          'Scolding is an action only humans do! That makes it personification, not a metaphor.',
      },
      {
        phrase: 'shone like a silver mirror',
        kind: 'simile',
        feedback: '"Like a silver mirror" uses "like", which makes it a simile.',
      },
      {
        phrase: 'the teacher’s whistle was a sharp silver needle',
        kind: 'metaphor',
        feedback:
          'The whistle is directly called "a sharp silver needle" because it cuts sharply through noise.',
      },
    ],
    question: 'Select the 2 metaphors in the passage or from the 4 options below:',
    options: [
      {
        id: 's2-a',
        text: 'Dark clouds above the roof were bruised pillows swelling across the grey sky.',
        kind: 'metaphor',
        feedback:
          'Saying the clouds "were bruised pillows" transfers dark colour and puffiness directly.',
      },
      {
        id: 's2-b',
        text: 'The teacher’s whistle was a sharp silver needle slicing through the chatter.',
        kind: 'metaphor',
        feedback:
          'Calling the whistle "a sharp silver needle" transfers piercing sharpness onto sound.',
      },
      {
        id: 's2-c',
        text: 'A cold gust of wind scolded the loose posters pinned to the noticeboard.',
        kind: 'personification',
        feedback:
          'This action/quality is only shared by humans — scolding belongs to people, so this is personification.',
      },
      {
        id: 's2-d',
        text: 'One bright puddle near the gate shone like a silver mirror.',
        kind: 'simile',
        feedback:
          'Look again, a metaphor says one thing IS another thing, it does not use like or as.',
      },
    ],
    correctAnswer:
      'Dark clouds above the roof were bruised pillows swelling across the grey sky.',
    explanation:
      'Both "bruised pillows" and "sharp silver needle" make direct swaps without "like" or "as", unlike "like a silver mirror" (simile) and "scolded" (human-only personification).',
  },
  {
    id: 'sats-morning-kitchen',
    level: 'sats',
    title: 'Breakfast Rush',
    sourceType: 'UK SATs Reading Sample',
    text:
      'At seven-thirty sharp, everyone hurried around before the school bus arrived. The toaster popped up slices as brown as autumn leaves, while the kettle sighed with relief once someone switched it off. Dad checked his morning list pinned to the fridge, and Maya’s spilled orange juice was a bright golden river spreading slowly across the clean white counter.',
    metaphorPhrases: ['Maya’s spilled orange juice was a bright golden river'],
    clickablePhrases: [
      {
        phrase: 'as brown as autumn leaves',
        kind: 'simile',
        feedback: '"As brown as" uses "as" — that is a simile!',
      },
      {
        phrase: 'the kettle sighed with relief',
        kind: 'personification',
        feedback:
          'Sighing with relief is a human-only emotion and action — that makes it personification.',
      },
      {
        phrase: 'Maya’s spilled orange juice was a bright golden river',
        kind: 'metaphor',
        feedback:
          'Comparing spilled juice directly to "a bright golden river" is a vivid metaphor.',
      },
    ],
    question: 'Select the metaphor in the passage or from the 4 options below:',
    options: [
      {
        id: 's3-a',
        text: 'Maya’s spilled orange juice was a bright golden river spreading across the counter.',
        kind: 'metaphor',
        feedback:
          'Saying the juice "was a bright golden river" swaps them directly without "like" or "as".',
      },
      {
        id: 's3-b',
        text: 'The kettle sighed with relief once someone switched it off.',
        kind: 'personification',
        feedback:
          'This action/quality is only shared by humans — feeling relief and sighing is personification.',
      },
      {
        id: 's3-c',
        text: 'The toaster popped up slices as brown as autumn leaves.',
        kind: 'simile',
        feedback:
          'Look again, a metaphor says one thing IS another thing, it does not use like or as.',
      },
      {
        id: 's3-d',
        text: 'Dad checked his morning list pinned to the fridge before the bus arrived.',
        kind: 'literal',
        feedback:
          'This sentence describes what Dad did literally without comparing one thing to another.',
      },
    ],
    correctAnswer:
      'Maya’s spilled orange juice was a bright golden river spreading across the counter.',
    explanation:
      'Only "juice was a bright golden river" makes a direct metaphor; "as brown as" is a simile, "sighed with relief" is human-only personification, and Dad checking a list is literal.',
  },

  // ==================== CAMBRIDGE CHECKPOINT (3 extracts) ====================
  {
    id: 'checkpoint-storm-harbour',
    level: 'checkpoint',
    title: 'Harbour in the Storm',
    sourceType: 'Cambridge Checkpoint Paper',
    text:
      'By midnight, the harbour was a boiling cauldron beneath the broken wooden pier. Above the moored fishing boats, the lighthouse beam was a sweeping sword cutting through the wet sea fog. Thunder argued angrily with the jagged cliffs until every windowpane rattled. Rain hammered the tin roof as loudly as a marching band while villagers watched from behind closed shutters.',
    metaphorPhrases: [
      'the harbour was a boiling cauldron',
      'the lighthouse beam was a sweeping sword',
    ],
    clickablePhrases: [
      {
        phrase: 'the harbour was a boiling cauldron',
        kind: 'metaphor',
        feedback:
          'The harbour is directly called "a boiling cauldron" to convey churning water.',
      },
      {
        phrase: 'the lighthouse beam was a sweeping sword',
        kind: 'metaphor',
        feedback:
          'Saying the beam "was a sweeping sword" transfers sharp slicing motion onto light.',
      },
      {
        phrase: 'Thunder argued angrily with the jagged cliffs',
        kind: 'personification',
        feedback:
          'Arguing angrily is a uniquely human action! That makes this personification, not a metaphor.',
      },
      {
        phrase: 'as loudly as a marching band',
        kind: 'simile',
        feedback: 'Notice "as loudly as" — comparing with "as" creates a simile.',
      },
    ],
    question: 'Select the 2 metaphors in the passage or from the 4 options below:',
    options: [
      {
        id: 'c1-a',
        text: 'By midnight, the harbour was a boiling cauldron beneath the broken wooden pier.',
        kind: 'metaphor',
        feedback:
          'Calling the harbour "a boiling cauldron" transfers bubbling heat and wild motion onto the sea.',
      },
      {
        id: 'c1-b',
        text: 'The lighthouse beam was a sweeping sword cutting through the wet sea fog.',
        kind: 'metaphor',
        feedback:
          'Saying the beam "was a sweeping sword" transfers sharpness and sweep directly onto light.',
      },
      {
        id: 'c1-c',
        text: 'Thunder argued angrily with the jagged cliffs until every windowpane rattled.',
        kind: 'personification',
        feedback:
          'This action/quality is only shared by humans — thunder cannot literally argue, so this is personification.',
      },
      {
        id: 'c1-d',
        text: 'Rain hammered the tin roof as loudly as a marching band.',
        kind: 'simile',
        feedback:
          'Look again, a metaphor says one thing IS another thing, it does not use like or as.',
      },
    ],
    correctAnswer:
      'The lighthouse beam was a sweeping sword cutting through the wet sea fog.',
    explanation:
      'Both "boiling cauldron" and "sweeping sword" transfer qualities directly without "like" or "as", unlike "as loudly as" (simile) and "argued angrily" (human-only personification).',
  },
  {
    id: 'checkpoint-market-dusk',
    level: 'checkpoint',
    title: 'Lanterns at the Night Market',
    sourceType: 'Cambridge Checkpoint Paper',
    text:
      'As evening settled, the narrow market lane became a glowing tunnel of orange lanterns. Spice stalls were colourful islands floating amidst a crowd of shoppers. A crooked wooden sign beside the bakery complained about the heavy wind in stiff creaks. Fresh flatbread smelled as sweet as warm honey, and a street musician played his bright silver flute near the corner.',
    metaphorPhrases: [
      'the narrow market lane became a glowing tunnel',
      'Spice stalls were colourful islands',
    ],
    clickablePhrases: [
      {
        phrase: 'the narrow market lane became a glowing tunnel',
        kind: 'metaphor',
        feedback:
          'The market lane is transformed directly into "a glowing tunnel".',
      },
      {
        phrase: 'Spice stalls were colourful islands',
        kind: 'metaphor',
        feedback:
          'Saying spice stalls "were colourful islands" compares them directly without "like" or "as".',
      },
      {
        phrase: 'A crooked wooden sign beside the bakery complained about the heavy wind',
        kind: 'personification',
        feedback:
          'Complaining is a human-only action! Giving speech/complaints to a wooden sign is personification.',
      },
      {
        phrase: 'as sweet as warm honey',
        kind: 'simile',
        feedback:
          '"As sweet as" uses "as", making this a simile rather than a metaphor.',
      },
    ],
    question: 'Select the 2 metaphors in the passage or from the 4 options below:',
    options: [
      {
        id: 'c2-a',
        text: 'As evening settled, the narrow market lane became a glowing tunnel of orange lanterns.',
        kind: 'metaphor',
        feedback:
          'Calling the narrow lane "a glowing tunnel" transfers warm light and enclosure directly.',
      },
      {
        id: 'c2-b',
        text: 'Spice stalls were colourful islands floating amidst a crowd of shoppers.',
        kind: 'metaphor',
        feedback:
          'Calling spice stalls "colourful islands" transfers bright stillness amid a sea of people.',
      },
      {
        id: 'c2-c',
        text: 'A crooked wooden sign beside the bakery complained about the heavy wind.',
        kind: 'personification',
        feedback:
          'This action/quality is only shared by humans — complaining belongs to people, so it is personification.',
      },
      {
        id: 'c2-d',
        text: 'Fresh flatbread smelled as sweet as warm honey.',
        kind: 'simile',
        feedback:
          'Look again, a metaphor says one thing IS another thing, it does not use like or as.',
      },
    ],
    correctAnswer:
      'Spice stalls were colourful islands floating amidst a crowd of shoppers.',
    explanation:
      'The lane ("glowing tunnel") and spice stalls ("colourful islands") are both direct metaphors, whereas "as sweet as" is a simile and "complained" is human-only personification.',
  },
  {
    id: 'checkpoint-exam-clock',
    level: 'checkpoint',
    title: 'Five Minutes Left',
    sourceType: 'Cambridge Checkpoint Paper',
    text:
      'With five minutes remaining, the history classroom was a pressure cooker of silent concentration. Every student leaned carefully over the final question. Tariq’s tired fountain pen refused to cooperate across the last page. Outside, the willow branches swayed like graceful dancers in the breeze while the wall clock ticked steadily above the whiteboard.',
    metaphorPhrases: ['the history classroom was a pressure cooker'],
    clickablePhrases: [
      {
        phrase: 'the history classroom was a pressure cooker',
        kind: 'metaphor',
        feedback:
          'Calling the classroom "a pressure cooker" transfers heat and rising tension onto the room.',
      },
      {
        phrase: 'Tariq’s tired fountain pen refused to cooperate',
        kind: 'personification',
        feedback:
          'Refusing to cooperate is a human-only attitude/action — that makes it personification.',
      },
      {
        phrase: 'swayed like graceful dancers',
        kind: 'simile',
        feedback: '"Like graceful dancers" uses "like", so this is a simile.',
      },
    ],
    question: 'Select the metaphor in the passage or from the 4 options below:',
    options: [
      {
        id: 'c3-a',
        text: 'With five minutes remaining, the history classroom was a pressure cooker of silent concentration.',
        kind: 'metaphor',
        feedback:
          'Saying the classroom "was a pressure cooker" transfers bottled-up stress directly onto the room.',
      },
      {
        id: 'c3-b',
        text: 'Outside, the willow branches swayed like graceful dancers.',
        kind: 'simile',
        feedback:
          'Look again, a metaphor says one thing IS another thing, it does not use like or as.',
      },
      {
        id: 'c3-c',
        text: 'Tariq’s tired fountain pen refused to cooperate across the last page.',
        kind: 'personification',
        feedback:
          'This action/quality is only shared by humans — choosing to refuse is human personification.',
      },
      {
        id: 'c3-d',
        text: 'Every student leaned carefully over the final question while the clock ticked.',
        kind: 'literal',
        feedback:
          'This describes what happened in the classroom literally without a metaphor.',
      },
    ],
    correctAnswer:
      'With five minutes remaining, the history classroom was a pressure cooker of silent concentration.',
    explanation:
      'Only "the history classroom was a pressure cooker" is a metaphor; "like graceful dancers" is a simile, "refused to cooperate" is human-only personification, and the students leaning is literal.',
  },

  // ==================== IGCSE (3 extracts) ====================
  {
    id: 'igcse-neon-city',
    level: 'igcse',
    title: 'Metropolis After Midnight',
    sourceType: 'IGCSE Descriptive Passage',
    text:
      'By two in the morning, the downtown avenue was a river of liquid neon reflecting off rain-slicked tarmac. Towering glass skyscrapers stood silently over empty intersections, while distant traffic murmured softly in the damp air. Beneath the overpass, a battered streetlamp cleared its throat before brightening. Across the plaza, headlights streaked past like shooting stars, yet the underground station remained a concrete cave swallowing weary commuters whole.',
    metaphorPhrases: [
      'the downtown avenue was a river of liquid neon',
      'the underground station remained a concrete cave',
    ],
    clickablePhrases: [
      {
        phrase: 'the downtown avenue was a river of liquid neon',
        kind: 'metaphor',
        feedback:
          'The avenue is directly transformed into "a river of liquid neon".',
      },
      {
        phrase: 'a battered streetlamp cleared its throat',
        kind: 'personification',
        feedback:
          'Clearing one’s throat is a strictly human action — giving it to a streetlamp is personification.',
      },
      {
        phrase: 'streaked past like shooting stars',
        kind: 'simile',
        feedback:
          '"Like shooting stars" uses "like", making it a simile rather than a metaphor.',
      },
      {
        phrase: 'the underground station remained a concrete cave',
        kind: 'metaphor',
        feedback:
          'Naming the station "a concrete cave" transfers gloom and enclosure onto the building.',
      },
    ],
    question: 'Select the 2 metaphors in the passage or from the 4 options below:',
    options: [
      {
        id: 'i1-a',
        text: 'The downtown avenue was a river of liquid neon reflecting off rain-slicked tarmac.',
        kind: 'metaphor',
        feedback:
          'Saying the avenue "was a river of liquid neon" merges street traffic and flowing glowing colour.',
      },
      {
        id: 'i1-b',
        text: 'The underground station remained a concrete cave swallowing weary commuters whole.',
        kind: 'metaphor',
        feedback:
          'Calling the station "a concrete cave" transfers stony darkness onto the entrance.',
      },
      {
        id: 'i1-c',
        text: 'A battered streetlamp cleared its throat before brightening.',
        kind: 'personification',
        feedback:
          'This action/quality is only shared by humans — clearing its throat is human personification.',
      },
      {
        id: 'i1-d',
        text: 'Headlights streaked past the empty plaza like shooting stars.',
        kind: 'simile',
        feedback:
          'Look again, a metaphor says one thing IS another thing, it does not use like or as.',
      },
    ],
    correctAnswer:
      'The downtown avenue was a river of liquid neon reflecting off rain-slicked tarmac.',
    explanation:
      'Both "river of liquid neon" and "concrete cave" transform urban places directly without "like" or "as", unlike "like shooting stars" (simile) and "cleared its throat" (human-only personification).',
  },
  {
    id: 'igcse-stubborn-captain',
    level: 'igcse',
    title: 'The Stubborn Helmsman',
    sourceType: 'IGCSE Descriptive Passage',
    text:
      'Throughout the bitter crossing, Captain Vance stood firmly against the freezing spray. Whenever deckhands suggested turning back, his silence was a locked vault that no nervous plea could prise open. High above the straining mast, the tattered sail lectured the crew in sharp, impatient snaps. White foam whipped across the deck as fiercely as shattered glass, while Vance’s steady voice remained a compass guiding every trembling hand back to the ropes.',
    metaphorPhrases: [
      'his silence was a locked vault',
      'Vance’s steady voice remained a compass',
    ],
    clickablePhrases: [
      {
        phrase: 'his silence was a locked vault',
        kind: 'metaphor',
        feedback:
          'Silence is directly called "a locked vault" showing it cannot be opened.',
      },
      {
        phrase: 'the tattered sail lectured the crew',
        kind: 'personification',
        feedback:
          'Lecturing someone is a human-only speech act — that makes it personification.',
      },
      {
        phrase: 'as fiercely as shattered glass',
        kind: 'simile',
        feedback: '"As fiercely as" uses "as", which creates a simile.',
      },
      {
        phrase: 'Vance’s steady voice remained a compass',
        kind: 'metaphor',
        feedback:
          'Calling his voice "a compass" transfers steady direction onto his leadership.',
      },
    ],
    question: 'Select the 2 metaphors in the passage or from the 4 options below:',
    options: [
      {
        id: 'i2-a',
        text: 'His silence was a locked vault that no nervous plea could prise open.',
        kind: 'metaphor',
        feedback:
          'Equating silence directly with "a locked vault" captures his stubborn secrecy.',
      },
      {
        id: 'i2-b',
        text: 'Vance’s steady voice remained a compass guiding every trembling hand.',
        kind: 'metaphor',
        feedback:
          'Saying his voice "remained a compass" transfers clear direction onto his leadership.',
      },
      {
        id: 'i2-c',
        text: 'High above the mast, the tattered sail lectured the crew in sharp snaps.',
        kind: 'personification',
        feedback:
          'This action/quality is only shared by humans — lecturing belongs to people, so this is personification.',
      },
      {
        id: 'i2-d',
        text: 'White foam whipped across the deck as fiercely as shattered glass.',
        kind: 'simile',
        feedback:
          'Look again, a metaphor says one thing IS another thing, it does not use like or as.',
      },
    ],
    correctAnswer:
      'His silence was a locked vault that no nervous plea could prise open.',
    explanation:
      'Both "locked vault" and "a compass" are direct metaphors, whereas "as fiercely as" is a simile and "lectured the crew" is human-only personification.',
  },
  {
    id: 'igcse-autumn-orchard',
    level: 'igcse',
    title: 'Frost Over the Orchard',
    sourceType: 'IGCSE Descriptive Passage',
    text:
      'Before sunrise, tall apple trees stood silently amid pale mist along the valley ridge. Delicate cobwebs stretched between the damp wooden fence posts. An ancient iron gate at the lane’s end frowned disapprovingly whenever anyone pushed its rusted latch. Mist drifted through the rows like smoke from an unseen hearth, while the rising sun was an amber coin slipped slowly over the eastern hills.',
    metaphorPhrases: ['the rising sun was an amber coin'],
    clickablePhrases: [
      {
        phrase: 'An ancient iron gate at the lane’s end frowned disapprovingly',
        kind: 'personification',
        feedback:
          'Frowning disapprovingly is a human-only expression — giving it to an iron gate is personification.',
      },
      {
        phrase: 'drifted through the rows like smoke',
        kind: 'simile',
        feedback:
          '"Like smoke" uses "like", making it a simile instead of a metaphor.',
      },
      {
        phrase: 'the rising sun was an amber coin',
        kind: 'metaphor',
        feedback:
          'Calling the sun "an amber coin" captures its round shape and warm metallic glow.',
      },
    ],
    question: 'Select the metaphor in the passage or from the 4 options below:',
    options: [
      {
        id: 'i3-a',
        text: 'The rising sun was an amber coin slipped slowly over the eastern hills.',
        kind: 'metaphor',
        feedback:
          'Calling the sun "an amber coin" makes a vivid visual transfer without "like" or "as".',
      },
      {
        id: 'i3-b',
        text: 'Mist drifted through the rows like smoke from an unseen hearth.',
        kind: 'simile',
        feedback:
          'Look again, a metaphor says one thing IS another thing, it does not use like or as.',
      },
      {
        id: 'i3-c',
        text: 'An ancient iron gate at the lane’s end frowned disapprovingly at visitors.',
        kind: 'personification',
        feedback:
          'This action/quality is only shared by humans — frowning disapprovingly is personification.',
      },
      {
        id: 'i3-d',
        text: 'Delicate cobwebs stretched between the damp wooden fence posts.',
        kind: 'literal',
        feedback:
          'This sentence describes the cobwebs literally without transferring traits from another object.',
      },
    ],
    correctAnswer:
      'The rising sun was an amber coin slipped slowly over the eastern hills.',
    explanation:
      'Only "the rising sun was an amber coin" is a metaphor; "like smoke" is a simile, "frowned disapprovingly" is human-only personification, and the cobwebs description is literal.',
  },

  // ==================== GCSE (3 extracts) ====================
  {
    id: 'gcse-exam-pressure',
    level: 'gcse',
    title: 'Inside the Examination Hall',
    sourceType: 'GCSE English Language Extract',
    text:
      'Once the invigilator turned the timer, the vast hall became an echoing aquarium of held breaths. Every unanswered essay prompt on Nadia’s desk was a locked gate demanding the right key. At the front of the room, the wall clock tapped its impatient fingers while the minutes dissolved. Panic crept up her collar as coldly as winter rain while she planned her first line.',
    metaphorPhrases: [
      'the vast hall became an echoing aquarium',
      'Every unanswered essay prompt on Nadia’s desk was a locked gate',
    ],
    clickablePhrases: [
      {
        phrase: 'the vast hall became an echoing aquarium',
        kind: 'metaphor',
        feedback:
          'The hall becomes "an echoing aquarium", transferring hushed glass-walled stillness.',
      },
      {
        phrase: 'Every unanswered essay prompt on Nadia’s desk was a locked gate',
        kind: 'metaphor',
        feedback:
          'Naming each prompt "a locked gate" shows the intellectual barrier she must unlock.',
      },
      {
        phrase: 'the wall clock tapped its impatient fingers',
        kind: 'personification',
        feedback:
          'Tapping impatient fingers is a strictly human action — giving fingers and impatience to a clock is personification.',
      },
      {
        phrase: 'as coldly as winter rain',
        kind: 'simile',
        feedback:
          '"As coldly as" uses "as", making it a simile rather than a metaphor.',
      },
    ],
    question: 'Select the 2 metaphors in the passage or from the 4 options below:',
    options: [
      {
        id: 'g1-a',
        text: 'The vast hall became an echoing aquarium of held breaths.',
        kind: 'metaphor',
        feedback:
          'Calling the room "an echoing aquarium" transfers tense underwater quietness onto the hall.',
      },
      {
        id: 'g1-b',
        text: 'Every unanswered essay prompt on Nadia’s desk was a locked gate demanding the right key.',
        kind: 'metaphor',
        feedback:
          'Comparing the essay prompt directly to "a locked gate" captures the challenge without "like" or "as".',
      },
      {
        id: 'g1-c',
        text: 'At the front of the room, the wall clock tapped its impatient fingers.',
        kind: 'personification',
        feedback:
          'This action/quality is only shared by humans — tapping impatient fingers is personification.',
      },
      {
        id: 'g1-d',
        text: 'Panic crept up her collar as coldly as winter rain.',
        kind: 'simile',
        feedback:
          'Look again, a metaphor says one thing IS another thing, it does not use like or as.',
      },
    ],
    correctAnswer:
      'Every unanswered essay prompt on Nadia’s desk was a locked gate demanding the right key.',
    explanation:
      'Both "echoing aquarium" and "locked gate" make direct transfers without "like" or "as", contrasting with "as coldly as" (simile) and "tapped its impatient fingers" (human-only personification).',
  },
  {
    id: 'gcse-industrial-dusk',
    level: 'gcse',
    title: 'Dusk Over the Foundry District',
    sourceType: 'GCSE English Language Extract',
    text:
      'At five o’clock, the factory skyline stood dark against the bruised twilight. Thick chimney smoke rose like grey wool unravelling above the slate rooftops. Along the canal, rusted cranes argued bitterly whenever barges scraped past. Yet inside the corner bookshop, warm lamplight was a velvet cloak draped around the quiet tables, and every worn novel on the oak counter was a passport to somewhere gentler.',
    metaphorPhrases: [
      'warm lamplight was a velvet cloak',
      'every worn novel on the oak counter was a passport',
    ],
    clickablePhrases: [
      {
        phrase: 'rose like grey wool',
        kind: 'simile',
        feedback: '"Like grey wool" uses "like" — that is a simile!',
      },
      {
        phrase: 'rusted cranes argued bitterly',
        kind: 'personification',
        feedback:
          'Arguing bitterly is a human-only social action — giving it to cranes is personification.',
      },
      {
        phrase: 'warm lamplight was a velvet cloak',
        kind: 'metaphor',
        feedback:
          'Lamplight is directly called "a velvet cloak", transferring softness and warmth.',
      },
      {
        phrase: 'every worn novel on the oak counter was a passport',
        kind: 'metaphor',
        feedback:
          'Naming a novel "a passport" transfers freedom and travel onto reading.',
      },
    ],
    question: 'Select the 2 metaphors in the passage or from the 4 options below:',
    options: [
      {
        id: 'g2-a',
        text: 'Inside the bookshop, warm lamplight was a velvet cloak draped around the quiet tables.',
        kind: 'metaphor',
        feedback:
          'Saying lamplight "was a velvet cloak" transfers plush comfort directly onto light.',
      },
      {
        id: 'g2-b',
        text: 'Every worn novel on the oak counter was a passport to somewhere gentler.',
        kind: 'metaphor',
        feedback:
          'Calling a worn novel "a passport" transfers escape and discovery onto stories.',
      },
      {
        id: 'g2-c',
        text: 'Thick chimney smoke rose like grey wool unravelling above the slate rooftops.',
        kind: 'simile',
        feedback:
          'Look again, a metaphor says one thing IS another thing, it does not use like or as.',
      },
      {
        id: 'g2-d',
        text: 'Along the canal, rusted cranes argued bitterly whenever barges scraped past.',
        kind: 'personification',
        feedback:
          'This action/quality is only shared by humans — arguing bitterly is human personification.',
      },
    ],
    correctAnswer:
      'Inside the bookshop, warm lamplight was a velvet cloak draped around the quiet tables.',
    explanation:
      'Both "velvet cloak" and "a passport" are metaphors, distinct from "like grey wool" (simile) and "argued bitterly" (human-only personification).',
  },
  {
    id: 'gcse-mountain-ascent',
    level: 'gcse',
    title: 'The Final Ridge',
    sourceType: 'GCSE English Language Extract',
    text:
      'Above the treeline, steep limestone cliffs climbed into the pale evening sky. Each breath in the thin air burned as sharply as icy vinegar, slowing every step. Halfway up the scree, an abandoned weather vane gossiped wildly with passing squalls. Still, Elena’s memory of home was a glowing ember tucked beneath her coat while the climbers pressed steadily toward the summit.',
    metaphorPhrases: ['Elena’s memory of home was a glowing ember'],
    clickablePhrases: [
      {
        phrase: 'as sharply as icy vinegar',
        kind: 'simile',
        feedback: '"As sharply as" uses "as", which creates a simile.',
      },
      {
        phrase: 'an abandoned weather vane gossiped wildly',
        kind: 'personification',
        feedback:
          'Gossiping is a uniquely human speech action — that makes it personification.',
      },
      {
        phrase: 'Elena’s memory of home was a glowing ember',
        kind: 'metaphor',
        feedback: 'Memory becomes "a glowing ember" keeping her warm inside.',
      },
    ],
    question: 'Select the metaphor in the passage or from the 4 options below:',
    options: [
      {
        id: 'g3-a',
        text: 'Elena’s memory of home was a glowing ember tucked beneath her coat.',
        kind: 'metaphor',
        feedback:
          'Saying her memory "was a glowing ember" transfers comforting warmth onto remembrance.',
      },
      {
        id: 'g3-b',
        text: 'An abandoned weather vane gossiped wildly with passing squalls.',
        kind: 'personification',
        feedback:
          'This action/quality is only shared by humans — gossiping is human personification.',
      },
      {
        id: 'g3-c',
        text: 'Each breath in the thin air burned as sharply as icy vinegar.',
        kind: 'simile',
        feedback:
          'Look again, a metaphor says one thing IS another thing, it does not use like or as.',
      },
      {
        id: 'g3-d',
        text: 'Above the treeline, steep limestone cliffs climbed toward the pale evening sky.',
        kind: 'literal',
        feedback:
          'This describes the steep cliffs literally without transferring qualities from another object.',
      },
    ],
    correctAnswer:
      'Elena’s memory of home was a glowing ember tucked beneath her coat.',
    explanation:
      'Only "memory of home was a glowing ember" is a direct metaphor; "as sharply as" is a simile, "gossiped wildly" is human-only personification, and the cliff description is literal.',
  },
];

export function shuffleExtracts<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getExtractsForLevel(level: ExamExtractLevelId): MetaphorExtract[] {
  return shuffleExtracts(METAPHOR_EXTRACTS.filter((e) => e.level === level));
}
