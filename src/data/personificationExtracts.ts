// To add your own personification extracts, copy this format and add a new object.

import {
  ExamExtractLevelId,
  ExtractClickablePhrase,
  ExtractOptionKind,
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

export interface PersonificationExtract {
  id: string;
  level: ExamExtractLevelId;
  title: string;
  sourceType: string;
  /** 60 to 100 words with 1 or 2 strictly human-only personifications (no ambiguous animal verbs), 1 simile distractor, and 1 metaphor/literal distractor */
  text: string;
  /** 1 or 2 exact personification phrases in `text` */
  personificationPhrases: string[];
  clickablePhrases: ExtractClickablePhrase[];
  question: string;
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
 * All personifications rely on unmistakably human actions, duties, speech, or emotions.
 */
export const PERSONIFICATION_EXTRACTS: PersonificationExtract[] = [
  // ==================== SATs (3 extracts) ====================
  {
    id: 'pers-sats-kitchen-morning',
    level: 'sats',
    title: 'Breakfast Rush at Six',
    sourceType: 'UK SATs Reading Sample',
    text:
      'At six o’clock, the twin-bell alarm clock shouted impatiently across the bedroom until Sam sat up. Downstairs, the copper kettle sang loudly from the cooker while bright sunbeams slanted across the table. Beside the toaster, the silver teapot was a round bronze mirror gleaming under the lamp. Sam poured warm tea as quietly as a mouse so nobody else would wake early.',
    personificationPhrases: [
      'twin-bell alarm clock shouted impatiently',
      'copper kettle sang loudly',
    ],
    clickablePhrases: [
      {
        phrase: 'twin-bell alarm clock shouted impatiently',
        kind: 'personification',
        feedback:
          'Shouting impatiently is a human vocal response transferred onto the alarm clock!',
      },
      {
        phrase: 'copper kettle sang loudly',
        kind: 'personification',
        feedback:
          'Singing loudly gives a human musical action directly to the stovetop kettle!',
      },
      {
        phrase: 'silver teapot was a round bronze mirror',
        kind: 'metaphor',
        feedback:
          'Calling the teapot "a round bronze mirror" swaps two objects without giving human behaviour — that is a metaphor.',
      },
      {
        phrase: 'as quietly as a mouse',
        kind: 'simile',
        feedback: '"As quietly as a mouse" uses "as" — that makes it a simile.',
      },
    ],
    question: 'Select the 2 personifications in the passage or from the 4 options below:',
    options: [
      {
        id: 'ps1-a',
        text: 'The twin-bell alarm clock shouted impatiently across the bedroom.',
        kind: 'personification',
        feedback: 'Shouting impatiently is a human speech quality given to the clock.',
      },
      {
        id: 'ps1-b',
        text: 'Downstairs, the copper kettle sang loudly from the cooker.',
        kind: 'personification',
        feedback: 'Singing loudly transfers human performance onto the kettle.',
      },
      {
        id: 'ps1-c',
        text: 'The silver teapot was a round bronze mirror under the lamp.',
        kind: 'metaphor',
        feedback: 'That compares two non-human objects directly — that is a metaphor.',
      },
      {
        id: 'ps1-d',
        text: 'Sam poured warm tea as quietly as a mouse.',
        kind: 'simile',
        feedback: '"As quietly as" uses "as", making it a simile.',
      },
    ],
    correctAnswer: 'The twin-bell alarm clock shouted impatiently across the bedroom.',
    explanation:
      'Both "shouted impatiently" and "sang loudly" transfer human actions to objects, unlike the mirror metaphor and "as quietly as a mouse" simile.',
  },
  {
    id: 'pers-sats-hallway-floor',
    level: 'sats',
    title: 'Late Night in the Hallway',
    sourceType: 'UK SATs Reading Sample',
    text:
      'Tiptoeing downstairs for a glass of water, Maya stepped gently onto the wooden floorboards. Immediately, the old planks complained about her midnight visit. Outside, angry storm clouds frowned heavily over the garden hedge (pathetic fallacy!). Across the doorway, the doormat looked like a woven straw raft waiting near the step.',
    personificationPhrases: [
      'the old planks complained about her midnight visit',
      'angry storm clouds frowned heavily',
    ],
    clickablePhrases: [
      {
        phrase: 'the old planks complained about her midnight visit',
        kind: 'personification',
        feedback: 'Complaining gives human speech and grumpiness to wooden planks!',
      },
      {
        phrase: 'angry storm clouds frowned heavily',
        kind: 'personification',
        feedback:
          'Giving human emotions ("angry", "frowned") to weather is Pathetic Fallacy — a special type of personification!',
      },
      {
        phrase: 'looked like a woven straw raft',
        kind: 'simile',
        feedback: '"Looked like a woven straw raft" uses "like", so it is a simile.',
      },
      {
        phrase: 'stepped gently onto the wooden floorboards',
        kind: 'literal',
        feedback: 'Maya stepping onto floorboards is literal action.',
      },
    ],
    question: 'Select the 2 examples of personification (including pathetic fallacy) below:',
    options: [
      {
        id: 'ps2-a',
        text: 'Immediately, the old planks complained about her midnight visit.',
        kind: 'personification',
        feedback: 'Complaining is a human response transferred onto the floorboards.',
      },
      {
        id: 'ps2-b',
        text: 'Angry storm clouds frowned heavily over the garden hedge.',
        kind: 'personification',
        feedback: 'Pathetic fallacy gives human anger and frowning to storm weather.',
      },
      {
        id: 'ps2-c',
        text: 'Across the doorway, the doormat looked like a woven straw raft.',
        kind: 'simile',
        feedback: '"Looked like" creates a simile comparison.',
      },
      {
        id: 'ps2-d',
        text: 'Maya stepped gently onto the wooden floorboards.',
        kind: 'literal',
        feedback: 'Maya is already a person walking literally.',
      },
    ],
    correctAnswer: 'Immediately, the old planks complained about her midnight visit.',
    explanation:
      'Floorboards complaining is personification, and angry clouds frowning is Pathetic Fallacy (a form of personification).',
  },
  {
    id: 'pers-sats-classroom-shelf',
    level: 'sats',
    title: 'After the School Bell',
    sourceType: 'UK SATs Reading Sample',
    text:
      'When everyone hurried outside at three o’clock, the classroom grew quiet. On the high shelf, neatly stacked textbooks marched in disciplined rows awaiting Monday morning. A stray red ball lay still beside the cupboard, shiny as a fresh apple. Meanwhile, the whiteboard was a blank snowfield waiting for fresh marker ink.',
    personificationPhrases: ['neatly stacked textbooks marched in disciplined rows'],
    clickablePhrases: [
      {
        phrase: 'neatly stacked textbooks marched in disciplined rows',
        kind: 'personification',
        feedback: 'Marching in disciplined formation transfers human soldiers’ discipline to books!',
      },
      {
        phrase: 'shiny as a fresh apple',
        kind: 'simile',
        feedback: '"As a fresh apple" uses "as", making it a simile.',
      },
      {
        phrase: 'the whiteboard was a blank snowfield',
        kind: 'metaphor',
        feedback: 'Calling a whiteboard "a blank snowfield" compares two non-human objects (metaphor).',
      },
      {
        phrase: 'everyone hurried outside at three o’clock',
        kind: 'literal',
        feedback: 'Students walking outside is literal.',
      },
    ],
    question: 'Select the 1 personification in the passage or from the 4 options below:',
    options: [
      {
        id: 'ps3-a',
        text: 'Neatly stacked textbooks marched in disciplined rows on the shelf.',
        kind: 'personification',
        feedback: 'Marching in disciplined rows gives human duty and movement to books.',
      },
      {
        id: 'ps3-b',
        text: 'The whiteboard was a blank snowfield waiting for fresh ink.',
        kind: 'metaphor',
        feedback: 'Equating a whiteboard to a snowfield is a metaphor, not human personification.',
      },
      {
        id: 'ps3-c',
        text: 'A stray red ball lay shiny as a fresh apple beside the cupboard.',
        kind: 'simile',
        feedback: '"As a fresh apple" forms a simile.',
      },
      {
        id: 'ps3-d',
        text: 'Students hurried outside when the three o’clock bell rang.',
        kind: 'literal',
        feedback: 'That literally states what the pupils did.',
      },
    ],
    correctAnswer: 'Neatly stacked textbooks marched in disciplined rows on the shelf.',
    explanation:
      'Textbooks marching in disciplined rows is human-only personification, distinct from the snowfield metaphor and apple simile.',
  },

  // ==================== Cambridge Checkpoint (3 extracts) ====================
  {
    id: 'pers-cp-hill-drive',
    level: 'checkpoint',
    title: 'Climb Up Cobble Hill',
    sourceType: 'Cambridge Checkpoint Practice',
    text:
      'Halfway up the steep lane, our grandfather’s old car coughed twice and gasped bravely toward the crest. Thick mist clung around the hedges like woollen scarves. Above the village gate, a brass weathervane was a glittering golden arrow pointing north. Every wooden milepost waited patiently along the grass verge while sheep grazed quietly behind stone walls.',
    personificationPhrases: [
      'old car coughed twice and gasped bravely',
      'wooden milepost waited patiently',
    ],
    clickablePhrases: [
      {
        phrase: 'old car coughed twice and gasped bravely',
        kind: 'personification',
        feedback: 'Coughing and gasping bravely transfer human struggle onto the old car!',
      },
      {
        phrase: 'wooden milepost waited patiently',
        kind: 'personification',
        feedback: 'Waiting with human patience personifies the roadside post.',
      },
      {
        phrase: 'clung around the hedges like woollen scarves',
        kind: 'simile',
        feedback: '"Like woollen scarves" uses "like", creating a simile.',
      },
      {
        phrase: 'was a glittering golden arrow',
        kind: 'metaphor',
        feedback: 'Calling a weathervane a golden arrow compares two objects (metaphor).',
      },
    ],
    question: 'Select the 2 personifications in the passage or from the 4 options below:',
    options: [
      {
        id: 'pcp1-a',
        text: 'Our grandfather’s old car coughed twice and gasped bravely up the lane.',
        kind: 'personification',
        feedback: 'Coughing and gasping bravely give human exhaustion and courage to a car.',
      },
      {
        id: 'pcp1-b',
        text: 'Every wooden milepost waited patiently along the grass verge.',
        kind: 'personification',
        feedback: 'Waiting patiently transfers a human attitude to an inanimate post.',
      },
      {
        id: 'pcp1-c',
        text: 'Thick mist clung around the hedges like woollen scarves.',
        kind: 'simile',
        feedback: '"Like woollen scarves" uses "like" — that is a simile.',
      },
      {
        id: 'pcp1-d',
        text: 'Above the gate, a brass weathervane was a glittering golden arrow.',
        kind: 'metaphor',
        feedback: 'This renames an object as another object — metaphor, not personification.',
      },
    ],
    correctAnswer: 'Our grandfather’s old car coughed twice and gasped bravely up the lane.',
    explanation:
      'Giving a car coughing/bravery and a milepost patience are human traits (personification), unlike the scarf simile and arrow metaphor.',
  },
  {
    id: 'pers-cp-front-porch',
    level: 'checkpoint',
    title: 'Post Under the Doormat',
    sourceType: 'Cambridge Checkpoint Practice',
    text:
      'By noon, a cream envelope hid shyly beneath our front doormat until the wind lifted a corner. Across the porch chair, a striped scarf waved goodbye to passers-by along the pavement. Beside the kerb, rain puddles shone like cracked mirrors under clearing clouds. Further down the avenue, tall chestnut trees were leafy umbrellas sheltering cyclists.',
    personificationPhrases: [
      'cream envelope hid shyly',
      'striped scarf waved goodbye',
    ],
    clickablePhrases: [
      {
        phrase: 'cream envelope hid shyly',
        kind: 'personification',
        feedback: 'Hiding shyly gives human emotion and secrecy to a paper envelope!',
      },
      {
        phrase: 'striped scarf waved goodbye',
        kind: 'personification',
        feedback: 'Waving goodbye is a polite human gesture transferred to the scarf.',
      },
      {
        phrase: 'shone like cracked mirrors',
        kind: 'simile',
        feedback: '"Like cracked mirrors" uses "like", making it a simile.',
      },
      {
        phrase: 'tall chestnut trees were leafy umbrellas',
        kind: 'metaphor',
        feedback: 'Comparing trees to umbrellas directly is a metaphor.',
      },
    ],
    question: 'Select the 2 personifications in the passage or from the 4 options below:',
    options: [
      {
        id: 'pcp2-a',
        text: 'A cream envelope hid shyly beneath our woven front doormat.',
        kind: 'personification',
        feedback: 'Hiding shyly gives human shyness and intent to an envelope.',
      },
      {
        id: 'pcp2-b',
        text: 'A striped scarf waved goodbye to passers-by from the chair.',
        kind: 'personification',
        feedback: 'Waving goodbye gives a human greeting to a scarf.',
      },
      {
        id: 'pcp2-c',
        text: 'Tall chestnut trees were wide leafy umbrellas along the avenue.',
        kind: 'metaphor',
        feedback: 'That swaps trees with umbrellas (metaphor, not human behaviour).',
      },
      {
        id: 'pcp2-d',
        text: 'Rain puddles shone like cracked mirrors beneath clearing clouds.',
        kind: 'simile',
        feedback: '"Like cracked mirrors" forms a simile.',
      },
    ],
    correctAnswer: 'A cream envelope hid shyly beneath our woven front doormat.',
    explanation:
      'Both "hid shyly" and "waved goodbye" attribute human feeling and gestures to inanimate objects.',
  },
  {
    id: 'pers-cp-desk-clock',
    level: 'checkpoint',
    title: 'Minutes Before Midnight',
    sourceType: 'Cambridge Checkpoint Practice',
    text:
      'While rain pattered steadily against the study window, a lonely ceramic coffee mug volunteered to warm my stiff fingers. Above the fireplace, the antique wall clock glared sternly down at every unfinished page. Outside, the quiet street lamp stood as tall as a lighthouse along the terrace. Meanwhile, the dark hearth was an empty cave smelling faintly of oak smoke.',
    personificationPhrases: [
      'ceramic coffee mug volunteered to warm my stiff fingers',
      'antique wall clock glared sternly down',
    ],
    clickablePhrases: [
      {
        phrase: 'ceramic coffee mug volunteered to warm my stiff fingers',
        kind: 'personification',
        feedback: 'Volunteering kindly transfers human willingness onto the mug!',
      },
      {
        phrase: 'antique wall clock glared sternly down',
        kind: 'personification',
        feedback: 'Glaring sternly gives human judgement and facial expression to a clock.',
      },
      {
        phrase: 'stood as tall as a lighthouse',
        kind: 'simile',
        feedback: '"As tall as a lighthouse" uses "as", making it a simile.',
      },
      {
        phrase: 'the dark hearth was an empty cave',
        kind: 'metaphor',
        feedback: 'Calling the fireplace an empty cave is a direct metaphor.',
      },
    ],
    question: 'Select the 2 personifications in the passage or from the 4 options below:',
    options: [
      {
        id: 'pcp3-a',
        text: 'A lonely coffee mug volunteered to warm my stiff fingers.',
        kind: 'personification',
        feedback: 'Loneliness and volunteering are human traits given to the mug.',
      },
      {
        id: 'pcp3-b',
        text: 'The antique wall clock glared sternly down at every unfinished page.',
        kind: 'personification',
        feedback: 'Sternly glaring transfers a judge-like expression onto the clock.',
      },
      {
        id: 'pcp3-c',
        text: 'The dark hearth was an empty cave smelling of oak smoke.',
        kind: 'metaphor',
        feedback: 'That compares two non-human spaces directly (metaphor).',
      },
      {
        id: 'pcp3-d',
        text: 'The quiet street lamp stood as tall as a lighthouse.',
        kind: 'simile',
        feedback: '"As tall as" signals a simile.',
      },
    ],
    correctAnswer: 'The antique wall clock glared sternly down at every unfinished page.',
    explanation:
      'Both "volunteered" and "glared sternly" give human actions and expressions to objects.',
  },

  // ==================== IGCSE (3 extracts) ====================
  {
    id: 'pers-igcse-station-bell',
    level: 'igcse',
    title: 'Departure at Platform Two',
    sourceType: 'IGCSE Descriptive Prose Sample',
    text:
      'Below the iron arch, a tired steam engine cleared its throat impatiently beside wet sleepers. High overhead, weeping November skies grieved over hurried farewells along the platform (pathetic fallacy). Beneath flickering lanterns, polished rails gleamed as sharply as surgical steel. At the barrier, the rusted turnstile was a stubborn gatekeeper refusing anyone without a valid ticket.',
    personificationPhrases: [
      'cleared its throat impatiently',
      'weeping November skies grieved',
    ],
    clickablePhrases: [
      {
        phrase: 'cleared its throat impatiently',
        kind: 'personification',
        feedback: 'Impatient throat-clearing transfers human restlessness onto the train engine.',
      },
      {
        phrase: 'weeping November skies grieved',
        kind: 'personification',
        feedback: 'Weeping and grieving skies are Pathetic Fallacy (human emotion in weather).',
      },
      {
        phrase: 'as sharply as surgical steel',
        kind: 'simile',
        feedback: '"As sharply as surgical steel" compares via "as" — simile!',
      },
      {
        phrase: 'rusted turnstile was a stubborn gatekeeper',
        kind: 'metaphor',
        feedback: 'Calling a turnstile a gatekeeper compares two roles directly — that is a metaphor.',
      },
    ],
    question: 'Select the 2 clearest personifications (including pathetic fallacy) below:',
    options: [
      {
        id: 'pi1-a',
        text: 'A tired steam engine cleared its throat impatiently beside the platform.',
        kind: 'personification',
        feedback: 'Clearing its throat impatiently gives human manners and impatience to a machine.',
      },
      {
        id: 'pi1-b',
        text: 'High overhead, weeping November skies grieved over hurried farewells.',
        kind: 'personification',
        feedback: 'Weeping and grieving weather is Pathetic Fallacy, a form of personification.',
      },
      {
        id: 'pi1-c',
        text: 'Polished rails gleamed as sharply as surgical steel under the lamps.',
        kind: 'simile',
        feedback: '"As sharply as" makes this a simile.',
      },
      {
        id: 'pi1-d',
        text: 'Wet granite flagstones ran neatly beside the railway sleepers.',
        kind: 'literal',
        feedback: 'That literally describes the station flagstones.',
      },
    ],
    correctAnswer: 'A tired steam engine cleared its throat impatiently beside the platform.',
    explanation:
      'Engine impatience and grieving skies transfer unmistakable human feelings and habits to non-human things.',
  },
  {
    id: 'pers-igcse-archive-room',
    level: 'igcse',
    title: 'Dust in the Archive Room',
    sourceType: 'IGCSE Narrative Extract',
    text:
      'Behind oak doors, leather-bound ledgers remembered centuries of forgotten names in hushed silence. Sunlight slanted across mahogany desks like pale honey poured slowly from a jar. High on the ceiling, three brass lamps stood guard over dusty cabinets. Meanwhile, every velvet curtain was a dark waterfall hanging motionless down tall Georgian windows.',
    personificationPhrases: [
      'leather-bound ledgers remembered centuries of forgotten names',
      'three brass lamps stood guard',
    ],
    clickablePhrases: [
      {
        phrase: 'leather-bound ledgers remembered centuries of forgotten names',
        kind: 'personification',
        feedback: 'Memory belongs only to minds — giving memory to ledgers is personification!',
      },
      {
        phrase: 'three brass lamps stood guard',
        kind: 'personification',
        feedback: 'Standing guard gives a human protective duty to ceiling lamps.',
      },
      {
        phrase: 'like pale honey poured slowly from a jar',
        kind: 'simile',
        feedback: '"Like pale honey" uses "like" to build a simile.',
      },
      {
        phrase: 'velvet curtain was a dark waterfall',
        kind: 'metaphor',
        feedback: 'Calling a curtain a dark waterfall compares two non-human things (metaphor).',
      },
    ],
    question: 'Select the 2 personifications in the passage or from the 4 options below:',
    options: [
      {
        id: 'pi2-a',
        text: 'Leather-bound ledgers remembered centuries of forgotten names.',
        kind: 'personification',
        feedback: 'Remembering is a human mental action given to old books.',
      },
      {
        id: 'pi2-b',
        text: 'Three brass lamps stood guard faithfully over dusty cabinets.',
        kind: 'personification',
        feedback: 'Standing guard transfers a human sentinel duty to brass lamps.',
      },
      {
        id: 'pi2-c',
        text: 'Sunlight slanted across desks like pale honey poured slowly.',
        kind: 'simile',
        feedback: '"Like pale honey" creates a simile.',
      },
      {
        id: 'pi2-d',
        text: 'Every velvet curtain was a dark waterfall down the window.',
        kind: 'metaphor',
        feedback: 'Comparing curtains to waterfalls is a metaphor.',
      },
    ],
    correctAnswer: 'Leather-bound ledgers remembered centuries of forgotten names.',
    explanation:
      'Books "remembering" and lamps "standing guard" both transfer human intellect and duty onto objects.',
  },
  {
    id: 'pers-igcse-mountain-pass',
    level: 'igcse',
    title: 'Frost Over High Crags',
    sourceType: 'IGCSE Descriptive Extract',
    text:
      'As dusk settled, cruel frost bit savagely at hikers’ gloves along the stone cairn. Far below, the valley road twisted back toward timber roofs as cleanly as painted ribbon. A lonely telegraph wire hummed one quiet tune to itself in the darkness. Across the pass, snowdrifts were giant white quilts folded softly against grey granite.',
    personificationPhrases: ['cruel frost bit savagely'],
    clickablePhrases: [
      {
        phrase: 'cruel frost bit savagely',
        kind: 'personification',
        feedback: 'Assigning human cruelty ("cruel") to harsh winter frost is Pathetic Fallacy / personification!',
      },
      {
        phrase: 'as cleanly as painted ribbon',
        kind: 'simile',
        feedback: '"As cleanly as" uses "as", making it a simile.',
      },
      {
        phrase: 'snowdrifts were giant white quilts',
        kind: 'metaphor',
        feedback: 'Calling snowdrifts "white quilts" is an object-to-nature metaphor.',
      },
      {
        phrase: 'toward timber roofs',
        kind: 'literal',
        feedback: 'Look for human cruelty or emotion assigned to frost.',
      },
    ],
    question: 'Select the 1 example of pathetic fallacy / personification below:',
    options: [
      {
        id: 'pi3-a',
        text: 'As dusk settled, cruel frost bit savagely at hikers’ gloves.',
        kind: 'personification',
        feedback: 'Cruelty is a human moral emotion given to winter weather (pathetic fallacy).',
      },
      {
        id: 'pi3-b',
        text: 'Snowdrifts were giant white quilts folded against grey granite.',
        kind: 'metaphor',
        feedback: 'Equating snowdrifts to quilts is a metaphor.',
      },
      {
        id: 'pi3-c',
        text: 'The valley road twisted below as cleanly as painted ribbon.',
        kind: 'simile',
        feedback: '"As cleanly as" forms a simile.',
      },
      {
        id: 'pi3-d',
        text: 'Hikers paused beside a stone cairn before descending.',
        kind: 'literal',
        feedback: 'This literally recounts walkers pausing.',
      },
    ],
    correctAnswer: 'As dusk settled, cruel frost bit savagely at hikers’ gloves.',
    explanation:
      'Attributing cruelty to weather is Pathetic Fallacy (personification), distinct from the quilt metaphor and ribbon simile.',
  },

  // ==================== GCSE (3 extracts) ====================
  {
    id: 'pers-gcse-foundry-alley',
    level: 'gcse',
    title: 'After Shift in Steel Lane',
    sourceType: 'GCSE English Language Paper 1 Sample',
    text:
      'After the final whistle faded, soot-stained brick terraces judged every hurried passer-by through narrow shuttered windows. Rain-slick cobbles shone like black satin under amber lamps. Along the gutter, discarded iron pipes groaned softly until dawn, worn out by daytime heat. Across the yard, the cooling chimney was an idle black pencil pointing upward into fog.',
    personificationPhrases: [
      'terraces judged every hurried passer-by',
    ],
    clickablePhrases: [
      {
        phrase: 'terraces judged every hurried passer-by',
        kind: 'personification',
        feedback: 'Passing judgement on people transfers human conscience onto brick terraces!',
      },
      {
        phrase: 'shone like black satin',
        kind: 'simile',
        feedback: '"Like black satin" relies on "like" — simile.',
      },
      {
        phrase: 'the cooling chimney was an idle black pencil',
        kind: 'metaphor',
        feedback: 'Renaming the chimney "an idle black pencil" is a direct metaphor.',
      },
      {
        phrase: 'after the final whistle faded',
        kind: 'literal',
        feedback: 'That describes the end of shift literally.',
      },
    ],
    question: 'Select the 1 clearest personification in the passage or from the 4 options below:',
    options: [
      {
        id: 'pg1-a',
        text: 'Soot-stained brick terraces judged every hurried passer-by.',
        kind: 'personification',
        feedback: 'Judging passers-by is a human thought process given to rows of houses.',
      },
      {
        id: 'pg1-b',
        text: 'The cooling chimney was an idle black pencil pointing upward.',
        kind: 'metaphor',
        feedback: 'Swapping a chimney for a pencil is a metaphor, not human behaviour.',
      },
      {
        id: 'pg1-c',
        text: 'Rain-slick cobbles shone like black satin under amber lamps.',
        kind: 'simile',
        feedback: '"Like black satin" creates a simile.',
      },
      {
        id: 'pg1-d',
        text: 'Workers walked away after the factory shift whistle blew.',
        kind: 'literal',
        feedback: 'This reports literal movement.',
      },
    ],
    correctAnswer: 'Soot-stained brick terraces judged every hurried passer-by.',
    explanation:
      'Houses "judging" passers-by is human-only personification, unlike the black pencil metaphor and satin simile.',
  },
  {
    id: 'pers-gcse-library-exam',
    level: 'gcse',
    title: 'Final Five Minutes',
    sourceType: 'GCSE English Language Paper 1 Sample',
    text:
      'Under bright strips, a strict oak desk watched my racing pen with stern disapproval. Every wooden chair stood faithfully in line, refusing to shift an inch. Beside the lectern, the invigilator’s stopwatch ticked as sharply as a cricket in dry grass. Beyond frosted glass, empty corridors were silent tunnels awaiting the midday rush.',
    personificationPhrases: [
      'watched my racing pen with stern disapproval',
      'refusing to shift an inch',
    ],
    clickablePhrases: [
      {
        phrase: 'watched my racing pen with stern disapproval',
        kind: 'personification',
        feedback: 'Stern disapproval is a human moral judgement given to a desk!',
      },
      {
        phrase: 'refusing to shift an inch',
        kind: 'personification',
        feedback: 'Stubbornly refusing transfers human willpower onto chairs.',
      },
      {
        phrase: 'ticked as sharply as a cricket',
        kind: 'simile',
        feedback: '"As sharply as a cricket" uses "as" (simile).',
      },
      {
        phrase: 'empty corridors were silent tunnels',
        kind: 'metaphor',
        feedback: 'Equating corridors to tunnels directly is a metaphor.',
      },
    ],
    question: 'Select the 2 personifications in the passage or from the 4 options below:',
    options: [
      {
        id: 'pg2-a',
        text: 'A strict oak desk watched my racing pen with stern disapproval.',
        kind: 'personification',
        feedback: 'Stern disapproval transfers a judge-like attitude onto a desk.',
      },
      {
        id: 'pg2-b',
        text: 'Every wooden chair stood faithfully, refusing to shift an inch.',
        kind: 'personification',
        feedback: 'Faithfulness and deliberate refusal are human traits given to chairs.',
      },
      {
        id: 'pg2-c',
        text: 'Empty corridors were silent tunnels awaiting the midday rush.',
        kind: 'metaphor',
        feedback: 'Renaming corridors as tunnels without human feelings is a metaphor.',
      },
      {
        id: 'pg2-d',
        text: 'The stopwatch ticked as sharply as a cricket in dry grass.',
        kind: 'simile',
        feedback: '"As sharply as" signals a simile.',
      },
    ],
    correctAnswer: 'A strict oak desk watched my racing pen with stern disapproval.',
    explanation:
      'Desks showing stern disapproval and chairs refusing to move are both clear human-only personifications.',
  },
  {
    id: 'pers-gcse-winter-pier',
    level: 'gcse',
    title: 'Twilight Beyond the Pier',
    sourceType: 'GCSE English Language Paper 1 Sample',
    text:
      'Out along dark railings, cruel sea wind gossiped bitterly about vanished summer visitors (pathetic fallacy). Beneath wooden beams, iron bolts clung tightly as barnacles against rising tide. In the harbour mouth, moored trawlers were sleepy sheep bobbing calmly before dusk. Meanwhile, stone steps remembered thousands of muddy seaside boots.',
    personificationPhrases: [
      'cruel sea wind gossiped bitterly about vanished summer visitors',
      'stone steps remembered thousands of muddy seaside boots',
    ],
    clickablePhrases: [
      {
        phrase: 'cruel sea wind gossiped bitterly about vanished summer visitors',
        kind: 'personification',
        feedback: 'Cruel gossiping and bitterness in weather is Pathetic Fallacy (personification)!',
      },
      {
        phrase: 'stone steps remembered thousands of muddy seaside boots',
        kind: 'personification',
        feedback: 'Remembering belongs to human minds — giving memory to stone steps is personification.',
      },
      {
        phrase: 'clung tightly as barnacles',
        kind: 'simile',
        feedback: '"As barnacles" uses "as", forming a simile.',
      },
      {
        phrase: 'moored trawlers were sleepy sheep',
        kind: 'metaphor',
        feedback: 'Calling boats "sleepy sheep" compares objects to animals — metaphor, not human personification.',
      },
    ],
    question: 'Select the 2 personifications (including pathetic fallacy) below:',
    options: [
      {
        id: 'pg3-a',
        text: 'Cruel sea wind gossiped bitterly about vanished summer visitors.',
        kind: 'personification',
        feedback: 'Bitterness and gossiping weather combine pathetic fallacy and personification.',
      },
      {
        id: 'pg3-b',
        text: 'Meanwhile, stone steps remembered thousands of muddy seaside boots.',
        kind: 'personification',
        feedback: 'Remembering past visitors transfers human memory to stone steps.',
      },
      {
        id: 'pg3-c',
        text: 'Moored trawlers were sleepy sheep bobbing in the harbour.',
        kind: 'metaphor',
        feedback: 'Comparing boats to animals directly without "like" or "as" is a metaphor.',
      },
      {
        id: 'pg3-d',
        text: 'Iron bolts clung tightly as barnacles against rising tide.',
        kind: 'simile',
        feedback: '"As barnacles" makes a simile comparison.',
      },
    ],
    correctAnswer: 'Cruel sea wind gossiped bitterly about vanished summer visitors.',
    explanation:
      'Gossiping cruel wind (pathetic fallacy) and steps remembering boots both attribute human emotion/speech/memory to non-human things.',
  },
];

export function getPersonificationExtractsForLevel(
  level: ExamExtractLevelId
): PersonificationExtract[] {
  return PERSONIFICATION_EXTRACTS.filter((e) => e.level === level);
}
