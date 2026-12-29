import {
  METAPHOR_IMAGES,
  METAPHOR_IMAGE_MAP,
  MetaphorImageAsset,
  MetaphorTraitCategory,
  MetaphorPairType,
  pickTwoDistinctImages,
} from './metaphorPairs';

export { METAPHOR_IMAGES, METAPHOR_IMAGE_MAP, pickTwoDistinctImages };
export type { MetaphorImageAsset, MetaphorTraitCategory, MetaphorPairType };

export interface SimileHotspotLink {
  id: 1 | 2 | 3;
  literalA: string;
  simileA: string;
  literalB: string;
  simileB: string;
  dotA: { x: number; y: number };
  dotB: { x: number; y: number };
}

export interface SimilePracticeOption {
  id: string;
  text: string;
  isSimile: boolean;
  feedback: string;
}

export interface SimilePair {
  id: string;
  pairType: MetaphorPairType;
  imageA: string;
  imageB: string;
  traitCategory: MetaphorTraitCategory;
  sharedTrait: string;
  /** True simile sentence explicitly containing "like" or "as" */
  simileSentence: string;
  hotspots: SimileHotspotLink[];
  practiceOptions: [SimilePracticeOption, SimilePracticeOption, SimilePracticeOption];
}

/**
 * 16 alternating smart pairs (Type 1 feature link <-> Type 2 whole-scene link),
 * using the 40 cohesive local illustrations in public/images/metaphor/.
 * Every simile strictly uses "like" or "as" to connect shared qualities.
 */
