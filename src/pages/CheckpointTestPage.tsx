import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  Eraser,
  Eye,
  GripHorizontal,
  HelpCircle,
  Highlighter,
  Hourglass,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Star,
  Trash2,
  Underline,
  X,
} from 'lucide-react';
import { loadPracticePaperById } from '../data/practicePapers';
import {
  EvidenceLink,
  FeedbackTiming,
  PracticeAttemptState,
  PracticePaperJSON,
  PracticeQuestion,
  StoredQuestionAnswer,
  StudentUnderline,
} from '../data/practiceSchema';
import { lookupVocabularyWord, VocabLookupResult } from '../data/vocabGlossary';
import { exportPracticePaperPdf } from '../services/practicePdfExport';
import {
  DEFAULT_SELF_CHECK_PROMPTS,
  READING_TIMER_SECONDS,
  gradeDeterministicQuestion,
  loadPracticeAttempt,
  normalizeTextAnswer,
  resetPracticeAttempt,
  savePracticeAttempt,
  saveTheoryDraftOnAttempt,
  setFeedbackTimingOnAttempt,
} from '../services/practiceStorage';

interface ConnectorCurve {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx: number;
  cy: number;
  color: string;
}

interface EdgeClampPill {
  id: string;
  direction: 'up' | 'down';
  paragraphId: string;
}

type ReviewAnimStep = 0 | 1 | 2 | 3 | 4;
type AnnotationTool = 'none' | 'underline' | 'eraser';

const PAGE_SIZE = 5;

