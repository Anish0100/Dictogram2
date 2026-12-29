import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  GraduationCap,
  Hand,
  Lightbulb,
  Lock,
  Pencil,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import {
  ExamExtractLevelId,
  ExtractClickablePhrase,
  ExtractOptionKind,
  ExtractQuestionOption,
  MetaphorPracticeLevelId,
  PRACTICE_LEVELS,
  PERSONIFICATION_EXTRACTS,
  PersonificationExtract,
  getPersonificationExtractsForLevel,
} from '../data/personificationExtracts';
import {
  PERSONIFICATION_IMAGES,
  PERSONIFICATION_IMAGE_MAP,
  PERSONIFICATION_PAIRS,
  PersonificationHotspotLink,
  PersonificationImageAsset,
  PersonificationPair,
  PersonificationPracticeOption,
  pickTwoDistinctPersonificationImages,
  selectPersonificationSessionPairs,
  selectPersonificationStage2PracticePair,
  validateUserPersonification,
} from '../data/personificationPairs';
import { DictogramProgress, MasteryStatus } from '../types';

interface PersonificationPageProps {
  progress: DictogramProgress;
  onMarkSeen: (topicId: string, label: string, path: string) => void;
  onUpdateTopicStatus: (
    topicId: string,
    status: MasteryStatus,
    label?: string,
    path?: string
  ) => void;
}

type ActiveStage = 1 | 2 | 3;
type CornerTipState = 'hidden' | 'collapsed' | 'step1' | 'step2' | 'dismissed';

interface ArrowCurve {
  id: 1 | 2;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx: number;
  cy: number;
  direction: 'AtoB' | 'BtoA';
}

interface PendingDotLink {
  id: 1 | 2;
  startSide: 'A' | 'B';
  targetSide: 'A' | 'B';
}

interface ExtractSegment {
  key: string;
  text: string;
  isWhitespace?: boolean;
  clickable?: ExtractClickablePhrase;
}

const MAX_STAGE1_PAIRS = 5;
const MAX_STAGE2_PRACTICES = 5;

function shuffleOptions<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildExtractSegments(extract: PersonificationExtract): ExtractSegment[] {
  const matches: Array<{
    start: number;
    end: number;
    clickable: ExtractClickablePhrase;
  }> = [];

  for (const cp of extract.clickablePhrases) {
    const idx = extract.text.indexOf(cp.phrase);
    if (idx !== -1) {
      matches.push({ start: idx, end: idx + cp.phrase.length, clickable: cp });
    }
  }

  matches.sort((a, b) => a.start - b.start);

  const segments: ExtractSegment[] = [];
  let cursor = 0;

  const pushPlainChunk = (chunk: string, offsetBase: number) => {
    const parts = chunk.split(/(\s+)/);
    let localPos = offsetBase;
    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        segments.push({ key: `ws-${localPos}`, text: part, isWhitespace: true });
      } else {
        segments.push({
          key: `lit-${localPos}`,
          text: part,
          clickable: {
            phrase: part,
            kind: 'literal',
            feedback:
              'That word is literal — find where a non-human thing performs a human action, duty, or emotion.',
          },
        });
      }
      localPos += part.length;
    }
  };

  for (const m of matches) {
    if (m.start < cursor) continue;
    if (m.start > cursor) {
      pushPlainChunk(extract.text.slice(cursor, m.start), cursor);
    }
    segments.push({
      key: `cp-${m.start}`,
      text: extract.text.slice(m.start, m.end),
      clickable: m.clickable,
    });
    cursor = m.end;
  }
  if (cursor < extract.text.length) {
    pushPlainChunk(extract.text.slice(cursor), cursor);
  }
  return segments;
}

