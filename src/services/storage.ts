import { DictogramProgress, MasteryStatus, SpellMode } from '../types';
import { TOPICS } from '../data/navigation';

const PROGRESS_KEY = 'dictogram_progress_v1';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildDefaultTopicStatus(): Record<string, MasteryStatus> {
  const map: Record<string, MasteryStatus> = {};
  for (const topic of TOPICS) {
    map[topic.id] = topic.defaultStatus;
  }
  return map;
}

export function getDefaultProgress(): DictogramProgress {
  return {
    streakDays: 0,
    lastVisitDate: todayIso(),
    savedWords: ['serene'],
    recentWords: ['corpulent', 'serene', 'vivid'],
    seenWords: ['corpulent', 'serene', 'vivid'],
    practisedWords: [],
    masteredSpellingWords: [],
    spellingGamesPlayed: 0,
    topicStatus: buildDefaultTopicStatus(),
    lastVisitedPath: '/dictoscope?q=corpulent',
    lastVisitedLabel: 'Dictoscope — corpulent',
  };
}

export function loadProgress(): DictogramProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) {
      const initial = getDefaultProgress();
      saveProgress(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<DictogramProgress>;
    const today = todayIso();

    const merged: DictogramProgress = {
      ...getDefaultProgress(),
      ...parsed,
      streakDays: parsed.streakDays ?? 0,
      lastVisitDate: today,
      masteredSpellingWords: parsed.masteredSpellingWords ?? [],
      spellingGamesPlayed: parsed.spellingGamesPlayed ?? 0,
      recentWords:
        parsed.recentWords && parsed.recentWords.length > 0
          ? parsed.recentWords
          : ['corpulent', 'serene', 'vivid'],
      topicStatus: {
        ...buildDefaultTopicStatus(),
        ...(parsed.topicStatus ?? {}),
      },
    };
    saveProgress(merged);
    return merged;
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(progress: DictogramProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function recordWordSeen(word: string): DictogramProgress {
  const clean = word.trim().toLowerCase();
  const p = loadProgress();
  if (!clean) return p;

  const recent = [clean, ...p.recentWords.filter((w) => w !== clean)].slice(0, 8);
  const seen = p.seenWords.includes(clean) ? p.seenWords : [...p.seenWords, clean];

  const updated: DictogramProgress = {
    ...p,
    recentWords: recent,
    seenWords: seen,
    lastVisitedPath: `/dictoscope?q=${encodeURIComponent(clean)}`,
    lastVisitedLabel: `Dictoscope — ${clean}`,
  };
  saveProgress(updated);
  return updated;
}

export function toggleSavedWord(word: string): { progress: DictogramProgress; saved: boolean } {
  const clean = word.trim().toLowerCase();
  const p = loadProgress();
  const exists = p.savedWords.includes(clean);
  const savedWords = exists
    ? p.savedWords.filter((w) => w !== clean)
    : [clean, ...p.savedWords];

  const updated: DictogramProgress = { ...p, savedWords };
  saveProgress(updated);
  return { progress: updated, saved: !exists };
}

export function recordSentencePractised(word: string): DictogramProgress {
  const clean = word.trim().toLowerCase();
  const p = loadProgress();
  const practisedWords = p.practisedWords.includes(clean)
    ? p.practisedWords
    : [...p.practisedWords, clean];
  const updated: DictogramProgress = { ...p, practisedWords };
  saveProgress(updated);
  return updated;
}

export function markTopicSeen(topicId: string, label: string, path: string): DictogramProgress {
  const p = loadProgress();
  const current = p.topicStatus[topicId];
  const nextStatus: MasteryStatus =
    !current || current === 'Not started' ? 'Seen' : current;

  const updated: DictogramProgress = {
    ...p,
    topicStatus: {
      ...p.topicStatus,
      [topicId]: nextStatus,
    },
    lastVisitedPath: path,
    lastVisitedLabel: label,
  };
  saveProgress(updated);
  return updated;
}

export function updateTopicStatus(
  topicId: string,
  status: MasteryStatus,
  label?: string,
  path?: string
): DictogramProgress {
  const p = loadProgress();
  const rank: Record<MasteryStatus, number> = {
    'Not started': 0,
    Seen: 1,
    Practising: 2,
    Mastered: 3,
  };
  const current = p.topicStatus[topicId] ?? 'Not started';
  const nextStatus = rank[status] >= rank[current] ? status : current;

  const updated: DictogramProgress = {
    ...p,
    topicStatus: {
      ...p.topicStatus,
      [topicId]: nextStatus,
    },
    ...(path ? { lastVisitedPath: path } : {}),
    ...(label ? { lastVisitedLabel: label } : {}),
  };
  saveProgress(updated);
  return updated;
}

export function recordSpellingGameStart(
  levelId: string,
  levelTitle: string,
  mode: SpellMode
): DictogramProgress {
  const p = loadProgress();
  const current = p.topicStatus['spelling-bee'];
  const nextStatus: MasteryStatus =
    !current || current === 'Not started' ? 'Seen' : current;

  const updated: DictogramProgress = {
    ...p,
    lastSpellingLevelId: levelId,
    lastSpellingMode: mode,
    topicStatus: {
      ...p.topicStatus,
      'spelling-bee': nextStatus,
    },
    lastVisitedPath: '/spelling-bee',
    lastVisitedLabel: `Spelling Bee — ${levelTitle}`,
  };
  saveProgress(updated);
  return updated;
}

/**
 * Updates Spelling Bee mastery, mastered word bank, and daily streak.
 * Streak increases ONLY after finishing one full 10-round game.
 */
export function recordSpellingGameComplete(params: {
  levelId: string;
  levelTitle: string;
  mode: SpellMode;
  score: number;
  correctWords: string[];
}): DictogramProgress {
  const p = loadProgress();
  const today = todayIso();

  // Increment streak only once per day after finishing a full game
  let nextStreak = p.streakDays;
  let lastStreakGameDate = p.lastStreakGameDate;
  if (lastStreakGameDate !== today) {
    if (lastStreakGameDate) {
      const prev = new Date(lastStreakGameDate).getTime();
      const now = new Date(today).getTime();
      const diffDays = Math.round((now - prev) / (1000 * 60 * 60 * 24));
      nextStreak = diffDays === 1 ? p.streakDays + 1 : 1;
    } else {
      nextStreak = Math.max(1, p.streakDays + 1);
    }
    lastStreakGameDate = today;
  }

  // Merge uniquely mastered words
  const masteredSet = new Set(p.masteredSpellingWords);
  for (const w of params.correctWords) {
    masteredSet.add(w.trim().toLowerCase());
  }

  // Topic status: Mastered (>= 8/10), else Practising (played but not mastered)
  const prevStatus = p.topicStatus['spelling-bee'];
  const nextStatus: MasteryStatus =
    params.score >= 8
      ? 'Mastered'
      : prevStatus === 'Mastered'
        ? 'Mastered'
        : 'Practising';

  const updated: DictogramProgress = {
    ...p,
    streakDays: nextStreak,
    lastStreakGameDate,
    masteredSpellingWords: Array.from(masteredSet),
    spellingGamesPlayed: p.spellingGamesPlayed + 1,
    lastSpellingLevelId: params.levelId,
    lastSpellingMode: params.mode,
    topicStatus: {
      ...p.topicStatus,
      'spelling-bee': nextStatus,
    },
    lastVisitedPath: '/spelling-bee',
    lastVisitedLabel: `Spelling Bee — ${params.levelTitle}`,
  };
  saveProgress(updated);
  return updated;
}
