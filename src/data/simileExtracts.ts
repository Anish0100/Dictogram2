// To add your own simile extracts, copy this format and add a new object.

import {
  ExamExtractLevelId,
  ExtractOptionKind,
  ExtractClickablePhrase,
  ExtractQuestionOption,
  MetaphorPracticeLevelId,
  PRACTICE_LEVELS,
} from './metaphorExtracts';

export { PRACTICE_LEVELS };
export type {
  ExamExtractLevelId,
  ExtractClickablePhrase,
  ExtractOptionKind,
  ExtractQuestionOption,
  MetaphorPracticeLevelId,
};

export interface SimileExtract {
  id: string;
  level: ExamExtractLevelId;
  title: string;
  sourceType: string;
  /** 60 to 100 words containing 1 or 2 clear similes ("like"/"as"), 1 metaphor distractor, and 1 human-only personification distractor */
  text: string;
  /** 1 or 2 exact simile phrases in `text` using "like" or "as" */
  similePhrases: string[];
  clickablePhrases: ExtractClickablePhrase[];
  question: string;
  /** 4 options below the extract (matching the 1–2 similes plus distractors) */
  options: [
    ExtractQuestionOption,
    ExtractQuestionOption,
    ExtractQuestionOption,
    ExtractQuestionOption,
  ];
  correctAnswer: string;
  explanation: string;
}

/**
 * 12 curated exam-style extracts (3 per level: SATs, Cambridge Checkpoint, IGCSE, GCSE).
 * Target answers are strictly similes containing "like" or "as"; distractors include direct metaphors (no like/as)
 * and human-only personification.
 */
