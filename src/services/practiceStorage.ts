import {
  FeedbackTiming,
  PracticeAttemptState,
  PracticeQuestion,
  StoredQuestionAnswer,
  TheoryDraftState,
} from '../data/practiceSchema';

const ATTEMPTS_STORAGE_KEY = 'dictogram_practice_attempts_v1';

export const DEFAULT_SELF_CHECK_PROMPTS: string[] = [
  'Did you answer every part of the question clearly in your own words?',
  'Did you include specific details or short quotes from the Insert?',
  'Did you explain what the writer’s words suggest or show?',
];

export const READING_TIMER_SECONDS = 40 * 60;

function createFreshAttempt(paperId: string): PracticeAttemptState {
  return {
    version: 1,
    paperId,
    feedbackTiming: 'immediate',
    timingChosen: false,
    timedMode: false,
    timerChosen: false,
    remainingSeconds: READING_TIMER_SECONDS,
    elapsedSeconds: 0,
    currentPage: 0,
    activeQuestionNumber: 1,
    answers: {},
    checkedQuestionNumbers: [],
    theoryDrafts: {},
    studentUnderlines: [],
    completed: false,
    fontSizeScale: 'md',
    updatedAt: new Date().toISOString(),
  };
}

function readAllAttempts(): Record<string, PracticeAttemptState> {
  try {
    const raw = localStorage.getItem(ATTEMPTS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, PracticeAttemptState>;
  } catch {
    return {};
  }
}

function writeAllAttempts(map: Record<string, PracticeAttemptState>): void {
  try {
    localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadPracticeAttempt(paperId: string): PracticeAttemptState {
  const all = readAllAttempts();
  const existing = all[paperId];
  if (!existing || existing.version !== 1) {
    const fresh = createFreshAttempt(paperId);
    all[paperId] = fresh;
    writeAllAttempts(all);
    return fresh;
  }
  const rawTiming = existing.feedbackTiming as string;
  const normalizedTiming: FeedbackTiming =
    rawTiming === 'at_end' ? 'at_end' : 'immediate';
  return {
    ...existing,
    feedbackTiming: normalizedTiming,
    timedMode: existing.timedMode ?? false,
    timerChosen: existing.timerChosen ?? existing.timingChosen,
    remainingSeconds:
      typeof existing.remainingSeconds === 'number'
        ? existing.remainingSeconds
        : READING_TIMER_SECONDS,
    elapsedSeconds:
      typeof existing.elapsedSeconds === 'number'
        ? existing.elapsedSeconds
        : existing.timedMode
          ? Math.max(0, READING_TIMER_SECONDS - (existing.remainingSeconds ?? READING_TIMER_SECONDS))
          : 0,
    studentUnderlines: existing.studentUnderlines ?? [],
  };
}

export function savePracticeAttempt(attempt: PracticeAttemptState): PracticeAttemptState {
  const updated: PracticeAttemptState = {
    ...attempt,
    updatedAt: new Date().toISOString(),
  };
  const all = readAllAttempts();
  all[attempt.paperId] = updated;
  writeAllAttempts(all);
  return updated;
}

export function resetPracticeAttempt(paperId: string): PracticeAttemptState {
  const fresh = createFreshAttempt(paperId);
  const all = readAllAttempts();
  all[paperId] = fresh;
  writeAllAttempts(all);
  return fresh;
}

export function getAllAttemptSummaries(): Record<string, PracticeAttemptState> {
  return readAllAttempts();
}

export function setFeedbackTimingOnAttempt(
  attempt: PracticeAttemptState,
  timing: FeedbackTiming
): PracticeAttemptState {
  return savePracticeAttempt({
    ...attempt,
    feedbackTiming: timing,
    timingChosen: true,
  });
}

export function saveTheoryDraftOnAttempt(
  attempt: PracticeAttemptState,
  questionNumber: number,
  draft: Partial<TheoryDraftState>
): PracticeAttemptState {
  const existing = attempt.theoryDrafts[questionNumber] ?? {
    draftText: '',
    checkedItems: [],
    updatedAt: new Date().toISOString(),
  };
  return savePracticeAttempt({
    ...attempt,
    theoryDrafts: {
      ...attempt.theoryDrafts,
      [questionNumber]: {
        draftText: draft.draftText ?? existing.draftText,
        checkedItems: draft.checkedItems ?? existing.checkedItems,
        updatedAt: new Date().toISOString(),
      },
    },
  });
}

export function normalizeTextAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\.{2,}|…/g, ' ')
    .replace(/[.,!?;:'"’“”\-–—()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeWords(raw: string): string[] {
  const norm = normalizeTextAnswer(raw);
  return norm ? norm.split(' ').filter(Boolean) : [];
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function wordsFuzzyEqual(a: string, b: string): boolean {
  if (a === b) return true;
  const maxLen = Math.max(a.length, b.length);
  const minLen = Math.min(a.length, b.length);
  if (minLen <= 2) return a === b;
  const allowed = maxLen <= 4 ? 1 : maxLen <= 7 ? 1 : 2;
  // Allow common spelling slips like 'dried' vs 'dry' or 'snuggling' vs 'snuffling'
  if (levenshtein(a, b) <= allowed) return true;
  if ((a === 'dry' && b === 'dried') || (a === 'dried' && b === 'dry')) return true;
  return false;
}

function isContiguousWindowFuzzyMatch(
  haystack: string[],
  needle: string[]
): boolean {
  if (needle.length === 0 || haystack.length < needle.length) return false;
  for (let start = 0; start <= haystack.length - needle.length; start++) {
    let editsBudget = Math.max(1, Math.floor(needle.length * 0.45) + 1);
    let ok = true;
    for (let k = 0; k < needle.length; k++) {
      const hw = haystack[start + k];
      const nw = needle[k];
      if (!wordsFuzzyEqual(hw, nw)) {
        ok = false;
        break;
      }
      if (hw !== nw) editsBudget -= 1;
      if (editsBudget < 0) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}

/**
 * Tolerates surrounding sentence prose, ellipsis/partial quotation fragments (>= 2 meaningful words),
 * and mild spelling typos while avoiding false positives on unrelated single words.
 */
export function matchesAcceptedPhrase(
  studentRaw: string,
  acceptedAnswers: string[]
): boolean {
  const normStudent = normalizeTextAnswer(studentRaw);
  if (!normStudent) return false;
  const studentTokens = tokenizeWords(studentRaw);

  for (const candidate of acceptedAnswers) {
    const normAcc = normalizeTextAnswer(candidate);
    if (!normAcc) continue;
    if (normStudent === normAcc) return true;

    const accTokens = tokenizeWords(candidate);
    if (accTokens.length === 0) continue;

    // 1) Student sentence contains full accepted phrase (exact or fuzzy word window)
    if (normStudent.includes(normAcc)) return true;
    if (isContiguousWindowFuzzyMatch(studentTokens, accTokens)) return true;

    // 2) Student gave a meaningful fragment/ellipsis quotation of a multi-word accepted quote (>= 2 tokens)
    const cleanStudent = studentTokens.filter((w) => w.length > 0);
    if (accTokens.length >= 3 && cleanStudent.length >= 2) {
      if (isContiguousWindowFuzzyMatch(accTokens, cleanStudent)) return true;
    }

    // 3) Single-word fuzzy check (require length >= 4 and <= 1-2 edits cleanly)
    if (accTokens.length === 1 && studentTokens.length === 1) {
      const a = accTokens[0];
      const b = studentTokens[0];
      const maxEdits = a.length >= 7 ? 2 : a.length >= 4 ? 1 : 0;
      if (Math.abs(a.length - b.length) <= 2 && levenshtein(a, b) <= maxEdits) {
        return true;
      }
    }
  }
  return false;
}

export interface DeterministicGradeResult {
  answered: boolean;
  isTheory: boolean;
  correct: boolean;
  earnedMarks: number;
}

/**
 * Deterministically grades objective question types without any runtime AI.
 * Never auto-grades subjective (theory_writing / table_notes) items.
 */
export function gradeDeterministicQuestion(
  question: PracticeQuestion,
  answer: StoredQuestionAnswer | undefined,
  theoryDraft?: TheoryDraftState
): DeterministicGradeResult {
  if (question.type === 'theory_writing') {
    const hasDraft = Boolean(theoryDraft && theoryDraft.draftText.trim().length > 0);
    return {
      answered: hasDraft,
      isTheory: true,
      correct: false,
      earnedMarks: 0,
    };
  }

  if (question.type === 'table_notes') {
    const map =
      typeof answer === 'object' && !Array.isArray(answer) && answer !== null
        ? answer
        : {};
    const hasEntry = Object.values(map).some((v) => typeof v === 'string' && v.trim().length > 0);
    return {
      answered: hasEntry,
      isTheory: true,
      correct: false,
      earnedMarks: 0,
    };
  }

  if (answer === undefined) {
    return { answered: false, isTheory: false, correct: false, earnedMarks: 0 };
  }

  if (
    question.type === 'mcq' ||
    question.type === 'true_false' ||
    question.type === 'dropdown'
  ) {
    const val = typeof answer === 'string' ? answer.trim() : '';
    if (!val) {
      return { answered: false, isTheory: false, correct: false, earnedMarks: 0 };
    }
    const accepted = (question.acceptedAnswers ?? []).map(normalizeTextAnswer);
    const correct = accepted.includes(normalizeTextAnswer(val));
    return {
      answered: true,
      isTheory: false,
      correct,
      earnedMarks: correct ? question.marks : 0,
    };
  }

  if (question.type === 'short_text') {
    const val = typeof answer === 'string' ? answer.trim() : '';
    if (!val) {
      return { answered: false, isTheory: false, correct: false, earnedMarks: 0 };
    }
    const correct = matchesAcceptedPhrase(val, question.acceptedAnswers ?? []);
    return {
      answered: true,
      isTheory: false,
      correct,
      earnedMarks: correct ? question.marks : 0,
    };
  }

  if (question.type === 'multi_select') {
    const selected = Array.isArray(answer) ? answer : [];
    if (selected.length === 0) {
      return { answered: false, isTheory: false, correct: false, earnedMarks: 0 };
    }
    const expected = new Set((question.acceptedAnswers ?? []).map(normalizeTextAnswer));
    const chosen = new Set(selected.map(normalizeTextAnswer));
    const correct =
      expected.size > 0 &&
      chosen.size === expected.size &&
      Array.from(expected).every((item) => chosen.has(item));
    return {
      answered: true,
      isTheory: false,
      correct,
      earnedMarks: correct ? question.marks : 0,
    };
  }

  if (question.type === 'matching') {
    const map =
      typeof answer === 'object' && !Array.isArray(answer) && answer !== null
        ? answer
        : {};
    const pairs = question.matchingPairs ?? [];
    const answeredCount = pairs.filter((p) => Boolean(map[p.left]?.trim())).length;
    if (answeredCount === 0) {
      return { answered: false, isTheory: false, correct: false, earnedMarks: 0 };
    }
    const allMatched =
      pairs.length > 0 &&
      pairs.every((p) => normalizeTextAnswer(map[p.left] ?? '') === normalizeTextAnswer(p.right));
    return {
      answered: answeredCount === pairs.length,
      isTheory: false,
      correct: allMatched,
      earnedMarks: allMatched ? question.marks : 0,
    };
  }

  return { answered: false, isTheory: false, correct: false, earnedMarks: 0 };
}
