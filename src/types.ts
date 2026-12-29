export type MasteryStatus = 'Not started' | 'Seen' | 'Practising' | 'Mastered';

export type WordCategory =
  | 'character'
  | 'nature'
  | 'light'
  | 'emotion'
  | 'mind'
  | 'motion'
  | 'sound'
  | 'structure'
  | 'conflict'
  | 'treasure';

export interface WordEntry {
  word: string;
  wordClass: string;
  meaning: string;
  example: string;
  realWritingTip: string;
  pronunciation: string;
  synonyms: string[];
  category: WordCategory;
  etymology?: string;
  aliases?: string[];
  visualPromptNote?: string;
}

export interface SubMenuItem {
  label: string;
  path: string;
  slug: string;
  summary: string;
}

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: string;
  subItems?: SubMenuItem[];
}

export interface TopicMeta {
  id: string;
  title: string;
  path: string;
  icon: string;
  thumbnailSrc: string;
  thumbnailAlt: string;
  oneLine: string;
  defaultStatus: MasteryStatus;
  learnPreview: string[];
  tryPreview: string;
  reviewPreview: string;
}

export interface CachedIllustration {
  word: string;
  url: string;
  source: 'studio' | 'cached' | 'generated';
  cachedAt: string;
}

export type SpellMode = 'type' | 'say';

export interface SpellingWordItem {
  word: string;
  meaning: string;
  wordClass: string;
  etymology?: string;
  memoryTip: string;
}

export interface SpellingLevel {
  id: string;
  title: string;
  group: 'core' | 'origin';
  difficulty: 'Easy' | 'Medium' | 'Challenging' | 'Expert';
  oneLine: string;
  previewLine: string;
  previewWords: [string, string, string];
  words: SpellingWordItem[];
}

export interface SpellingAttempt {
  item: SpellingWordItem;
  userAnswer: string;
  correct: boolean;
  timedOut: boolean;
  mode: SpellMode;
  feedbackTitle: string;
  feedbackDetail: string;
}

export interface DictogramProgress {
  streakDays: number;
  lastVisitDate: string;
  lastStreakGameDate?: string;
  savedWords: string[];
  recentWords: string[];
  seenWords: string[];
  practisedWords: string[];
  masteredSpellingWords: string[];
  spellingGamesPlayed: number;
  lastSpellingLevelId?: string;
  lastSpellingMode?: SpellMode;
  topicStatus: Record<string, MasteryStatus>;
  lastVisitedPath: string;
  lastVisitedLabel: string;
}