export const SIMILE_EXTRACTS: SimileExtract[] = [
  // ==================== SATs (3 extracts) ====================
  {
    id: 'sim-sats-winter-pond',
    level: 'sats',
    title: 'Skating by the Old Pond',
    sourceType: 'UK SATs Reading Sample',
    text:
      'On Saturday morning, the frozen pond shone like a polished silver tray beneath the pale sun. Reeds along the bank whispered secrets to the chilly air while skaters tied their boots. Mia glided onto the clear ice, her scarlet scarf fluttering as brightly as a festive flag. Beside the wooden bench, the old oak tree was a silent giant watching over the park.',
    similePhrases: [
      'shone like a polished silver tray',
      'fluttering as brightly as a festive flag',
    ],
    clickablePhrases: [
      {
        phrase: 'shone like a polished silver tray',
        kind: 'simile',
        feedback:
          '"Shone like a polished silver tray" uses "like" to compare the icy pond to shiny silver.',
      },
      {
        phrase: 'whispered secrets to the chilly air',
        kind: 'personification',
        feedback:
          'Whispering secrets is a human-only action — that makes it personification, not a simile.',
      },
      {
        phrase: 'fluttering as brightly as a festive flag',
        kind: 'simile',
        feedback:
          '"As brightly as a festive flag" uses "as" to link her bright scarlet scarf to a flag.',
      },
      {
        phrase: 'the old oak tree was a silent giant',
        kind: 'metaphor',
        feedback:
          'Saying the oak "was a silent giant" without "like" or "as" is a direct metaphor.',
      },
    ],
    question: 'Select the 2 similes in the passage or from the 4 options below:',
    options: [
      {
        id: 'ss1-a',
        text: 'The frozen pond shone like a polished silver tray beneath the pale sun.',
        kind: 'simile',
        feedback: 'Using "like a polished silver tray" clearly makes this a simile.',
      },
      {
        id: 'ss1-b',
        text: 'Her scarlet scarf was fluttering as brightly as a festive flag.',
        kind: 'simile',
        feedback: '"As brightly as a festive flag" compares using "as" — a true simile!',
      },
      {
        id: 'ss1-c',
        text: 'The old oak tree was a silent giant watching over the park.',
        kind: 'metaphor',
        feedback:
          'That says the tree WAS a giant without "like" or "as" — that makes it a metaphor, not a simile.',
      },
      {
        id: 'ss1-d',
        text: 'Reeds along the bank whispered secrets to the chilly air.',
        kind: 'personification',
        feedback: 'Whispering secrets is a human-only action (personification).',
      },
    ],
    correctAnswer: 'The frozen pond shone like a polished silver tray beneath the pale sun.',
    explanation:
      'Both similes rely on "like" ("like a polished silver tray") or "as" ("as brightly as a festive flag"), whereas "silent giant" is a metaphor and "whispered secrets" is personification.',
  },
  {
    id: 'sim-sats-market-stall',
    level: 'sats',
    title: 'Saturday Morning Market',
    sourceType: 'UK SATs Reading Sample',
    text:
      'Early shoppers crowded between canvas stalls filled with ripe fruit and warm bread. Fresh oranges stacked in wooden crates glowed like tiny autumn suns under the striped awning. In the corner, an old kettle complained impatiently until the stallholder poured tea. Above the noise, the brass market bell was a sharp thunderclap telling everyone opening time had arrived.',
    similePhrases: ['glowed like tiny autumn suns'],
    clickablePhrases: [
      {
        phrase: 'glowed like tiny autumn suns',
        kind: 'simile',
        feedback:
          '"Like tiny autumn suns" uses "like" to picture the bright round warmth of the oranges.',
      },
      {
        phrase: 'an old kettle complained impatiently',
        kind: 'personification',
        feedback:
          'Complaining impatiently is a human-only action — that makes it personification.',
      },
      {
        phrase: 'the brass market bell was a sharp thunderclap',
        kind: 'metaphor',
        feedback:
          'Calling the bell a thunderclap directly without "like" or "as" is a metaphor.',
      },
      {
        phrase: 'crowded between canvas stalls filled with ripe fruit',
        kind: 'literal',
        feedback: 'That simply describes the market scene literally.',
      },
    ],
    question: 'Select the 1 simile in the passage or from the 4 options below:',
    options: [
      {
        id: 'ss2-a',
        text: 'Fresh oranges stacked in wooden crates glowed like tiny autumn suns.',
        kind: 'simile',
        feedback: '"Glowed like tiny autumn suns" uses "like" to make a clear simile!',
      },
      {
        id: 'ss2-b',
        text: 'The brass market bell was a sharp thunderclap at opening time.',
        kind: 'metaphor',
        feedback: 'Calling the bell a thunderclap directly without "like" or "as" is a metaphor.',
      },
      {
        id: 'ss2-c',
        text: 'An old kettle complained impatiently behind the counter.',
        kind: 'personification',
        feedback: 'Complaining is a human-only action, making this personification.',
      },
      {
        id: 'ss2-d',
        text: 'Early shoppers walked between stalls full of fruit and warm bread.',
        kind: 'literal',
        feedback: 'This sentence is literal with no figurative comparison.',
      },
    ],
    correctAnswer: 'Fresh oranges stacked in wooden crates glowed like tiny autumn suns.',
    explanation:
      '"Glowed like tiny autumn suns" is the only simile because it compares using "like", unlike the direct metaphor ("sharp thunderclap") or personification ("complained").',
  },
  {
    id: 'sim-sats-mountain-brook',
    level: 'sats',
    title: 'Across the Stepping Stones',
    sourceType: 'UK SATs Reading Sample',
    text:
      'Halfway up the trail, a clear stream ran through mossy boulders on its way to the bridge. Cold water felt as crisp as melted snow against our dusty boots. A cheeky squirrel lectured us from a high pine branch before darting out of sight. Looking back down, the village rooftops were colourful dominoes scattered neatly across the meadow.',
    similePhrases: ['as crisp as melted snow'],
    clickablePhrases: [
      {
        phrase: 'as crisp as melted snow',
        kind: 'simile',
        feedback: '"As crisp as melted snow" uses "as ... as" to express icy freshness.',
      },
      {
        phrase: 'lectured us from a high pine branch',
        kind: 'personification',
        feedback: 'Lecturing is a human-only action — giving it to a squirrel is personification.',
      },
      {
        phrase: 'the village rooftops were colourful dominoes',
        kind: 'metaphor',
        feedback:
          'Saying rooftops "were colourful dominoes" omits "like" or "as", making it a metaphor.',
      },
      {
        phrase: 'a clear stream ran through mossy boulders',
        kind: 'literal',
        feedback: 'This literally describes the stream flowing past rocks.',
      },
    ],
    question: 'Select the 1 simile in the passage or from the 4 options below:',
    options: [
      {
        id: 'ss3-a',
        text: 'Cold water felt as crisp as melted snow against our dusty boots.',
        kind: 'simile',
        feedback: 'Yes! "As crisp as melted snow" uses "as" to create a vivid simile.',
      },
      {
        id: 'ss3-b',
        text: 'The village rooftops were colourful dominoes scattered across the meadow.',
        kind: 'metaphor',
        feedback:
          'There is no "like" or "as" here — saying rooftops "were dominoes" is a metaphor.',
      },
      {
        id: 'ss3-c',
        text: 'A cheeky squirrel lectured us from a high pine branch.',
        kind: 'personification',
        feedback: 'Lecturing is a human-only action — that makes it personification.',
      },
      {
        id: 'ss3-d',
        text: 'A clear stream ran past mossy boulders toward the wooden bridge.',
        kind: 'literal',
        feedback: 'That is a straightforward literal description.',
      },
    ],
    correctAnswer: 'Cold water felt as crisp as melted snow against our dusty boots.',
    explanation:
      '"As crisp as melted snow" uses the simile structure "as ... as", while "colourful dominoes" is a metaphor and "lectured" is personification.',
  },

  // ==================== Cambridge Checkpoint (3 extracts) ====================
  {
    id: 'sim-cp-harbour-gale',
    level: 'checkpoint',
    title: 'Storm Signals at the Quay',
    sourceType: 'Cambridge Checkpoint Practice',
    text:
      'By dusk, dark rollers slapped the harbour wall while sea spray drifted across the granite steps like icy smoke. Lanterns along the pier swung wildly, their beams cutting through the drizzle as swiftly as lighthouse blades. High above, a lonely weathervane argued stubbornly with every gust. Beneath the shelter, moored fishing boats were huddled sheep waiting out a bitter night.',
    similePhrases: [
      'like icy smoke',
      'as swiftly as lighthouse blades',
    ],
    clickablePhrases: [
      {
        phrase: 'like icy smoke',
        kind: 'simile',
        feedback: '"Like icy smoke" uses "like" to show how thin, cold sea spray hung in the air.',
      },
      {
        phrase: 'as swiftly as lighthouse blades',
        kind: 'simile',
        feedback: '"As swiftly as lighthouse blades" uses "as" to describe the fast sweeping beams.',
      },
      {
        phrase: 'argued stubbornly with every gust',
        kind: 'personification',
        feedback: 'Arguing stubbornly is a human-only behaviour — that is personification.',
      },
      {
        phrase: 'moored fishing boats were huddled sheep',
        kind: 'metaphor',
        feedback:
          'Calling the boats "huddled sheep" directly without "like" or "as" is a metaphor.',
      },
    ],
    question: 'Select the 2 similes in the passage or from the 4 options below:',
    options: [
      {
        id: 'scp1-a',
        text: 'Sea spray drifted across the granite steps like icy smoke.',
        kind: 'simile',
        feedback: '"Like icy smoke" connects sea spray to drifting smoke using "like".',
      },
      {
        id: 'scp1-b',
        text: 'Lantern beams cut through the drizzle as swiftly as lighthouse blades.',
        kind: 'simile',
        feedback: '"As swiftly as lighthouse blades" clearly uses "as" to form a simile.',
      },
      {
        id: 'scp1-c',
        text: 'Moored fishing boats were huddled sheep waiting out a bitter night.',
        kind: 'metaphor',
        feedback: 'Saying boats "were huddled sheep" lacks "like" or "as", so it is a metaphor.',
      },
      {
        id: 'scp1-d',
        text: 'A lonely weathervane argued stubbornly with every gust.',
        kind: 'personification',
        feedback: 'Arguing is a human-only action, making this personification.',
      },
    ],
    correctAnswer: 'Sea spray drifted across the granite steps like icy smoke.',
    explanation:
      'Both "like icy smoke" and "as swiftly as lighthouse blades" use "like" or "as". "Huddled sheep" is a direct metaphor, and "argued stubbornly" is personification.',
  },
  {
    id: 'sim-cp-desert-track',
    level: 'checkpoint',
    title: 'Heat Over the Red Dunes',
    sourceType: 'Cambridge Checkpoint Practice',
    text:
      'At midday, heat shimmered across the desert road until distant hills trembled like reflections on disturbed water. Not a single cloud wandered across the cobalt sky. Even our water bottles felt hot to touch while crickets clicked in the dry scrub. Ahead, the sun was a brass coin hammered tightly into the horizon, watching every slow footstep along the ridge.',
    similePhrases: ['like reflections on disturbed water'],
    clickablePhrases: [
      {
        phrase: 'like reflections on disturbed water',
        kind: 'simile',
        feedback:
          '"Like reflections on disturbed water" uses "like" to capture the wavering heat haze.',
      },
      {
        phrase: 'the sun was a brass coin',
        kind: 'metaphor',
        feedback:
          'Saying the sun "was a brass coin" has no "like" or "as" — that makes it a metaphor.',
      },
      {
        phrase: 'watching every slow footstep',
        kind: 'personification',
        feedback: 'Purposefully watching footsteps is a human-only action (personification).',
      },
      {
        phrase: 'crickets clicked in the dry scrub',
        kind: 'literal',
        feedback: 'Crickets making clicking sounds is a literal desert detail.',
      },
    ],
    question: 'Select the 1 simile in the passage or from the 4 options below:',
    options: [
      {
        id: 'scp2-a',
        text: 'Distant hills trembled like reflections on disturbed water.',
        kind: 'simile',
        feedback: 'Spot on! "Like reflections on disturbed water" uses "like" cleanly.',
      },
      {
        id: 'scp2-b',
        text: 'The sun was a brass coin hammered tightly into the horizon.',
        kind: 'metaphor',
        feedback: 'Direct renaming ("was a brass coin") without "like" or "as" is a metaphor.',
      },
      {
        id: 'scp2-c',
        text: 'The blazing sky sat watching every slow footstep along the ridge.',
        kind: 'personification',
        feedback: 'Watching intentionally is personification, not a simile.',
      },
      {
        id: 'scp2-d',
        text: 'Crickets clicked steadily in the dry scrub beside the path.',
        kind: 'literal',
        feedback: 'That is literal sound imagery without "like" or "as".',
      },
    ],
    correctAnswer: 'Distant hills trembled like reflections on disturbed water.',
    explanation:
      '"Like reflections on disturbed water" explicitly uses "like" to compare shivering hills to water ripples.',
  },
  {
    id: 'sim-cp-midnight-station',
    level: 'checkpoint',
    title: 'Last Train at Platform Four',
    sourceType: 'Cambridge Checkpoint Practice',
    text:
      'Rain drummed upon the glass roof of the quiet station as midnight approached. Beneath flickering lamps, slick rails gleamed like twin silver ribbons disappearing into mist. Beside the ticket office, a crooked bench sighed at the empty silence, tired of waiting. Suddenly, the approaching train’s headlight was a fierce yellow eye slicing effortlessly through the foggy night.',
    similePhrases: ['gleamed like twin silver ribbons'],
    clickablePhrases: [
      {
        phrase: 'gleamed like twin silver ribbons',
        kind: 'simile',
        feedback: '"Gleamed like twin silver ribbons" compares wet tracks using "like".',
      },
      {
        phrase: 'sighed at the empty silence, tired of waiting',
        kind: 'personification',
        feedback:
          'Feeling tired of waiting and sighing is human personification, not a simile.',
      },
      {
        phrase: 'was a fierce yellow eye',
        kind: 'metaphor',
        feedback:
          'Calling the headlight "a fierce yellow eye" directly without "like" or "as" is a metaphor.',
      },
    ],
    question: 'Select the 1 simile in the passage or from the 4 options below:',
    options: [
      {
        id: 'scp3-a',
        text: 'Slick rails gleamed like twin silver ribbons disappearing into mist.',
        kind: 'simile',
        feedback: 'Yes! "Like twin silver ribbons" uses "like" to describe the shining tracks.',
      },
      {
        id: 'scp3-b',
        text: 'The approaching train’s headlight was a fierce yellow eye in the fog.',
        kind: 'metaphor',
        feedback: 'Without "like" or "as", "was a fierce yellow eye" is a metaphor.',
      },
      {
        id: 'scp3-c',
        text: 'A crooked bench sighed at the empty silence, tired of waiting.',
        kind: 'personification',
        feedback: 'Sighing in tiredness is a human-only action (personification).',
      },
      {
        id: 'scp3-d',
        text: 'Rain fell onto the glass station roof just before midnight.',
        kind: 'literal',
        feedback: 'That is literal description.',
      },
    ],
    correctAnswer: 'Slick rails gleamed like twin silver ribbons disappearing into mist.',
    explanation:
      '"Gleamed like twin silver ribbons" uses "like", distinguishing it from the headlight metaphor and bench personification.',
  },

  // ==================== IGCSE (3 extracts) ====================
  {
    id: 'sim-igcse-theatre-curtain',
    level: 'igcse',
    title: 'Five Minutes Before Curtain',
    sourceType: 'IGCSE Descriptive Prose Sample',
    text:
      'Backstage, hushed murmurs fluttered behind the velvet wings as stagehands adjusted the final ropes. My heartbeat hammered against my ribs like an impatient fist demanding release, while the spotlight hung above as still as a poised hawk before its dive. In the darkened wing, my crumpled script accused me silently for every forgotten line. Out front, the restless auditorium was a deep dark ocean swelling quietly before opening night.',
    similePhrases: [
      'like an impatient fist demanding release',
      'as still as a poised hawk before its dive',
    ],
    clickablePhrases: [
      {
        phrase: 'like an impatient fist demanding release',
        kind: 'simile',
        feedback:
          '"Like an impatient fist" compares a pounding pulse to urgent knocking using "like".',
      },
      {
        phrase: 'as still as a poised hawk before its dive',
        kind: 'simile',
        feedback:
          '"As still as a poised hawk" uses "as ... as" to convey tense stillness before action.',
      },
      {
        phrase: 'accused me silently for every forgotten line',
        kind: 'personification',
        feedback:
          'Accusing someone over forgotten lines is a human-only moral action — personification.',
      },
      {
        phrase: 'the restless auditorium was a deep dark ocean',
        kind: 'metaphor',
        feedback:
          'Equating the crowd directly to "a deep dark ocean" without "like" or "as" is a metaphor.',
      },
    ],
    question: 'Select the 2 similes in the passage or from the 4 options below:',
    options: [
      {
        id: 'si1-a',
        text: 'My heartbeat hammered against my ribs like an impatient fist.',
        kind: 'simile',
        feedback: '"Like an impatient fist" explicitly uses "like" to show urgent tension.',
      },
      {
        id: 'si1-b',
        text: 'The spotlight hung above as still as a poised hawk before its dive.',
        kind: 'simile',
        feedback: '"As still as a poised hawk" uses "as ... as" for crisp simile contrast.',
      },
      {
        id: 'si1-c',
        text: 'The restless auditorium was a deep dark ocean swelling quietly.',
        kind: 'metaphor',
        feedback:
          'Saying the auditorium "was a deep dark ocean" omits "like" or "as" — that is a metaphor.',
      },
      {
        id: 'si1-d',
        text: 'My crumpled script accused me silently for every forgotten line.',
        kind: 'personification',
        feedback: 'Accusing someone is a human-only action (personification).',
      },
    ],
    correctAnswer: 'My heartbeat hammered against my ribs like an impatient fist.',
    explanation:
      'Both similes explicitly signal comparison via "like" and "as ... as", whereas "deep dark ocean" is a direct metaphor and "accused me silently" is personification.',
  },
  {
    id: 'sim-igcse-clockshop',
    level: 'igcse',
    title: 'Inside the Repair Workshop',
    sourceType: 'IGCSE Descriptive Prose Sample',
    text:
      'Tiny brass gears gleamed across green felt as the horologist leaned beneath his lamp. Each delicate spring coiled inside the casing like a sleeping silver snail awaiting morning light. Whenever four o’clock struck, the tall grandfather clock scolded the younger pocket watches for falling behind. Across the cluttered table, sawdust drifting in the lamp-beam was weightless gold suspended cleanly in mid-air.',
    similePhrases: ['like a sleeping silver snail awaiting morning light'],
    clickablePhrases: [
      {
        phrase: 'like a sleeping silver snail awaiting morning light',
        kind: 'simile',
        feedback:
          '"Like a sleeping silver snail" uses "like" to picture the coiled spiral spring.',
      },
      {
        phrase: 'scolded the younger pocket watches',
        kind: 'personification',
        feedback: 'Scolding younger peers is a human-only action — that makes it personification.',
      },
      {
        phrase: 'sawdust drifting in the lamp-beam was weightless gold',
        kind: 'metaphor',
        feedback:
          'Calling sawdust "weightless gold" directly without "like" or "as" is a metaphor.',
      },
    ],
    question: 'Select the 1 simile in the passage or from the 4 options below:',
    options: [
      {
        id: 'si2-a',
        text: 'Each delicate spring coiled inside like a sleeping silver snail.',
        kind: 'simile',
        feedback: 'Spot on! "Like a sleeping silver snail" uses "like" to describe its spiral shape.',
      },
      {
        id: 'si2-b',
        text: 'Sawdust drifting in the lamp-beam was weightless gold in mid-air.',
        kind: 'metaphor',
        feedback: 'Calling sawdust "weightless gold" without "like" or "as" is a metaphor.',
      },
      {
        id: 'si2-c',
        text: 'The tall grandfather clock scolded the younger pocket watches.',
        kind: 'personification',
        feedback: 'Scolding is a human-only action (personification).',
      },
      {
        id: 'si2-d',
        text: 'Tiny brass gears sat neatly on a piece of dark green felt.',
        kind: 'literal',
        feedback: 'This literally describes items on the workbench.',
      },
    ],
    correctAnswer: 'Each delicate spring coiled inside like a sleeping silver snail.',
    explanation:
      '"Like a sleeping silver snail" explicitly marks a simile with "like", unlike the metaphor ("weightless gold") and personification ("scolded").',
  },
  {
    id: 'sim-igcse-canyon-wind',
    level: 'igcse',
    title: 'Dawn in the Sandstone Gorge',
    sourceType: 'IGCSE Narrative Extract',
    text:
      'Red cliffs towered above the winding canyon while crisp morning light spilled slowly across the rocks. Shadows retreated down the western ridge as quietly as reluctant guests leaving an early feast. Far below, the canyon floor was a terracotta bowl baked crisp beneath the rising sun, and a weathered signpost boasted proudly about guiding travellers since 1912.',
    similePhrases: ['as quietly as reluctant guests leaving an early feast'],
    clickablePhrases: [
      {
        phrase: 'as quietly as reluctant guests leaving an early feast',
        kind: 'simile',
        feedback:
          '"As quietly as reluctant guests" uses "as ... as" to compare fading shadows to lingering visitors.',
      },
      {
        phrase: 'the canyon floor was a terracotta bowl',
        kind: 'metaphor',
        feedback:
          'Calling the valley "a terracotta bowl" without "like" or "as" creates a metaphor.',
      },
      {
        phrase: 'boasted proudly about guiding travellers',
        kind: 'personification',
        feedback: 'Boasting proudly about achievements is human-only personification.',
      },
      {
        phrase: 'morning light spilled slowly across the rocks',
        kind: 'literal',
        feedback: 'Keep hunting for the comparison built explicitly with "like" or "as".',
      },
    ],
    question: 'Select the 1 simile in the passage or from the 4 options below:',
    options: [
      {
        id: 'si3-a',
        text: 'Shadows retreated as quietly as reluctant guests leaving an early feast.',
        kind: 'simile',
        feedback: 'Correct! "As quietly as reluctant guests" uses "as ... as" cleanly.',
      },
      {
        id: 'si3-b',
        text: 'Far below, the canyon floor was a terracotta bowl under the sun.',
        kind: 'metaphor',
        feedback: 'Equating the canyon floor to a terracotta bowl without "like" or "as" is a metaphor.',
      },
      {
        id: 'si3-c',
        text: 'A weathered wooden signpost boasted proudly about guiding travellers.',
        kind: 'personification',
        feedback: 'Boasting proudly is a human-only action (personification).',
      },
      {
        id: 'si3-d',
        text: 'Red sandstone cliffs rose high above the narrow trail.',
        kind: 'literal',
        feedback: 'This is literal landscape description.',
      },
    ],
    correctAnswer: 'Shadows retreated as quietly as reluctant guests leaving an early feast.',
    explanation:
      '"As quietly as reluctant guests" uses "as ... as" to form a clear simile, distinct from the terracotta bowl metaphor.',
  },

  // ==================== GCSE (3 extracts) ====================
  {
    id: 'sim-gcse-foundry-night',
    level: 'gcse',
    title: 'After Shift at the Glassworks',
    sourceType: 'GCSE English Language Paper 1 Sample',
    text:
      'Outside the iron gates, cooling furnace bricks still breathed heat into the damp alley. Molten embers inside the cooling grate glowed like half-closed dragon eyes beneath shifting ash. At the corner tram stop, a battered timetable apologised for every delayed departure through rain-streaked glass. Meanwhile, the factory chimney was a charcoal obelisk smudging the pearl-grey sky as weary workers hurried home.',
    similePhrases: ['like half-closed dragon eyes'],
    clickablePhrases: [
      {
        phrase: 'like half-closed dragon eyes',
        kind: 'simile',
        feedback:
          '"Like half-closed dragon eyes" uses "like" to picture glowing embers buried under ash.',
      },
      {
        phrase: 'apologised for every delayed departure',
        kind: 'personification',
        feedback: 'Apologising for lateness is a human-only act — that makes it personification.',
      },
      {
        phrase: 'the factory chimney was a charcoal obelisk',
        kind: 'metaphor',
        feedback:
          'Calling the chimney "a charcoal obelisk" without "like" or "as" is a direct metaphor.',
      },
      {
        phrase: 'cooling furnace bricks still breathed heat',
        kind: 'literal',
        feedback: 'Look specifically for a comparison constructed with "like" or "as".',
      },
    ],
    question: 'Select the 1 simile in the passage or from the 4 options below:',
    options: [
      {
        id: 'sg1-a',
        text: 'Molten embers glowed like half-closed dragon eyes beneath shifting ash.',
        kind: 'simile',
        feedback: 'Yes! "Like half-closed dragon eyes" uses "like" to create vivid menace.',
      },
      {
        id: 'sg1-b',
        text: 'The factory chimney was a charcoal obelisk smudging the pearl-grey sky.',
        kind: 'metaphor',
        feedback:
          'Saying the chimney "was a charcoal obelisk" lacks "like" or "as" — that is a metaphor.',
      },
      {
        id: 'sg1-c',
        text: 'A battered timetable apologised for every delayed departure.',
        kind: 'personification',
        feedback: 'Apologising is a human-only social action (personification).',
      },
      {
        id: 'sg1-d',
        text: 'Weary glassworks staff walked briskly toward the tram stop.',
        kind: 'literal',
        feedback: 'That is literal narrative detail.',
      },
    ],
    correctAnswer: 'Molten embers glowed like half-closed dragon eyes beneath shifting ash.',
    explanation:
      '"Like half-closed dragon eyes" signals a simile with "like", contrasting with the "charcoal obelisk" metaphor and apologising timetable personification.',
  },
  {
    id: 'sim-gcse-library-exam',
    level: 'gcse',
    title: 'Minutes in the Examination Hall',
    sourceType: 'GCSE English Language Paper 1 Sample',
    text:
      'Rows of birch desks stretched beneath pale fluorescent strips as three hundred candidates waited in brittle silence. Each minute ticked past as heavily as damp wool draped across tired shoulders, while scratchy pens raced across crisp paper like restless sparrows pecking seed. From the front dais, the wall clock judged every hurried scribble with stern impartiality; our sealed booklets were locked vaults holding months of midnight revision.',
    similePhrases: [
      'as heavily as damp wool draped across tired shoulders',
      'like restless sparrows pecking seed',
    ],
    clickablePhrases: [
      {
        phrase: 'as heavily as damp wool draped across tired shoulders',
        kind: 'simile',
        feedback:
          '"As heavily as damp wool" uses "as ... as" to convey oppressive exam tension.',
      },
      {
        phrase: 'like restless sparrows pecking seed',
        kind: 'simile',
        feedback:
          '"Like restless sparrows pecking seed" uses "like" to mimic quick scratching pens.',
      },
      {
        phrase: 'judged every hurried scribble with stern impartiality',
        kind: 'personification',
        feedback:
          'Judging fairly/sternly is a human-only cognitive action — that is personification.',
      },
      {
        phrase: 'our sealed booklets were locked vaults',
        kind: 'metaphor',
        feedback:
          'Calling booklets "locked vaults" directly without "like" or "as" is a metaphor.',
      },
    ],
    question: 'Select the 2 similes in the passage or from the 4 options below:',
    options: [
      {
        id: 'sg2-a',
        text: 'Each minute ticked past as heavily as damp wool across tired shoulders.',
        kind: 'simile',
        feedback: '"As heavily as damp wool" uses "as" to make time feel physically weighty.',
      },
      {
        id: 'sg2-b',
        text: 'Scratchy pens raced across crisp paper like restless sparrows pecking seed.',
        kind: 'simile',
        feedback: '"Like restless sparrows pecking seed" compares swift nibs using "like".',
      },
      {
        id: 'sg2-c',
        text: 'Our sealed exam booklets were locked vaults holding months of revision.',
        kind: 'metaphor',
        feedback: 'No "like" or "as" appears — calling booklets "locked vaults" is a metaphor.',
      },
      {
        id: 'sg2-d',
        text: 'The wall clock judged every hurried scribble with stern impartiality.',
        kind: 'personification',
        feedback: 'Judging with impartiality is a human-only trait (personification).',
      },
    ],
    correctAnswer: 'Scratchy pens raced across crisp paper like restless sparrows pecking seed.',
    explanation:
      'Both "as heavily as damp wool" and "like restless sparrows" rely on "as" or "like", unlike the "locked vaults" metaphor and judging clock personification.',
  },
  {
    id: 'sim-gcse-winter-tide',
    level: 'gcse',
    title: 'Low Tide at Saltburn Pier',
    sourceType: 'GCSE English Language Paper 1 Sample',
    text:
      'Stepping onto wet timber, we watched pale surf fold cleanly over dark shingle. Salt mist settled upon woollen coats as softly as powdered chalk, blurring the iron railings ahead. Along the promenade, abandoned deckchairs huddled together and gossiped about summer crowds they missed. Beyond the breakwater, the winter North Sea was hammered pewter stretching coldly toward an empty horizon.',
    similePhrases: ['as softly as powdered chalk'],
    clickablePhrases: [
      {
        phrase: 'as softly as powdered chalk',
        kind: 'simile',
        feedback:
          '"As softly as powdered chalk" uses "as ... as" to express fine, pale mist settling.',
      },
      {
        phrase: 'gossiped about summer crowds they missed',
        kind: 'personification',
        feedback: 'Gossiping about memories is a human-only action — that makes it personification.',
      },
      {
        phrase: 'the winter North Sea was hammered pewter',
        kind: 'metaphor',
        feedback:
          'Calling the sea "hammered pewter" without "like" or "as" creates a metaphor.',
      },
      {
        phrase: 'watched pale surf fold cleanly over dark shingle',
        kind: 'literal',
        feedback: 'This describes waves washing over stones literally.',
      },
    ],
    question: 'Select the 1 simile in the passage or from the 4 options below:',
    options: [
      {
        id: 'sg3-a',
        text: 'Salt mist settled upon woollen coats as softly as powdered chalk.',
        kind: 'simile',
        feedback: 'Spot on! "As softly as powdered chalk" compares the mist using "as ... as".',
      },
      {
        id: 'sg3-b',
        text: 'The winter North Sea was hammered pewter toward an empty horizon.',
        kind: 'metaphor',
        feedback: 'No "like" or "as" appears — calling the sea "hammered pewter" is a metaphor.',
      },
      {
        id: 'sg3-c',
        text: 'Abandoned deckchairs gossiped about the summer crowds they missed.',
        kind: 'personification',
        feedback: 'Gossiping is a human-only action (personification).',
      },
      {
        id: 'sg3-d',
        text: 'Pale surf folded over dark shingle below wet wooden planks.',
        kind: 'literal',
        feedback: 'That literally describes waves on pebbles.',
      },
    ],
    correctAnswer: 'Salt mist settled upon woollen coats as softly as powdered chalk.',
    explanation:
      '"As softly as powdered chalk" is the clear simile using "as ... as", contrasting with the "hammered pewter" metaphor and gossiping deckchairs.',
  },
];

export function getSimileExtractsForLevel(level: ExamExtractLevelId): SimileExtract[] {
  return SIMILE_EXTRACTS.filter((e) => e.level === level);
}