export const PersonificationPage: React.FC<PersonificationPageProps> = ({
  onMarkSeen,
  onUpdateTopicStatus,
}) => {
  // Stage 1 state
  const [sessionPairs, setSessionPairs] = useState<PersonificationPair[]>(() =>
    selectPersonificationSessionPairs()
  );
  const [pairIdx, setPairIdx] = useState(0);
  const [exploredSidesByPair, setExploredSidesByPair] = useState<Record<string, string[]>>({});
  const [completedLinkIdsByPair, setCompletedLinkIdsByPair] = useState<Record<string, number[]>>({});
  const [completedPairIds, setCompletedPairIds] = useState<string[]>([]);
  const [activeFocus, setActiveFocus] = useState<{ side: 'A' | 'B'; id: 1 | 2 } | null>(null);
  const [pendingLink, setPendingLink] = useState<PendingDotLink | null>(null);
  const [idleUrgent, setIdleUrgent] = useState(false);
  const [justFoundLink, setJustFoundLink] = useState(false);
  const [bouncingDotId, setBouncingDotId] = useState<1 | 2 | null>(null);
  const [introPhase, setIntroPhase] = useState<'waiting' | 'blinking' | 'done'>('waiting');

  // Non-blocking Personification vs. Metaphor corner guide card (triggers once per lesson on Example 2)
  const [cornerTipState, setCornerTipState] = useState<CornerTipState>('hidden');
  const [cornerTipTriggeredOnce, setCornerTipTriggeredOnce] = useState(false);

  // Stage gating
  const [activeStage, setActiveStage] = useState<ActiveStage>(1);
  const [stage2Unlocked, setStage2Unlocked] = useState(false);
  const [stage2Completed, setStage2Completed] = useState(false);
  const [stage3Unlocked, setStage3Unlocked] = useState(false);
  const [stage3Completed, setStage3Completed] = useState(false);
  const [stage2Pulse, setStage2Pulse] = useState(false);
  const [stage3Pulse, setStage3Pulse] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Stage 2 state
  const [selectedLevel, setSelectedLevel] = useState<MetaphorPracticeLevelId | null>(null);
  const [stage2PracticesCount, setStage2PracticesCount] = useState(0);
  const [stage2ChoiceOpen, setStage2ChoiceOpen] = useState(false);

  // Basic Stage 2 state
  const [practicePair, setPracticePair] = useState<PersonificationPair>(() =>
    selectPersonificationStage2PracticePair([])
  );
  const [shuffledBasicOpts, setShuffledBasicOpts] = useState<PersonificationPracticeOption[]>([]);
  const [selectedBasicOptId, setSelectedBasicOptId] = useState<string | null>(null);

  // Exam Extract Stage 2 state
  const [usedExtractIds, setUsedExtractIds] = useState<string[]>([]);
  const [currentExtract, setCurrentExtract] = useState<PersonificationExtract | null>(null);
  const [shuffledExtractOpts, setShuffledExtractOpts] = useState<ExtractQuestionOption[]>([]);
  const [foundPersonificationPhrases, setFoundPersonificationPhrases] = useState<string[]>([]);
  const [syncedOptionIds, setSyncedOptionIds] = useState<string[]>([]);
  const [wrongOptionIds, setWrongOptionIds] = useState<string[]>([]);
  const [wrongTokenKeys, setWrongTokenKeys] = useState<string[]>([]);
  const [wrongSelection, setWrongSelection] = useState<{
    tokenKey?: string;
    text: string;
    kind: ExtractOptionKind;
    message: string;
  } | null>(null);
  const [extractStatusBanner, setExtractStatusBanner] = useState<{
    kind: 'correct' | 'progress';
    headline: string;
    counterLabel: string;
    message: string;
  } | null>(null);

  // Stage 3 state
  const [createImages, setCreateImages] = useState<
    [PersonificationImageAsset, PersonificationImageAsset]
  >(() => pickTwoDistinctPersonificationImages());
  const [pickingSlot, setPickingSlot] = useState<'A' | 'B'>('A');
  const [userSentence, setUserSentence] = useState('');
  const [createFeedback, setCreateFeedback] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  // Scroll & SVG refs
  const stage2AnchorRef = useRef<HTMLDivElement | null>(null);
  const stage3AnchorRef = useRef<HTMLDivElement | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const dotARefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const dotBRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const [arrowCurves, setArrowCurves] = useState<ArrowCurve[]>([]);

  useEffect(() => {
    onMarkSeen(
      'language-devices',
      'Personification: Human Traits',
      '/language-devices/personification'
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3000);
  }, []);

  const currentPair = sessionPairs[pairIdx];
  const currentImgA = currentPair ? PERSONIFICATION_IMAGE_MAP[currentPair.imageA] : undefined;
  const currentImgB = currentPair ? PERSONIFICATION_IMAGE_MAP[currentPair.imageB] : undefined;

  // Trigger non-blocking corner comparison guide ONCE on Example 2 (Alarm Clock vs. Guard)
  useEffect(() => {
    if (
      activeStage === 1 &&
      currentPair?.triggersCornerTip &&
      !cornerTipTriggeredOnce &&
      cornerTipState === 'hidden'
    ) {
      setCornerTipTriggeredOnce(true);
      setCornerTipState('collapsed');
    }
  }, [activeStage, cornerTipState, cornerTipTriggeredOnce, currentPair]);

  const currentExploredSides = useMemo(
    () => (currentPair ? exploredSidesByPair[currentPair.id] ?? [] : []),
    [currentPair, exploredSidesByPair]
  );

  const currentCompletedLinks = useMemo(
    () => (currentPair ? completedLinkIdsByPair[currentPair.id] ?? [] : []),
    [currentPair, completedLinkIdsByPair]
  );

  const anyDotClickedInCurrentPair = currentExploredSides.length > 0;
  const isCurrentPairComplete =
    currentPair !== undefined && currentCompletedLinks.length === currentPair.hotspots.length;
  const pairsExploredCount = completedPairIds.length;
  const introSpotlighting = introPhase === 'blinking';

  useEffect(() => {
    if (activeStage !== 1 || !currentPair || anyDotClickedInCurrentPair) {
      setIntroPhase('done');
      return;
    }
    setIntroPhase('waiting');
  }, [activeStage, anyDotClickedInCurrentPair, currentPair, pairIdx]);

  const startIntroBlink = useCallback(() => {
    setIntroPhase((prev) => (prev === 'waiting' ? 'blinking' : prev));
  }, []);

  useEffect(() => {
    if (activeStage !== 1 || introPhase !== 'waiting' || anyDotClickedInCurrentPair) return;

    const checkFullView = () => {
      const el = stageContainerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const fitsInViewport = rect.height <= vh - 16;
      const inFullView = fitsInViewport
        ? rect.top >= 0 && rect.bottom <= vh
        : rect.top >= 0 && rect.top <= vh * 0.25;
      if (inFullView) {
        startIntroBlink();
      }
    };

    const initialTimer = window.setTimeout(checkFullView, 180);
    window.addEventListener('scroll', checkFullView, { passive: true });
    window.addEventListener('resize', checkFullView);
    return () => {
      window.clearTimeout(initialTimer);
      window.removeEventListener('scroll', checkFullView);
      window.removeEventListener('resize', checkFullView);
    };
  }, [activeStage, anyDotClickedInCurrentPair, introPhase, startIntroBlink]);

  useEffect(() => {
    if (introPhase !== 'blinking') return;
    const timer = window.setTimeout(() => {
      setIntroPhase('done');
    }, 2250);
    return () => window.clearTimeout(timer);
  }, [introPhase]);

  const nextUnclickedSpotId = useMemo(() => {
    if (!currentPair || pendingLink || introPhase !== 'done') return null;
    const next = currentPair.hotspots.find((h) => !currentCompletedLinks.includes(h.id));
    return next ? next.id : null;
  }, [currentCompletedLinks, currentPair, introPhase, pendingLink]);

  useEffect(() => {
    if (!pendingLink) {
      setIdleUrgent(false);
      return;
    }
    setIdleUrgent(false);
    const timer = window.setTimeout(() => {
      setIdleUrgent(true);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [pendingLink]);

  useEffect(() => {
    setShuffledBasicOpts(shuffleOptions(practicePair.practiceOptions));
    setSelectedBasicOptId(null);
  }, [practicePair]);

  const measureArrows = useCallback(() => {
    const container = stageContainerRef.current;
    if (!container || activeStage !== 1 || !currentPair) {
      setArrowCurves([]);
      return;
    }

    const box = container.getBoundingClientRect();
    const curves: ArrowCurve[] = [];

    for (const spot of currentPair.hotspots) {
      const btnA = dotARefs.current[spot.id];
      const btnB = dotBRefs.current[spot.id];
      if (!btnA || !btnB) continue;

      const rectA = btnA.getBoundingClientRect();
      const rectB = btnB.getBoundingClientRect();
      const ax = rectA.left + rectA.width / 2 - box.left;
      const ay = rectA.top + rectA.height / 2 - box.top;
      const bx = rectB.left + rectB.width / 2 - box.left;
      const by = rectB.top + rectB.height / 2 - box.top;

      const isBtoA =
        pendingLink?.id === spot.id
          ? pendingLink.startSide === 'B'
          : activeFocus?.id === spot.id && activeFocus.side === 'B';

      const x1 = isBtoA ? bx : ax;
      const y1 = isBtoA ? by : ay;
      const x2 = isBtoA ? ax : bx;
      const y2 = isBtoA ? ay : by;

      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const arcLift = spot.id === 1 ? -54 : 46;

      curves.push({
        id: spot.id,
        x1,
        y1,
        x2,
        y2,
        cx: mx,
        cy: my + arcLift,
        direction: isBtoA ? 'BtoA' : 'AtoB',
      });
    }

    setArrowCurves(curves);
  }, [activeFocus, activeStage, currentPair, pendingLink]);

  useLayoutEffect(() => {
    measureArrows();
    const container = stageContainerRef.current;
    if (!container) return;

    const ro = new ResizeObserver(() => measureArrows());
    ro.observe(container);
    window.addEventListener('resize', measureArrows);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureArrows);
    };
  }, [measureArrows, pairIdx, activeFocus, pendingLink, currentExploredSides.length]);

  const handleHotspotTap = (side: 'A' | 'B', spotId: 1 | 2) => {
    if (!currentPair) return;

    setIntroPhase('done');
    setActiveFocus({ side, id: spotId });
    setBouncingDotId(spotId);
    window.setTimeout(() => {
      setBouncingDotId((prev) => (prev === spotId ? null : prev));
    }, 520);

    const sideKey = `${side}-${spotId}`;
    const existingSides = exploredSidesByPair[currentPair.id] ?? [];
    const updatedSides = existingSides.includes(sideKey)
      ? existingSides
      : [...existingSides, sideKey];

    if (!existingSides.includes(sideKey)) {
      setExploredSidesByPair((prev) => ({
        ...prev,
        [currentPair.id]: updatedSides,
      }));
    }

    if (!completedPairIds.includes(currentPair.id)) {
      setCompletedPairIds((prev) =>
        prev.includes(currentPair.id) ? prev : [...prev, currentPair.id]
      );
    }

    const alreadyLinked = currentCompletedLinks.includes(spotId);
    const otherSide: 'A' | 'B' = side === 'A' ? 'B' : 'A';
    const otherSideDone = updatedSides.includes(`${otherSide}-${spotId}`);

    if (alreadyLinked || otherSideDone) {
      setPendingLink(null);
      setIdleUrgent(false);
      setJustFoundLink(true);

      if (!alreadyLinked) {
        const nextLinks = [...currentCompletedLinks, spotId];
        setCompletedLinkIdsByPair((prev) => ({
          ...prev,
          [currentPair.id]: nextLinks,
        }));
      }
      return;
    }

    setJustFoundLink(false);
    setPendingLink({
      id: spotId,
      startSide: side,
      targetSide: otherSide,
    });
  };

  const unlockAndGoToStage2 = () => {
    setPendingLink(null);
    setIdleUrgent(false);
    setStage2Unlocked(true);
    setActiveStage(2);
    setStage2Pulse(true);
    showToast('Stage 2 unlocked. Great choice.');
    onUpdateTopicStatus(
      'language-devices',
      'Practising',
      'Personification — Stage 2 Unlocked',
      '/language-devices/personification'
    );
    window.setTimeout(() => {
      stage2AnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    window.setTimeout(() => setStage2Pulse(false), 1800);
  };

  const handleStage1Another = () => {
    setActiveFocus(null);
    setPendingLink(null);
    setIdleUrgent(false);
    setJustFoundLink(false);
    if (pairIdx + 1 < sessionPairs.length) {
      setPairIdx((i) => i + 1);
    }
  };

  const loadNextQuestionForLevel = useCallback(
    (level: MetaphorPracticeLevelId, currentUsedIds: string[]) => {
      setStage2ChoiceOpen(false);
      if (level === 'basic') {
        const exclude = [...sessionPairs.map((p) => p.id), practicePair.id];
        setPracticePair(selectPersonificationStage2PracticePair(exclude));
        setSelectedBasicOptId(null);
        setCurrentExtract(null);
        return;
      }

      const pool = getPersonificationExtractsForLevel(level as ExamExtractLevelId).filter(
        (ext) => !currentUsedIds.includes(ext.id)
      );
      if (pool.length === 0) {
        setCurrentExtract(null);
        setFoundPersonificationPhrases([]);
        setSyncedOptionIds([]);
        setWrongOptionIds([]);
        setWrongTokenKeys([]);
        setWrongSelection(null);
        setExtractStatusBanner(null);
        return;
      }
      const next = pool[0];
      setCurrentExtract(next);
      setShuffledExtractOpts(shuffleOptions(next.options));
      setFoundPersonificationPhrases([]);
      setSyncedOptionIds([]);
      setWrongOptionIds([]);
      setWrongTokenKeys([]);
      setWrongSelection(null);
      setExtractStatusBanner(null);
    },
    [practicePair.id, sessionPairs]
  );

  const handleSelectPracticeLevel = (level: MetaphorPracticeLevelId) => {
    setSelectedLevel(level);
    loadNextQuestionForLevel(level, usedExtractIds);
  };

  const handleChangeLevel = () => {
    setSelectedLevel(null);
    setStage2ChoiceOpen(false);
    setFoundPersonificationPhrases([]);
    setSyncedOptionIds([]);
    setWrongOptionIds([]);
    setWrongTokenKeys([]);
    setWrongSelection(null);
    setExtractStatusBanner(null);
    setSelectedBasicOptId(null);
  };

  const handleSelectBasicOption = (opt: PersonificationPracticeOption) => {
    if (selectedBasicOptId) return;
    setSelectedBasicOptId(opt.id);
    setStage2PracticesCount((c) => {
      const next = c + 1;
      if (next >= MAX_STAGE2_PRACTICES) {
        setStage2Completed(true);
      }
      return next;
    });
    setStage2ChoiceOpen(true);
  };

  const handleSelectExtractChoice = (params: {
    kind: ExtractOptionKind;
    text: string;
    detailFeedback: string;
    tokenKey?: string;
    optionId?: string;
  }) => {
    if (!currentExtract || stage2ChoiceOpen) return;
    const targetTotal = Math.min(2, currentExtract.personificationPhrases.length);
    if (foundPersonificationPhrases.length >= targetTotal) return;

    if (params.kind !== 'personification') {
      const cleanDetail = params.detailFeedback.replace(/^(Look again[^.]*\.|Careful[^.]*\.?\s*)/i, '');
      let reason = cleanDetail;
      if (params.kind === 'simile') {
        reason = `Look carefully — "like" or "as" builds a simile, not personification. ${cleanDetail}`;
      } else if (params.kind === 'metaphor') {
        reason = `Remember: calling one object another object (or animal) without human actions or feelings is a metaphor, not personification. ${cleanDetail}`;
      }

      if (params.optionId) {
        setWrongOptionIds((prev) =>
          prev.includes(params.optionId!) ? prev : [...prev, params.optionId!]
        );
      }

      let resolvedTokenKey = params.tokenKey;
      if (!resolvedTokenKey) {
        const allSegs = buildExtractSegments(currentExtract);
        const targetLower = params.text.toLowerCase();
        const matchSeg =
          allSegs.find(
            (seg) =>
              seg.clickable &&
              seg.clickable.kind === params.kind &&
              (targetLower.includes(seg.clickable.phrase.toLowerCase()) ||
                seg.clickable.phrase.toLowerCase().includes(targetLower))
          ) ??
          allSegs.find(
            (seg) =>
              seg.clickable &&
              seg.clickable.phrase.length >= 5 &&
              targetLower.includes(seg.clickable.phrase.toLowerCase())
          );
        resolvedTokenKey = matchSeg?.key;
      }

      setWrongSelection({
        tokenKey: resolvedTokenKey,
        text: params.text,
        kind: params.kind,
        message: reason,
      });
      if (resolvedTokenKey) {
        setWrongTokenKeys((prev) =>
          prev.includes(resolvedTokenKey!) ? prev : [...prev, resolvedTokenKey!]
        );
      }
      return;
    }

    setWrongSelection(null);

    const matchedPhrase =
      currentExtract.personificationPhrases.find(
        (pp) =>
          pp.toLowerCase() === params.text.toLowerCase() ||
          params.text.toLowerCase().includes(pp.toLowerCase())
      ) ?? params.text;

    const alreadyFound = foundPersonificationPhrases.includes(matchedPhrase);
    const nextFound = alreadyFound
      ? foundPersonificationPhrases
      : [...foundPersonificationPhrases, matchedPhrase];
    setFoundPersonificationPhrases(nextFound);

    const matchingOpt = shuffledExtractOpts.find(
      (opt) =>
        opt.kind === 'personification' &&
        (opt.id === params.optionId ||
          opt.text.toLowerCase().includes(matchedPhrase.toLowerCase()))
    );
    if (matchingOpt) {
      setSyncedOptionIds((prev) =>
        prev.includes(matchingOpt.id) ? prev : [...prev, matchingOpt.id]
      );
    }

    const cleanDetail = params.detailFeedback.replace(/^(Correct!|Yes!|Spot on!|Great catch!)\s*/i, '');
    const remaining = targetTotal - nextFound.length;

    if (remaining > 0) {
      setExtractStatusBanner({
        kind: 'progress',
        headline: 'Spot on! 🎉',
        counterLabel: `${remaining} more to find`,
        message: cleanDetail,
      });
      return;
    }

    setExtractStatusBanner({
      kind: 'correct',
      headline: 'Brilliant! 👏',
      counterLabel: targetTotal === 1 ? 'Personification found!' : `All ${targetTotal} found!`,
      message: targetTotal === 1 ? `${cleanDetail} ${currentExtract.explanation}` : currentExtract.explanation,
    });
    setUsedExtractIds((prev) =>
      prev.includes(currentExtract.id) ? prev : [...prev, currentExtract.id]
    );
    setStage2PracticesCount((c) => {
      const next = c + 1;
      if (next >= MAX_STAGE2_PRACTICES) {
        setStage2Completed(true);
      }
      return next;
    });
    setStage2ChoiceOpen(true);
  };

  const unlockAndGoToStage3 = () => {
    setStage2ChoiceOpen(false);
    setStage2Completed(stage2PracticesCount >= MAX_STAGE2_PRACTICES);
    setStage3Unlocked(true);
    setActiveStage(3);
    setStage3Pulse(true);
    showToast('Stage 3 unlocked.');
    onUpdateTopicStatus(
      'language-devices',
      'Practising',
      'Personification — Stage 3 Unlocked',
      '/language-devices/personification'
    );
    window.setTimeout(() => {
      stage3AnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    window.setTimeout(() => setStage3Pulse(false), 1800);
  };

  const handleStage2Another = () => {
    if (!selectedLevel) return;
    const nextUsed =
      currentExtract && !usedExtractIds.includes(currentExtract.id)
        ? [...usedExtractIds, currentExtract.id]
        : usedExtractIds;
    loadNextQuestionForLevel(selectedLevel, nextUsed);
  };

  const handleDealRandomCreateImages = () => {
    setCreateImages(pickTwoDistinctPersonificationImages());
    setCreateFeedback(null);
  };

  const handlePickFromPool = (img: PersonificationImageAsset) => {
    const isHumanAsset = (asset: PersonificationImageAsset) => asset.category === 'person';
    const findOppositePartner = (picked: PersonificationImageAsset): PersonificationImageAsset => {
      const needHuman = !isHumanAsset(picked);
      const canonical = PERSONIFICATION_PAIRS.find(
        (p) => p.imageA === picked.id || p.imageB === picked.id
      );
      if (canonical) {
        const partnerId = canonical.imageA === picked.id ? canonical.imageB : canonical.imageA;
        const partnerAsset = PERSONIFICATION_IMAGE_MAP[partnerId];
        if (partnerAsset && isHumanAsset(partnerAsset) === needHuman) {
          return partnerAsset;
        }
      }
      return (
        PERSONIFICATION_IMAGES.find(
          (candidate) => candidate.id !== picked.id && isHumanAsset(candidate) === needHuman
        ) ?? picked
      );
    };

    setCreateImages(([a, b]) => {
      if (pickingSlot === 'A') {
        if (img.id === b.id) return [b, a];
        const nextB = isHumanAsset(img) === isHumanAsset(b) ? findOppositePartner(img) : b;
        return [img, nextB];
      }
      if (img.id === a.id) return [b, a];
      const nextA = isHumanAsset(img) === isHumanAsset(a) ? findOppositePartner(img) : a;
      return [nextA, img];
    });
    setCreateFeedback(null);
  };

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateUserPersonification(userSentence, createImages[0], createImages[1]);
    setCreateFeedback(res);
    if (res.valid) {
      setStage3Completed(true);
      onUpdateTopicStatus(
        'language-devices',
        'Mastered',
        'Personification — Mastered',
        '/language-devices/personification'
      );
    }
  };

  const handleRestartSession = () => {
    const freshPairs = selectPersonificationSessionPairs();
    setSessionPairs(freshPairs);
    setPairIdx(0);
    setExploredSidesByPair({});
    setCompletedLinkIdsByPair({});
    setCompletedPairIds([]);
    setActiveFocus(null);
    setPendingLink(null);
    setIdleUrgent(false);
    setJustFoundLink(false);
    setCornerTipTriggeredOnce(false);
    setCornerTipState('hidden');
    setActiveStage(1);
    setStage2Unlocked(false);
    setStage2Completed(false);
    setStage3Unlocked(false);
    setStage3Completed(false);
    setSelectedLevel(null);
    setStage2PracticesCount(0);
    setStage2ChoiceOpen(false);
    setUsedExtractIds([]);
    setCurrentExtract(null);
    setFoundPersonificationPhrases([]);
    setSyncedOptionIds([]);
    setWrongOptionIds([]);
    setWrongTokenKeys([]);
    setWrongSelection(null);
    setExtractStatusBanner(null);
    setPracticePair(selectPersonificationStage2PracticePair(freshPairs.map((p) => p.id)));
    setCreateImages(pickTwoDistinctPersonificationImages());
    setUserSentence('');
    setCreateFeedback(null);
  };

  const journeyPercent = useMemo(() => {
    if (stage3Completed) return 100;
    if (stage3Unlocked || stage2Completed) return 75;
    if (stage2Unlocked) return 50;
    return Math.max(8, Math.round((pairsExploredCount / MAX_STAGE1_PAIRS) * 45));
  }, [pairsExploredCount, stage2Completed, stage2Unlocked, stage3Completed, stage3Unlocked]);

  const activeHotspot: PersonificationHotspotLink | undefined = currentPair?.hotspots.find(
    (h) => h.id === activeFocus?.id
  );

  const selectedBasicOpt = shuffledBasicOpts.find((o) => o.id === selectedBasicOptId);
  const practiceImgA = PERSONIFICATION_IMAGE_MAP[practicePair.imageA];
  const practiceImgB = PERSONIFICATION_IMAGE_MAP[practicePair.imageB];

  const extractSegments = useMemo(
    () => (currentExtract ? buildExtractSegments(currentExtract) : []),
    [currentExtract]
  );

  const remainingInExamLevel = useMemo(() => {
    if (!selectedLevel || selectedLevel === 'basic') return 99;
    return PERSONIFICATION_EXTRACTS.filter(
      (e) => e.level === selectedLevel && !usedExtractIds.includes(e.id)
    ).length;
  }, [selectedLevel, usedExtractIds]);

  const getPopupStyle = (coords: { x: number; y: number }): React.CSSProperties => {
    const leftPct = coords.x > 52 ? Math.max(6, coords.x - 46) : Math.min(44, coords.x + 6);
    if (coords.y > 60) {
      return {
        left: `${leftPct}%`,
        bottom: `${Math.min(54, Math.max(10, 100 - coords.y + 4))}%`,
      };
    }
    return {
      left: `${leftPct}%`,
      top: `${Math.min(52, Math.max(18, coords.y - 6))}%`,
    };
  };

  useEffect(() => {
    if (!wrongSelection) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWrongSelection(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [wrongSelection]);

  return (
    <div
      className="metaphor-page"
      onClick={() => {
        if (wrongSelection) {
          setWrongSelection(null);
        }
      }}
    >
      <div className="metaphor-shell">
        <header className="lww-topbar">
          <div className="lww-brand">
            <div className="lww-brand-icon" aria-hidden="true">
              <BookOpen size={20} color="#FFFFFF" />
            </div>
            <div>
              <div className="lww-brand-name">
                LearnWith<span>Words</span>
              </div>
              <div className="lww-brand-sub">English • Figurative Language</div>
            </div>
          </div>

          <nav className="lww-nav" aria-label="Lesson quick links">
            <Link to="/" className="lww-nav-link">
              Home
            </Link>
            <Link to="/language-devices" className="lww-nav-link active">
              Lessons
            </Link>
            <Link to="/dictoscope" className="lww-nav-link">
              Glossary
            </Link>
            <Link to="/progress" className="lww-progress-pill">
              <BarChart3 size={16} />
              <span>My Progress</span>
            </Link>
            <div className="lww-avatar" aria-label="Learner profile">
              <img src="/images/metaphor/girl.png" alt="Learner" />
            </div>
          </nav>
        </header>

        <div className="glass-card metaphor-card">
          <div className="metaphor-hero-row">
            <div className="metaphor-hero-copy">
              <span className="pill pill-purple metaphor-kicker">
                <Sparkles size={13} />
                <span>FIGURATIVE LANGUAGE • INTERACTIVE LESSON</span>
              </span>

              <h1 className="metaphor-title">Personification</h1>

              <p className="metaphor-lead">
                <strong>Personification</strong> makes inanimate objects, ideas, or natural
                elements behave like a person by giving them human qualities, actions, or feelings.
              </p>

              <p className="pathetic-fallacy-note">
                <em>
                  Note: When human <strong>emotions</strong> are given specifically to{' '}
                  <strong>nature or weather</strong> (like &ldquo;angry clouds&rdquo; or
                  &ldquo;weeping skies&rdquo;), it is called <strong>Pathetic Fallacy</strong>,
                  which is a type of personification.
                </em>
              </p>

              <div className="metaphor-meta-pills">
                <span className="pill pill-purple">
                  Pair {Math.min(pairIdx + 1, MAX_STAGE1_PAIRS)} of {MAX_STAGE1_PAIRS}
                </span>
                <span className="pill pill-amber">
                  Pairs explored: {pairsExploredCount} of {MAX_STAGE1_PAIRS}
                </span>
                <span className="pill pill-purple">
                  Stage 2: {stage2Unlocked ? 'Unlocked' : 'Locked'}
                </span>
                {activeStage === 1 && currentPair && (
                  <span className="pill pill-purple" style={{ textTransform: 'capitalize' }}>
                    Trait: {currentPair.transferredTrait}
                  </span>
                )}
              </div>
            </div>

            <aside className="journey-box" aria-label="Your Journey progress">
              <div className="journey-label">YOUR JOURNEY</div>

              <div className="journey-stepper">
                <button
                  type="button"
                  className={`journey-step-btn ${activeStage === 1 ? 'current' : ''} ${stage2Unlocked ? 'done' : ''}`}
                  onClick={() => setActiveStage(1)}
                >
                  <span className="journey-circle">
                    {stage2Unlocked ? <Check size={16} /> : <Eye size={16} />}
                  </span>
                  <span className="journey-step-num">Stage 1</span>
                  <span className="journey-step-name">Visualise</span>
                </button>

                <div className={`journey-connector ${stage2Unlocked ? 'filled' : ''}`} />

                <button
                  type="button"
                  className={`journey-step-btn ${activeStage === 2 ? 'current' : ''} ${stage2Completed ? 'done' : ''} ${!stage2Unlocked ? 'locked' : ''}`}
                  disabled={!stage2Unlocked}
                  onClick={() => stage2Unlocked && setActiveStage(2)}
                >
                  <span className="journey-circle">
                    {stage2Completed ? (
                      <Check size={16} />
                    ) : stage2Unlocked ? (
                      <Target size={16} />
                    ) : (
                      <Lock size={15} />
                    )}
                  </span>
                  <span className="journey-step-num">Stage 2</span>
                  <span className="journey-step-name">Practise</span>
                </button>

                <div className={`journey-connector ${stage3Unlocked ? 'filled' : ''}`} />

                <button
                  type="button"
                  className={`journey-step-btn ${activeStage === 3 ? 'current' : ''} ${stage3Completed ? 'done' : ''} ${!stage3Unlocked ? 'locked' : ''}`}
                  disabled={!stage3Unlocked}
                  onClick={() => stage3Unlocked && setActiveStage(3)}
                >
                  <span className="journey-circle">
                    {stage3Completed ? (
                      <Check size={16} />
                    ) : stage3Unlocked ? (
                      <Pencil size={15} />
                    ) : (
                      <Lock size={15} />
                    )}
                  </span>
                  <span className="journey-step-num">Stage 3</span>
                  <span className="journey-step-name">Create</span>
                </button>
              </div>

              <div className="journey-bar-head">
                <span>
                  Stage {activeStage} of 3:{' '}
                  {activeStage === 1 ? 'Visualise' : activeStage === 2 ? 'Practise' : 'Create'}
                </span>
                <span className="journey-pct">{journeyPercent}%</span>
              </div>
              <div
                className="journey-progress-track"
                role="progressbar"
                aria-valuenow={journeyPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="journey-progress-fill" style={{ width: `${journeyPercent}%` }} />
              </div>
            </aside>
          </div>

          {/* ===================================================== */}
          {/* STAGE 1: VISUALISE PERSONIFICATION                    */}
          {/* ===================================================== */}
          {activeStage === 1 && currentPair && currentImgA && currentImgB && (
            <section className="metaphor-stage-section" aria-label="Stage 1 Visualise comparisons">
              <div className="compare-stage-header">
                <h2 className="compare-section-heading">Give Human Qualities</h2>
                <div className="pair-progress-strip" style={{ marginBottom: 0 }}>
                  {sessionPairs.map((pair, idx) => {
                    const isDone = completedPairIds.includes(pair.id);
                    const isCurrent = idx === pairIdx;
                    const canJump = idx <= completedPairIds.length || isDone;
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        disabled={!canJump}
                        className={`pair-step-pill ${isCurrent ? 'current' : ''} ${isDone ? 'done' : ''}`}
                        onClick={() => {
                          if (canJump) {
                            setPendingLink(null);
                            setIdleUrgent(false);
                            setJustFoundLink(false);
                            setPairIdx(idx);
                            setActiveFocus(null);
                          }
                        }}
                      >
                        {isDone ? <Check size={13} /> : <span>{idx + 1}</span>}
                        <span>Pair {idx + 1}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="compare-panels-wrap" ref={stageContainerRef}>
                <svg className="compare-arrows-svg" aria-hidden="true">
                  <defs>
                    <marker id="pers-arrow-head-1" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
                      <path d="M0,1 L8,4.5 L0,8 Z" fill="#F97316" />
                    </marker>
                    <marker id="pers-arrow-head-2" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
                      <path d="M0,1 L8,4.5 L0,8 Z" fill="#3B82F6" />
                    </marker>
                    <marker id="pers-arrow-head-gold" markerWidth="10" markerHeight="10" refX="7" refY="5" orient="auto">
                      <path d="M0,1 L9,5 L0,9 Z" fill="#FBBF24" />
                    </marker>
                  </defs>

                  {arrowCurves.map((curve) => {
                    const isLinked = currentCompletedLinks.includes(curve.id);
                    const isPending = pendingLink?.id === curve.id;
                    const isActive = activeFocus?.id === curve.id;
                    if (!isLinked && !isPending && !isActive) return null;
                    const strokeColor = isPending
                      ? '#FBBF24'
                      : curve.id === 1
                        ? '#F97316'
                        : '#3B82F6';
                    const markerId = isPending
                      ? 'pers-arrow-head-gold'
                      : `pers-arrow-head-${curve.id}`;
                    return (
                      <path
                        key={`${curve.id}-${curve.direction}`}
                        d={`M ${curve.x1} ${curve.y1} Q ${curve.cx} ${curve.cy} ${curve.x2} ${curve.y2}`}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={isPending ? 4 : isActive ? 3.5 : 2.5}
                        strokeDasharray="8 7"
                        strokeLinecap="round"
                        opacity={isPending || isActive ? 1 : 0.58}
                        markerEnd={`url(#${markerId})`}
                        className={`${isPending || isActive ? 'arrow-draw-active' : ''} ${
                          isPending && idleUrgent ? 'arrow-nudge-shake' : ''
                        }`}
                      />
                    );
                  })}
                </svg>

                {/* Panel A (Non-human object/item) */}
                <div className="compare-panel" onPointerEnter={startIntroBlink}>
                  <div
                    key={`${currentPair.id}-tag-a`}
                    className={`compare-panel-tag ${introSpotlighting ? 'intro-blink-a' : ''}`}
                  >
                    <span aria-hidden="true">{currentImgA.emoji}</span>
                    <span>{currentImgA.label.toUpperCase()}</span>
                  </div>

                  <img src={currentImgA.src} alt={currentImgA.alt} className="compare-panel-img" />

                  {currentPair.hotspots.map((spot) => {
                    const isLinkDone = currentCompletedLinks.includes(spot.id);
                    const isStartLit =
                      pendingLink?.id === spot.id && pendingLink.startSide === 'A';
                    const isTargetGuide =
                      pendingLink?.id === spot.id && pendingLink.targetSide === 'A';
                    const isInviteNext =
                      !isLinkDone && !pendingLink && nextUnclickedSpotId === spot.id;
                    const isActive = activeFocus?.id === spot.id;
                    const isBouncing = bouncingDotId === spot.id;
                    return (
                      <React.Fragment key={`A-${spot.id}`}>
                        <button
                          ref={(el) => {
                            dotARefs.current[spot.id] = el;
                          }}
                          type="button"
                          className={`hotspot-dot color-${spot.id} ${
                            isLinkDone ? 'done-dim' : ''
                          } ${isStartLit ? 'start-lit' : ''} ${
                            isTargetGuide ? `target-guide ${idleUrgent ? 'urgent' : ''}` : ''
                          } ${isInviteNext ? 'invite-next' : ''} ${isActive ? 'active' : ''} ${
                            isBouncing ? 'bounce' : ''
                          }`}
                          style={{ left: `${spot.dotA.x}%`, top: `${spot.dotA.y}%` }}
                          onClick={() => handleHotspotTap('A', spot.id)}
                          aria-label={`Explore dot ${spot.id} on ${currentImgA.label}: ${spot.literalA} — ${spot.personificationA}`}
                          aria-pressed={currentExploredSides.includes(`A-${spot.id}`)}
                        >
                          {isLinkDone ? <Check size={16} strokeWidth={3} /> : <span>{spot.id}</span>}
                        </button>

                        {isTargetGuide && (
                          <div
                            className={`now-tap-badge ${spot.dotA.y < 32 ? 'below' : ''} ${
                              idleUrgent ? 'urgent' : ''
                            }`}
                            style={{ left: `${spot.dotA.x}%`, top: `${spot.dotA.y}%` }}
                          >
                            Now tap here
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}

                  {activeHotspot && currentExploredSides.includes(`A-${activeHotspot.id}`) && (
                    <div
                      className={`hotspot-popup color-${activeHotspot.id}`}
                      style={getPopupStyle(activeHotspot.dotA)}
                      role="status"
                      aria-live="polite"
                    >
                      <div className="hotspot-popup-head">
                        <span className={`popup-badge color-${activeHotspot.id}`}>
                          {activeHotspot.id}
                        </span>
                        <strong>Pair One · {currentImgA.label}</strong>
                      </div>
                      <div className="hotspot-swap-lines">
                        <p className="swap-line literal">
                          <span>Literal:</span> {activeHotspot.literalA}
                        </p>
                        <p className="swap-line simile">
                          <span>Personification:</span> {activeHotspot.personificationA}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Panel B (Person) */}
                <div className="compare-panel" onPointerEnter={startIntroBlink}>
                  <div
                    key={`${currentPair.id}-tag-b`}
                    className={`compare-panel-tag right ${introSpotlighting ? 'intro-blink-b' : ''}`}
                  >
                    <span aria-hidden="true">{currentImgB.emoji}</span>
                    <span>{currentImgB.label.toUpperCase()}</span>
                  </div>

                  <img src={currentImgB.src} alt={currentImgB.alt} className="compare-panel-img" />

                  {currentPair.hotspots.map((spot) => {
                    const isLinkDone = currentCompletedLinks.includes(spot.id);
                    const isStartLit =
                      pendingLink?.id === spot.id && pendingLink.startSide === 'B';
                    const isTargetGuide =
                      pendingLink?.id === spot.id && pendingLink.targetSide === 'B';
                    const isInviteNext =
                      !isLinkDone && !pendingLink && nextUnclickedSpotId === spot.id;
                    const isActive = activeFocus?.id === spot.id;
                    const isBouncing = bouncingDotId === spot.id;
                    return (
                      <React.Fragment key={`B-${spot.id}`}>
                        <button
                          ref={(el) => {
                            dotBRefs.current[spot.id] = el;
                          }}
                          type="button"
                          className={`hotspot-dot color-${spot.id} ${
                            isLinkDone ? 'done-dim' : ''
                          } ${isStartLit ? 'start-lit' : ''} ${
                            isTargetGuide ? `target-guide ${idleUrgent ? 'urgent' : ''}` : ''
                          } ${isInviteNext ? 'invite-next' : ''} ${isActive ? 'active' : ''} ${
                            isBouncing ? 'bounce' : ''
                          }`}
                          style={{ left: `${spot.dotB.x}%`, top: `${spot.dotB.y}%` }}
                          onClick={() => handleHotspotTap('B', spot.id)}
                          aria-label={`Explore dot ${spot.id} on ${currentImgB.label}: ${spot.literalB}`}
                          aria-pressed={currentExploredSides.includes(`B-${spot.id}`)}
                        >
                          {isLinkDone ? <Check size={16} strokeWidth={3} /> : <span>{spot.id}</span>}
                        </button>

                        {isTargetGuide && (
                          <div
                            className={`now-tap-badge ${spot.dotB.y < 32 ? 'below' : ''} ${
                              idleUrgent ? 'urgent' : ''
                            }`}
                            style={{ left: `${spot.dotB.x}%`, top: `${spot.dotB.y}%` }}
                          >
                            Now tap here
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}

                  {activeHotspot && currentExploredSides.includes(`B-${activeHotspot.id}`) && (
                    <div
                      className={`hotspot-popup color-${activeHotspot.id}`}
                      style={getPopupStyle(activeHotspot.dotB)}
                      role="status"
                      aria-live="polite"
                    >
                      <div className="hotspot-popup-head">
                        <span className={`popup-badge color-${activeHotspot.id}`}>
                          {activeHotspot.id}
                        </span>
                        <strong>Pair Two · {currentImgB.label}</strong>
                      </div>
                      <div className="hotspot-swap-lines">
                        <p className="swap-line literal">
                          <span>Literal:</span> {activeHotspot.literalB}
                        </p>
                        <p className="swap-line simile">
                          <span>Note:</span> {activeHotspot.noteB}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {!isCurrentPairComplete && (
                  <div className={`tap-floating-pill ${pendingLink ? 'guiding' : ''}`}>
                    <Hand size={16} color="#F59E0B" />
                    <span>
                      {pendingLink
                        ? 'Great, now tap the blinking dot on the other picture'
                        : justFoundLink
                          ? `Perfect, you found a link (${currentCompletedLinks.length}/${currentPair.hotspots.length})`
                          : `Tap the glowing dot on either picture! (${currentCompletedLinks.length}/${currentPair.hotspots.length})`}
                    </span>
                  </div>
                )}
              </div>

              {(anyDotClickedInCurrentPair || isCurrentPairComplete) && (
                <div
                  className={`pair-complete-banner ${isCurrentPairComplete ? '' : 'partial-ready'}`}
                  role="status"
                  aria-live="polite"
                >
                  <div className="pair-complete-copy">
                    <CheckCircle2
                      size={22}
                      color={isCurrentPairComplete ? '#22C55E' : '#F59E0B'}
                      style={{ flexShrink: 0 }}
                    />
                    <div>
                      {isCurrentPairComplete ? (
                        <>
                          <strong>Perfect, you found a link — this is personification:</strong>{' '}
                          <span className="pair-metaphor-quote">
                            &ldquo;{currentPair.personificationSentence}&rdquo;
                          </span>
                        </>
                      ) : (
                        <>
                          <strong>
                            {pendingLink
                              ? 'Great, now tap the blinking dot on the other picture — or move on whenever ready:'
                              : 'Perfect, you found a link! Keep exploring or continue:'}
                          </strong>{' '}
                          <span className="pair-metaphor-quote">
                            &ldquo;{currentPair.personificationSentence}&rdquo;
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="pair-complete-actions">
                    {pairIdx + 1 < sessionPairs.length && (
                      <button
                        type="button"
                        className="btn btn-glass"
                        onClick={handleStage1Another}
                      >
                        <span>Next Pair</span>
                        <ArrowRight size={17} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={unlockAndGoToStage2}
                    >
                      <span>Continue to Stage 2</span>
                      <ArrowRight size={17} />
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ===================================================== */}
          {/* STAGE 2: LEVEL PICKER + BASIC / EXAM EXTRACT PRACTICE */}
          {/* ===================================================== */}
          {activeStage === 2 && stage2Unlocked && (
            <section
              ref={stage2AnchorRef}
              className={`stage-workspace ${stage2Pulse ? 'pulse-highlight' : ''}`}
              aria-label="Stage 2 Practise"
            >
              {!selectedLevel ? (
                <div className="level-picker-wrap">
                  <span className="pill pill-amber">Stage 2 • Practise</span>
                  <h2 className="stage-workspace-title">Which level do you want to practise?</h2>
                  <p className="stage-workspace-sub">
                    Pick a level to match what you are studying — you can switch anytime.
                  </p>

                  <div className="level-picker-grid">
                    {PRACTICE_LEVELS.map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        className="level-pick-card"
                        onClick={() => handleSelectPracticeLevel(lvl.id)}
                      >
                        <div className="level-pick-top">
                          <span className="level-pick-num">{lvl.number}</span>
                          <GraduationCap size={18} color="#A78BFA" />
                        </div>
                        <strong className="level-pick-title">{lvl.title}</strong>
                        <span className="level-pick-sub">{lvl.subtitle}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <div className="stage-workspace-head">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="pill pill-amber">
                          Stage 2 • {PRACTICE_LEVELS.find((l) => l.id === selectedLevel)?.title}
                        </span>
                        <span className="pill pill-purple">
                          Practices: {stage2PracticesCount} of {MAX_STAGE2_PRACTICES}
                        </span>
                      </div>
                      <h2 className="stage-workspace-title">
                        {selectedLevel === 'basic'
                          ? 'Spot the personification'
                          : currentExtract?.title ?? 'Level complete!'}
                      </h2>
                    </div>

                    <button
                      type="button"
                      className="btn btn-glass"
                      onClick={handleChangeLevel}
                      style={{ minHeight: 40, padding: '0 14px', fontSize: '0.88rem' }}
                    >
                      <SlidersHorizontal size={15} />
                      <span>Change level</span>
                    </button>
                  </div>

                  {selectedLevel === 'basic' ? (
                    <>
                      <p className="stage-workspace-sub" style={{ marginTop: -8 }}>
                        Look at this pair — pick the sentence where an object receives a human
                        action, duty, or feeling.
                      </p>

                      <div className="practice-pair-preview">
                        <div className="compare-panel compact">
                          <div className="compare-panel-tag">
                            <span>{practiceImgA.emoji}</span>
                            <span>{practiceImgA.label.toUpperCase()}</span>
                          </div>
                          <img
                            src={practiceImgA.src}
                            alt={practiceImgA.alt}
                            className="compare-panel-img"
                          />
                        </div>
                        <div className="compare-panel compact">
                          <div className="compare-panel-tag right">
                            <span>{practiceImgB.emoji}</span>
                            <span>{practiceImgB.label.toUpperCase()}</span>
                          </div>
                          <img
                            src={practiceImgB.src}
                            alt={practiceImgB.alt}
                            className="compare-panel-img"
                          />
                        </div>
                      </div>

                      <div className="practice-options-list" role="radiogroup" aria-label="Sentence choices">
                        {shuffledBasicOpts.map((opt) => {
                          const chosen = selectedBasicOptId === opt.id;
                          const stateClass = chosen
                            ? opt.isPersonification
                              ? 'correct'
                              : 'wrong'
                            : '';
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              className={`practice-option-btn ${stateClass}`}
                              onClick={() => handleSelectBasicOption(opt)}
                              disabled={Boolean(selectedBasicOptId)}
                              aria-pressed={chosen}
                            >
                              <span className="practice-option-text">{opt.text}</span>
                              {chosen && (
                                <span
                                  className={`pill ${opt.isPersonification ? 'pill-green' : 'pill-red'}`}
                                >
                                  {opt.isPersonification
                                    ? 'Personification'
                                    : 'Not personification'}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {selectedBasicOpt && (
                        <div
                          className={`feedback-note ${selectedBasicOpt.isPersonification ? 'correct' : 'wrong'}`}
                          role="status"
                          aria-live="polite"
                        >
                          <strong>
                            {selectedBasicOpt.isPersonification ? 'Correct! ' : 'Not quite — '}
                          </strong>
                          {selectedBasicOpt.feedback}
                        </div>
                      )}
                    </>
                  ) : currentExtract ? (
                    <>
                      {(() => {
                        const targetN = Math.min(2, currentExtract.personificationPhrases.length);
                        const allFound = foundPersonificationPhrases.length >= targetN;
                        return (
                          <>
                            <div
                              className={`extract-stage-layout ${
                                extractStatusBanner ? 'praise-open' : ''
                              }`}
                            >
                              <div className="extract-reading-card">
                                <div className="extract-card-meta">
                                  <span className="pill pill-purple">{currentExtract.sourceType}</span>
                                  <div
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 8,
                                      flexWrap: 'wrap',
                                    }}
                                  >
                                    <span className={`pill ${allFound ? 'pill-green' : 'pill-amber'}`}>
                                      Found: {foundPersonificationPhrases.length} of {targetN}
                                    </span>
                                    <span className="extract-hint-note">
                                      Select {targetN} personification{targetN > 1 ? 's' : ''} in
                                      the passage (or pick below).
                                    </span>
                                  </div>
                                </div>

                                <p
                                  className={`extract-paragraph ${
                                    wrongSelection ? 'has-wrong-spotlight' : ''
                                  }`}
                                >
                                  {extractSegments.map((seg) => {
                                    if (seg.isWhitespace || !seg.clickable) {
                                      return (
                                        <React.Fragment key={seg.key}>{seg.text}</React.Fragment>
                                      );
                                    }
                                    const isFound =
                                      seg.clickable.kind === 'personification' &&
                                      foundPersonificationPhrases.includes(seg.clickable.phrase);
                                    const isWrongCircled = wrongSelection?.tokenKey === seg.key;
                                    const isWrongMarked =
                                      !isFound && wrongTokenKeys.includes(seg.key);
                                    return (
                                      <span
                                        key={seg.key}
                                        role="button"
                                        tabIndex={allFound ? -1 : 0}
                                        className={`extract-token ${
                                          isFound ? 'metaphor-found' : ''
                                        } ${isWrongCircled ? 'wrong-circled' : ''} ${
                                          isWrongMarked ? 'wrong-marked' : ''
                                        }`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          if (wrongSelection) {
                                            setWrongSelection(null);
                                            return;
                                          }
                                          if (!allFound) {
                                            handleSelectExtractChoice({
                                              kind: seg.clickable!.kind,
                                              text: seg.clickable!.phrase,
                                              detailFeedback: seg.clickable!.feedback,
                                              tokenKey: seg.key,
                                            });
                                          }
                                        }}
                                        onKeyDown={(e) => {
                                          if (!allFound && (e.key === 'Enter' || e.key === ' ')) {
                                            e.preventDefault();
                                            handleSelectExtractChoice({
                                              kind: seg.clickable!.kind,
                                              text: seg.clickable!.phrase,
                                              detailFeedback: seg.clickable!.feedback,
                                              tokenKey: seg.key,
                                            });
                                          }
                                        }}
                                      >
                                        {seg.text}
                                      </span>
                                    );
                                  })}
                                </p>

                                {wrongSelection && (
                                  <div
                                    className="wrong-selection-box"
                                    role="alert"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <div className="wrong-selection-top">
                                      <span className="wrong-selection-badge">
                                        Ooops, wrong selection
                                      </span>
                                      <button
                                        type="button"
                                        className="wrong-continue-btn"
                                        onClick={() => setWrongSelection(null)}
                                      >
                                        Continue reading
                                      </button>
                                    </div>
                                    <p>{wrongSelection.message}</p>
                                    <span className="wrong-dismiss-hint">
                                      Click anywhere outside to continue — your missed phrase will
                                      stay marked in red.
                                    </span>
                                  </div>
                                )}
                              </div>

                              {extractStatusBanner && (
                                <aside
                                  className="praise-curtain-panel"
                                  role="status"
                                  aria-live="polite"
                                >
                                  <div className="praise-curtain-top">
                                    <span className="praise-curtain-head">
                                      <CheckCircle2 size={22} color="#4ADE80" />
                                      <strong>{extractStatusBanner.headline}</strong>
                                    </span>
                                    <span className="praise-curtain-count">
                                      {extractStatusBanner.counterLabel}
                                    </span>
                                  </div>
                                  <p className="praise-curtain-msg">
                                    {extractStatusBanner.message}
                                  </p>
                                </aside>
                              )}
                            </div>

                            <div className="extract-question-label">{currentExtract.question}</div>

                            <div
                              className="practice-options-list"
                              role="group"
                              aria-label="Extract personification options"
                            >
                              {shuffledExtractOpts.map((opt) => {
                                const isSyncedCorrect = syncedOptionIds.includes(opt.id);
                                const isMarkedWrong = wrongOptionIds.includes(opt.id);
                                const stateClass = isSyncedCorrect
                                  ? 'correct'
                                  : isMarkedWrong
                                    ? 'wrong'
                                    : '';
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    className={`practice-option-btn ${stateClass}`}
                                    disabled={allFound || isSyncedCorrect}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectExtractChoice({
                                        kind: opt.kind,
                                        text: opt.text,
                                        detailFeedback: opt.feedback,
                                        optionId: opt.id,
                                      });
                                    }}
                                    aria-pressed={isSyncedCorrect || isMarkedWrong}
                                  >
                                    <span className="practice-option-text">{opt.text}</span>
                                    {isSyncedCorrect && (
                                      <span className="pill pill-green">Personification</span>
                                    )}
                                    {isMarkedWrong && !isSyncedCorrect && (
                                      <span className="pill pill-red">
                                        {opt.kind === 'simile'
                                          ? 'Simile'
                                          : opt.kind === 'literal'
                                            ? 'Literal'
                                            : 'Metaphor'}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </>
                        );
                      })()}
                    </>
                  ) : null}

                  {(stage2ChoiceOpen || (selectedLevel !== 'basic' && !currentExtract)) && (
                    <div className="stage2-choice-card" role="region" aria-label="Next practice choice">
                      {stage2PracticesCount >= MAX_STAGE2_PRACTICES ? (
                        <>
                          <span className="pill pill-green">5 Practices Complete</span>
                          <h3 className="choice-modal-title">
                            You finished 5 practices. You are ready!
                          </h3>
                          <p className="choice-modal-text">
                            You can spot true personification and pathetic fallacy and tell them
                            apart from similes and non-human metaphors. Let&apos;s craft your own in
                            Stage 3!
                          </p>
                          <div className="choice-modal-actions">
                            <button
                              type="button"
                              className="btn btn-primary"
                              onClick={unlockAndGoToStage3}
                            >
                              <span>Go to Stage 3</span>
                              <ArrowRight size={17} />
                            </button>
                          </div>
                        </>
                      ) : selectedLevel !== 'basic' && remainingInExamLevel === 0 ? (
                        <>
                          <span className="pill pill-amber">Level Extracts Complete</span>
                          <h3 className="choice-modal-title">
                            You finished all extracts for this level. Try another level or go to
                            Stage 3.
                          </h3>
                          <div className="choice-modal-actions">
                            <button
                              type="button"
                              className="btn btn-glass"
                              onClick={handleChangeLevel}
                            >
                              <SlidersHorizontal size={16} />
                              <span>Try another level</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn-primary"
                              onClick={unlockAndGoToStage3}
                            >
                              <span>Go to Stage 3</span>
                              <ArrowRight size={17} />
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <span className="pill pill-purple">
                            Practice {stage2PracticesCount} of {MAX_STAGE2_PRACTICES}
                          </span>
                          <h3 className="choice-modal-title">Want another practice?</h3>
                          <p className="choice-modal-text">
                            Practise another question at this level, or move straight to creating
                            your own personification in Stage 3.
                          </p>
                          <div className="choice-modal-actions">
                            <button
                              type="button"
                              className="btn btn-primary"
                              onClick={handleStage2Another}
                            >
                              Yes, another one
                            </button>
                            <button
                              type="button"
                              className="btn btn-glass"
                              onClick={unlockAndGoToStage3}
                            >
                              No, I am ready for Stage 3
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {/* ===================================================== */}
          {/* STAGE 3: CREATE — MAKE YOUR OWN PERSONIFICATION       */}
          {/* ===================================================== */}
          {activeStage === 3 && stage3Unlocked && (
            <section
              ref={stage3AnchorRef}
              className={`stage-workspace ${stage3Pulse ? 'pulse-highlight' : ''}`}
              aria-label="Stage 3 Create"
            >
              <div className="stage-workspace-head">
                <div>
                  <span className="pill pill-purple">Stage 3 • Create</span>
                  <h2 className="stage-workspace-title">Write your own personification</h2>
                  <p className="stage-workspace-sub">
                    Pick 2 pictures from our {PERSONIFICATION_IMAGES.length}-picture pool (or roll a
                    random pair), then give an object a clear human action, duty, or feeling —
                    without &ldquo;like&rdquo; or &ldquo;as&rdquo;.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-glass"
                  onClick={handleDealRandomCreateImages}
                  style={{ minHeight: 40, padding: '0 14px', fontSize: '0.88rem' }}
                >
                  <Shuffle size={15} />
                  <span>Random 2 Images</span>
                </button>
              </div>

              <div className="practice-pair-preview">
                <button
                  type="button"
                  className={`compare-panel compact selectable ${pickingSlot === 'A' ? 'slot-active' : ''}`}
                  onClick={() => setPickingSlot('A')}
                >
                  <div className="compare-panel-tag">
                    <span>{createImages[0].emoji}</span>
                    <span>IMAGE A: {createImages[0].label.toUpperCase()}</span>
                  </div>
                  <img
                    src={createImages[0].src}
                    alt={createImages[0].alt}
                    className="compare-panel-img"
                  />
                </button>

                <button
                  type="button"
                  className={`compare-panel compact selectable ${pickingSlot === 'B' ? 'slot-active' : ''}`}
                  onClick={() => setPickingSlot('B')}
                >
                  <div className="compare-panel-tag right">
                    <span>{createImages[1].emoji}</span>
                    <span>IMAGE B: {createImages[1].label.toUpperCase()}</span>
                  </div>
                  <img
                    src={createImages[1].src}
                    alt={createImages[1].alt}
                    className="compare-panel-img"
                  />
                </button>
              </div>

              <div className="create-pool-wrap">
                <div className="create-pool-label">
                  Picking for <strong>Image {pickingSlot}</strong> — tap any illustration from our{' '}
                  {PERSONIFICATION_IMAGES.length}-image pool:
                </div>
                <div className="create-pool-grid">
                  {PERSONIFICATION_IMAGES.map((img) => {
                    const isA = createImages[0].id === img.id;
                    const isB = createImages[1].id === img.id;
                    return (
                      <button
                        key={img.id}
                        type="button"
                        className={`pool-thumb-btn ${isA ? 'selected-a' : isB ? 'selected-b' : ''}`}
                        onClick={() => handlePickFromPool(img)}
                        title={`Use ${img.label} for Image ${pickingSlot}`}
                      >
                        <img src={img.src} alt={img.label} />
                        <span>{img.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <form className="create-form" onSubmit={handleSubmitCreate}>
                <label htmlFor="personification-create-input" className="create-input-label">
                  Your personification sentence (connecting {createImages[0].label} and{' '}
                  {createImages[1].label}):
                </label>
                <div className="create-input-row">
                  <input
                    id="personification-create-input"
                    type="text"
                    className="create-text-input"
                    value={userSentence}
                    onChange={(e) => {
                      setUserSentence(e.target.value);
                      if (createFeedback) setCreateFeedback(null);
                    }}
                    placeholder={`Example: The ${createImages[0].label.toLowerCase()} ...`}
                  />
                  <button type="submit" className="btn btn-primary">
                    Check Personification
                  </button>
                </div>
              </form>

              {createFeedback && (
                <div
                  className={`feedback-note ${createFeedback.valid ? 'correct' : 'wrong'}`}
                  role="status"
                  aria-live="polite"
                >
                  {createFeedback.message}
                </div>
              )}

              {stage3Completed && (
                <div className="create-celebrate-bar">
                  <span className="pill pill-green">Personification Lesson Complete • Mastered</span>
                  <button
                    type="button"
                    className="btn btn-glass"
                    onClick={handleRestartSession}
                    style={{ minHeight: 40, padding: '0 14px', fontSize: '0.88rem' }}
                  >
                    <RotateCcw size={15} />
                    <span>Explore New Examples</span>
                  </button>
                </div>
              )}
            </section>
          )}

          {/* ===================================================== */}
          {/* BOTTOM STAGE 2 & STAGE 3 CARDS                        */}
          {/* ===================================================== */}
          <div className="bottom-stage-cards">
            <button
              type="button"
              className={`stage-preview-card ${stage2Unlocked ? 'unlocked' : 'locked'} ${activeStage === 2 ? 'active' : ''} ${stage2Pulse ? 'pulse-highlight' : ''}`}
              disabled={!stage2Unlocked}
              onClick={() => stage2Unlocked && setActiveStage(2)}
            >
              <div className="stage-preview-icon">
                {stage2Completed || stage2PracticesCount >= MAX_STAGE2_PRACTICES ? (
                  <Check size={20} color="#22C55E" />
                ) : stage2Unlocked ? (
                  <Target size={20} color="#A78BFA" />
                ) : (
                  <Lock size={20} color="#9894A8" />
                )}
              </div>
              <div className="stage-preview-body">
                <span className="stage-preview-kicker">Stage 2</span>
                <strong>Practise: Spot personification</strong>
                <span>Spot human traits and pathetic fallacy across all 5 levels.</span>
              </div>
              <span className={`stage-lock-pill ${stage2Unlocked ? 'open' : ''}`}>
                {stage2Completed || stage2PracticesCount >= MAX_STAGE2_PRACTICES ? (
                  'Done'
                ) : stage2Unlocked ? (
                  `${stage2PracticesCount} / ${MAX_STAGE2_PRACTICES}`
                ) : (
                  <>
                    <Lock size={13} />
                    <span>Locked</span>
                  </>
                )}
              </span>
            </button>

            <button
              type="button"
              className={`stage-preview-card ${stage3Unlocked ? 'unlocked' : 'locked'} ${activeStage === 3 ? 'active' : ''} ${stage3Pulse ? 'pulse-highlight' : ''}`}
              disabled={!stage3Unlocked}
              onClick={() => stage3Unlocked && setActiveStage(3)}
            >
              <div className="stage-preview-icon">
                {stage3Completed ? (
                  <Check size={20} color="#22C55E" />
                ) : stage3Unlocked ? (
                  <Pencil size={20} color="#FBBF24" />
                ) : (
                  <Lock size={20} color="#9894A8" />
                )}
              </div>
              <div className="stage-preview-body">
                <span className="stage-preview-kicker">Stage 3</span>
                <strong>Create: Write your own personification</strong>
                <span>Bring objects alive using human actions, duties, or feelings.</span>
              </div>
              <span className={`stage-lock-pill ${stage3Unlocked ? 'open' : ''}`}>
                {stage3Completed ? (
                  'Done'
                ) : stage3Unlocked ? (
                  'Unlocked'
                ) : (
                  <>
                    <Lock size={13} />
                    <span>Locked</span>
                  </>
                )}
              </span>
            </button>
          </div>
        </div>

        <footer className="metaphor-footer">
          <div className="metaphor-footer-tip">
            <span className="footer-bulb" aria-hidden="true">
              <Lightbulb size={18} color="#F59E0B" />
            </span>
            <span>
              Tip: If nature or weather shows human feelings like angry clouds or weeping skies, it
              is called <em>Pathetic Fallacy</em>!
            </span>
          </div>

          <div className="metaphor-footer-cta">
            {activeStage === 1 && (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!stage2Unlocked}
                  onClick={() => setActiveStage(2)}
                >
                  <span>Continue to Stage 2</span>
                  <ArrowRight size={17} />
                </button>
                <span className="footer-cta-hint">
                  {stage2Unlocked ? (
                    'Stage 2 unlocked — ready whenever you are!'
                  ) : (
                    <>
                      <Lock size={12} /> Explore Pair 1 ({pairsExploredCount}/5) to unlock choice
                    </>
                  )}
                </span>
              </>
            )}

            {activeStage === 2 && (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!stage3Unlocked}
                  onClick={() => setActiveStage(3)}
                >
                  <span>Continue to Stage 3</span>
                  <ArrowRight size={17} />
                </button>
                <span className="footer-cta-hint">
                  {stage3Unlocked
                    ? 'Great work — Stage 3 Create is ready!'
                    : 'Answer a practice question to unlock Stage 3'}
                </span>
              </>
            )}

            {activeStage === 3 && (
              <Link to="/language-devices" className="btn btn-glass">
                <span>Back to Language Devices</span>
                <ArrowRight size={17} />
              </Link>
            )}
          </div>
        </footer>
      </div>

      {/* Non-blocking Bottom-Right Corner Tip: Personification vs. Metaphor */}
      {cornerTipState !== 'hidden' && cornerTipState !== 'dismissed' && (
        <aside
          className="corner-tip-card"
          role="dialog"
          aria-modal="false"
          aria-label="Personification vs. Metaphor tip"
        >
          <div className="corner-tip-head">
            <span className="pill pill-amber">
              <Lightbulb size={12} />
              <span>Personification vs. Metaphor</span>
            </span>
            <button
              type="button"
              className="corner-tip-close"
              onClick={() => setCornerTipState('dismissed')}
              aria-label="Close comparison tip"
            >
              <X size={15} />
            </button>
          </div>

          {cornerTipState === 'collapsed' && (
            <>
              <p className="corner-tip-text">
                Want to know the difference between Personification and Metaphor?
              </p>
              <div className="corner-tip-actions">
                <button
                  type="button"
                  className="btn btn-primary corner-tip-btn"
                  onClick={() => setCornerTipState('step1')}
                >
                  Show me
                </button>
              </div>
            </>
          )}

          {cornerTipState === 'step1' && (
            <>
              <p className="corner-tip-text">
                Metaphor transfers qualities between humans, animals, or objects. Personification
                only transfers human actions, traits, or emotions to non-human things.
              </p>
              <div className="corner-tip-actions">
                <button
                  type="button"
                  className="btn btn-primary corner-tip-btn"
                  onClick={() => setCornerTipState('step2')}
                >
                  <span>Continue</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </>
          )}

          {cornerTipState === 'step2' && (
            <>
              <p className="corner-tip-text">
                So personification is actually a type of metaphor! For example, &ldquo;The clock
                stood guard&rdquo; is personification (human duty), while &ldquo;The clock
                barked&rdquo; is a metaphor (animal sound).
              </p>
              <div className="corner-tip-actions">
                <button
                  type="button"
                  className="btn btn-primary corner-tip-btn"
                  onClick={() => setCornerTipState('dismissed')}
                >
                  Got it
                </button>
              </div>
            </>
          )}
        </aside>
      )}

      {toast && (
        <div className="toast-banner" role="status">
          <CheckCircle2 size={17} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