export const SIMILE_PAIRS: SimilePair[] = [
  // 1. Type 1 — Winding River vs. Slithering Snake
  {
    id: 'sim-river-snake',
    pairType: 'type1',
    imageA: 'winding-river',
    imageB: 'snake',
    traitCategory: 'speed',
    sharedTrait: 'winding path',
    simileSentence: 'The river curved through the green valley like a slithering snake.',
    hotspots: [
      {
        id: 1,
        literalA: 'The winding river',
        simileA: 'The river twists like a slithering snake',
        literalB: 'The slithering snake',
        simileB: 'The snake curves like a winding river',
        dotA: { x: 47, y: 48 },
        dotB: { x: 52, y: 63 },
      },
    ],
    practiceOptions: [
      {
        id: 'srs-1',
        text: 'The blue river wound through the meadow like a long green snake.',
        isSimile: true,
        feedback:
          'Spot on! It uses "like" to compare the river’s winding bends to a slithering snake.',
      },
      {
        id: 'srs-2',
        text: 'The blue river was a green snake sliding silently across the valley.',
        isSimile: false,
        feedback:
          'Look closely — calling the river "a green snake" without "like" or "as" makes it a metaphor, not a simile.',
      },
      {
        id: 'srs-3',
        text: 'The deep river flowed past tall grass and smooth grey stones.',
        isSimile: false,
        feedback:
          'This states literal details without comparing two things using "like" or "as".',
      },
    ],
  },

  // 2. Type 2 — Zoo vs. Classroom
  {
    id: 'sim-zoo-classroom',
    pairType: 'type2',
    imageA: 'zoo',
    imageB: 'classroom',
    traitCategory: 'sound',
    sharedTrait: 'noisy hubbub',
    simileSentence: 'The classroom was as loud and wild as a zoo.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a lively zoo',
        simileA: 'The zoo chatter sounds like a noisy classroom',
        literalB: 'This is a noisy classroom',
        simileB: 'The classroom is as noisy as a zoo',
        dotA: { x: 50, y: 52 },
        dotB: { x: 50, y: 56 },
      },
    ],
    practiceOptions: [
      {
        id: 'szc-1',
        text: 'Before the teacher arrived, the classroom was as chaotic as a zoo.',
        isSimile: true,
        feedback:
          'Correct! "As chaotic as" explicitly uses "as" to compare the room’s noise to a zoo.',
      },
      {
        id: 'szc-2',
        text: 'Before the teacher arrived, the noisy classroom was a wild zoo.',
        isSimile: false,
        feedback:
          'Careful! That omits "like" or "as", turning it into a direct metaphor instead of a simile.',
      },
      {
        id: 'szc-3',
        text: 'Thirty pupils talked at once beside wooden desks and backpacks.',
        isSimile: false,
        feedback:
          'That describes the scene literally without a "like" or "as" comparison.',
      },
    ],
  },

  // 3. Type 1 — Lion vs. Fierce Boxer
  {
    id: 'sim-lion-boxer',
    pairType: 'type1',
    imageA: 'lion',
    imageB: 'boxer',
    traitCategory: 'strength',
    sharedTrait: 'wild mane',
    simileSentence: 'The boxer’s wild hair rose like a lion’s thick mane.',
    hotspots: [
      {
        id: 1,
        literalA: "The lion's thick mane",
        simileA: "The lion's mane bristles like wild boxer hair",
        literalB: "The boxer's wild hair",
        simileB: "The boxer's hair flares like a lion's mane",
        dotA: { x: 46, y: 24 },
        dotB: { x: 50, y: 19 },
      },
    ],
    practiceOptions: [
      {
        id: 'slb-1',
        text: 'The champion’s wild curls bristled like a proud lion’s mane.',
        isSimile: true,
        feedback:
          'Great work! "Like a proud lion’s mane" clearly links the boxer’s hair and the lion using "like".',
      },
      {
        id: 'slb-2',
        text: 'The champion shook his thick lion’s mane inside the boxing ring.',
        isSimile: false,
        feedback:
          'That calls his hair a lion’s mane directly without "like" or "as" — that is a metaphor.',
      },
      {
        id: 'slb-3',
        text: 'The boxer tightened his red gloves and bounced across the mat.',
        isSimile: false,
        feedback:
          'This describes literal movement without comparing his hair to anything.',
      },
    ],
  },

  // 4. Type 2 — Melting Ice Cube vs. Crying Lad
  {
    id: 'sim-ice-tears',
    pairType: 'type2',
    imageA: 'ice-cube',
    imageB: 'crying-person',
    traitCategory: 'emotion',
    sharedTrait: 'falling drops',
    simileSentence: 'Hot tears rolled down his cheeks like ice melting in the sun.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a melting ice cube',
        simileA: 'Drops drip from the ice like slow tears',
        literalB: 'This is a crying lad',
        simileB: 'His tears stream like a melting ice cube',
        dotA: { x: 52, y: 50 },
        dotB: { x: 44, y: 46 },
      },
    ],
    practiceOptions: [
      {
        id: 'sit-1',
        text: 'Cool droplets slid down the ice cube like quiet tears on a cheek.',
        isSimile: true,
        feedback:
          'Spot on! Using "like quiet tears" compares the melting drops to crying clearly.',
      },
      {
        id: 'sit-2',
        text: 'The lonely ice cube wept sorrowful tears across the sunlit tray.',
        isSimile: false,
        feedback:
          'Without "like" or "as", giving the ice human weeping is personification / metaphor, not a simile.',
      },
      {
        id: 'sit-3',
        text: 'Warm afternoon sunbeams turned the frozen block into clear water.',
        isSimile: false,
        feedback:
          'This explains melting literally with no comparison word.',
      },
    ],
  },

  // 5. Type 1 — Oak Tree vs. Standing Man
  {
    id: 'sim-tree-man',
    pairType: 'type1',
    imageA: 'oak-tree',
    imageB: 'outstretched-man',
    traitCategory: 'strength',
    sharedTrait: 'outstretched reach',
    simileSentence: 'He stretched his arms out wide like an oak tree’s branches.',
    hotspots: [
      {
        id: 1,
        literalA: "The tree's spreading branches",
        simileA: "The tree's branches reach wide like open arms",
        literalB: "The man's outstretched arms",
        simileB: "The man's arms stretch like spreading oak branches",
        dotA: { x: 35, y: 34 },
        dotB: { x: 28, y: 37 },
      },
    ],
    practiceOptions: [
      {
        id: 'stm-1',
        text: 'The hiker stood tall with arms spread wide like oak branches.',
        isSimile: true,
        feedback:
          'Yes! "Like oak branches" uses "like" to show how wide and sturdy his arms looked.',
      },
      {
        id: 'stm-2',
        text: 'The old oak lifted its wooden arms toward the bright clouds.',
        isSimile: false,
        feedback:
          'Calling branches "wooden arms" without "like" or "as" is a metaphor/personification, not a simile.',
      },
      {
        id: 'stm-3',
        text: 'He stood still in the field holding both hands out to his sides.',
        isSimile: false,
        feedback:
          'That describes his posture literally without comparing it to a tree.',
      },
    ],
  },

  // 6. Type 2 — Campfire vs. Angry Woman
  {
    id: 'sim-fire-woman',
    pairType: 'type2',
    imageA: 'campfire',
    imageB: 'angry-woman',
    traitCategory: 'emotion',
    sharedTrait: 'fiery temper',
    simileSentence: 'Her temper flared up as fiercely as a blazing campfire.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a roaring campfire',
        simileA: 'The fire snaps as fiercely as an angry shout',
        literalB: 'This is an angry woman',
        simileB: 'Her anger blazes like a roaring fire',
        dotA: { x: 50, y: 45 },
        dotB: { x: 50, y: 46 },
      },
    ],
    practiceOptions: [
      {
        id: 'sfw-1',
        text: 'Her sudden anger burned as hot as a crackling campfire.',
        isSimile: true,
        feedback:
          'Correct! "As hot as" uses "as" to connect her fierce anger to a blazing fire.',
      },
      {
        id: 'sfw-2',
        text: 'The furious woman became a raging bonfire in the hallway.',
        isSimile: false,
        feedback:
          'Saying she "became a raging bonfire" omits "like" or "as", making it a metaphor.',
      },
      {
        id: 'sfw-3',
        text: 'She raised her voice when she discovered the broken cup.',
        isSimile: false,
        feedback:
          'This describes her reaction literally without any fire comparison.',
      },
    ],
  },

  // 7. Type 1 — Dark Storm Cloud vs. Scowling Boy
  {
    id: 'sim-cloud-scowl',
    pairType: 'type1',
    imageA: 'storm-cloud',
    imageB: 'scowling-boy',
    traitCategory: 'emotion',
    sharedTrait: 'gloomy shadow',
    simileSentence: 'His dark eyebrows lowered like heavy storm clouds before rain.',
    hotspots: [
      {
        id: 1,
        literalA: 'The dark storm cloud',
        simileA: 'The storm cloud looms like a heavy frown',
        literalB: "The boy's furrowed eyebrows",
        simileB: "The boy's brows gather like dark storm clouds",
        dotA: { x: 49, y: 34 },
        dotB: { x: 50, y: 35 },
      },
    ],
    practiceOptions: [
      {
        id: 'scs-1',
        text: 'The boy’s scowling brow was as dark as a rain cloud.',
        isSimile: true,
        feedback:
          'Spot on! "As dark as a rain cloud" compares his frown using "as".',
      },
      {
        id: 'scs-2',
        text: 'A black thundercloud settled across the boy’s grumpy forehead.',
        isSimile: false,
        feedback:
          'That swaps his frown straight for a thundercloud without "like" or "as" — that is a metaphor.',
      },
      {
        id: 'scs-3',
        text: 'The boy crossed his arms and frowned at the muddy floor.',
        isSimile: false,
        feedback:
          'This states literal body language with no weather comparison.',
      },
    ],
  },

  // 8. Type 2 — Busy Beehive vs. Crowded Kitchen
  {
    id: 'sim-beehive-kitchen',
    pairType: 'type2',
    imageA: 'beehive',
    imageB: 'crowded-kitchen',
    traitCategory: 'sound',
    sharedTrait: 'humming bustle',
    simileSentence: 'The kitchen hummed with bustling chefs like a busy beehive.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a busy beehive',
        simileA: 'The bees buzz together like chefs at dinner rush',
        literalB: 'This is a crowded kitchen',
        simileB: 'The kitchen bustles like a swarming beehive',
        dotA: { x: 50, y: 50 },
        dotB: { x: 50, y: 52 },
      },
    ],
    practiceOptions: [
      {
        id: 'sbk-1',
        text: 'Chefs darted between steaming pans like bees around a hive.',
        isSimile: true,
        feedback:
          'Exactly right! "Like bees around a hive" paints a busy comparison using "like".',
      },
      {
        id: 'sbk-2',
        text: 'At seven o’clock, the restaurant kitchen was a golden beehive.',
        isSimile: false,
        feedback:
          'Calling the kitchen a beehive directly without "like" or "as" is a metaphor.',
      },
      {
        id: 'sbk-3',
        text: 'Six cooks stirred soup and chopped vegetables beside the oven.',
        isSimile: false,
        feedback:
          'This is a literal description of cooking without a simile.',
      },
    ],
  },

  // 9. Type 1 — Horse vs. Young Girl
  {
    id: 'sim-horse-girl',
    pairType: 'type1',
    imageA: 'horse',
    imageB: 'girl',
    traitCategory: 'strength',
    sharedTrait: 'braided hair & stride',
    simileSentence: 'The girl’s golden braids streamed behind her like a horse’s flowing mane.',
    hotspots: [
      {
        id: 1,
        literalA: "The horse's flowing mane",
        simileA: "The horse's mane shines like braided ribbons",
        literalB: "The girl's braided hair",
        simileB: "The girl's braids swing like a horse's mane",
        dotA: { x: 35, y: 28 },
        dotB: { x: 34, y: 34 },
      },
      {
        id: 2,
        literalA: "The horse's sturdy hooves",
        simileA: 'The hooves drum the turf like dancing feet',
        literalB: "The girl's running feet",
        simileB: 'She bounded across the grass as swiftly as a foal',
        dotA: { x: 56, y: 80 },
        dotB: { x: 52, y: 82 },
      },
    ],
    practiceOptions: [
      {
        id: 'shg-1',
        text: 'Her long braids streamed in the breeze like a chestnut horse’s mane.',
        isSimile: true,
        feedback:
          'Spot on! "Like a chestnut horse’s mane" clearly compares her hair using "like".',
      },
      {
        id: 'shg-2',
        text: 'She tossed her golden mane and galloped toward the wooden gate.',
        isSimile: false,
        feedback:
          'Look again — calling her hair a "mane" without "like" or "as" is a metaphor.',
      },
      {
        id: 'shg-3',
        text: 'The girl wore blue sneakers while walking near the sunlit meadow.',
        isSimile: false,
        feedback:
          'That states literal clothing and location with no simile.',
      },
    ],
  },

  // 10. Type 2 — Tortoise vs. Tired Hiker
  {
    id: 'sim-tortoise-hiker',
    pairType: 'type2',
    imageA: 'tortoise',
    imageB: 'slow-hiker',
    traitCategory: 'speed',
    sharedTrait: 'steady crawl',
    simileSentence: 'With a heavy backpack, the tired hiker climbed as slowly as a tortoise.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a creeping tortoise',
        simileA: 'The tortoise plods patiently like a climbing hiker',
        literalB: 'This is a slow hiker',
        simileB: 'The hiker creeps up the hill like a tortoise',
        dotA: { x: 50, y: 55 },
        dotB: { x: 52, y: 54 },
      },
    ],
    practiceOptions: [
      {
        id: 'sth-1',
        text: 'Up the steep ridge, the exhausted walker crept as slowly as a tortoise.',
        isSimile: true,
        feedback:
          'Great catch! "As slowly as a tortoise" uses "as" to compare their pace.',
      },
      {
        id: 'sth-2',
        text: 'The exhausted walker was a mossy tortoise inching up the trail.',
        isSimile: false,
        feedback:
          'Saying he "was a mossy tortoise" without "like" or "as" makes a metaphor.',
      },
      {
        id: 'sth-3',
        text: 'The hiker paused midway up the hill to catch his breath.',
        isSimile: false,
        feedback:
          'This describes the climb literally without a comparison.',
      },
    ],
  },

  // 11. Type 1 — Cheetah vs. Racing Car
  {
    id: 'sim-cheetah-racecar',
    pairType: 'type1',
    imageA: 'cheetah',
    imageB: 'race-car',
    traitCategory: 'speed',
    sharedTrait: 'blistering dash',
    simileSentence: 'The sleek racing car shot past the grandstand like a sprinting cheetah.',
    hotspots: [
      {
        id: 1,
        literalA: "The cheetah's fast sprint",
        simileA: 'The cheetah blurs across the grass like a race car',
        literalB: "The racing car's sudden burst",
        simileB: 'The race car bolts forward as fast as a cheetah',
        dotA: { x: 54, y: 48 },
        dotB: { x: 52, y: 56 },
      },
    ],
    practiceOptions: [
      {
        id: 'scr-1',
        text: 'The purple race car shot down the straight like a lunging cheetah.',
        isSimile: true,
        feedback:
          'Brilliant! Using "like a lunging cheetah" connects their speed directly.',
      },
      {
        id: 'scr-2',
        text: 'The purple race car was a golden cheetah tearing down the track.',
        isSimile: false,
        feedback:
          'Calling the car a cheetah without "like" or "as" turns it into a metaphor.',
      },
      {
        id: 'scr-3',
        text: 'Drivers steered carefully around three tight corners before the finish.',
        isSimile: false,
        feedback:
          'This reports literal racing action with no simile.',
      },
    ],
  },

  // 12. Type 2 — City Car vs. Screaming Writer
  {
    id: 'sim-car-writer',
    pairType: 'type2',
    imageA: 'car',
    imageB: 'angry-writer',
    traitCategory: 'sound',
    sharedTrait: 'piercing screech',
    simileSentence: 'His pencil scratched across the page like car tyres screeching on tarmac.',
    hotspots: [
      {
        id: 1,
        literalA: "The car's loud tyre screech",
        simileA: 'The car brakes squeal like a sharp scream',
        literalB: "The writer's furious shout",
        simileB: 'His angry shout rang out like screeching tyres',
        dotA: { x: 48, y: 66 },
        dotB: { x: 46, y: 38 },
      },
    ],
    practiceOptions: [
      {
        id: 'scw-1',
        text: 'The pencil tip shrieked across the paper like skidding car tyres.',
        isSimile: true,
        feedback:
          'Yes! "Like skidding car tyres" links the harsh sound using "like".',
      },
      {
        id: 'scw-2',
        text: 'The frustrated writer became a screeching red sports car at his desk.',
        isSimile: false,
        feedback:
          'Saying he "became a screeching red sports car" skips "like" or "as" — that is a metaphor.',
      },
      {
        id: 'scw-3',
        text: 'He pressed his pencil firmly while redrafting the ending.',
        isSimile: false,
        feedback:
          'This describes writing literally with no comparison.',
      },
    ],
  },

  // 13. Type 1 — Candle vs. Bright Idea
  {
    id: 'sim-candle-idea',
    pairType: 'type1',
    imageA: 'candle',
    imageB: 'idea-spark',
    traitCategory: 'light',
    sharedTrait: 'glowing spark',
    simileSentence: 'A clever new idea glowed in her mind like a warm candle in the dark.',
    hotspots: [
      {
        id: 1,
        literalA: "The candle's warm flame",
        simileA: 'The flame glows softly like a hopeful idea',
        literalB: "The lightbulb's sudden spark",
        simileB: 'The bright idea shone like a lit candle',
        dotA: { x: 50, y: 34 },
        dotB: { x: 50, y: 42 },
      },
    ],
    practiceOptions: [
      {
        id: 'sci-1',
        text: 'Her sudden plan glowed as brightly as a candle on a dark shelf.',
        isSimile: true,
        feedback:
          'Spot on! "As brightly as a candle" uses "as" to illuminate the idea.',
      },
      {
        id: 'sci-2',
        text: 'Her sudden plan was a warm wax candle lighting up the problem.',
        isSimile: false,
        feedback:
          'Calling the plan a candle without "like" or "as" creates a metaphor, not a simile.',
      },
      {
        id: 'sci-3',
        text: 'She lit a tall cream candle when the evening lights went out.',
        isSimile: false,
        feedback:
          'This describes lighting a real candle literally.',
      },
    ],
  },

  // 14. Type 2 — Crumbling Wall vs. Tired Runner
  {
    id: 'sim-wall-runner',
    pairType: 'type2',
    imageA: 'crumbling-wall',
    imageB: 'tired-runner',
    traitCategory: 'strength',
    sharedTrait: 'weakened collapse',
    simileSentence: 'At the finish line, the drained runner slumped like a crumbling brick wall.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a crumbling wall',
        simileA: 'The cracked wall leans like an exhausted runner',
        literalB: 'This is a tired runner',
        simileB: 'His strength gave way like an old crumbling wall',
        dotA: { x: 50, y: 52 },
        dotB: { x: 52, y: 56 },
      },
    ],
    practiceOptions: [
      {
        id: 'swr-1',
        text: 'After ten miles, the tired athlete felt as shaky as a crumbling wall.',
        isSimile: true,
        feedback:
          'Correct! "As shaky as a crumbling wall" connects exhaustion and cracked bricks with "as".',
      },
      {
        id: 'swr-2',
        text: 'At the finish tape, the exhausted runner was a crumbling brick wall.',
        isSimile: false,
        feedback:
          'Without "like" or "as", saying he "was a crumbling brick wall" is a metaphor.',
      },
      {
        id: 'swr-3',
        text: 'He bent over to catch his breath after crossing the white finish line.',
        isSimile: false,
        feedback:
          'That describes how he rested literally with no comparison.',
      },
    ],
  },

  // 15. Type 1 — Ticking Clock vs. Beating Heart
  {
    id: 'sim-clock-heart',
    pairType: 'type1',
    imageA: 'clock',
    imageB: 'feelings-boy',
    traitCategory: 'sound',
    sharedTrait: 'steady beat',
    simileSentence: 'Before going onstage, her heart pounded like a loud ticking clock.',
    hotspots: [
      {
        id: 1,
        literalA: "The clock's ticking hand",
        simileA: 'The clock ticks steadily like a beating heart',
        literalB: 'His beating chest',
        simileB: 'His anxious heart beat like a fast wall clock',
        dotA: { x: 50, y: 50 },
        dotB: { x: 48, y: 54 },
      },
    ],
    practiceOptions: [
      {
        id: 'sch-1',
        text: 'Waiting backstage, his heart drummed as steadily as a ticking clock.',
        isSimile: true,
        feedback:
          'Great work! "As steadily as a ticking clock" connects rhythm using "as".',
      },
      {
        id: 'sch-2',
        text: 'Inside his chest, his nervous heart was a noisy brass wall clock.',
        isSimile: false,
        feedback:
          'Calling his heart a clock without "like" or "as" is a metaphor, not a simile.',
      },
      {
        id: 'sch-3',
        text: 'He checked the round wall clock twice while waiting for four o’clock.',
        isSimile: false,
        feedback:
          'This describes checking the time literally.',
      },
    ],
  },

  // 16. Type 2 — Lighthouse vs. Sunflower
  {
    id: 'sim-lighthouse-sunflower',
    pairType: 'type2',
    imageA: 'lighthouse',
    imageB: 'sunflower',
    traitCategory: 'light',
    sharedTrait: 'golden beam',
    simileSentence: 'The lighthouse shone across the dark harbour like a giant golden sunflower.',
    hotspots: [
      {
        id: 1,
        literalA: 'This is a shining lighthouse',
        simileA: 'Its golden lamp beams like a bright sunflower',
        literalB: 'This is a bright sunflower',
        simileB: 'The sunflower glows in the field like a lighthouse beacon',
        dotA: { x: 50, y: 28 },
        dotB: { x: 50, y: 38 },
      },
    ],
    practiceOptions: [
      {
        id: 'sls-1',
        text: 'The tall sunflower glowed across the garden like a shining lighthouse.',
        isSimile: true,
        feedback:
          'Yes! "Like a shining lighthouse" uses "like" to celebrate bright golden light.',
      },
      {
        id: 'sls-2',
        text: 'The tall yellow sunflower was a friendly lighthouse by the fence.',
        isSimile: false,
        feedback:
          'Without "like" or "as", saying the flower "was a friendly lighthouse" makes a metaphor.',
      },
      {
        id: 'sls-3',
        text: 'Sunflowers leaned gently toward the morning sunlight along the path.',
        isSimile: false,
        feedback:
          'This states a real detail about plants with no simile.',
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
 * Smart alternating random pairing for Simile Stage 1:
 * Alternates Type 1 -> Type 2 -> Type 1 -> Type 2 -> Type 1 across 5 distinct pairs
 * spanning sound, speed, light, emotion, and strength.
 */
export function selectSimileSessionPairs(): SimilePair[] {
  const pattern: MetaphorPairType[] = ['type1', 'type2', 'type1', 'type2', 'type1'];
  const usedIds = new Set<string>();
  const usedTraits = new Set<string>();
  const usedCategories = new Set<MetaphorTraitCategory>();
  const picked: SimilePair[] = [];

  for (const desiredType of pattern) {
    const strict = shuffleArray(
      SIMILE_PAIRS.filter(
        (p) =>
          p.pairType === desiredType &&
          !usedIds.has(p.id) &&
          !usedTraits.has(p.sharedTrait) &&
          !usedCategories.has(p.traitCategory)
      )
    );
    const fallback = shuffleArray(
      SIMILE_PAIRS.filter(
        (p) =>
          p.pairType === desiredType &&
          !usedIds.has(p.id) &&
          !usedTraits.has(p.sharedTrait)
      )
    );
    const choice = strict[0] ?? fallback[0];
    if (choice) {
      usedIds.add(choice.id);
      usedTraits.add(choice.sharedTrait);
      usedCategories.add(choice.traitCategory);
      picked.push(choice);
    }
  }

  return picked;
}

export function selectSimileStage2PracticePair(excludePairIds: string[]): SimilePair {
  const excluded = new Set(excludePairIds);
  const pool = shuffleArray(SIMILE_PAIRS.filter((p) => !excluded.has(p.id)));
  return pool[0] ?? shuffleArray(SIMILE_PAIRS)[0];
}

export interface SimileValidationResult {
  valid: boolean;
  message: string;
}

/**
 * Validates Stage 3 user-written simile:
 * - Must connect two distinct images
 * - Must be a meaningful sentence (>= 4 words)
 * - MUST explicitly contain "like" or "as ... as" / "as a/an/the"
 */
export function validateUserSimile(
  rawSentence: string,
  imageA: MetaphorImageAsset | null,
  imageB: MetaphorImageAsset | null
): SimileValidationResult {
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
      message: `Write a full sentence comparing ${imageA.label} and ${imageB.label} using "like" or "as" (for example: "The ${imageA.label.toLowerCase()} moved like a ${imageB.label.toLowerCase()}").`,
    };
  }

  const hasLikeComparison = /\blike\b/i.test(trimmed);
  const hasAsComparison = /\bas\s+[\w'-]+\s+as\b|\bas\s+(?:a|an|the)\b/i.test(trimmed);

  if (!hasLikeComparison && !hasAsComparison) {
    if (/\bis\b|\bwas\b|\bare\b|\bwere\b/i.test(trimmed)) {
      return {
        valid: false,
        message:
          'Not quite — saying one thing IS another without "like" or "as" makes a metaphor! Add "like" or "as ... as" to turn it into a true simile.',
      };
    }
    return {
      valid: false,
      message:
        'Almost there! To be sure your comparison is a simile, include the connecting word "like" (e.g. "... like a ...") or "as ... as".',
    };
  }

  const connectorUsed = hasLikeComparison ? '"like"' : '"as"';
  return {
    valid: true,
    message: `Brilliant simile! You clearly connected ${imageA.label} and ${imageB.label} using ${connectorUsed}.`,
  };
}
