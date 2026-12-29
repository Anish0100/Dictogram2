// To add a real paper, convert PDFs offline to JSON first, then add an entry to practiceIndex.ts (or enable author import). Source folder ref: C:\Users\user\Documents\Checkpoint

/**
 * Author/dev folder import modal gate.
 * Keep false in production so regular learners never see raw file/folder import UI.
 */
export const ENABLE_AUTHOR_IMPORT = false;

export interface PracticeCatalogEntry {
  id: string;
  paper: 1 | 2;
  stage: string;
  year: number;
  monthLabel: string;
  title: string;
  jsonUrl: string;
}

export const PRACTICE_CATALOG_ENTRIES: PracticeCatalogEntry[] = [
  {
    id: 'checkpoint-stage7-april-2020-p1',
    paper: 1,
    stage: 'Stage 7',
    year: 2020,
    monthLabel: 'April 2020',
    title: 'The Salt-Marsh Observatory (Non-Fiction)',
    jsonUrl: '/practice/checkpoint/stage7-april-2020-p1.json',
  },
  {
    id: 'checkpoint-stage7-october-2020-p1',
    paper: 1,
    stage: 'Stage 7',
    year: 2020,
    monthLabel: 'October 2020',
    title: 'The Clockmaker’s Workshop (Non-Fiction)',
    jsonUrl: '/practice/checkpoint/stage7-october-2020-p1.json',
  },
  {
    id: 'checkpoint-stage7-2022-p1',
    paper: 1,
    stage: 'Stage 7',
    year: 2022,
    monthLabel: '2022',
    title: "Great movie – 'City Lights' & Fame again (Non-Fiction)",
    jsonUrl: '/practice/checkpoint/stage7-2022-p1.json',
  },
  {
    id: 'checkpoint-stage7-2023-p2',
    paper: 2,
    stage: 'Stage 7',
    year: 2023,
    monthLabel: '2023',
    title: 'Gullstruck Island by Frances Hardinge (Fiction)',
    jsonUrl: '/practice/checkpoint/stage7-2023-p2.json',
  },
];