function formatParaLabel(paragraphId: string): string {
  const num = paragraphId.replace(/\D+/g, '');
  return num ? `Para ${num}` : paragraphId;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Computes character offset of a DOM (node, offset) inside a paragraph's `.ob-para-body` element.
 */
function getOffsetInParaBody(paraBody: HTMLElement, targetNode: Node, targetOffset: number): number | null {
  if (!paraBody.contains(targetNode)) return null;
  const range = document.createRange();
  range.selectNodeContents(paraBody);
  try {
    range.setEnd(targetNode, targetOffset);
  } catch {
    return null;
  }
  return range.toString().length;
}

export const CheckpointTestPage: React.FC = () => {
  const { paperId = '' } = useParams<{ paperId: string }>();
  const navigate = useNavigate();
  const [paper, setPaper] = useState<PracticePaperJSON | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState<PracticeAttemptState | null>(null);

  // Pre-test gate choices (Feedback timing + Optional Reading timer)
  const [preTestTiming, setPreTestTiming] = useState<FeedbackTiming>('immediate');
  const [preTestTimed, setPreTestTimed] = useState<boolean>(false);

  // UI & Modal states
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [revealedReviewQuestions, setRevealedReviewQuestions] = useState<number[]>([]);
  const [reviewDetailsOpen, setReviewDetailsOpen] = useState(false);
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [showResultsScreen, setShowResultsScreen] = useState(false);
  const [hintMinimized, setHintMinimized] = useState(false);
  const [skippedModalNumbers, setSkippedModalNumbers] = useState<number[] | null>(null);
  const [timeUpModalOpen, setTimeUpModalOpen] = useState(false);
  const [vocabPopup, setVocabPopup] = useState<(VocabLookupResult & { x: number; y: number }) | null>(
    null
  );

  // Clue & Review animation states
  const [highlightedClues, setHighlightedClues] = useState<EvidenceLink[]>([]);
  const [highlightsResetActive, setHighlightsResetActive] = useState(false);
  const [reviewAnimStep, setReviewAnimStep] = useState<ReviewAnimStep>(0);
  const [connectorCurves, setConnectorCurves] = useState<ConnectorCurve[]>([]);
  const [edgePills, setEdgePills] = useState<EdgeClampPill[]>([]);

  // Mobile (< 1024px) tab & linked badge
  const [isDesktop, setIsDesktop] = useState<boolean>(
    () => typeof window === 'undefined' || window.innerWidth >= 1024
  );
  const [mobileTab, setMobileTab] = useState<'insert' | 'questions'>('questions');
  const [mobileLinkedChip, setMobileLinkedChip] = useState<string | null>(null);

  // Movable Student Annotation Toolbar state
  const [annotationTool, setAnnotationTool] = useState<AnnotationTool>('none');
  const [toolbarHidden, setToolbarHidden] = useState(false);
  const [toolbarPos, setToolbarPos] = useState<{ x: number; y: number }>(() => {
    if (typeof window === 'undefined') return { x: 96, y: 680 };
    return window.innerWidth >= 1024
      ? { x: 96, y: Math.max(120, window.innerHeight - 84) }
      : { x: 12, y: Math.max(124, window.innerHeight - 186) };
  });
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    offsetX: number;
    offsetY: number;
  }>({ dragging: false, offsetX: 0, offsetY: 0 });

  // Refs for SVG connector geometry inside requestAnimationFrame
  const openBookRef = useRef<HTMLDivElement | null>(null);
  const insertScrollRef = useRef<HTMLDivElement | null>(null);
  const questionsScrollRef = useRef<HTMLDivElement | null>(null);
  const feedbackFoldRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const reviewTimerRef = useRef<number[]>([]);

  // Load paper & persisted attempt
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    loadPracticePaperById(decodeURIComponent(paperId)).then((loaded) => {
      if (!mounted) return;
      setPaper(loaded);
      if (loaded) {
        const saved = loadPracticeAttempt(loaded.id);
        setAttempt(saved);
        if (saved.completed) {
          setShowResultsScreen(true);
        }
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [paperId]);

  const clearReviewTimers = useCallback(() => {
    for (const id of reviewTimerRef.current) {
      window.clearTimeout(id);
    }
    reviewTimerRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearReviewTimers();
  }, [clearReviewTimers]);

  // Track elapsed time spent during active test-taking (and decrement 40-min timer when timedMode)
  useEffect(() => {
    if (
      !attempt ||
      !attempt.timingChosen ||
      attempt.completed ||
      showResultsScreen ||
      reviewMode
    ) {
      return;
    }

    const timerId = window.setInterval(() => {
      let justExpired = false;
      setAttempt((prev) => {
        if (!prev || prev.completed) return prev;
        const nextElapsed = (prev.elapsedSeconds ?? 0) + 1;
        let nextRem = prev.remainingSeconds;
        let nextCompleted: boolean = prev.completed;
        let nextChecked = prev.checkedQuestionNumbers;

        if (prev.timedMode && prev.remainingSeconds > 0) {
          nextRem = Math.max(0, prev.remainingSeconds - 1);
          if (nextRem === 0) {
            justExpired = true;
            nextCompleted = true;
            if (paper) {
              nextChecked = paper.questions.map((q) => q.number);
            }
          }
        }
        return savePracticeAttempt({
          ...prev,
          elapsedSeconds: nextElapsed,
          remainingSeconds: nextRem,
          completed: nextCompleted,
          checkedQuestionNumbers: nextChecked,
        });
      });

      if (justExpired) {
        setSkippedModalNumbers(null);
        setTimeUpModalOpen(true);
      }
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [attempt?.timingChosen, attempt?.timedMode, attempt?.completed, paper, reviewMode, showResultsScreen]);

  // Clamp movable annotation toolbar strictly inside unobstructed viewport bounds
  const clampToolbarPosition = useCallback((rawX: number, rawY: number) => {
    if (typeof window === 'undefined') return { x: rawX, y: rawY };
    const el = toolbarRef.current;
    const width = el?.offsetWidth || 350;
    const height = el?.offsetHeight || 48;

    const sidebarEl = window.innerWidth > 860 ? document.querySelector('.sidebar') : null;
    const sidebarRight = sidebarEl ? sidebarEl.getBoundingClientRect().right : 0;
    const minX = Math.max(12, Math.ceil(sidebarRight) + 12);

    const utilEl = document.querySelector('.ob-utility-bar');
    const utilBottom = utilEl ? utilEl.getBoundingClientRect().bottom : 64;
    const tabsEl = window.innerWidth < 1024 ? document.querySelector('.ob-mobile-tabs') : null;
    const tabsBottom = tabsEl && tabsEl.getBoundingClientRect().height > 0 ? tabsEl.getBoundingClientRect().bottom : 0;
    const minY = Math.max(window.innerWidth >= 1024 ? 76 : 120, Math.ceil(Math.max(utilBottom, tabsBottom)) + 8);

    const bottomMargin = window.innerWidth <= 860 ? 78 : 16;
    const maxX = Math.max(minX, window.innerWidth - width - 12);
    const maxY = Math.max(minY, window.innerHeight - height - bottomMargin);

    return {
      x: Math.round(Math.max(minX, Math.min(rawX, maxX))),
      y: Math.round(Math.max(minY, Math.min(rawY, maxY))),
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
      setToolbarPos((prev) => clampToolbarPosition(prev.x, prev.y));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [clampToolbarPosition, toolbarHidden, mobileTab, attempt?.timingChosen]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.dragging) return;
      const nextX = e.clientX - dragStateRef.current.offsetX;
      const nextY = e.clientY - dragStateRef.current.offsetY;
      setToolbarPos(clampToolbarPosition(nextX, nextY));
    };

    const handlePointerUp = () => {
      dragStateRef.current.dragging = false;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [clampToolbarPosition]);

  const handleToolbarDragStart = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = toolbarRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.preventDefault();
    dragStateRef.current = {
      dragging: true,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
    };
  };

  const activeQuestion: PracticeQuestion | undefined = useMemo(() => {
    if (!paper || !attempt) return undefined;
    return (
      paper.questions.find((q) => q.number === attempt.activeQuestionNumber) ??
      paper.questions[0]
    );
  }, [attempt, paper]);

  // Deterministic score across objective questions
  const scoreSummary = useMemo(() => {
    if (!paper || !attempt) {
      return {
        earned: 0,
        totalDeterministic: 0,
        totalPaperMarks: 0,
        answeredCount: 0,
        totalQuestions: 0,
      };
    }
    let earned = 0;
    let totalDeterministic = 0;
    let totalPaperMarks = 0;
    let answeredCount = 0;

    for (const q of paper.questions) {
      const grade = gradeDeterministicQuestion(
        q,
        attempt.answers[q.number],
        attempt.theoryDrafts[q.number]
      );
      totalPaperMarks += q.marks;
      if (!grade.isTheory) {
        totalDeterministic += q.marks;
      }
      if (grade.answered) answeredCount += 1;
      earned += grade.earnedMarks;
    }

    return {
      earned,
      totalDeterministic,
      totalPaperMarks,
      answeredCount,
      totalQuestions: paper.questions.length,
    };
  }, [attempt, paper]);

  // Visible mark-scheme clues inside the Insert (hidden during at_end test mode or after Reset highlights!)
  const effectiveClues = useMemo(() => {
    if (highlightsResetActive) {
      return [];
    }
    if (reviewMode && activeQuestion) {
      const isRevealed =
        showAllAnswers || revealedReviewQuestions.includes(activeQuestion.number);
      if (!isRevealed || reviewAnimStep === 0) return [];
      if (reviewAnimStep === 1) return activeQuestion.evidenceLinks.slice(0, 1);
      return activeQuestion.evidenceLinks;
    }
    if (attempt?.feedbackTiming === 'at_end' && !attempt.completed) {
      return [];
    }
    return highlightedClues;
  }, [
    activeQuestion,
    attempt?.completed,
    attempt?.feedbackTiming,
    highlightedClues,
    highlightsResetActive,
    revealedReviewQuestions,
    reviewAnimStep,
    reviewMode,
    showAllAnswers,
  ]);

  // Scroll Insert to a specific paragraph / clue smoothly
  const scrollInsertToClue = useCallback((paragraphId: string, clueIdx?: number) => {
    const scrollEl = insertScrollRef.current;
    if (!scrollEl) return;
    const clueTarget =
      clueIdx !== undefined
        ? scrollEl.querySelector(`[data-clue-id="clue-${clueIdx}"]`)
        : null;
    const paraTarget = scrollEl.querySelector(`[data-para-id="${paragraphId}"]`);
    const target = (clueTarget ?? paraTarget) as HTMLElement | null;
    if (target) {
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center',
      });
    }
  }, []);

  // Deterministic SVG connector + edge-clamp pill calculation inside requestAnimationFrame
  const computeConnectors = useCallback(() => {
    if (typeof window === 'undefined' || window.innerWidth < 1024) {
      setConnectorCurves([]);
      setEdgePills([]);
      return;
    }

    const bookEl = openBookRef.current;
    const insertEl = insertScrollRef.current;
    if (!bookEl || !insertEl || effectiveClues.length === 0) {
      setConnectorCurves([]);
      setEdgePills([]);
      return;
    }

    if (reviewMode && reviewAnimStep < 3) {
      setConnectorCurves([]);
      setEdgePills([]);
      return;
    }

    const bookRect = bookEl.getBoundingClientRect();
    const insertRect = insertEl.getBoundingClientRect();
    const curves: ConnectorCurve[] = [];
    const pills: EdgeClampPill[] = [];
    const clueCoords: Array<{ id: string; x: number; y: number }> = [];

    effectiveClues.forEach((link, idx) => {
      const markEl = insertEl.querySelector(
        `[data-clue-id="clue-${idx}"]`
      ) as HTMLElement | null;
      if (!markEl) return;

      const r = markEl.getBoundingClientRect();
      if (r.bottom < insertRect.top + 8) {
        pills.push({ id: `up-${idx}`, direction: 'up', paragraphId: link.paragraphId });
        return;
      }
      if (r.top > insertRect.bottom - 8) {
        pills.push({ id: `down-${idx}`, direction: 'down', paragraphId: link.paragraphId });
        return;
      }

      clueCoords.push({
        id: `clue-${idx}`,
        x: r.right - bookRect.left + 4,
        y: r.top + r.height / 2 - bookRect.top,
      });
    });

    if (clueCoords.length >= 2) {
      const c1 = clueCoords[0];
      const c2 = clueCoords[1];
      curves.push({
        id: 'clue-to-clue',
        x1: c1.x,
        y1: c1.y,
        x2: c2.x,
        y2: c2.y,
        cx: Math.max(c1.x, c2.x) + 46,
        cy: (c1.y + c2.y) / 2,
        color: '#F59E0B',
      });
    }

    const foldAnchor =
      (bookEl.querySelector('[data-evidence-anchor="true"]') as HTMLElement | null) ??
      feedbackFoldRef.current;
    if (foldAnchor && clueCoords.length > 0) {
      const fRect = foldAnchor.getBoundingClientRect();
      const targetX = fRect.left - bookRect.left - 6;
      const targetY = fRect.top + Math.min(28, fRect.height / 2) - bookRect.top;
      const first = clueCoords[0];
      curves.push({
        id: 'clue-to-fold',
        x1: first.x,
        y1: first.y,
        x2: targetX,
        y2: targetY,
        cx: (first.x + targetX) / 2,
        cy: Math.min(first.y, targetY) - 24,
        color: '#8B5CF6',
      });
    }

    setConnectorCurves(curves);
    setEdgePills(pills);
  }, [effectiveClues, reviewAnimStep, reviewMode]);

  const scheduleConnectors = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = window.requestAnimationFrame(() => {
      computeConnectors();
    });
  }, [computeConnectors]);

  useLayoutEffect(() => {
    scheduleConnectors();
  }, [
    scheduleConnectors,
    attempt?.activeQuestionNumber,
    attempt?.currentPage,
    reviewMode,
    reviewAnimStep,
    reviewDetailsOpen,
    highlightedClues,
  ]);

  useEffect(() => {
    const insertEl = insertScrollRef.current;
    const qEl = questionsScrollRef.current;
    insertEl?.addEventListener('scroll', scheduleConnectors, { passive: true });
    qEl?.addEventListener('scroll', scheduleConnectors, { passive: true });
    window.addEventListener('resize', scheduleConnectors);
    return () => {
      insertEl?.removeEventListener('scroll', scheduleConnectors);
      qEl?.removeEventListener('scroll', scheduleConnectors);
      window.removeEventListener('resize', scheduleConnectors);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [scheduleConnectors]);

  // Review mode 4-step animation: (1) clue 1 -> (2) clue 2 -> (3) curve/pill -> (4) answer & marks
  const playReviewAnimationForQuestion = useCallback(
    (q: PracticeQuestion) => {
      clearReviewTimers();
      setHighlightsResetActive(false);
      setHintMinimized(false);
      setRevealedReviewQuestions((prev) =>
        prev.includes(q.number) ? prev : [...prev, q.number]
      );
      setHighlightedClues(q.evidenceLinks);
      if (prefersReducedMotion()) {
        setReviewAnimStep(4);
        if (q.evidenceLinks[0]) {
          window.setTimeout(() => scrollInsertToClue(q.evidenceLinks[0].paragraphId, 0), 40);
        }
        return;
      }

      setReviewAnimStep(1);
      if (q.evidenceLinks[0]) {
        window.setTimeout(() => scrollInsertToClue(q.evidenceLinks[0].paragraphId, 0), 40);
      }
      const hasSecond = q.evidenceLinks.length > 1;
      const t1 = window.setTimeout(() => setReviewAnimStep(hasSecond ? 2 : 3), 450);
      const t2 = window.setTimeout(() => setReviewAnimStep(3), hasSecond ? 900 : 450);
      const t3 = window.setTimeout(() => setReviewAnimStep(4), hasSecond ? 1300 : 900);
      reviewTimerRef.current = [t1, t2, t3];
    },
    [clearReviewTimers, scrollInsertToClue]
  );

  // Handlers for updating answers & attempt state
  const updateAttempt = (updater: (prev: PracticeAttemptState) => PracticeAttemptState) => {
    setAttempt((prev) => {
      if (!prev) return prev;
      const next = savePracticeAttempt(updater(prev));
      return next;
    });
  };

  const handleChooseTiming = (timing: FeedbackTiming) => {
    if (!attempt) return;
    const next = setFeedbackTimingOnAttempt(attempt, timing);
    setAttempt(next);
    setSettingsOpen(false);
    if (timing === 'at_end' && !next.completed) {
      setHighlightedClues([]);
    }
  };

  const handleSelectQuestion = (questionNumber: number) => {
    if (!paper || !attempt) return;
    setHighlightsResetActive(false);
    setHintMinimized(false);
    setReviewDetailsOpen(false);
    const pageIdx = Math.floor((questionNumber - 1) / PAGE_SIZE);
    updateAttempt((prev) => ({
      ...prev,
      activeQuestionNumber: questionNumber,
      currentPage: pageIdx,
    }));

    const q = paper.questions.find((item) => item.number === questionNumber);
    if (reviewMode && q) {
      clearReviewTimers();
      if (showAllAnswers || revealedReviewQuestions.includes(q.number)) {
        setReviewAnimStep(4);
        setHighlightedClues(q.evidenceLinks);
        if (q.evidenceLinks[0]) {
          window.setTimeout(() => scrollInsertToClue(q.evidenceLinks[0].paragraphId, 0), 40);
        }
      } else {
        // Question-by-question review: prompt click per question before showing feedback/clues
        setReviewAnimStep(0);
        setHighlightedClues([]);
        setConnectorCurves([]);
        setEdgePills([]);
      }
    } else if (
      q &&
      attempt.feedbackTiming === 'immediate' &&
      attempt.checkedQuestionNumbers.includes(q.number)
    ) {
      setHighlightedClues(q.evidenceLinks);
    } else {
      setHighlightedClues([]);
    }
  };

  const triggerImmediateCheck = useCallback(
    (q: PracticeQuestion, scrollIntoClue: boolean) => {
      if (reviewMode) return;
      setHighlightsResetActive(false);
      setHintMinimized(false);
      updateAttempt((prev) => ({
        ...prev,
        activeQuestionNumber: q.number,
        checkedQuestionNumbers: prev.checkedQuestionNumbers.includes(q.number)
          ? prev.checkedQuestionNumbers
          : [...prev.checkedQuestionNumbers, q.number],
      }));
      setHighlightedClues(q.evidenceLinks);
      if (scrollIntoClue && q.evidenceLinks[0]) {
        window.setTimeout(() => {
          scrollInsertToClue(q.evidenceLinks[0].paragraphId, 0);
        }, 40);
      }
    },
    [reviewMode, scrollInsertToClue]
  );

  const handleMultiSelectToggle = (question: PracticeQuestion, opt: string) => {
    if (!attempt || reviewMode) return;
    setHighlightsResetActive(false);

    const prevList = Array.isArray(attempt.answers[question.number])
      ? (attempt.answers[question.number] as string[])
      : [];
    const expectedLen = Math.max(1, question.acceptedAnswers?.length ?? 2);

    const nextList = prevList.includes(opt)
      ? prevList.filter((x) => x !== opt)
      : prevList.length >= expectedLen
        ? [...prevList.slice(1), opt]
        : [...prevList, opt];

    updateAttempt((prev) => ({
      ...prev,
      activeQuestionNumber: question.number,
      answers: {
        ...prev.answers,
        [question.number]: nextList,
      },
    }));
  };

  const handleAnswerChange = (
    question: PracticeQuestion,
    value: StoredQuestionAnswer
  ) => {
    if (!attempt || reviewMode) return;
    setHighlightsResetActive(false);

    updateAttempt((prev) => ({
      ...prev,
      activeQuestionNumber: question.number,
      answers: {
        ...prev.answers,
        [question.number]: value,
      },
    }));
  };

  const handleResetHighlights = () => {
    setHighlightedClues([]);
    setConnectorCurves([]);
    setEdgePills([]);
    setMobileLinkedChip(null);
    setHighlightsResetActive(true);
  };

  const handleEvidenceClick = (link: EvidenceLink, idx: number) => {
    setHighlightsResetActive(false);
    if (activeQuestion) {
      setHighlightedClues(activeQuestion.evidenceLinks);
    } else {
      setHighlightedClues([link]);
    }

    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileTab('insert');
      setMobileLinkedChip(`Linked to ${formatParaLabel(link.paragraphId)}`);
      window.setTimeout(() => scrollInsertToClue(link.paragraphId, idx), 90);
    } else {
      scrollInsertToClue(link.paragraphId, idx);
    }
  };

  const handleStartReviewMode = (startQuestion = 1) => {
    if (!paper || !attempt?.completed) return;
    clearReviewTimers();
    setReviewMode(true);
    setShowResultsScreen(false);
    setHighlightsResetActive(false);
    setHintMinimized(false);
    setReviewDetailsOpen(false);
    setRevealedReviewQuestions(showAllAnswers ? paper.questions.map((q) => q.number) : []);
    setReviewAnimStep(showAllAnswers ? 4 : 0);
    setHighlightedClues([]);
    setConnectorCurves([]);
    setEdgePills([]);
    updateAttempt((prev) => ({
      ...prev,
      activeQuestionNumber: startQuestion,
      currentPage: Math.floor((startQuestion - 1) / PAGE_SIZE),
    }));
    if (showAllAnswers) {
      const q = paper.questions.find((item) => item.number === startQuestion) ?? paper.questions[0];
      if (q) {
        setHighlightedClues(q.evidenceLinks);
      }
    }
  };

  const finalizeTestSubmission = () => {
    if (!paper) return;
    setSkippedModalNumbers(null);
    setTimeUpModalOpen(false);
    updateAttempt((prev) => ({
      ...prev,
      completed: true,
      checkedQuestionNumbers: paper.questions.map((q) => q.number),
    }));
    setShowResultsScreen(true);
  };

  const handleNextPageOrFinish = () => {
    if (!paper || !attempt) return;
    const totalPages = Math.ceil(paper.questions.length / PAGE_SIZE);

    if (attempt.currentPage + 1 < totalPages) {
      const nextPage = attempt.currentPage + 1;
      const firstQ = nextPage * PAGE_SIZE + 1;
      updateAttempt((prev) => ({
        ...prev,
        currentPage: nextPage,
        activeQuestionNumber: firstQ,
      }));
      setHighlightedClues([]);
      questionsScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const skipped = paper.questions
        .filter(
          (q) =>
            !gradeDeterministicQuestion(
              q,
              attempt.answers[q.number],
              attempt.theoryDrafts[q.number]
            ).answered
        )
        .map((q) => q.number);
      if (skipped.length > 0) {
        setSkippedModalNumbers(skipped);
        return;
      }
      finalizeTestSubmission();
    }
  };

  const handleResetAttempt = () => {
    if (!paper) return;
    const fresh = resetPracticeAttempt(paper.id);
    setAttempt(fresh);
    setSettingsOpen(false);
    setReviewMode(false);
    setShowAllAnswers(false);
    setShowResultsScreen(false);
    setSkippedModalNumbers(null);
    setTimeUpModalOpen(false);
    setVocabPopup(null);
    setHighlightedClues([]);
    setConnectorCurves([]);
    setEdgePills([]);
    setHighlightsResetActive(false);
  };

  // Student Underline & Eraser Handlers across BOTH Insert & Question stems (NEVER affect mark-scheme clues!)
  const handleTextUnderlineSelection = () => {
    if (annotationTool !== 'underline' || !attempt) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;

    const range = sel.getRangeAt(0);
    const startEl =
      range.startContainer.nodeType === Node.ELEMENT_NODE
        ? (range.startContainer as HTMLElement)
        : range.startContainer.parentElement;
    const endEl =
      range.endContainer.nodeType === Node.ELEMENT_NODE
        ? (range.endContainer as HTMLElement)
        : range.endContainer.parentElement;

    const startScope = startEl?.closest('[data-anno-scope-id]') as HTMLElement | null;
    const endScope = endEl?.closest('[data-anno-scope-id]') as HTMLElement | null;
    if (!startScope || startScope !== endScope) {
      sel.removeAllRanges();
      return;
    }

    const scopeId = startScope.getAttribute('data-anno-scope-id');
    if (!scopeId) return;

    const startOffset = getOffsetInParaBody(
      startScope,
      range.startContainer,
      range.startOffset
    );
    const endOffset = getOffsetInParaBody(
      startScope,
      range.endContainer,
      range.endOffset
    );
    const selectedText = range.toString().trim();

    if (
      startOffset === null ||
      endOffset === null ||
      endOffset <= startOffset ||
      selectedText.length === 0
    ) {
      sel.removeAllRanges();
      return;
    }

    const newUnderline: StudentUnderline = {
      id: `su-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      paragraphId: scopeId,
      startOffset,
      endOffset,
      text: selectedText,
    };

    updateAttempt((prev) => ({
      ...prev,
      studentUnderlines: [...prev.studentUnderlines, newUnderline],
    }));
    sel.removeAllRanges();
  };

  const paperGlossaries = useMemo(() => {
    if (!paper) return [];
    return paper.paragraphs
      .map((p) => p.glossary)
      .filter((g): g is string => Boolean(g && g.trim()));
  }, [paper]);

  const handleInsertWordClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (annotationTool !== 'none') return;
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) return;

    const doc = document as Document & {
      caretRangeFromPoint?: (x: number, y: number) => Range | null;
      caretPositionFromPoint?: (
        x: number,
        y: number
      ) => { offsetNode: Node; offset: number } | null;
    };

    let textNode: Node | null = null;
    let offset = 0;

    if (typeof doc.caretRangeFromPoint === 'function') {
      const range = doc.caretRangeFromPoint(e.clientX, e.clientY);
      if (range) {
        textNode = range.startContainer;
        offset = range.startOffset;
      }
    } else if (typeof doc.caretPositionFromPoint === 'function') {
      const pos = doc.caretPositionFromPoint(e.clientX, e.clientY);
      if (pos) {
        textNode = pos.offsetNode;
        offset = pos.offset;
      }
    }

    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) {
      setVocabPopup(null);
      return;
    }

    const parentEl = textNode.parentElement;
    if (!parentEl?.closest('.ob-para-body')) {
      setVocabPopup(null);
      return;
    }

    const str = textNode.textContent ?? '';
    let start = offset;
    let end = offset;
    while (start > 0 && /[A-Za-z'-]/.test(str[start - 1])) start -= 1;
    while (end < str.length && /[A-Za-z'-]/.test(str[end])) end += 1;
    const clickedWord = str.slice(start, end);

    const lookup = lookupVocabularyWord(clickedWord, paperGlossaries);
    if (!lookup) {
      setVocabPopup(null);
      return;
    }

    const popW = 240;
    const x = Math.min(Math.max(16, e.clientX - popW / 2), window.innerWidth - popW - 16);
    const y = Math.min(Math.max(76, e.clientY + 14), window.innerHeight - 140);
    setVocabPopup({ ...lookup, x, y });
  };

  const handleRemoveStudentUnderline = (underlineId: string) => {
    if (annotationTool !== 'eraser') return;
    updateAttempt((prev) => ({
      ...prev,
      studentUnderlines: prev.studentUnderlines.filter((u) => u.id !== underlineId),
    }));
  };

  const handleClearMineUnderlines = () => {
    updateAttempt((prev) => ({
      ...prev,
      studentUnderlines: [],
    }));
  };

  // Render paragraph combining mark-scheme clues (<mark data-clue-id>) + student underlines (<u data-student-underline-id>)
  const renderParagraphWithAnnotations = (paraId: string, text: string) => {
    const clueRanges: Array<{ start: number; end: number; clueIdx: number }> = [];
    effectiveClues.forEach((link, clueIdx) => {
      if (link.paragraphId !== paraId) return;
      const idx = text.indexOf(link.clueText);
      if (idx !== -1) {
        clueRanges.push({ start: idx, end: idx + link.clueText.length, clueIdx });
      }
    });

    const studentRanges = (attempt?.studentUnderlines ?? []).filter(
      (u) => u.paragraphId === paraId && u.endOffset > u.startOffset && u.startOffset < text.length
    );

    if (clueRanges.length === 0 && studentRanges.length === 0) {
      return text;
    }

    const boundaries = new Set<number>([0, text.length]);
    for (const c of clueRanges) {
      boundaries.add(Math.max(0, c.start));
      boundaries.add(Math.min(text.length, c.end));
    }
    for (const s of studentRanges) {
      boundaries.add(Math.max(0, s.startOffset));
      boundaries.add(Math.min(text.length, s.endOffset));
    }

    const sortedPoints = Array.from(boundaries).sort((a, b) => a - b);
    const seenClueId = new Set<number>();
    const nodes: React.ReactNode[] = [];

    for (let i = 0; i < sortedPoints.length - 1; i++) {
      const start = sortedPoints[i];
      const end = sortedPoints[i + 1];
      if (end <= start) continue;

      const sliceText = text.slice(start, end);
      const activeClue = clueRanges.find((c) => start >= c.start && end <= c.end);
      const activeStudent = studentRanges.find(
        (s) => start >= s.startOffset && end <= s.endOffset
      );

      let content: React.ReactNode = sliceText;

      if (activeStudent) {
        content = (
          <u
            data-student-underline-id={activeStudent.id}
            className={`student-underline ${annotationTool === 'eraser' ? 'erasable' : ''}`}
            onClick={(e) => {
              if (annotationTool === 'eraser') {
                e.stopPropagation();
                handleRemoveStudentUnderline(activeStudent.id);
              }
            }}
            title={
              annotationTool === 'eraser'
                ? 'Click to erase your underline'
                : 'Your underline'
            }
          >
            {content}
          </u>
        );
      }

      if (activeClue) {
        const isFirstSlice = !seenClueId.has(activeClue.clueIdx);
        seenClueId.add(activeClue.clueIdx);
        content = (
          <mark
            data-clue-id={isFirstSlice ? `clue-${activeClue.clueIdx}` : undefined}
            className={`clue-mark ${reviewMode && reviewAnimStep >= 1 ? 'clue-animate' : ''}`}
          >
            {content}
          </mark>
        );
      }

      nodes.push(<React.Fragment key={`${start}-${end}`}>{content}</React.Fragment>);
    }

    return nodes;
  };

  if (loading) {
    return (
      <div className="focus-page">
        <div className="focus-wrap">
          <p style={{ color: 'var(--text-body)' }}>Loading Cambridge Checkpoint paper...</p>
        </div>
      </div>
    );
  }

  if (!paper || !attempt) {
    return (
      <div className="focus-page">
        <div className="focus-wrap">
          <h1 className="focus-title">Paper not found</h1>
          <p className="focus-lead">
            That practice paper could not be loaded from the local catalog.
          </p>
          <Link to="/practice-questions/checkpoint" className="btn btn-primary">
            Back to Cambridge Checkpoint
          </Link>
        </div>
      </div>
    );
  }

  const totalPages = Math.ceil(paper.questions.length / PAGE_SIZE);
  const pageQuestions = paper.questions.slice(
    attempt.currentPage * PAGE_SIZE,
    attempt.currentPage * PAGE_SIZE + PAGE_SIZE
  );
  const pageStartNum = attempt.currentPage * PAGE_SIZE + 1;
  const pageEndNum = Math.min(paper.questions.length, pageStartNum + PAGE_SIZE - 1);

  const activeGrade = activeQuestion
    ? gradeDeterministicQuestion(
        activeQuestion,
        attempt.answers[activeQuestion.number],
        attempt.theoryDrafts[activeQuestion.number]
      )
    : null;

  const activeReviewRevealed =
    reviewMode &&
    activeQuestion !== undefined &&
    (showAllAnswers || revealedReviewQuestions.includes(activeQuestion.number));

  const isActiveChecked =
    activeQuestion !== undefined &&
    ((reviewMode && activeReviewRevealed && reviewAnimStep >= 4) ||
      (!reviewMode &&
        attempt.feedbackTiming === 'immediate' &&
        attempt.checkedQuestionNumbers.includes(activeQuestion.number)));

  const progressPct = Math.round(
    (scoreSummary.answeredCount / Math.max(1, scoreSummary.totalQuestions)) * 100
  );

  const formatCountdown = (sec: number): string => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  // ---------- PRE-TEST: "When do you want feedback?" & Optional Timer ----------
  if (!attempt.timingChosen) {
    return (
      <div className="focus-page">
        <div className="focus-wrap" style={{ maxWidth: 820 }}>
          <div className="focus-breadcrumb">
            <Link
              to="/practice-questions/checkpoint"
              style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}
            >
              <ArrowLeft size={15} />
              <span>Cambridge Checkpoint</span>
            </Link>
            <span>/</span>
            <span style={{ color: 'var(--text-title)' }}>
              {paper.stage} · {paper.monthLabel}
            </span>
          </div>

          <div className="hero-split compact" style={{ marginBottom: 22 }}>
            <div className="hero-split-copy">
              <span className="pill pill-amber">
                {paper.stage} · Paper {paper.paper} (
                {paper.paper === 1 ? 'Non-Fiction' : 'Fiction'}) · {paper.monthLabel}
              </span>
              <h1 className="focus-title" style={{ marginTop: 12 }}>
                Set up your practice session
              </h1>
              <p className="focus-lead" style={{ marginBottom: 0 }}>
                Configure feedback timing and an optional timer for{' '}
                <strong>
                  {paper.title ??
                    `${paper.stage} Paper ${paper.paper} (${
                      paper.paper === 1 ? 'Non-Fiction' : 'Fiction'
                    })`}
                </strong>
                .
              </p>
            </div>
            <div className="hero-visual-frame">
              <img
                src="/images/hero-checkpoint.png"
                alt="Cambridge Checkpoint papers and hourglass timer"
                className="hero-visual-img"
              />
            </div>
          </div>

          <h2 className="pretest-step-title">1. When do you want feedback?</h2>
          <div className="timing-picker-grid two-col">
            <button
              type="button"
              className={`glass-card glass-card-interactive timing-card ${
                preTestTiming === 'immediate' ? 'selected' : ''
              }`}
              aria-pressed={preTestTiming === 'immediate'}
              onClick={() => setPreTestTiming('immediate')}
            >
              <div className="card-thumb-row">
                <img
                  src="/images/cards/reading-tech.svg"
                  alt="Magnifying glass highlighting hints in text"
                  className="timing-card-thumb"
                />
                <span className="pill pill-purple">Recommended</span>
              </div>
              <strong>Immediate feedback</strong>
              <p>
                Adds a small Hint button under each question to reveal a hint and Insert clues—answers stay uncolored until Review Mode.
              </p>
            </button>

            <button
              type="button"
              className={`glass-card glass-card-interactive timing-card ${
                preTestTiming === 'at_end' ? 'selected' : ''
              }`}
              aria-pressed={preTestTiming === 'at_end'}
              onClick={() => setPreTestTiming('at_end')}
            >
              <div className="card-thumb-row">
                <img
                  src="/images/cards/exam-checkpoint.png"
                  alt="Exam folio with purple ribbon bookmark"
                  className="timing-card-thumb"
                />
                <span className="pill pill-amber">Exam style</span>
              </div>
              <strong>At the end only</strong>
              <p>
                Save every answer silently until you finish, then view your full results, clues,
                and animated explanations.
              </p>
            </button>
          </div>

          <h2 className="pretest-step-title" style={{ marginTop: 22 }}>
            2. Would you like to be timed?
          </h2>
          <div className="timing-picker-grid two-col">
            <button
              type="button"
              className={`glass-card glass-card-interactive timing-card ${
                !preTestTimed ? 'selected' : ''
              }`}
              aria-pressed={!preTestTimed}
              onClick={() => setPreTestTimed(false)}
            >
              <div className="card-thumb-row">
                <img
                  src="/images/cards/story-mode.png"
                  alt="Calm parchment and quill writing at own pace"
                  className="timing-card-thumb"
                />
                <span className="pill pill-purple">Untimed</span>
              </div>
              <strong>No timer</strong>
              <p>Take your time reading, annotating, and checking answers at your own pace.</p>
            </button>

            <button
              type="button"
              className={`glass-card glass-card-interactive timing-card ${
                preTestTimed ? 'selected' : ''
              }`}
              aria-pressed={preTestTimed}
              onClick={() => setPreTestTimed(true)}
            >
              <div className="card-thumb-row">
                <img
                  src="/images/metaphor/clock.png"
                  alt="Classic round timer clock"
                  className="timing-card-thumb"
                />
                <span className="pill pill-amber">
                  <Clock size={12} /> 40 mins Reading
                </span>
              </div>
              <strong>Yes — Timed (40 minutes)</strong>
              <p>
                Sets a 40-minute Reading countdown while Writing AI assessment is pending. (Full
                1 hr 10 min exam timer will activate once AI Writing assessment is enabled.)
              </p>
            </button>
          </div>

          <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-start' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const next = savePracticeAttempt({
                  ...attempt,
                  feedbackTiming: preTestTiming,
                  timingChosen: true,
                  timedMode: preTestTimed,
                  timerChosen: true,
                  remainingSeconds: READING_TIMER_SECONDS,
                  elapsedSeconds: 0,
                });
                setAttempt(next);
              }}
            >
              <span>Start Practice Test</span>
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="openbook-shell">
      {/* Top Sticky Utility Bar */}
      <header className="ob-topbar">
        <div className="ob-topbar-left">
          <Link to="/practice-questions" className="ob-back-btn" aria-label="Back to Practice Hub">
            <ArrowLeft size={16} />
            <span>Back to Hub</span>
          </Link>
          <div className="ob-paper-meta">
            <strong>
              {paper.stage} · {paper.monthLabel} · Paper {paper.paper} (
              {paper.paper === 1 ? 'Non-Fiction' : 'Fiction'})
            </strong>
            <span>{paper.title}</span>
          </div>
        </div>

        {/* 10 Navigator Dots (answered=gold, current=purple, unanswered=grey) */}
        <nav className="ob-nav-dots" aria-label="Question navigator">
          {paper.questions.map((q) => {
            const g = gradeDeterministicQuestion(
              q,
              attempt.answers[q.number],
              attempt.theoryDrafts[q.number]
            );
            const isCurrent = attempt.activeQuestionNumber === q.number;
            return (
              <button
                key={q.number}
                type="button"
                className={`ob-dot ${isCurrent ? 'current' : g.answered ? 'answered' : ''}`}
                onClick={() => handleSelectQuestion(q.number)}
                aria-label={`Question ${q.number} (${
                  isCurrent ? 'current' : g.answered ? 'answered' : 'unanswered'
                })`}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {q.number}
              </button>
            );
          })}
        </nav>

        <div className="ob-topbar-right">
          {attempt.timedMode && !showResultsScreen && (
            <div
              className={`ob-timer-pill ${
                attempt.remainingSeconds <= 60
                  ? 'urgent'
                  : attempt.remainingSeconds <= 300
                    ? 'warning'
                    : ''
              }`}
              aria-label="Reading timer remaining"
            >
              <Clock size={14} />
              <span>{formatCountdown(attempt.remainingSeconds)}</span>
            </div>
          )}

          <div
            className="ob-progress-mini"
            aria-label={`Progress ${scoreSummary.answeredCount} of ${scoreSummary.totalQuestions}`}
          >
            <span>
              {scoreSummary.answeredCount}/{scoreSummary.totalQuestions}
            </span>
            <div className="ob-progress-track">
              <div className="ob-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <button
            type="button"
            className={`ob-icon-btn ${reviewMode ? 'active' : ''}`}
            disabled={!attempt.completed && !reviewMode}
            onClick={() => {
              if (reviewMode) {
                setReviewMode(false);
                clearReviewTimers();
                if (attempt.completed) {
                  setShowResultsScreen(true);
                } else {
                  navigate('/practice-questions/checkpoint');
                }
              } else {
                handleStartReviewMode(attempt.activeQuestionNumber);
              }
            }}
            aria-label="Toggle Review Mode"
            title={
              !attempt.completed
                ? 'Finish & Submit the test to unlock Review'
                : reviewMode
                  ? 'Exit Review Mode'
                  : 'Review Mode'
            }
          >
            <Eye size={17} />
            <span className="ob-btn-label">{reviewMode ? 'Exit Review' : 'Review'}</span>
          </button>

          <button
            type="button"
            className="ob-icon-btn"
            onClick={() => setSettingsOpen(true)}
            aria-label="Feedback timing settings"
            title="Settings"
          >
            <Settings size={17} />
          </button>
        </div>
      </header>

      {/* Movable Floating Annotation Toolbar (always on desktop; on mobile shown when Insert tab OR Question annotation open) */}
      {!showResultsScreen &&
        (isDesktop || mobileTab === 'insert' || annotationTool !== 'none') &&
        (toolbarHidden ? (
          <button
            type="button"
            className="ob-anno-reopen"
            onClick={() => setToolbarHidden(false)}
            aria-label="Open annotation toolbar"
          >
            <Highlighter size={15} />
            <span>Annotations</span>
          </button>
        ) : (
          <div
            ref={toolbarRef}
            className="ob-anno-toolbar"
            style={{ left: `${toolbarPos.x}px`, top: `${toolbarPos.y}px` }}
            role="toolbar"
            aria-label="Student annotation tools"
          >
            <button
              type="button"
              className="ob-anno-drag"
              onPointerDown={handleToolbarDragStart}
              onKeyDown={(e) => {
                const step = 18;
                if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  setToolbarPos((p) => clampToolbarPosition(p.x - step, p.y));
                } else if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  setToolbarPos((p) => clampToolbarPosition(p.x + step, p.y));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setToolbarPos((p) => clampToolbarPosition(p.x, p.y - step));
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setToolbarPos((p) => clampToolbarPosition(p.x, p.y + step));
                }
              }}
              aria-label="Drag annotation toolbar (use arrow keys or mouse)"
              title="Drag to move"
            >
              <GripHorizontal size={16} />
            </button>

            <button
              type="button"
              className={`ob-anno-btn ${annotationTool === 'underline' ? 'active' : ''}`}
              aria-pressed={annotationTool === 'underline'}
              onClick={() =>
                setAnnotationTool((t) => (t === 'underline' ? 'none' : 'underline'))
              }
            >
              <Underline size={15} />
              <span>Underline</span>
            </button>

            <button
              type="button"
              className={`ob-anno-btn ${annotationTool === 'eraser' ? 'active' : ''}`}
              aria-pressed={annotationTool === 'eraser'}
              onClick={() => setAnnotationTool((t) => (t === 'eraser' ? 'none' : 'eraser'))}
            >
              <Eraser size={15} />
              <span>Eraser</span>
            </button>

            <button
              type="button"
              className="ob-anno-btn"
              disabled={attempt.studentUnderlines.length === 0}
              onClick={handleClearMineUnderlines}
              title="Clear only your underlines (keeps mark-scheme evidence highlights)"
            >
              <Trash2 size={15} />
              <span>Clear mine</span>
            </button>

            <button
              type="button"
              className="ob-anno-btn close"
              onClick={() => {
                setToolbarHidden(true);
                setAnnotationTool('none');
              }}
              aria-label="Hide annotation toolbar"
              title="Hide toolbar"
            >
              <X size={15} />
            </button>
          </div>
        ))}

      {/* Mobile Segmented Tabs (< 1024px) */}
      <div className="ob-mobile-tabs" role="tablist" aria-label="Open book view switcher">
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'insert'}
          className={`ob-mobile-tab ${mobileTab === 'insert' ? 'active' : ''}`}
          onClick={() => setMobileTab('insert')}
        >
          <BookOpen size={15} />
          <span>Insert</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'questions'}
          className={`ob-mobile-tab ${mobileTab === 'questions' ? 'active' : ''}`}
          onClick={() => setMobileTab('questions')}
        >
          <HelpCircle size={15} />
          <span>
            Questions ({pageStartNum}–{pageEndNum})
          </span>
        </button>
      </div>

      {/* =================================================== */}
      {/* RESULTS SUMMARY SCREEN                              */}
      {/* =================================================== */}
      {showResultsScreen ? (
        <div className="ob-results-wrap">
          <div className="glass-card ob-results-card">
            <div className="ob-results-top-visual">
              <img
                src="/images/cards/practice-questions.png"
                alt="Completed workbook beside a golden checkmark trophy"
                className="ob-results-thumb"
              />
              <div>
                <span className="pill pill-amber">
                  <Award size={14} />
                  <span>
                    {paper.stage} · {paper.monthLabel} · Paper {paper.paper} (
                    {paper.paper === 1 ? 'Non-Fiction' : 'Fiction'})
                  </span>
                </span>
                <h1 className="focus-title" style={{ marginTop: 10 }}>
                  Practice Complete
                </h1>
              </div>
            </div>
            <div className="ob-results-score">
              <span className="ob-score-big">{scoreSummary.earned}</span>
              <span className="ob-score-total">
                / {scoreSummary.totalDeterministic} auto-marked marks
              </span>
            </div>
            <p className="focus-lead" style={{ marginBottom: 20 }}>
              Subjective responses are saved locally for self-check against the mark guide until
              the AI auto-assessor is enabled. Download your formatted script as a PDF or open Review Mode below.
            </p>

            <div className="ob-results-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleStartReviewMode(1)}
              >
                <Play size={16} />
                <span>Review with animated explanations</span>
              </button>
              <button
                type="button"
                className="btn btn-glass"
                onClick={() => exportPracticePaperPdf(paper, attempt)}
              >
                <Download size={16} />
                <span>Download Script</span>
              </button>
              <button
                type="button"
                className="btn btn-glass"
                onClick={() => navigate('/practice-questions/checkpoint')}
              >
                <span>Back to Practice Hub</span>
              </button>
              <button type="button" className="btn btn-glass" onClick={handleResetAttempt}>
                <RotateCcw size={16} />
                <span>Start Fresh</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* =================================================== */
        /* DESKTOP OPEN-BOOK SPLIT / MOBILE TABBED BOOK        */
        /* =================================================== */
        <div className="ob-book-stage" ref={openBookRef}>
          {/* Shared Desktop SVG Connector Overlay */}
          <svg className="ob-svg-overlay" aria-hidden="true">
            <defs>
              <marker
                id="ob-arrow-purple"
                markerWidth="8"
                markerHeight="8"
                refX="6"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#8B5CF6" />
              </marker>
              <marker
                id="ob-arrow-gold"
                markerWidth="8"
                markerHeight="8"
                refX="6"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#F59E0B" />
              </marker>
            </defs>
            {connectorCurves.map((c) => (
              <path
                key={c.id}
                d={`M ${c.x1} ${c.y1} Q ${c.cx} ${c.cy} ${c.x2} ${c.y2}`}
                fill="none"
                stroke={c.color}
                strokeWidth={2.5}
                strokeDasharray="6 5"
                strokeLinecap="round"
                markerEnd={`url(#${c.color === '#F59E0B' ? 'ob-arrow-gold' : 'ob-arrow-purple'})`}
              />
            ))}
          </svg>

          {/* LEFT PAGE: INDEPENDENTLY SCROLLABLE INSERT (VISUALLY HIDDEN SCROLLBAR) */}
          <section
            className={`ob-page ob-page-insert ${
              mobileTab === 'insert' ? 'mobile-visible' : 'mobile-hidden'
            }`}
            aria-label="Reading Insert"
          >
            <div className="ob-insert-toolbar">
              <div>
                <div className="ob-insert-kicker">
                  INSERT · {paper.monthLabel.toUpperCase()} · {paper.stage.toUpperCase()} · PAPER{' '}
                  {paper.paper} ({paper.paper === 1 ? 'NON-FICTION' : 'FICTION'})
                </div>
                <h1 className="ob-insert-title">{paper.title ?? 'Reading Passage'}</h1>
              </div>

              <div className="ob-insert-controls">
                <div className="ob-font-group" role="group" aria-label="Insert font size">
                  {(['sm', 'md', 'lg'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`ob-mini-btn ${attempt.fontSizeScale === sz ? 'active' : ''}`}
                      onClick={() => updateAttempt((prev) => ({ ...prev, fontSizeScale: sz }))}
                      aria-label={`Font size ${sz}`}
                    >
                      {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="ob-mini-btn"
                  onClick={handleResetHighlights}
                >
                  Reset highlights
                </button>
              </div>
            </div>

            {annotationTool === 'underline' && (
              <div className="ob-anno-banner">
                Underline active — drag across any text below to underline it.
              </div>
            )}
            {annotationTool === 'eraser' && (
              <div className="ob-anno-banner eraser">
                Eraser active — click any of your underlines to remove it.
              </div>
            )}

            {mobileLinkedChip && (
              <div className="ob-mobile-linked-chip" role="status">
                <span>{mobileLinkedChip}</span>
                <button type="button" onClick={() => setMobileLinkedChip(null)} aria-label="Dismiss">
                  <X size={13} />
                </button>
              </div>
            )}

            {edgePills.some((p) => p.direction === 'up') && (
              <div className="ob-edge-clamp top">
                {edgePills
                  .filter((p) => p.direction === 'up')
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="ob-edge-pill"
                      onClick={() => scrollInsertToClue(p.paragraphId)}
                    >
                      ↑ {formatParaLabel(p.paragraphId)}
                    </button>
                  ))}
              </div>
            )}

            <div
              className={`ob-insert-scroll hide-scrollbar font-${attempt.fontSizeScale} ${
                annotationTool === 'underline' ? 'tool-underline' : ''
              }`}
              ref={insertScrollRef}
              tabIndex={0}
              aria-label="Reading passage content"
              onMouseUp={handleTextUnderlineSelection}
              onTouchEnd={() => window.setTimeout(handleTextUnderlineSelection, 20)}
              onClick={handleInsertWordClick}
            >
              {paper.paragraphs.map((para, idx) => (
                <React.Fragment key={para.id}>
                  {(para.heading || para.subheading) && (
                    <header className="ob-insert-section-heading">
                      {para.heading && <h4>{para.heading}</h4>}
                      {para.subheading && <p>{para.subheading}</p>}
                    </header>
                  )}
                  <p data-para-id={para.id} className="ob-insert-para">
                    <span className="ob-para-num" aria-hidden="true">
                      {idx + 1}
                    </span>
                    <span
                      className="ob-para-body"
                      data-para-body-id={para.id}
                      data-anno-scope-id={para.id}
                    >
                      {renderParagraphWithAnnotations(para.id, para.text)}
                    </span>
                  </p>
                  {para.glossary && (
                    <aside className="ob-insert-glossary" aria-label="Glossary note">
                      {para.glossary}
                    </aside>
                  )}
                </React.Fragment>
              ))}
            </div>

            {edgePills.some((p) => p.direction === 'down') && (
              <div className="ob-edge-clamp bottom">
                {edgePills
                  .filter((p) => p.direction === 'down')
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="ob-edge-pill"
                      onClick={() => scrollInsertToClue(p.paragraphId)}
                    >
                      ↓ {formatParaLabel(p.paragraphId)}
                    </button>
                  ))}
              </div>
            )}
          </section>

          {/* RIGHT PAGE: ANCHORED QUESTIONS + PERSISTENT FEEDBACK FOLD */}
          <section
            className={`ob-page ob-page-questions ${
              mobileTab === 'questions' ? 'mobile-visible' : 'mobile-hidden'
            }`}
            aria-label="Questions and Feedback"
          >
            {reviewMode && activeQuestion && (
              <div className="ob-review-bar" role="region" aria-label="Review mode controls">
                <div className="ob-review-bar-left">
                  <span className="pill pill-purple">Review Mode</span>
                  <select
                    aria-label="Select question to review"
                    className="ob-review-select"
                    value={activeQuestion.number}
                    onChange={(e) => handleSelectQuestion(Number(e.target.value))}
                  >
                    {paper.questions.map((q) => (
                      <option key={q.number} value={q.number}>
                        Question {q.number} ({q.marks} {q.marks === 1 ? 'mark' : 'marks'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ob-review-bar-actions">
                  <button
                    type="button"
                    className="ob-mini-btn active"
                    onClick={() => playReviewAnimationForQuestion(activeQuestion)}
                  >
                    <Play size={13} />
                    <span>
                      {revealedReviewQuestions.includes(activeQuestion.number)
                        ? 'Replay animation'
                        : 'Reveal clue & feedback'}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="ob-mini-btn"
                    onClick={() => {
                      const prevNum =
                        activeQuestion.number > 1
                          ? activeQuestion.number - 1
                          : paper.questions.length;
                      handleSelectQuestion(prevNum);
                    }}
                  >
                    <ChevronLeft size={14} />
                    <span>Prev question</span>
                  </button>
                  <button
                    type="button"
                    className="ob-mini-btn"
                    onClick={() => {
                      const nextNum =
                        activeQuestion.number < paper.questions.length
                          ? activeQuestion.number + 1
                          : 1;
                      handleSelectQuestion(nextNum);
                    }}
                  >
                    <span>Next question</span>
                    <ChevronRight size={14} />
                  </button>
                  <label className="ob-showall-toggle">
                    <input
                      type="checkbox"
                      checked={showAllAnswers}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setShowAllAnswers(checked);
                        if (checked) {
                          setRevealedReviewQuestions(paper.questions.map((q) => q.number));
                          setReviewAnimStep(4);
                          setHighlightedClues(activeQuestion.evidenceLinks);
                        } else {
                          setRevealedReviewQuestions([]);
                          setReviewAnimStep(0);
                          setHighlightedClues([]);
                        }
                      }}
                    />
                    <span>Show all answers</span>
                  </label>
                  <button
                    type="button"
                    className="ob-mini-btn"
                    onClick={() => exportPracticePaperPdf(paper, attempt)}
                    title="Download formatted test script as PDF"
                  >
                    <Download size={13} />
                    <span>Download Script</span>
                  </button>
                </div>
              </div>
            )}

            {/* Pagination Header */}
            <div className="ob-q-header">
              <span className="ob-q-range">
                {reviewMode && activeQuestion
                  ? `Reviewing Question ${activeQuestion.number} of ${paper.questions.length}`
                  : `Questions ${pageStartNum} to ${pageEndNum} of ${paper.questions.length}`}
              </span>
              <div className="ob-q-pager">
                <button
                  type="button"
                  className="ob-mini-btn"
                  disabled={reviewMode ? activeQuestion?.number === 1 : attempt.currentPage === 0}
                  onClick={() => {
                    if (reviewMode && activeQuestion) {
                      handleSelectQuestion(Math.max(1, activeQuestion.number - 1));
                    } else {
                      const prevPage = Math.max(0, attempt.currentPage - 1);
                      updateAttempt((prev) => ({
                        ...prev,
                        currentPage: prevPage,
                        activeQuestionNumber: prevPage * PAGE_SIZE + 1,
                      }));
                    }
                  }}
                >
                  <ChevronLeft size={15} />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  className="ob-mini-btn"
                  disabled={
                    reviewMode
                      ? activeQuestion?.number === paper.questions.length
                      : attempt.currentPage + 1 >= totalPages
                  }
                  onClick={() => {
                    if (reviewMode && activeQuestion) {
                      handleSelectQuestion(
                        Math.min(paper.questions.length, activeQuestion.number + 1)
                      );
                    } else {
                      const nextPage = Math.min(totalPages - 1, attempt.currentPage + 1);
                      updateAttempt((prev) => ({
                        ...prev,
                        currentPage: nextPage,
                        activeQuestionNumber: nextPage * PAGE_SIZE + 1,
                      }));
                    }
                  }}
                >
                  <span>Next</span>
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>

            {/* Scrollable Questions List (1 question at a time in Review Mode) */}
            <div
              className={`ob-q-scroll ${annotationTool === 'underline' ? 'tool-underline' : ''}`}
              ref={questionsScrollRef}
              onMouseUp={handleTextUnderlineSelection}
              onTouchEnd={() => window.setTimeout(handleTextUnderlineSelection, 20)}
            >
              {(reviewMode && activeQuestion ? [activeQuestion] : pageQuestions).map((q) => {
                const isFocused = attempt.activeQuestionNumber === q.number;
                const ans = attempt.answers[q.number];
                const theoryDraft = attempt.theoryDrafts[q.number];
                const grade = gradeDeterministicQuestion(q, ans, theoryDraft);
                const reviewQRevealed =
                  reviewMode && (showAllAnswers || revealedReviewQuestions.includes(q.number));
                const isChecked = reviewMode
                  ? reviewQRevealed && reviewAnimStep >= 4
                  : showAllAnswers ||
                    (attempt.feedbackTiming === 'immediate' &&
                      attempt.checkedQuestionNumbers.includes(q.number)) ||
                    (attempt.completed && attempt.checkedQuestionNumbers.includes(q.number));

                return (
                  <article
                    key={q.number}
                    className={`ob-q-card ${isFocused ? 'focused' : ''} ${
                      reviewMode && !reviewQRevealed ? 'review-clickable' : ''
                    }`}
                    onClick={() => {
                      if (reviewMode) {
                        playReviewAnimationForQuestion(q);
                      } else if (attempt.activeQuestionNumber !== q.number) {
                        handleSelectQuestion(q.number);
                      }
                    }}
                  >
                    <div className="ob-q-card-top">
                      <div className="ob-q-num-row">
                        <span className="ob-q-num">Question {q.number}</span>
                        {(q.type === 'theory_writing' || q.type === 'table_notes') && (
                          <span className="ob-theory-tag">Subjective</span>
                        )}
                      </div>
                      <span className="ob-marks-pill">
                        {q.marks} {q.marks === 1 ? 'mark' : 'marks'}
                      </span>
                    </div>

                    <p className="ob-q-text" data-anno-scope-id={`q-${q.number}`}>
                      {renderParagraphWithAnnotations(`q-${q.number}`, q.questionText)}
                    </p>

                    {/* MCQ, True/False, and (in Review Mode) Dropdown rendered as locked choice list */}
                    {(q.type === 'mcq' ||
                      q.type === 'true_false' ||
                      (reviewMode && q.type === 'dropdown')) &&
                      q.options && (
                        <div
                          className="ob-options-stack"
                          role={q.type === 'mcq' || q.type === 'true_false' ? 'radiogroup' : 'list'}
                          aria-label={`Question ${q.number} options`}
                          aria-readonly={reviewMode || undefined}
                        >
                          {q.options.map((opt) => {
                            const selected = ans === opt;
                            const isCorrectOpt = (q.acceptedAnswers ?? []).some(
                              (a) => normalizeTextAnswer(a) === normalizeTextAnswer(opt)
                            );

                            if (reviewMode) {
                              const revealRight =
                                isChecked &&
                                ((selected && isCorrectOpt) || (!grade.correct && isCorrectOpt));
                              const revealWrong = isChecked && selected && !isCorrectOpt;
                              const showNeutralSelected = !isChecked && selected;

                              let tagLabel: string | null = null;
                              let tagClass = '';
                              if (isChecked) {
                                if (selected && isCorrectOpt) {
                                  tagLabel = 'Your answer · Correct';
                                  tagClass = 'correct';
                                } else if (selected && !isCorrectOpt) {
                                  tagLabel = 'Your answer';
                                  tagClass = 'wrong';
                                } else if (!grade.correct && isCorrectOpt) {
                                  tagLabel = 'Correct answer';
                                  tagClass = 'correct-key';
                                }
                              } else if (selected) {
                                tagLabel = 'Your answer';
                                tagClass = 'neutral';
                              }

                              return (
                                <div
                                  key={opt}
                                  className={`ob-opt-btn ob-opt-readonly ${
                                    showNeutralSelected ? 'selected' : ''
                                  } ${revealRight ? 'reveal-right' : ''} ${
                                    revealWrong ? 'reveal-wrong' : ''
                                  }`}
                                  aria-disabled="true"
                                >
                                  <span
                                    className={`ob-opt-radio ${
                                      revealRight ? 'icon-right' : revealWrong ? 'icon-wrong' : ''
                                    }`}
                                    aria-hidden="true"
                                  >
                                    {revealRight ? (
                                      <Check size={12} />
                                    ) : revealWrong ? (
                                      <X size={12} />
                                    ) : (
                                      selected && <Check size={12} />
                                    )}
                                  </span>
                                  <span className="ob-opt-label-text">{opt}</span>
                                  {tagLabel && (
                                    <span className={`ob-review-choice-tag ${tagClass}`}>
                                      {tagLabel}
                                    </span>
                                  )}
                                </div>
                              );
                            }

                            return (
                              <button
                                key={opt}
                                type="button"
                                className={`ob-opt-btn ${selected ? 'selected' : ''}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAnswerChange(q, opt);
                                }}
                                aria-pressed={selected}
                              >
                                <span className="ob-opt-radio" aria-hidden="true">
                                  {selected && <Check size={12} />}
                                </span>
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                    {/* Multi-select (read-only in Review Mode; never reveal unpicked correct answers green during practice) */}
                    {q.type === 'multi_select' && q.options && (
                      <div
                        className="ob-options-stack"
                        role="group"
                        aria-label={`Question ${q.number} multi-select`}
                        aria-readonly={reviewMode || undefined}
                      >
                        {q.options.map((opt) => {
                          const list = Array.isArray(ans) ? ans : [];
                          const selected = list.includes(opt);
                          const isCorrectOpt = (q.acceptedAnswers ?? []).some(
                            (a) => normalizeTextAnswer(a) === normalizeTextAnswer(opt)
                          );

                          if (reviewMode) {
                            const revealRight = isChecked && isCorrectOpt;
                            const revealWrong = isChecked && selected && !isCorrectOpt;
                            const showNeutralSelected = !isChecked && selected;

                            let tagLabel: string | null = null;
                            let tagClass = '';
                            if (isChecked) {
                              if (selected && isCorrectOpt) {
                                tagLabel = 'Your answer · Correct';
                                tagClass = 'correct';
                              } else if (selected && !isCorrectOpt) {
                                tagLabel = 'Your answer';
                                tagClass = 'wrong';
                              } else if (isCorrectOpt) {
                                tagLabel = 'Correct answer';
                                tagClass = 'correct-key';
                              }
                            } else if (selected) {
                              tagLabel = 'Your answer';
                              tagClass = 'neutral';
                            }

                            return (
                              <div
                                key={opt}
                                className={`ob-opt-btn ob-opt-readonly ${
                                  showNeutralSelected ? 'selected' : ''
                                } ${revealRight ? 'reveal-right' : ''} ${
                                  revealWrong ? 'reveal-wrong' : ''
                                }`}
                                aria-disabled="true"
                              >
                                <span
                                  className={`ob-opt-check ${
                                    revealRight ? 'icon-right' : revealWrong ? 'icon-wrong' : ''
                                  }`}
                                  aria-hidden="true"
                                >
                                  {revealRight ? (
                                    <Check size={12} />
                                  ) : revealWrong ? (
                                    <X size={12} />
                                  ) : (
                                    selected && <Check size={12} />
                                  )}
                                </span>
                                <span className="ob-opt-label-text">{opt}</span>
                                {tagLabel && (
                                  <span className={`ob-review-choice-tag ${tagClass}`}>
                                    {tagLabel}
                                  </span>
                                )}
                              </div>
                            );
                          }

                          return (
                            <button
                              key={opt}
                              type="button"
                              className={`ob-opt-btn ${selected ? 'selected' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMultiSelectToggle(q, opt);
                              }}
                              aria-pressed={selected}
                            >
                              <span className="ob-opt-check" aria-hidden="true">
                                {selected && <Check size={12} />}
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Dropdown (interactive in test mode without red/green colors; Review Mode renders read-only option list above) */}
                    {!reviewMode && q.type === 'dropdown' && q.options && (
                      <div className="ob-select-wrap">
                        <select
                          aria-label={`Question ${q.number} answer`}
                          className="ob-select-input"
                          value={typeof ans === 'string' ? ans : ''}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleAnswerChange(q, e.target.value)}
                        >
                          <option value="">Choose an answer...</option>
                          {q.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Short text (read-only in Review Mode; submits immediately in test mode) */}
                    {q.type === 'short_text' &&
                      (reviewMode ? (
                        <div className="ob-options-stack" aria-readonly="true">
                          <div
                            className={`ob-opt-btn ob-opt-readonly ${
                              isChecked
                                ? grade.correct
                                  ? 'reveal-right'
                                  : grade.answered
                                    ? 'reveal-wrong'
                                    : ''
                                : grade.answered
                                  ? 'selected'
                                  : ''
                            }`}
                          >
                            <span
                              className={`ob-opt-check ${
                                isChecked
                                  ? grade.correct
                                    ? 'icon-right'
                                    : grade.answered
                                      ? 'icon-wrong'
                                      : ''
                                  : ''
                              }`}
                              aria-hidden="true"
                            >
                              {isChecked ? (
                                grade.correct ? (
                                  <Check size={12} />
                                ) : grade.answered ? (
                                  <X size={12} />
                                ) : null
                              ) : (
                                grade.answered && <Check size={12} />
                              )}
                            </span>
                            <span className="ob-opt-label-text">
                              {typeof ans === 'string' && ans.trim()
                                ? ans
                                : 'No answer entered'}
                            </span>
                            {(isChecked || grade.answered) && (
                              <span
                                className={`ob-review-choice-tag ${
                                  !isChecked
                                    ? 'neutral'
                                    : grade.correct
                                      ? 'correct'
                                      : 'wrong'
                                }`}
                              >
                                {!isChecked
                                  ? 'Your answer'
                                  : grade.correct
                                    ? 'Your answer · Correct'
                                    : 'Your answer'}
                              </span>
                            )}
                          </div>
                          {isChecked && !grade.correct && q.acceptedAnswers?.[0] && (
                            <div className="ob-opt-btn ob-opt-readonly reveal-right">
                              <span className="ob-opt-check icon-right" aria-hidden="true">
                                <Check size={12} />
                              </span>
                              <span className="ob-opt-label-text">{q.acceptedAnswers[0]}</span>
                              <span className="ob-review-choice-tag correct-key">
                                Correct answer
                              </span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <form
                          className="ob-shorttext-form"
                          onSubmit={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (attempt.feedbackTiming === 'immediate' && grade.answered) {
                              triggerImmediateCheck(q, true);
                            }
                          }}
                        >
                          <input
                            type="text"
                            aria-label={`Question ${q.number} short answer`}
                            className="ob-text-input"
                            placeholder="Type your answer..."
                            value={typeof ans === 'string' ? ans : ''}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => handleAnswerChange(q, e.target.value)}
                          />
                        </form>
                      ))}

                    {/* Matching (read-only in Review Mode) */}
                    {q.type === 'matching' && q.matchingPairs && (
                      <div className="ob-matching-list" aria-readonly={reviewMode || undefined}>
                        {q.matchingPairs.map((pair) => {
                          const map =
                            typeof ans === 'object' && !Array.isArray(ans) && ans !== null
                              ? ans
                              : {};
                          const chosenRight = map[pair.left] ?? '';
                          const rightChoices = q.matchingPairs!.map((p) => p.right);
                          const pairRight =
                            isChecked &&
                            normalizeTextAnswer(chosenRight) === normalizeTextAnswer(pair.right);

                          if (reviewMode) {
                            const pairWrong = isChecked && !pairRight;
                            return (
                              <div key={pair.left} className="ob-matching-row review-readonly">
                                <span className="ob-matching-left">{pair.left}</span>
                                <div className="ob-matching-review-col">
                                  <div
                                    className={`ob-opt-btn ob-opt-readonly ${
                                      isChecked
                                        ? pairRight
                                          ? 'reveal-right'
                                          : 'reveal-wrong'
                                        : chosenRight
                                          ? 'selected'
                                          : ''
                                    }`}
                                  >
                                    <span
                                      className={`ob-opt-check ${
                                        isChecked
                                          ? pairRight
                                            ? 'icon-right'
                                            : 'icon-wrong'
                                          : ''
                                      }`}
                                      aria-hidden="true"
                                    >
                                      {isChecked ? (
                                        pairRight ? (
                                          <Check size={12} />
                                        ) : (
                                          <X size={12} />
                                        )
                                      ) : (
                                        chosenRight && <Check size={12} />
                                      )}
                                    </span>
                                    <span className="ob-opt-label-text">
                                      {chosenRight || 'No match selected'}
                                    </span>
                                    {(isChecked || chosenRight) && (
                                      <span
                                        className={`ob-review-choice-tag ${
                                          !isChecked
                                            ? 'neutral'
                                            : pairRight
                                              ? 'correct'
                                              : 'wrong'
                                        }`}
                                      >
                                        {!isChecked
                                          ? 'Your answer'
                                          : pairRight
                                            ? 'Your answer · Correct'
                                            : 'Your answer'}
                                      </span>
                                    )}
                                  </div>
                                  {pairWrong && (
                                    <div className="ob-opt-btn ob-opt-readonly reveal-right">
                                      <span className="ob-opt-check icon-right" aria-hidden="true">
                                        <Check size={12} />
                                      </span>
                                      <span className="ob-opt-label-text">{pair.right}</span>
                                      <span className="ob-review-choice-tag correct-key">
                                        Correct answer
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div key={pair.left} className="ob-matching-row">
                              <span className="ob-matching-left">{pair.left}</span>
                              <select
                                aria-label={`Match for ${pair.left}`}
                                className="ob-select-input"
                                value={chosenRight}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => {
                                  const nextMap = { ...map, [pair.left]: e.target.value };
                                  handleAnswerChange(q, nextMap);
                                }}
                              >
                                <option value="">Select match...</option>
                                {rightChoices.map((rc) => (
                                  <option key={rc} value={rc}>
                                    {rc}
                                  </option>
                                ))}
                              </select>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Structured Table Notes split into subsections (e.g. Q15a i-vi) */}
                    {q.type === 'table_notes' && q.structuredFields && (
                      <div className="ob-subtable-stack" onClick={(e) => e.stopPropagation()}>
                        {q.structuredFields.map((field) => {
                          const map =
                            typeof ans === 'object' && !Array.isArray(ans) && ans !== null
                              ? ans
                              : {};
                          return (
                            <div key={field.id} className="ob-subtable-card">
                              <div className="ob-subtable-head">
                                <strong>
                                  {field.romanLabel} {field.label}
                                </strong>
                              </div>

                              <div className="ob-subtable-inputs">
                                {Array.from({ length: field.inputsCount }).map((_, idx) => {
                                  const key = `${field.id}-${idx}`;
                                  const subLabel = field.inputLabels?.[idx] ?? `Entry ${idx + 1}`;
                                  return (
                                    <div key={key} className="ob-subtable-input-row">
                                      {field.inputLabels?.[idx] && field.inputsCount > 1 && (
                                        <span className="ob-subtable-subtag">
                                          {field.inputLabels[idx]}:
                                        </span>
                                      )}
                                      <input
                                        type="text"
                                        aria-label={`${field.romanLabel} ${field.label} ${subLabel}`}
                                        className="ob-text-input"
                                        value={map[key] ?? ''}
                                        readOnly={reviewMode}
                                        disabled={reviewMode}
                                        onChange={(e) => {
                                          if (reviewMode) return;
                                          handleAnswerChange(q, {
                                            ...map,
                                            [key]: e.target.value,
                                          });
                                        }}
                                      />
                                    </div>
                                  );
                                })}
                              </div>

                              {reviewMode && isChecked && (
                                <div className="ob-subtable-expected">
                                  <strong>Mark scheme:</strong> {field.expectedNotes}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Subjective Writing (read-only in Review Mode) */}
                    {q.type === 'theory_writing' && (
                      <div className="ob-theory-box" onClick={(e) => e.stopPropagation()}>
                        <textarea
                          rows={4}
                          aria-label={`Question ${q.number} Subjective response draft`}
                          className="ob-textarea"
                          placeholder="Write your response using evidence from the Insert..."
                          value={theoryDraft?.draftText ?? ''}
                          readOnly={reviewMode}
                          disabled={reviewMode}
                          onChange={(e) => {
                            if (reviewMode) return;
                            const next = saveTheoryDraftOnAttempt(attempt, q.number, {
                              draftText: e.target.value,
                            });
                            setAttempt(next);
                          }}
                        />

                        {(() => {
                          const resolvedSelfChecks = Array.isArray(q.selfCheckPrompts)
                            ? q.selfCheckPrompts
                            : DEFAULT_SELF_CHECK_PROMPTS;
                          if (resolvedSelfChecks.length === 0) return null;
                          return (
                            <div className="ob-selfcheck-list">
                              <div className="ob-selfcheck-heading">Self-check against mark guide:</div>
                              {resolvedSelfChecks.map((prompt) => {
                                const checked = (theoryDraft?.checkedItems ?? []).includes(prompt);
                                return (
                                  <label key={prompt} className="ob-selfcheck-item">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      disabled={reviewMode}
                                      onChange={() => {
                                        if (reviewMode) return;
                                        const prevItems = (theoryDraft?.checkedItems ?? []).filter(
                                          (x) => x !== '__none__'
                                        );
                                        const nextItems = checked
                                          ? prevItems.filter((x) => x !== prompt)
                                          : [...prevItems, prompt];
                                        const next = saveTheoryDraftOnAttempt(attempt, q.number, {
                                          checkedItems: nextItems,
                                        });
                                        setAttempt(next);
                                      }}
                                    />
                                    <span>{prompt}</span>
                                  </label>
                                );
                              })}
                              <label key="__none__" className="ob-selfcheck-item">
                                <input
                                  type="checkbox"
                                  checked={(theoryDraft?.checkedItems ?? []).includes('__none__')}
                                  disabled={reviewMode}
                                  onChange={() => {
                                    if (reviewMode) return;
                                    const hasNone = (theoryDraft?.checkedItems ?? []).includes(
                                      '__none__'
                                    );
                                    const next = saveTheoryDraftOnAttempt(attempt, q.number, {
                                      checkedItems: hasNone ? [] : ['__none__'],
                                    });
                                    setAttempt(next);
                                  }}
                                />
                                <span>None of the above</span>
                              </label>
                            </div>
                          );
                        })()}

                        {/* TODO: Future AI marking API will send studentAnswer + markGuide to API and return interpretation, content, language scores. */}
                        <div className="ob-ai-notice">
                          <Sparkles size={15} color="#6D28D9" style={{ flexShrink: 0 }} />
                          <span>
                            AI marking coming soon. In future, this will connect via API to assess
                            interpretation, content, and language against the mark guide.
                          </span>
                        </div>

                        {reviewMode && isChecked && (
                          <div className="ob-model-answer">
                            <strong>Mark scheme sample answer:</strong>{' '}
                            <span>
                              {q.modelAnswer?.trim()
                                ? q.modelAnswer
                                : 'No sample answer in mark scheme'}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Bottom-left Check button per question ONLY in Immediate feedback Test Mode */}
                    {!reviewMode && attempt.feedbackTiming === 'immediate' && (
                      <div className="ob-q-check-row">
                        <button
                          type="button"
                          className={`ob-check-btn ${
                            attempt.checkedQuestionNumbers.includes(q.number) ? 'checked' : ''
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            triggerImmediateCheck(q, true);
                          }}
                        >
                          <HelpCircle size={13} />
                          <span>Hint</span>
                        </button>
                      </div>
                    )}

                    {reviewMode && !reviewQRevealed && (
                      <div className="ob-review-click-prompt">
                        <span>Click this question to animate its Insert clue &amp; see feedback</span>
                        <button
                          type="button"
                          className="ob-mini-btn active"
                          onClick={(e) => {
                            e.stopPropagation();
                            playReviewAnimationForQuestion(q);
                          }}
                        >
                          <Play size={13} />
                          <span>Show feedback &amp; clue</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            {/* Bottom Pinned Persistent Feedback Fold (Test Mode: Hint only, no colors; Review Mode: Graded + Details) */}
            {activeQuestion && (
              <div
                ref={feedbackFoldRef}
                className={`ob-feedback-fold ${
                  reviewMode && isActiveChecked
                    ? activeGrade?.isTheory
                      ? 'state-theory'
                      : activeGrade?.correct
                        ? 'state-correct'
                        : 'state-wrong'
                    : !reviewMode && isActiveChecked
                      ? 'state-hint'
                      : ''
                }`}
                aria-live="polite"
              >
                <div className="ob-fold-top">
                  <div className="ob-fold-verdict">
                    {reviewMode && isActiveChecked ? (
                      activeGrade?.isTheory ? (
                        <>
                          <Sparkles size={17} color="#6D28D9" />
                          <strong>Subjective — Saved for Self-Check</strong>
                        </>
                      ) : activeGrade?.correct ? (
                        <>
                          <Star size={17} color="#D97706" fill="#FBBF24" />
                          <strong>Brilliant!</strong>
                        </>
                      ) : (
                        <>
                          <HelpCircle size={17} color="#DC2626" />
                          <strong>Look again</strong>
                        </>
                      )
                    ) : !reviewMode && isActiveChecked ? (
                      <>
                        <HelpCircle size={16} color="#6D28D9" />
                        <strong>Hint · Question {activeQuestion.number}</strong>
                      </>
                    ) : (
                      <>
                        <BookOpen size={16} color="#6D28D9" />
                        <strong>
                          Question {activeQuestion.number} · {activeQuestion.marks}{' '}
                          {activeQuestion.marks === 1 ? 'mark' : 'marks'}
                        </strong>
                      </>
                    )}
                  </div>

                  {reviewMode ? (
                    <span
                      className="ob-fold-score"
                      title={`${scoreSummary.earned} of ${scoreSummary.totalDeterministic} auto-marked marks (${scoreSummary.totalPaperMarks} total marks incl. Subjective)`}
                    >
                      Score: {scoreSummary.earned} / {scoreSummary.totalDeterministic} marks
                    </span>
                  ) : (
                    <span className="ob-fold-score">
                      Answered: {scoreSummary.answeredCount} / {scoreSummary.totalQuestions}
                    </span>
                  )}
                </div>

                {isActiveChecked ? (
                  reviewMode ? (
                    /* Layered expandable details panel inside Feedback Fold for Review Mode */
                    <div className="ob-review-fold-layer">
                      <button
                        type="button"
                        className="ob-review-details-toggle"
                        aria-expanded={reviewDetailsOpen}
                        onClick={() => setReviewDetailsOpen((o) => !o)}
                        data-evidence-anchor={!reviewDetailsOpen ? 'true' : undefined}
                      >
                        <span>
                          {reviewDetailsOpen
                            ? 'Hide explanation, distractor reason & clues'
                            : `Show explanation, distractor reason & Insert clues (${activeQuestion.evidenceLinks.length})`}
                        </span>
                        {reviewDetailsOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>

                      {reviewDetailsOpen && (
                        <div className="ob-fold-details-panel">
                          <p className="ob-fold-exp">
                            <strong>Explanation:</strong> {activeQuestion.explanation}
                          </p>
                          {activeQuestion.hint && (
                            <p className="ob-fold-exp">
                              <strong>Distractor reason &amp; clue focus:</strong>{' '}
                              {activeQuestion.hint}
                            </p>
                          )}
                          {!highlightsResetActive && activeQuestion.evidenceLinks.length > 0 && (
                            <div className="ob-evidence-row" data-evidence-anchor="true">
                              {activeQuestion.evidenceLinks.map((link, idx) => (
                                <button
                                  key={`${link.paragraphId}-${idx}`}
                                  type="button"
                                  className="ob-evidence-chip"
                                  onClick={() => handleEvidenceClick(link, idx)}
                                >
                                  <span className="ob-ev-para">
                                    {formatParaLabel(link.paragraphId)}
                                  </span>
                                  <span className="ob-ev-note">{link.note}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      {!highlightsResetActive && (
                        <div className="ob-fold-hint-bar">
                          {!hintMinimized ? (
                            <p className="ob-fold-exp">
                              <strong>Hint:</strong>{' '}
                              {activeQuestion.hint ??
                                'Check the highlighted paragraph in the Insert and review your choice carefully.'}
                            </p>
                          ) : (
                            <span className="ob-fold-exp" style={{ opacity: 0.78 }}>
                              Hint minimized.
                            </span>
                          )}
                          <button
                            type="button"
                            className="ob-hint-toggle-btn"
                            onClick={() => setHintMinimized((m) => !m)}
                          >
                            {hintMinimized ? 'Show hint' : 'Minimize hint'}
                          </button>
                        </div>
                      )}

                      {!highlightsResetActive &&
                        !hintMinimized &&
                        activeQuestion.evidenceLinks.length > 0 && (
                          <div className="ob-evidence-row" data-evidence-anchor="true">
                            {activeQuestion.evidenceLinks.map((link, idx) => (
                              <button
                                key={`${link.paragraphId}-${idx}`}
                                type="button"
                                className="ob-evidence-chip"
                                onClick={() => handleEvidenceClick(link, idx)}
                              >
                                <span className="ob-ev-para">
                                  {formatParaLabel(link.paragraphId)}
                                </span>
                                <span className="ob-ev-note">{link.note}</span>
                              </button>
                            ))}
                          </div>
                        )}
                    </>
                  )
                ) : (
                  <p className="ob-fold-exp">
                    {reviewMode
                      ? 'Click this question card or "Show feedback & clue" to animate the Insert clue and reveal feedback.'
                      : attempt.feedbackTiming === 'immediate'
                        ? 'Select an answer, then click Hint beneath the question whenever you want a hint and Insert clues.'
                        : 'Your answers save silently. Finish Question 10 to see your results, clues, and color-coded review.'}
                  </p>
                )}

                <div className="ob-fold-actions">
                  {!reviewMode && (
                    <button
                      type="button"
                      className="btn btn-primary ob-fold-btn"
                      onClick={handleNextPageOrFinish}
                    >
                      <span>
                        {attempt.currentPage + 1 < totalPages
                          ? 'Next 5 Questions'
                          : 'Finish & Submit'}
                      </span>
                      <ArrowRight size={15} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Mobile Floating Jump Button (< 1024px) */}
      {!showResultsScreen && (
        <button
          type="button"
          className="ob-mobile-jump-fab"
          onClick={() => setMobileTab((t) => (t === 'insert' ? 'questions' : 'insert'))}
        >
          {mobileTab === 'insert' ? (
            <>
              <HelpCircle size={16} />
              <span>Questions</span>
            </>
          ) : (
            <>
              <BookOpen size={16} />
              <span>Insert</span>
            </>
          )}
        </button>
      )}

      {/* Settings Modal (Change Feedback Timing Anytime — 2 Modes) */}
      {settingsOpen && (
        <div
          className="lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Practice settings"
          onClick={() => setSettingsOpen(false)}
        >
          <div className="glass-card ob-settings-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="section-title">When do you want feedback?</h2>
              <button
                type="button"
                className="ob-icon-btn"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
              >
                <X size={16} />
              </button>
            </div>

            <div className="ob-settings-list">
              {(
                [
                  { id: 'immediate', label: 'Immediate feedback' },
                  { id: 'at_end', label: 'At the end only' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`practice-option-btn ${
                    attempt.feedbackTiming === opt.id ? 'correct' : ''
                  }`}
                  onClick={() => handleChooseTiming(opt.id)}
                >
                  <span>{opt.label}</span>
                  {attempt.feedbackTiming === opt.id && (
                    <span className="pill pill-purple">Active</span>
                  )}
                </button>
              ))}
            </div>

            <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <button type="button" className="btn btn-glass" onClick={handleResetAttempt}>
                <RotateCcw size={15} />
                <span>Reset Attempt</span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSettingsOpen(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Skipped Questions Confirmation Dialog before Submission */}
      {skippedModalNumbers && skippedModalNumbers.length > 0 && (
        <div
          className="lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Unanswered questions check"
          onClick={() => setSkippedModalNumbers(null)}
        >
          <div className="glass-card ob-settings-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="section-title">You skipped some questions</h2>
            <p className="focus-lead" style={{ marginTop: 8, marginBottom: 14 }}>
              You left {skippedModalNumbers.length}{' '}
              {skippedModalNumbers.length === 1 ? 'question' : 'questions'} unanswered:{' '}
              <strong>Q{skippedModalNumbers.join(', Q')}</strong>. Would you like to attempt them or
              submit now?
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const firstSkipped = skippedModalNumbers[0];
                  setSkippedModalNumbers(null);
                  handleSelectQuestion(firstSkipped);
                }}
              >
                Attempt Question {skippedModalNumbers[0]}
              </button>
              <button
                type="button"
                className="btn btn-glass"
                onClick={finalizeTestSubmission}
              >
                Submit Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 40-Minute Time Is Up Modal */}
      {timeUpModalOpen && (
        <div
          className="lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Time is up"
        >
          <div className="glass-card ob-settings-modal ob-timeup-modal">
            <div className="ob-timeup-icon" aria-hidden="true">
              <Hourglass size={34} />
            </div>
            <h2 className="section-title">Time is up!</h2>
            <p className="focus-lead ob-timeup-copy">
              Your 40-minute Reading time has ended. Only the answers you completed before the
              timer ran out have been saved.
            </p>
            <div className="ob-timeup-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setTimeUpModalOpen(false);
                  handleStartReviewMode(1);
                }}
              >
                <Eye size={17} />
                <span>Proceed to Review</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offline Vocabulary Synonym / Glossary Popover */}
      {vocabPopup && (
        <div
          className="ob-vocab-popover"
          style={{ left: `${vocabPopup.x}px`, top: `${vocabPopup.y}px` }}
          role="dialog"
          aria-label={`Word meaning for ${vocabPopup.word}`}
        >
          <button
            type="button"
            className="ob-vocab-close"
            onClick={() => setVocabPopup(null)}
            aria-label="Close definition"
          >
            <X size={13} />
          </button>
          <h4 className="ob-vocab-word">{vocabPopup.word}</h4>
          <span className="ob-vocab-source">{vocabPopup.source}</span>
          <p className="ob-vocab-def">{vocabPopup.synonyms}</p>
        </div>
      )}
    </div>
  );
};
