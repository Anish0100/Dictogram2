import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Compass,
  GitBranch,
  HelpCircle,
  Lightbulb,
  Link2,
  RotateCcw,
  Scissors,
  Search,
  Sparkles,
} from 'lucide-react';
import { DictogramProgress, MasteryStatus } from '../types';

interface SentencesPageProps {
  progress: DictogramProgress;
  onMarkSeen: (topicId: string, label: string, path: string) => void;
  onUpdateTopicStatus: (
    topicId: string,
    status: MasteryStatus,
    label?: string,
    path?: string
  ) => void;
}

type RootBranch = 'length' | 'structure' | 'purpose' | null;
type LengthSubType = 'short' | 'long' | null;
type StructureSubType = 'simple' | 'compound' | 'complex' | 'compound_complex' | null;

interface SchematicLine {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  active: boolean;
  dimmed?: boolean;
  dashed?: boolean;
}

type CompoundTab = 'same_fanboys' | 'diff_fanboys' | 'diff_semicolon';
type FanboysKey = 'for' | 'and' | 'nor' | 'but' | 'or' | 'yet' | 'so';

interface ClauseToken {
  text: string;
  role?: 'subj' | 'verb';
  showArrow?: boolean;
}

interface ClausePair {
  c1Tokens: ClauseToken[];
  c2TokensJoined: ClauseToken[];
  c2TokensSplit: ClauseToken[];
  exceptionNote?: string;
}

interface RelationMeta {
  key: FanboysKey;
  lead: string;
  tail: string;
  signal: string;
  semicolonLabel: string;
  fanboysNote: string;
  semicolonNote: string;
}

const svClause = (subj: string, verb: string, rest = '', endPunct = ''): ClauseToken[] => {
  const out: ClauseToken[] = [
    { text: subj, role: 'subj', showArrow: true },
    { text: ' ' },
    { text: verb, role: 'verb', showArrow: true },
  ];
  if (rest) out.push({ text: ` ${rest}` });
  if (endPunct) out.push({ text: endPunct });
  return out;
};

const splitVerbClause = (v1: string, subj: string, v2: string): ClauseToken[] => [
  { text: v1, role: 'verb', showArrow: false },
  { text: ' ' },
  { text: subj, role: 'subj', showArrow: true },
  { text: ' ' },
  { text: v2, role: 'verb', showArrow: true },
  { text: '.' },
];

const FANBOYS_META: Record<FanboysKey, RelationMeta> = {
  for: {
    key: 'for',
    lead: 'F',
    tail: 'or',
    signal: 'reason',
    semicolonLabel: 'Reason',
    fanboysNote: 'For (reason) — Explains why the first independent clause happened.',
    semicolonNote: 'Reason ( ; ) — Joins the effect and its closely linked cause without a conjunction.',
  },
  and: {
    key: 'and',
    lead: 'A',
    tail: 'nd',
    signal: 'addition',
    semicolonLabel: 'Addition',
    fanboysNote: 'And (addition) — Coordinating conjunctions join two complete thoughts of equal weight.',
    semicolonNote: 'Addition ( ; ) — Links two related parallel actions directly with a semicolon.',
  },
  nor: {
    key: 'nor',
    lead: 'N',
    tail: 'or',
    signal: 'negative addition',
    semicolonLabel: 'Negative addition',
    fanboysNote: 'Nor (negative addition) — Adds a second negative thought (often inverting verb–subject).',
    semicolonNote: 'Negative addition ( ; ) — Connects a negative statement to its matching quiet outcome.',
  },
  but: {
    key: 'but',
    lead: 'B',
    tail: 'ut',
    signal: 'contrast',
    semicolonLabel: 'Contrast',
    fanboysNote: 'But (contrast) — Connects two independent clauses that express opposing ideas.',
    semicolonNote: 'Contrast ( ; ) — Places two contrasting clauses side by side without "but".',
  },
  or: {
    key: 'or',
    lead: 'O',
    tail: 'r',
    signal: 'choice',
    semicolonLabel: 'Choice / Alternative',
    fanboysNote: 'Or (choice) — Presents an alternative option between two complete thoughts.',
    semicolonNote: 'Choice / Alternative ( ; ) — Balances two parallel possibilities with a semicolon.',
  },
  yet: {
    key: 'yet',
    lead: 'Y',
    tail: 'et',
    signal: 'unexpected contrast',
    semicolonLabel: 'Unexpected contrast',
    fanboysNote: 'Yet (unexpected contrast) — Introduces a surprising contrast despite the first clause.',
    semicolonNote: 'Unexpected contrast ( ; ) — Pairs an effort and an unexpected outcome via semicolon.',
  },
  so: {
    key: 'so',
    lead: 'S',
    tail: 'o',
    signal: 'result',
    semicolonLabel: 'Result',
    fanboysNote: 'So (result) — Shows the consequence or outcome resulting from the first clause.',
    semicolonNote: 'Result ( ; ) — Connects an event directly to its outcome without a conjunction.',
  },
};

const FANBOYS_ORDER: FanboysKey[] = ['for', 'and', 'nor', 'but', 'or', 'yet', 'so'];

const COMPOUND_DATA: Record<CompoundTab, Record<FanboysKey, ClausePair>> = {
  same_fanboys: {
    for: {
      c1Tokens: svClause('She', 'took', 'her coat'),
      c2TokensJoined: svClause('she', 'felt', 'cold.'),
      c2TokensSplit: svClause('She', 'felt', 'cold.'),
      exceptionNote:
        'Exception: Both subjects must stay present after ", for" (the repeated subject cannot be omitted).',
    },
    and: {
      c1Tokens: svClause('The boy', 'ate', 'the food'),
      c2TokensJoined: svClause('he', 'drank', 'the water.'),
      c2TokensSplit: svClause('He', 'drank', 'the water.'),
    },
    nor: {
      c1Tokens: svClause('He', 'did not smile'),
      c2TokensJoined: splitVerbClause('did', 'he', 'speak'),
      c2TokensSplit: splitVerbClause('Did', 'he', 'speak'),
    },
    but: {
      c1Tokens: svClause('She', 'ran', 'fast'),
      c2TokensJoined: svClause('she', 'missed', 'the bus.'),
      c2TokensSplit: svClause('She', 'missed', 'the bus.'),
    },
    or: {
      c1Tokens: svClause('We', 'can take', 'the bus'),
      c2TokensJoined: svClause('we', 'can walk', 'home.'),
      c2TokensSplit: svClause('We', 'can walk', 'home.'),
    },
    yet: {
      c1Tokens: svClause('He', 'studied', 'all night'),
      c2TokensJoined: svClause('he', 'felt', 'unprepared.'),
      c2TokensSplit: svClause('He', 'felt', 'unprepared.'),
    },
    so: {
      c1Tokens: svClause('She', 'practiced', 'every day'),
      c2TokensJoined: svClause('she', 'won', 'the race.'),
      c2TokensSplit: svClause('She', 'won', 'the race.'),
      exceptionNote:
        'Exception: Both subjects must stay present after ", so" (the repeated subject cannot be omitted).',
    },
  },
  diff_fanboys: {
    for: {
      c1Tokens: svClause('She', 'took', 'her coat'),
      c2TokensJoined: svClause('it', 'was', 'freezing.'),
      c2TokensSplit: svClause('It', 'was', 'freezing.'),
    },
    and: {
      c1Tokens: svClause('The boy', 'ate', 'the food'),
      c2TokensJoined: svClause('his sister', 'drank', 'the water.'),
      c2TokensSplit: svClause('His sister', 'drank', 'the water.'),
    },
    nor: {
      c1Tokens: svClause('He', 'did not smile'),
      c2TokensJoined: splitVerbClause('did', 'his sister', 'speak'),
      c2TokensSplit: splitVerbClause('Did', 'his sister', 'speak'),
    },
    but: {
      c1Tokens: svClause('The sun', 'was', 'out'),
      c2TokensJoined: svClause('the wind', 'felt', 'cold.'),
      c2TokensSplit: svClause('The wind', 'felt', 'cold.'),
    },
    or: {
      c1Tokens: svClause('We', 'can take', 'the bus'),
      c2TokensJoined: svClause('our friends', 'can walk', 'home.'),
      c2TokensSplit: svClause('Our friends', 'can walk', 'home.'),
    },
    yet: {
      c1Tokens: svClause('He', 'studied', 'all night'),
      c2TokensJoined: [
        { text: 'the exam', role: 'subj', showArrow: true },
        { text: ' still ' },
        { text: 'surprised', role: 'verb', showArrow: true },
        { text: ' him.' },
      ],
      c2TokensSplit: [
        { text: 'The exam', role: 'subj', showArrow: true },
        { text: ' still ' },
        { text: 'surprised', role: 'verb', showArrow: true },
        { text: ' him.' },
      ],
    },
    so: {
      c1Tokens: svClause('The rain', 'poured', 'down'),
      c2TokensJoined: svClause('the match', 'stopped', '', '.'),
      c2TokensSplit: svClause('The match', 'stopped', '', '.'),
    },
  },
  diff_semicolon: {
    for: {
      c1Tokens: svClause('She', 'took', 'her coat'),
      c2TokensJoined: svClause('the wind', 'was', 'freezing.'),
      c2TokensSplit: svClause('The wind', 'was', 'freezing.'),
    },
    and: {
      c1Tokens: svClause('The boy', 'ate', 'rice'),
      c2TokensJoined: svClause('his sister', 'ate', 'beans.'),
      c2TokensSplit: svClause('His sister', 'ate', 'beans.'),
    },
    nor: {
      c1Tokens: svClause('He', 'did not smile'),
      c2TokensJoined: svClause('the room', 'stayed', 'silent.'),
      c2TokensSplit: svClause('The room', 'stayed', 'silent.'),
    },
    but: {
      c1Tokens: svClause('The sun', 'was', 'out'),
      c2TokensJoined: svClause('the wind', 'felt', 'cold.'),
      c2TokensSplit: svClause('The wind', 'felt', 'cold.'),
    },
    or: {
      c1Tokens: svClause('We', 'can take', 'the bus'),
      c2TokensJoined: svClause('our friends', 'can walk', 'home.'),
      c2TokensSplit: svClause('Our friends', 'can walk', 'home.'),
    },
    yet: {
      c1Tokens: svClause('He', 'studied', 'all night'),
      c2TokensJoined: [
        { text: 'the exam', role: 'subj', showArrow: true },
        { text: ' still ' },
        { text: 'surprised', role: 'verb', showArrow: true },
        { text: ' him.' },
      ],
      c2TokensSplit: [
        { text: 'The exam', role: 'subj', showArrow: true },
        { text: ' still ' },
        { text: 'surprised', role: 'verb', showArrow: true },
        { text: ' him.' },
      ],
    },
    so: {
      c1Tokens: svClause('The rain', 'poured', 'down'),
      c2TokensJoined: svClause('the match', 'stopped', '', '.'),
      c2TokensSplit: svClause('The match', 'stopped', '', '.'),
    },
  },
};

const renderClauseTokens = (tokens: ClauseToken[], clauseNum: 1 | 2) =>
  tokens.map((tok, idx) => {
    if (!tok.role) {
      return <React.Fragment key={idx}>{tok.text}</React.Fragment>;
    }
    const isSubj = tok.role === 'subj';
    const tokClass = isSubj
      ? `cmp-tok-subj cmp-subj-c${clauseNum}`
      : `cmp-tok-verb cmp-verb-c${clauseNum}`;
    const arrowClass = isSubj
      ? `cmp-sv-drop cmp-sv-subj cmp-arrow-subj-c${clauseNum}`
      : `cmp-sv-drop cmp-sv-verb cmp-arrow-verb-c${clauseNum}`;
    const color = isSubj ? '#FACC15' : '#38BDF8';

    return (
      <span key={idx} className={tokClass}>
        {tok.text}
        {tok.showArrow && (
          <span className={arrowClass} aria-hidden="true">
            <svg width="10" height="14" viewBox="0 0 10 14">
              <line x1="5" y1="0" x2="5" y2="9" stroke={color} strokeWidth="1.8" />
              <path d="M2,8 L5,13 L8,8 Z" fill={color} />
            </svg>
            <span className="cmp-sv-tag">{isSubj ? '(S)' : '(V)'}</span>
          </span>
        )}
      </span>
    );
  });

type SubordKey = 'after' | 'before' | 'unless' | 'although' | 'while' | 'until' | 'because';

interface SubordEntry {
  key: SubordKey;
  pillLabel: string;
  frontWord: string;
  backWord: string;
  depBodyFront: string;
  depBodyBack: string;
  indepFront: string;
  indepBack: string;
  meaningNote: string;
}

const SUBORD_ORDER: SubordKey[] = [
  'after',
  'before',
  'unless',
  'although',
  'while',
  'until',
  'because',
];

const SUBORD_EXAMPLES: Record<SubordKey, SubordEntry> = {
  after: {
    key: 'after',
    pillLabel: 'after',
    frontWord: 'After',
    backWord: 'after',
    depBodyFront: 'she had finished eating',
    depBodyBack: 'she had finished eating.',
    indepFront: 'Kayla went to sleep.',
    indepBack: 'Kayla went to sleep',
    meaningNote: 'After (time) — Shows that one action happened later than another.',
  },
  before: {
    key: 'before',
    pillLabel: 'before',
    frontWord: 'Before',
    backWord: 'before',
    depBodyFront: 'the storm arrived',
    depBodyBack: 'the storm arrived.',
    indepFront: 'we hurried indoors.',
    indepBack: 'We hurried indoors',
    meaningNote: 'Before (time) — Shows an action taking place earlier than another event.',
  },
  unless: {
    key: 'unless',
    pillLabel: 'unless',
    frontWord: 'Unless',
    backWord: 'unless',
    depBodyFront: 'you leave early',
    depBodyBack: 'you leave early.',
    indepFront: 'you will miss the train.',
    indepBack: 'You will miss the train',
    meaningNote: 'Unless (condition) — Introduces an exception needed to avoid a result.',
  },
  although: {
    key: 'although',
    pillLabel: 'although / though',
    frontWord: 'Although',
    backWord: 'although',
    depBodyFront: 'the path was steep',
    depBodyBack: 'the path was steep.',
    indepFront: 'Maya reached the summit.',
    indepBack: 'Maya reached the summit',
    meaningNote: 'Although / though (contrast) — Sets up a surprising contrast against the main clause.',
  },
  while: {
    key: 'while',
    pillLabel: 'while',
    frontWord: 'While',
    backWord: 'while',
    depBodyFront: 'Dad cooked dinner',
    depBodyBack: 'Dad cooked dinner.',
    indepFront: 'Tariq set the table.',
    indepBack: 'Tariq set the table',
    meaningNote: 'While (time / contrast) — Links two actions happening at the same time.',
  },
  until: {
    key: 'until',
    pillLabel: 'until',
    frontWord: 'Until',
    backWord: 'until',
    depBodyFront: 'the bell rings',
    depBodyBack: 'the bell rings.',
    indepFront: 'everyone stays seated.',
    indepBack: 'Everyone stays seated',
    meaningNote: 'Until (time limit) — Marks the point in time when an action stops or changes.',
  },
  because: {
    key: 'because',
    pillLabel: 'because',
    frontWord: 'Because',
    backWord: 'because',
    depBodyFront: 'the road was icy',
    depBodyBack: 'the road was icy.',
    indepFront: 'the bus drove slowly.',
    indepBack: 'The bus drove slowly',
    meaningNote: 'Because (reason) — Explains the cause or reason behind the main clause.',
  },
};

interface AnnotatedSentenceDiagramProps {
  subjectText: string;
  subjectLabel: string;
  verbText: string;
  restText: string;
  verbLabel: string;
  predicateLabel: string;
  ariaLabel: string;
}

const AnnotatedSentenceDiagram: React.FC<AnnotatedSentenceDiagramProps> = ({
  subjectText,
  subjectLabel,
  verbText,
  restText,
  verbLabel,
  predicateLabel,
  ariaLabel,
}) => {
  const [playCount, setPlayCount] = useState(0);

  return (
    <div className="grammar-chalk-diagram" role="img" aria-label={ariaLabel}>
      <div className="chalk-diagram-toolbar">
        <button
          type="button"
          className="chalk-replay-btn"
          onClick={() => setPlayCount((c) => c + 1)}
          aria-label="Replay sentence breakdown animation"
        >
          <RotateCcw size={12} />
          <span>Replay</span>
        </button>
      </div>

      <div key={playCount} className="chalk-sentence-row chalk-seq-animate">
        {/* Subject Part */}
        <span className="chalk-phrase-wrap chalk-subj-wrap">
          <span className="chalk-phrase-text step-text">{subjectText}</span>
          <span className="chalk-underline-bar step-subj-line" aria-hidden="true" />
          <span className="chalk-drop-anchor step-subj-arrow" aria-hidden="true">
            <svg width="14" height="22" viewBox="0 0 14 22">
              <line x1="7" y1="0" x2="7" y2="16" stroke="#86EFAC" strokeWidth="2" />
              <path d="M3,13 L7,21 L11,13 Z" fill="#86EFAC" />
            </svg>
            <span className="diag-label-green nowrap">{subjectLabel}</span>
          </span>
        </span>

        {/* Predicate Part */}
        <span className="chalk-phrase-wrap chalk-pred-wrap">
          <span className="chalk-phrase-text step-text">
            <span className="chalk-inline-anchor">
              {verbText}
              <span className="chalk-drop-anchor deep step-verb-arrow" aria-hidden="true">
                <svg width="14" height="46" viewBox="0 0 14 46">
                  <line x1="7" y1="0" x2="7" y2="40" stroke="#38BDF8" strokeWidth="2" />
                  <path d="M3,37 L7,45 L11,37 Z" fill="#38BDF8" />
                </svg>
                <span className="diag-label-blue chalk-verb-label nowrap">{verbLabel}</span>
              </span>
            </span>{' '}
            <span className="chalk-inline-anchor">
              {restText}
              <span className="chalk-drop-anchor step-pred-arrow" aria-hidden="true">
                <svg width="14" height="22" viewBox="0 0 14 22">
                  <line x1="7" y1="0" x2="7" y2="16" stroke="#93C5FD" strokeWidth="2" />
                  <path d="M3,13 L7,21 L11,13 Z" fill="#93C5FD" />
                </svg>
                <span className="diag-label-lav nowrap">{predicateLabel}</span>
              </span>
            </span>
          </span>
          <span className="chalk-underline-bar step-pred-line" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
};

export const SentencesPage: React.FC<SentencesPageProps> = ({
  onMarkSeen,
  onUpdateTopicStatus,
}) => {
  // Progressive reveal state (zero blocking modals)
  const [activeBranch, setActiveBranch] = useState<RootBranch>(null);

  // Branch A: Sentence Length state
  const [activeLength, setActiveLength] = useState<LengthSubType>(null);
  const [lengthTagsVisible, setLengthTagsVisible] = useState(false);

  // Branch B: Sentence Structure state
  const [activeStructure, setActiveStructure] = useState<StructureSubType>(null);
  const [simpleVariant, setSimpleVariant] = useState<'short' | 'long' | null>(null);
  const [simpleBreakdownOpen, setSimpleBreakdownOpen] = useState(false);
  const [compoundTab, setCompoundTab] = useState<CompoundTab>('same_fanboys');
  const [activeFanboys, setActiveFanboys] = useState<FanboysKey>('and');
  const [compoundAnimKey, setCompoundAnimKey] = useState(0);
  const [compoundSplit, setCompoundSplit] = useState(false);
  const [bridgeCalloutOpen, setBridgeCalloutOpen] = useState(true);
  const [compoundTipOpen, setCompoundTipOpen] = useState(false);
  const [morphSimple, setMorphSimple] = useState(false);
  const [complexOrder, setComplexOrder] = useState<'front' | 'back'>('front');
  const [activeSubord, setActiveSubord] = useState<SubordKey>('after');
  const [complexAnimKey, setComplexAnimKey] = useState(0);
  const [compoundComplexMerged, setCompoundComplexMerged] = useState(true);
  const [detectiveHintOpen, setDetectiveHintOpen] = useState(false);

  // Dynamic SVG Schematic Connectors
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const rootNodeRef = useRef<HTMLDivElement | null>(null);
  const lengthNodeRef = useRef<HTMLButtonElement | null>(null);
  const structureNodeRef = useRef<HTMLButtonElement | null>(null);
  const purposeNodeRef = useRef<HTMLButtonElement | null>(null);

  const shortNodeRef = useRef<HTMLButtonElement | null>(null);
  const longNodeRef = useRef<HTMLButtonElement | null>(null);

  const simpleNodeRef = useRef<HTMLButtonElement | null>(null);
  const compoundNodeRef = useRef<HTMLButtonElement | null>(null);
  const complexNodeRef = useRef<HTMLButtonElement | null>(null);
  const compoundComplexNodeRef = useRef<HTMLButtonElement | null>(null);

  // Compound gutter SVG arrow refs & path
  const compoundCardRef = useRef<HTMLDivElement | null>(null);
  const sameSubjectTabRef = useRef<HTMLButtonElement | null>(null);
  const dropRepeatedBtnRef = useRef<HTMLButtonElement | null>(null);
  const [gutterPathD, setGutterPathD] = useState<string>('');

  const [lines, setLines] = useState<SchematicLine[]>([]);

  React.useEffect(() => {
    onMarkSeen(
      'grammatical-techniques',
      'Sentences: Interactive Schematic',
      '/grammatical-techniques/sentences'
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectBranch = (branch: Exclude<RootBranch, null>) => {
    setActiveBranch((prev) => (prev === branch ? null : branch));
    setActiveLength(null);
    setLengthTagsVisible(false);
    setActiveStructure(null);
    setSimpleVariant(null);
    setSimpleBreakdownOpen(false);
    setCompoundSplit(false);
    setBridgeCalloutOpen(false);
    setCompoundTipOpen(false);
    setMorphSimple(false);
    setDetectiveHintOpen(false);
    onUpdateTopicStatus(
      'grammatical-techniques',
      'Practising',
      'Sentences — Exploring Schematic',
      '/grammatical-techniques/sentences'
    );
  };

  const handleSelectLength = (sub: Exclude<LengthSubType, null>) => {
    setActiveLength((prev) => (prev === sub ? null : sub));
    setLengthTagsVisible(false);
    window.setTimeout(() => setLengthTagsVisible(true), 40);
  };

  const handleSelectStructure = (sub: Exclude<StructureSubType, null>) => {
    setActiveStructure((prev) => (prev === sub ? null : sub));
    setDetectiveHintOpen(false);
    if (sub === 'simple') {
      setSimpleVariant(null);
      setSimpleBreakdownOpen(false);
    }
    if (sub === 'compound') {
      setCompoundSplit(false);
      setBridgeCalloutOpen(true);
      setCompoundAnimKey((k) => k + 1);
    }
    if (sub === 'complex') {
      setComplexOrder('front');
      setComplexAnimKey((k) => k + 1);
    }
    if (sub === 'compound_complex') {
      setCompoundComplexMerged(false);
      window.setTimeout(() => setCompoundComplexMerged(true), 120);
    }
  };

  const handleReset = () => {
    setActiveBranch(null);
    setActiveLength(null);
    setLengthTagsVisible(false);
    setActiveStructure(null);
    setSimpleVariant(null);
    setSimpleBreakdownOpen(false);
    setCompoundSplit(false);
    setBridgeCalloutOpen(false);
    setCompoundTipOpen(false);
    setMorphSimple(false);
    setDetectiveHintOpen(false);
  };

  const measureConnectors = useCallback(() => {
    const canvas = canvasRef.current;
    const rootEl = rootNodeRef.current;
    if (!canvas || !rootEl) {
      setLines([]);
      return;
    }

    const box = canvas.getBoundingClientRect();
    const nextLines: SchematicLine[] = [];

    const connectNodes = (
      id: string,
      fromEl: HTMLElement | null,
      toEl: HTMLElement | null,
      active: boolean,
      dimmed = false,
      dashed = false
    ) => {
      if (!fromEl || !toEl) return;
      const r1 = fromEl.getBoundingClientRect();
      const r2 = toEl.getBoundingClientRect();
      nextLines.push({
        id,
        x1: r1.left + r1.width / 2 - box.left,
        y1: r1.bottom - box.top,
        x2: r2.left + r2.width / 2 - box.left,
        y2: r2.top - box.top - 2,
        active,
        dimmed,
        dashed,
      });
    };

    // Root -> Length / Structure / Purpose
    connectNodes(
      'root-length',
      rootEl,
      lengthNodeRef.current,
      activeBranch === 'length',
      activeBranch !== null && activeBranch !== 'length'
    );
    connectNodes(
      'root-structure',
      rootEl,
      structureNodeRef.current,
      activeBranch === 'structure',
      activeBranch !== null && activeBranch !== 'structure'
    );
    connectNodes(
      'root-purpose',
      rootEl,
      purposeNodeRef.current,
      activeBranch === 'purpose',
      activeBranch !== null && activeBranch !== 'purpose',
      true
    );

    // Branch A: Length -> Short / Long
    if (activeBranch === 'length') {
      connectNodes(
        'len-short',
        lengthNodeRef.current,
        shortNodeRef.current,
        activeLength === 'short',
        activeLength !== null && activeLength !== 'short'
      );
      connectNodes(
        'len-long',
        lengthNodeRef.current,
        longNodeRef.current,
        activeLength === 'long',
        activeLength !== null && activeLength !== 'long'
      );
    }

    // Branch B: Structure -> Simple / Compound / Complex / Compound-Complex
    if (activeBranch === 'structure') {
      connectNodes(
        'str-simple',
        structureNodeRef.current,
        simpleNodeRef.current,
        activeStructure === 'simple',
        activeStructure !== null && activeStructure !== 'simple'
      );
      connectNodes(
        'str-compound',
        structureNodeRef.current,
        compoundNodeRef.current,
        activeStructure === 'compound',
        activeStructure !== null && activeStructure !== 'compound'
      );
      connectNodes(
        'str-complex',
        structureNodeRef.current,
        complexNodeRef.current,
        activeStructure === 'complex',
        activeStructure !== null && activeStructure !== 'complex'
      );
      connectNodes(
        'str-cc',
        structureNodeRef.current,
        compoundComplexNodeRef.current,
        activeStructure === 'compound_complex',
        activeStructure !== null && activeStructure !== 'compound_complex'
      );
    }

    setLines(nextLines);

    // Measure left-gutter dashed SVG arrow (Same Subject tab -> Drop repeated subjects button)
    const cmpCard = compoundCardRef.current;
    const tabEl = sameSubjectTabRef.current;
    const btnEl = dropRepeatedBtnRef.current;
    if (
      activeBranch === 'structure' &&
      activeStructure === 'compound' &&
      compoundTab === 'same_fanboys' &&
      !compoundSplit &&
      cmpCard &&
      tabEl &&
      btnEl
    ) {
      const cBox = cmpCard.getBoundingClientRect();
      const tBox = tabEl.getBoundingClientRect();
      const bBox = btnEl.getBoundingClientRect();
      const startX = tBox.left - cBox.left;
      const startY = tBox.top + tBox.height / 2 - cBox.top;
      const endX = bBox.left - cBox.left - 3;
      const endY = bBox.top + bBox.height / 2 - cBox.top;
      const gutterX = Math.max(9, Math.min(startX, bBox.left - cBox.left) - 16);
      const r = Math.min(10, Math.abs(startX - gutterX), Math.abs(endY - startY) / 3);

      setGutterPathD(
        `M ${startX} ${startY} L ${gutterX + r} ${startY} Q ${gutterX} ${startY}, ${gutterX} ${
          startY + r
        } L ${gutterX} ${endY - r} Q ${gutterX} ${endY}, ${gutterX + r} ${endY} L ${endX} ${endY}`
      );
    } else {
      setGutterPathD('');
    }
  }, [activeBranch, activeLength, activeStructure, compoundTab, compoundSplit]);

  useLayoutEffect(() => {
    const id = window.requestAnimationFrame(() => measureConnectors());
    const tId = window.setTimeout(() => measureConnectors(), 340);
    const canvas = canvasRef.current;
    if (!canvas) {
      return () => {
        window.cancelAnimationFrame(id);
        window.clearTimeout(tId);
      };
    }

    const ro = new ResizeObserver(() => measureConnectors());
    ro.observe(canvas);
    if (compoundCardRef.current) {
      ro.observe(compoundCardRef.current);
    }
    window.addEventListener('resize', measureConnectors);
    return () => {
      window.cancelAnimationFrame(id);
      window.clearTimeout(tId);
      ro.disconnect();
      window.removeEventListener('resize', measureConnectors);
    };
  }, [
    measureConnectors,
    activeBranch,
    activeLength,
    activeStructure,
    simpleVariant,
    compoundTipOpen,
    morphSimple,
    detectiveHintOpen,
    complexOrder,
    activeSubord,
    compoundTab,
    activeFanboys,
    compoundSplit,
    bridgeCalloutOpen,
  ]);

  const shortTags = ['clarity', 'emotional effect', 'dramatic effect', 'pace'];
  const longTags = ['pace (slow)', 'elaboration', 'details', 'complex thought', 'complex emotion'];

  return (
    <div className="sentences-page">
      <div className="sentences-shell">
        {/* Top Breadcrumb */}
        <div className="focus-breadcrumb" style={{ marginBottom: 14 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={15} />
            <span>Home</span>
          </Link>
          <span>/</span>
          <Link to="/grammatical-techniques">Grammatical Techniques</Link>
          <span>/</span>
          <span style={{ color: 'var(--text-title)' }}>Sentences</span>
        </div>

        {/* Hero Header */}
        <div className="glass-card sentences-header-card">
          <div className="sentences-head-row">
            <div>
              <span className="pill pill-purple">
                <GitBranch size={13} />
                <span>GRAMMATICAL TECHNIQUES • INTERACTIVE SCHEMATIC</span>
              </span>
              <h1 className="metaphor-title" style={{ marginTop: 10 }}>
                Sentences
              </h1>
              <p className="sentences-subtle-note" role="note">
                <strong>Note:</strong> While this section focuses on sentence mechanics and
                punctuation, many of these techniques also function as language devices when used
                deliberately for effect.
              </p>
            </div>

            <div className="sentences-head-actions">
              <button
                type="button"
                className="btn btn-glass"
                onClick={handleReset}
                disabled={activeBranch === null}
              >
                <RotateCcw size={16} />
                <span>Reset / Back to Root</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Interactive Science-Diagram Schematic Canvas */}
        <div className="glass-card schematic-canvas" ref={canvasRef}>
          {/* Animated SVG Connector Layer */}
          <svg className="schematic-svg" aria-hidden="true">
            <defs>
              <marker
                id="sch-arrow-active"
                markerWidth="8"
                markerHeight="8"
                refX="6"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#FBBF24" />
              </marker>
              <marker
                id="sch-arrow-idle"
                markerWidth="8"
                markerHeight="8"
                refX="6"
                refY="4"
                orient="auto"
              >
                <path d="M0,1 L7,4 L0,7 Z" fill="#8B5CF6" />
              </marker>
            </defs>

            {lines.map((line) => {
              const midY = (line.y1 + line.y2) / 2;
              const d = `M ${line.x1} ${line.y1} C ${line.x1} ${midY}, ${line.x2} ${midY}, ${line.x2} ${line.y2}`;
              return (
                <path
                  key={line.id}
                  d={d}
                  pathLength={line.dashed ? undefined : 1}
                  fill="none"
                  stroke={line.active ? '#FBBF24' : '#8B5CF6'}
                  strokeWidth={line.active ? 3 : 2}
                  strokeDasharray={line.dashed ? '6 6' : undefined}
                  opacity={line.dimmed ? 0.24 : line.active ? 1 : 0.72}
                  markerEnd={`url(#${line.active ? 'sch-arrow-active' : 'sch-arrow-idle'})`}
                  className={line.dashed ? 'schematic-path-dashed' : 'schematic-path-draw'}
                />
              );
            })}
          </svg>

          {/* LAYER 1: ROOT NODE ("SENTENCES") */}
          <div className="schematic-tier root-tier">
            <div ref={rootNodeRef} className="schematic-root-node">
              <Compass size={18} color="#FDE68A" />
              <span>SENTENCES</span>
            </div>
          </div>

          {/* LAYER 2: THREE MAIN BRANCHES (Length | Structure | Purpose) */}
          <div className="schematic-tier branch-tier" role="tablist" aria-label="Sentence dimensions">
            <button
              ref={lengthNodeRef}
              type="button"
              role="tab"
              aria-selected={activeBranch === 'length'}
              className={`schematic-node ${activeBranch === 'length' ? 'active' : ''} ${
                activeBranch !== null && activeBranch !== 'length' ? 'dimmed' : ''
              }`}
              onClick={() => handleSelectBranch('length')}
            >
              <span className="node-kicker">Branch A</span>
              <strong>Length</strong>
              <span className="node-sub">Short &amp; Long pacing</span>
            </button>

            <button
              ref={structureNodeRef}
              type="button"
              role="tab"
              aria-selected={activeBranch === 'structure'}
              className={`schematic-node ${activeBranch === 'structure' ? 'active' : ''} ${
                activeBranch !== null && activeBranch !== 'structure' ? 'dimmed' : ''
              }`}
              onClick={() => handleSelectBranch('structure')}
            >
              <span className="node-kicker">Branch B</span>
              <strong>Structure</strong>
              <span className="node-sub">Clauses &amp; joining</span>
            </button>

            <button
              ref={purposeNodeRef}
              type="button"
              role="tab"
              aria-selected={activeBranch === 'purpose'}
              className={`schematic-node placeholder-node ${
                activeBranch === 'purpose' ? 'active' : ''
              } ${activeBranch !== null && activeBranch !== 'purpose' ? 'dimmed' : ''}`}
              onClick={() => handleSelectBranch('purpose')}
            >
              <span className="node-kicker">Branch C</span>
              <strong>Purpose</strong>
              <span className="pill pill-amber" style={{ marginTop: 4 }}>
                Coming soon
              </span>
            </button>
          </div>

          {/* PROMPT IF NO BRANCH SELECTED YET */}
          {activeBranch === null && (
            <div className="schematic-empty-prompt">
              <Sparkles size={17} color="#A78BFA" />
              <span>Select <strong>Length</strong>, <strong>Structure</strong>, or <strong>Purpose</strong> above to expand the schematic.</span>
            </div>
          )}

          {/* ===================================================== */}
          {/* BRANCH C: PURPOSE (INLINE PLACEHOLDER CARD)           */}
          {/* ===================================================== */}
          {activeBranch === 'purpose' && (
            <div className="schematic-detail-card reveal-card" role="region" aria-label="Sentence Purpose">
              <span className="pill pill-amber">Sentence Purpose · Placeholder</span>
              <h2 className="schematic-card-title">Coming soon</h2>
              <p className="schematic-card-copy">
                Coming soon — declarative, interrogative, imperative, exclamatory
              </p>
            </div>
          )}

          {/* ===================================================== */}
          {/* BRANCH A: SENTENCE LENGTH                             */}
          {/* ===================================================== */}
          {activeBranch === 'length' && (
            <div className="schematic-subbranch" aria-label="Sentence Length schematic">
              <div className="schematic-tier sub-tier two-cols">
                <button
                  ref={shortNodeRef}
                  type="button"
                  className={`schematic-node sub-node ${activeLength === 'short' ? 'active' : ''} ${
                    activeLength !== null && activeLength !== 'short' ? 'dimmed' : ''
                  }`}
                  onClick={() => handleSelectLength('short')}
                >
                  <span className="node-kicker">Option 1</span>
                  <strong>Short Sentence</strong>
                  <span className="node-sub">Click to reveal effects</span>
                </button>

                <button
                  ref={longNodeRef}
                  type="button"
                  className={`schematic-node sub-node ${activeLength === 'long' ? 'active' : ''} ${
                    activeLength !== null && activeLength !== 'long' ? 'dimmed' : ''
                  }`}
                  onClick={() => handleSelectLength('long')}
                >
                  <span className="node-kicker">Option 2</span>
                  <strong>Long Sentence</strong>
                  <span className="node-sub">Click to reveal effects</span>
                </button>
              </div>

              {activeLength === 'short' && (
                <div className="schematic-detail-card reveal-card" role="region" aria-label="Short Sentence details">
                  <div className="detail-card-head">
                    <span className="pill pill-amber">Short Sentence</span>
                  </div>

                  <div className="stagger-tags-row" aria-label="Short sentence effects">
                    {shortTags.map((tag, i) => (
                      <span
                        key={tag}
                        className={`pill pill-purple stagger-tag ${lengthTagsVisible ? 'show' : ''}`}
                        style={{ animationDelay: `${i * 95}ms` }}
                      >
                        • {tag}
                      </span>
                    ))}
                  </div>

                  <p className="schematic-card-copy">
                    A short sentence has a variety of effects. When used in a tense atmosphere, the
                    effect can include a range of emotions such as excitement, fear, terror, reducing
                    or increasing tension, and drama (suspense, action). Example:{' '}
                    <strong className="schematic-highlight-quote">
                      &ldquo;So suddenly did disaster strike.&rdquo;
                    </strong>
                  </p>
                </div>
              )}

              {activeLength === 'long' && (
                <div className="schematic-detail-card reveal-card" role="region" aria-label="Long Sentence details">
                  <div className="detail-card-head">
                    <span className="pill pill-amber">Long Sentence</span>
                  </div>

                  <div className="stagger-tags-row" aria-label="Long sentence effects">
                    {longTags.map((tag, i) => (
                      <span
                        key={tag}
                        className={`pill pill-purple stagger-tag ${lengthTagsVisible ? 'show' : ''}`}
                        style={{ animationDelay: `${i * 95}ms` }}
                      >
                        • {tag}
                      </span>
                    ))}
                  </div>

                  <p className="schematic-card-copy">
                    A long sentence has a variety of effects. When used in a story, the effect can
                    include a range of complex emotions and thoughts and can be dramatic as we
                    slowly dive into the mind of a character and know what he or she is thinking. It
                    can also provide more details while reducing the pace of reading.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ===================================================== */}
          {/* BRANCH B: SENTENCE STRUCTURE                          */}
          {/* ===================================================== */}
          {activeBranch === 'structure' && (
            <div className="schematic-subbranch" aria-label="Sentence Structure schematic">
              {/* 4 Structure Nodes */}
              <div className="schematic-tier sub-tier four-cols">
                <button
                  ref={simpleNodeRef}
                  type="button"
                  className={`schematic-node sub-node ${activeStructure === 'simple' ? 'active' : ''} ${
                    activeStructure !== null && activeStructure !== 'simple' ? 'dimmed' : ''
                  }`}
                  onClick={() => handleSelectStructure('simple')}
                >
                  <span className="node-kicker">Type 1</span>
                  <strong>Simple Sentence</strong>
                  <span className="node-sub">1 topic · 1 predicate</span>
                </button>

                <button
                  ref={compoundNodeRef}
                  type="button"
                  className={`schematic-node sub-node ${activeStructure === 'compound' ? 'active' : ''} ${
                    activeStructure !== null && activeStructure !== 'compound' ? 'dimmed' : ''
                  }`}
                  onClick={() => handleSelectStructure('compound')}
                >
                  <span className="node-kicker">Type 2</span>
                  <strong>Compound Sentence</strong>
                  <span className="node-sub">, + FANBOYS or ;</span>
                </button>

                <button
                  ref={complexNodeRef}
                  type="button"
                  className={`schematic-node sub-node ${activeStructure === 'complex' ? 'active' : ''} ${
                    activeStructure !== null && activeStructure !== 'complex' ? 'dimmed' : ''
                  }`}
                  onClick={() => handleSelectStructure('complex')}
                >
                  <span className="node-kicker">Type 3</span>
                  <strong>Complex Sentence</strong>
                  <span className="node-sub">Dependent + Independent</span>
                </button>

                <button
                  ref={compoundComplexNodeRef}
                  type="button"
                  className={`schematic-node sub-node ${
                    activeStructure === 'compound_complex' ? 'active' : ''
                  } ${
                    activeStructure !== null && activeStructure !== 'compound_complex'
                      ? 'dimmed'
                      : ''
                  }`}
                  onClick={() => handleSelectStructure('compound_complex')}
                >
                  <span className="node-kicker">Type 4</span>
                  <strong>Compound-Complex</strong>
                  <span className="node-sub">Compound + Complex</span>
                </button>
              </div>

              {/* Persistent Utility Chips: Detective Hint Toggle & Non-sentence Note */}
              <div className="structure-utility-bar">
                {activeStructure === null && (
                  <button
                    type="button"
                    className={`detective-chip-btn ${detectiveHintOpen ? 'open' : ''}`}
                    aria-expanded={detectiveHintOpen}
                    onClick={() => setDetectiveHintOpen((o) => !o)}
                  >
                    <Search size={15} />
                    <span>How to spot a sentence type (Hint)</span>
                  </button>
                )}

                <div className="non-sentence-badge" role="note">
                  <HelpCircle size={15} color="#FBBF24" style={{ flexShrink: 0 }} />
                  <span>
                    Note: A &lsquo;non-sentence&rsquo; is a sentence fragment or minor sentence
                    used for effect.
                  </span>
                </div>
              </div>

              {activeStructure === null && detectiveHintOpen && (
                <div className="detective-hint-drawer reveal-card" role="region" aria-label="Detective Hint">
                  <div className="detective-hint-title">
                    <Compass size={16} color="#FBBF24" />
                    <strong>Detective Checklist — Spot any sentence type:</strong>
                  </div>
                  <ol className="detective-steps-list">
                    <li>Spot the conjunction (FANBOYS vs. subordinating)</li>
                    <li>Count the verbs</li>
                    <li>Ask how many subjects are connected</li>
                  </ol>
                </div>
              )}

              {/* Detail Panel 1: SIMPLE SENTENCE */}
              {activeStructure === 'simple' && (
                <div className="schematic-detail-card reveal-card" role="region" aria-label="Simple Sentence">
                  <div className="simple-detail-grid">
                    {/* Left Column: Definition, Short/Long Simple, and Check breakdown */}
                    <div className="simple-detail-main">
                      <div className="detail-card-head">
                        <span className="pill pill-amber">Simple Sentence</span>
                      </div>
                      <p className="schematic-card-copy">
                        A simple sentence addresses one topic/subject/argument. It has one
                        focus/direction and takes one predicate. Structurally, it has a subject (or
                        a compound subject) and a verb.
                      </p>
                      <p className="sv-formula-line">
                        <span className="sv-formula-label">Formula:</span>{' '}
                        <strong className="sv-formula-chip">S + V</strong>
                      </p>
                      <p className="sv-exam-bridge">
                        It expresses one complete thought (one independent clause), forming the
                        building block for compound and complex sentences.
                      </p>

                      <div className="subnode-toggle-row" role="group" aria-label="Simple sentence controls">
                        <button
                          type="button"
                          className={`subnode-pill-btn ${simpleVariant === 'short' ? 'active' : ''}`}
                          onClick={() => setSimpleVariant((v) => (v === 'short' ? null : 'short'))}
                        >
                          Short Simple
                        </button>
                        <button
                          type="button"
                          className={`subnode-pill-btn ${simpleVariant === 'long' ? 'active' : ''}`}
                          onClick={() => setSimpleVariant((v) => (v === 'long' ? null : 'long'))}
                        >
                          Long Simple
                        </button>
                        <button
                          type="button"
                          className={`subnode-pill-btn breakdown-toggle-btn ${
                            simpleBreakdownOpen ? 'active' : ''
                          }`}
                          aria-expanded={simpleBreakdownOpen}
                          onClick={() => setSimpleBreakdownOpen((o) => !o)}
                        >
                          <GitBranch size={14} />
                          <span>Check breakdown</span>
                        </button>
                      </div>

                      {simpleVariant === 'short' && (
                        <div className="clause-demo-box reveal-card">
                          <span className="clause-tag">Short Simple</span>
                          <p className="clause-sentence-lg">&ldquo;The lady lives here.&rdquo;</p>
                        </div>
                      )}

                      {simpleVariant === 'long' && (
                        <div className="clause-demo-box reveal-card">
                          <span className="clause-tag">Long Simple (still 1 main clause!)</span>
                          <p className="clause-sentence-lg">
                            &ldquo;The lady (whose father works as an engineer beside the old mill
                            factory...) lives here.&rdquo;
                          </p>
                        </div>
                      )}

                      {simpleBreakdownOpen && (
                        <div
                          className="sv-breakdown-branch reveal-card"
                          role="region"
                          aria-label="Simple sentence SV breakdown"
                        >
                          <div className="sv-branch-stem" aria-hidden="true">
                            <svg width="24" height="22" viewBox="0 0 24 22">
                              <path
                                d="M12 0 L12 18 M7 13 L12 19 L17 13"
                                fill="none"
                                stroke="#FBBF24"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <span className="clause-tag" style={{ marginBottom: 0 }}>
                              SV Breakdown (Subject + Verb)
                            </span>
                          </div>

                          <AnnotatedSentenceDiagram
                            subjectText="Mrs Carol"
                            subjectLabel="(S)"
                            verbText="is"
                            restText="a wonderful teacher."
                            verbLabel="(is = V)"
                            predicateLabel="(Predicate)"
                            ariaLabel="Mrs Carol (S) is (V) a wonderful teacher (Predicate)."
                          />
                        </div>
                      )}
                    </div>

                    {/* Right Column: Small "What is a predicate?" card */}
                    <aside className="predicate-side-card" aria-label="What is a predicate?">
                      <span className="node-kicker">Quick Guide</span>
                      <h3 className="predicate-card-title">What is a predicate?</h3>
                      <p className="predicate-card-copy">
                        A predicate is the part of a sentence that begins with a verb (predicator)
                        and provides information about the subject.
                      </p>

                      <AnnotatedSentenceDiagram
                        subjectText="Kyle"
                        subjectLabel="(Subject)"
                        verbText="lives"
                        restText="in New York."
                        verbLabel="(lives = predicator/verb)"
                        predicateLabel="(Predicate)"
                        ariaLabel="Kyle (Subject) lives in New York. (Predicate), where lives = predicator/verb"
                      />
                    </aside>
                  </div>
                </div>
              )}

              {/* Detail Panel 2: COMPOUND SENTENCE */}
              {activeStructure === 'compound' && (() => {
                const isSemicolon = compoundTab === 'diff_semicolon';
                const pair = COMPOUND_DATA[compoundTab][activeFanboys];
                const meta = FANBOYS_META[activeFanboys];
                const bridgeText = isSemicolon ? ';' : `, ${meta.key}`;
                const bridgeKind = isSemicolon ? 'semicolon' : 'fanboys';
                const bridgeSubLabel = isSemicolon ? 'SEMICOLON' : 'FANBOYS';
                const bridgeCallout = isSemicolon ? meta.semicolonNote : meta.fanboysNote;
                const flowKey = `${compoundTab}-${activeFanboys}-${compoundAnimKey}`;

                return (
                  <div
                    ref={compoundCardRef}
                    className="schematic-detail-card compound-detail-card reveal-card"
                    role="region"
                    aria-label="Compound Sentence"
                  >
                    {/* Animated Left-Gutter Dashed SVG Arrow: Same Subject -> Drop repeated subjects */}
                    {gutterPathD && (
                      <svg className="cmp-gutter-svg" aria-hidden="true">
                        <defs>
                          <marker
                            id="cmp-gutter-arrow"
                            markerWidth="8"
                            markerHeight="8"
                            refX="6"
                            refY="4"
                            orient="auto"
                          >
                            <path d="M0,1 L7,4 L0,7 Z" fill="#FBBF24" />
                          </marker>
                        </defs>
                        <path
                          d={gutterPathD}
                          className="cmp-gutter-dashed-path"
                          markerEnd="url(#cmp-gutter-arrow)"
                        />
                      </svg>
                    )}

                    <div className="detail-card-head compound-head-bar compound-stacked-head">
                      <span className="pill pill-amber">Compound Sentence · Interactive Clause Split</span>

                      <div className="compound-controls-group">
                        <div className="subnode-toggle-row" style={{ marginTop: 0 }} role="group" aria-label="Compound subject pattern">
                          <button
                            ref={sameSubjectTabRef}
                            type="button"
                            className={`subnode-pill-btn ${compoundTab === 'same_fanboys' ? 'active' : ''}`}
                            onClick={() => {
                              setCompoundTab('same_fanboys');
                              setCompoundSplit(false);
                              setBridgeCalloutOpen(true);
                              setCompoundAnimKey((k) => k + 1);
                            }}
                          >
                            Same Subject (, + FANBOYS)
                          </button>
                          <button
                            type="button"
                            className={`subnode-pill-btn ${compoundTab === 'diff_fanboys' ? 'active' : ''}`}
                            onClick={() => {
                              setCompoundTab('diff_fanboys');
                              setCompoundSplit(false);
                              setCompoundTipOpen(false);
                              setMorphSimple(false);
                              setBridgeCalloutOpen(true);
                              setCompoundAnimKey((k) => k + 1);
                            }}
                          >
                            Different Subjects (, + FANBOYS)
                          </button>
                          <button
                            type="button"
                            className={`subnode-pill-btn ${compoundTab === 'diff_semicolon' ? 'active' : ''}`}
                            onClick={() => {
                              setCompoundTab('diff_semicolon');
                              setCompoundSplit(false);
                              setCompoundTipOpen(false);
                              setMorphSimple(false);
                              setBridgeCalloutOpen(true);
                              setCompoundAnimKey((k) => k + 1);
                            }}
                          >
                            Different Subjects ( ; )
                          </button>
                        </div>

                        <div className="compound-action-pills">
                          <button
                            type="button"
                            className={`subnode-pill-btn split-toggle-btn ${compoundSplit ? 'active' : ''}`}
                            aria-pressed={compoundSplit}
                            onClick={() => {
                              setCompoundSplit((s) => !s);
                              setCompoundTipOpen(false);
                              setMorphSimple(false);
                            }}
                          >
                            {compoundSplit ? <Link2 size={14} /> : <Scissors size={14} />}
                            <span>{compoundSplit ? 'Join Clauses' : 'Split Clauses'}</span>
                          </button>

                          <button
                            type="button"
                            className="chalk-replay-btn compound-replay-btn"
                            onClick={() => {
                              setCompoundSplit(false);
                              setCompoundAnimKey((k) => k + 1);
                            }}
                            aria-label="Replay compound connector sequence"
                          >
                            <RotateCcw size={13} />
                            <span>Replay</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Clause1 -> SVG Arrow -> Bridge -> SVG Arrow -> Clause2 Stage */}
                    <div
                      key={flowKey}
                      className={`compound-flow-stage ${
                        compoundSplit ? 'is-split' : 'cmp-seq-play'
                      }`}
                    >
                      {/* Independent Clause 1 */}
                      <div className="clause-block independent cmp-clause-1">
                        <span className="clause-badge">Independent Clause 1</span>
                        <p className="cmp-clause-text cmp-clause-sv-row">
                          {renderClauseTokens(pair.c1Tokens, 1)}
                          {compoundSplit && <span className="cmp-split-punct">.</span>}
                        </p>
                      </div>

                      {/* SVG Connector 1: Clause 1 -> Bridge */}
                      <div className="cmp-connector-slot" aria-hidden="true">
                        <svg className="cmp-arrow-svg cmp-arrow-svg-1" viewBox="0 0 46 20">
                          <path
                            d="M2 10 L38 10"
                            pathLength={1}
                            className="cmp-arrow-line cmp-line-1"
                          />
                          <path
                            d="M34 4 L43 10 L34 16 Z"
                            className="cmp-arrow-head cmp-head-1"
                          />
                        </svg>
                      </div>

                      {/* Clickable Bridge Badge */}
                      <div className="cmp-bridge-slot">
                        <button
                          type="button"
                          key={`${compoundTab}-${bridgeText}`}
                          className={`clause-joiner cmp-bridge-btn cmp-bridge-flip ${bridgeKind} ${
                            bridgeCalloutOpen ? 'callout-open' : ''
                          }`}
                          aria-expanded={bridgeCalloutOpen}
                          title="Click badge to toggle rule & selector bar"
                          onClick={() => setBridgeCalloutOpen((o) => !o)}
                        >
                          <span>{bridgeText}</span>
                          <small>{bridgeSubLabel}</small>
                        </button>
                      </div>

                      {/* SVG Connector 2: Bridge -> Clause 2 */}
                      <div className="cmp-connector-slot" aria-hidden="true">
                        <svg className="cmp-arrow-svg cmp-arrow-svg-2" viewBox="0 0 46 20">
                          <path
                            d="M2 10 L38 10"
                            pathLength={1}
                            className="cmp-arrow-line cmp-line-2"
                          />
                          <path
                            d="M34 4 L43 10 L34 16 Z"
                            className="cmp-arrow-head cmp-head-2"
                          />
                        </svg>
                      </div>

                      {/* Independent Clause 2 */}
                      <div className="clause-block independent cmp-clause-2">
                        <span className="clause-badge">Independent Clause 2</span>
                        <p className="cmp-clause-text cmp-clause-sv-row">
                          {renderClauseTokens(
                            compoundSplit ? pair.c2TokensSplit : pair.c2TokensJoined,
                            2
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Split-State Standalone Caption */}
                    {compoundSplit && (
                      <div className="cmp-standalone-banner reveal-card" role="note">
                        <CheckCircle2 size={15} color="#86EFAC" />
                        <span>Both can stand alone as complete sentences.</span>
                      </div>
                    )}

                    {/* Purple Explanation Strip + Interactive Relation / FANBOYS Legend */}
                    {bridgeCalloutOpen && !compoundSplit && (
                      <div className="cmp-bridge-callout reveal-card" role="region" aria-label="Bridge rule and conjunction selector">
                        <div className="cmp-callout-top">
                          <span className={`pill ${isSemicolon ? 'pill-amber' : 'pill-purple'}`}>
                            {bridgeText} ({bridgeSubLabel})
                          </span>
                          <p>{bridgeCallout}</p>
                        </div>

                        {isSemicolon ? (
                          <>
                            <div className="fanboys-legend-row" role="group" aria-label="Semicolon semantic relations">
                              <span className="fanboys-legend-label">Relations (;):</span>
                              <div className="fanboys-pills-wrap">
                                {FANBOYS_ORDER.map((key) => {
                                  const entry = FANBOYS_META[key];
                                  const isActive = activeFanboys === key;
                                  return (
                                    <button
                                      key={key}
                                      type="button"
                                      className={`fanboys-pill-btn semicolon-rel ${
                                        isActive ? 'active' : ''
                                      }`}
                                      aria-pressed={isActive}
                                      onClick={() => {
                                        setActiveFanboys(key);
                                        setCompoundSplit(false);
                                        setCompoundAnimKey((k) => k + 1);
                                      }}
                                    >
                                      <span>{entry.semicolonLabel}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <p className="semicolon-function-note" role="note">
                              When two independent clauses have a strong, direct connection, a
                              semicolon links them on its own&mdash;so there is no need for a
                              FANBOYS conjunction.
                            </p>
                          </>
                        ) : (
                          <div
                            className="fanboys-legend-row"
                            role="group"
                            aria-label="FANBOYS coordinating conjunctions"
                          >
                            <span className="fanboys-legend-label">FANBOYS:</span>
                            <div className="fanboys-pills-wrap">
                              {FANBOYS_ORDER.map((key) => {
                                const entry = FANBOYS_META[key];
                                const isActive = activeFanboys === key;
                                return (
                                  <button
                                    key={key}
                                    type="button"
                                    className={`fanboys-pill-btn ${isActive ? 'active' : ''}`}
                                    aria-pressed={isActive}
                                    title={`${entry.lead}${entry.tail} (${entry.signal})`}
                                    onClick={() => {
                                      setActiveFanboys(key);
                                      setCompoundSplit(false);
                                      setCompoundAnimKey((k) => k + 1);
                                    }}
                                  >
                                    <strong className="fanboys-lead">{entry.lead}</strong>
                                    <span>{entry.tail}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Drop repeated subjects — Animated Morph (Same Subject only) */}
                    {compoundTab === 'same_fanboys' && !compoundSplit && (
                      <div style={{ marginTop: 14 }}>
                        <button
                          ref={dropRepeatedBtnRef}
                          type="button"
                          className={`btn btn-glass drop-repeated-alive ${
                            compoundTipOpen ? 'active-morph-btn' : ''
                          }`}
                          style={{ minHeight: 38, padding: '0 14px', fontSize: '0.88rem' }}
                          aria-expanded={compoundTipOpen}
                          onClick={() => {
                            setCompoundTipOpen((v) => !v);
                            setMorphSimple(false);
                          }}
                        >
                          <Lightbulb size={15} color="#FBBF24" />
                          <span>Drop repeated subjects</span>
                        </button>

                        {compoundTipOpen && (
                          <div className="compound-vs-simple-hint reveal-card">
                            <div className="morph-header-row">
                              <p style={{ margin: 0 }}>
                                If the subject is repeated and stays the same, dropping the comma and
                                repeated subject makes it cleanly <strong>elliptical</strong> (omitted /
                                implied) as one simple sentence:
                              </p>
                              <div className="subnode-toggle-row" style={{ marginTop: 0 }}>
                                <button
                                  type="button"
                                  className={`subnode-pill-btn ${!morphSimple ? 'active' : ''}`}
                                  onClick={() => setMorphSimple(false)}
                                >
                                  Compound (Repeated Subject)
                                </button>
                                <button
                                  type="button"
                                  className={`subnode-pill-btn ${morphSimple ? 'active' : ''}`}
                                  onClick={() => setMorphSimple(true)}
                                >
                                  Simple (Cleaner · Morph)
                                </button>
                              </div>
                            </div>

                            <div className={`morph-sentence-stage ${morphSimple ? 'is-morphed' : ''}`}>
                              <div className="morph-live-line" aria-live="polite">
                                <span>&ldquo;The boy ate the food</span>
                                <span className="morph-omit morph-comma">,</span>
                                <span> and </span>
                                <span className="morph-omit morph-he">he&nbsp;</span>
                                <span>drank the water.&rdquo;</span>
                              </div>
                              <div className="morph-status-row">
                                {morphSimple ? (
                                  <span className="pill pill-green">
                                    Better! — simple (comma + repeated &ldquo;he&rdquo; dropped / implied)
                                  </span>
                                ) : (
                                  <span className="pill pill-purple">
                                    Good — compound (repeated subject &ldquo;he&rdquo;)
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="morph-exceptions-box" role="note">
                              <div className="morph-exceptions-head">
                                <Lightbulb size={15} color="#FBBF24" />
                                <strong>Exceptions — when both subjects must stay present:</strong>
                              </div>
                              <ul>
                                <li>
                                  <strong>For</strong> <em>(reason)</em>: &ldquo;She took her coat,{' '}
                                  <strong>for she</strong> felt cold.&rdquo; &mdash; you cannot drop
                                  the second <em>&ldquo;she&rdquo;</em>.
                                </li>
                                <li>
                                  <strong>So</strong> <em>(result)</em>: &ldquo;She practiced every
                                  day, <strong>so she</strong> won the race.&rdquo; &mdash; both
                                  subjects stay explicit to keep the cause-and-effect clause intact.
                                </li>
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Detail Panel 3: COMPLEX SENTENCE */}
              {activeStructure === 'complex' && (() => {
                const subEntry = SUBORD_EXAMPLES[activeSubord];
                const cpxKey = `${activeSubord}-${complexOrder}-${complexAnimKey}`;

                const toggleOrder = () => {
                  setComplexOrder((o) => (o === 'front' ? 'back' : 'front'));
                  setComplexAnimKey((k) => k + 1);
                };

                return (
                  <div className="schematic-detail-card reveal-card" role="region" aria-label="Complex Sentence">
                    <div className="detail-card-head compound-head-bar">
                      <span className="pill pill-amber">Complex Sentence · Clause Order &amp; Link</span>

                      <div className="compound-controls-group">
                        <div className="subnode-toggle-row" style={{ marginTop: 0 }}>
                          <button
                            type="button"
                            className={`subnode-pill-btn ${complexOrder === 'front' ? 'active' : ''}`}
                            onClick={() => {
                              setComplexOrder('front');
                              setComplexAnimKey((k) => k + 1);
                            }}
                          >
                            Dependent Front Order
                          </button>
                          <button
                            type="button"
                            className={`subnode-pill-btn ${complexOrder === 'back' ? 'active' : ''}`}
                            onClick={() => {
                              setComplexOrder('back');
                              setComplexAnimKey((k) => k + 1);
                            }}
                          >
                            Back Order
                          </button>
                        </div>

                        <button
                          type="button"
                          className="chalk-replay-btn compound-replay-btn"
                          onClick={() => setComplexAnimKey((k) => k + 1)}
                          aria-label="Replay complex sentence sequence"
                        >
                          <RotateCcw size={13} />
                          <span>Replay</span>
                        </button>
                      </div>
                    </div>

                    {/* Interactive Annotated Complex Clauses with Blinking Swap Button */}
                    <div key={cpxKey} className="cpx-flow-stage cpx-seq-play">
                      {complexOrder === 'front' ? (
                        <>
                          <div className="clause-block dependent cpx-card-1">
                            <span className="clause-badge dep">Dependent Clause</span>
                            <p className="cmp-clause-text cpx-annotated-row">
                              <span className="cpx-subord-anchor">
                                <span className="subord-circle">[{subEntry.frontWord}]</span>
                                <span className="cpx-drop cpx-subord-drop" aria-hidden="true">
                                  <svg width="10" height="14" viewBox="0 0 10 14">
                                    <line x1="5" y1="0" x2="5" y2="9" stroke="#FBBF24" strokeWidth="1.8" />
                                    <path d="M2,8 L5,13 L8,8 Z" fill="#FBBF24" />
                                  </svg>
                                  <span className="cpx-subord-label">
                                    subordinating
                                    <br />
                                    conjunction
                                  </span>
                                </span>
                              </span>{' '}
                              <span>{subEntry.depBodyFront}</span>
                              <span className="cpx-comma-anchor">
                                <span className="cpx-comma-tok">,</span>
                                <span className="cpx-drop cpx-comma-drop" aria-hidden="true">
                                  <svg width="10" height="14" viewBox="0 0 10 14">
                                    <line x1="5" y1="0" x2="5" y2="9" stroke="#34D399" strokeWidth="1.8" />
                                    <path d="M2,8 L5,13 L8,8 Z" fill="#34D399" />
                                  </svg>
                                  <span className="cpx-comma-label nowrap">(comma)</span>
                                </span>
                              </span>
                            </p>
                          </div>

                          <div className="cpx-swap-slot">
                            <button
                              type="button"
                              className="cpx-swap-btn"
                              onClick={toggleOrder}
                              aria-label="Swap clause order to Back Order"
                              title="Click to swap clauses"
                            >
                              <ArrowLeftRight size={16} />
                              <small>Swap</small>
                            </button>
                          </div>

                          <div className="clause-block independent cpx-card-2">
                            <span className="clause-badge">Independent Clause</span>
                            <p className="cmp-clause-text cpx-plain-row">{subEntry.indepFront}</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="clause-block independent cpx-card-1">
                            <span className="clause-badge">Independent Clause</span>
                            <p className="cmp-clause-text cpx-annotated-row cpx-indep-back-row">
                              <span>{subEntry.indepBack}</span>
                              <span className="cpx-nocomma-anchor">
                                <span className="cpx-nocomma-dash" aria-hidden="true">&empty;</span>
                                <span className="cpx-drop cpx-nocomma-drop" aria-hidden="true">
                                  <svg width="10" height="14" viewBox="0 0 10 14">
                                    <line x1="5" y1="0" x2="5" y2="9" stroke="#94A3B8" strokeWidth="1.8" />
                                    <path d="M2,8 L5,13 L8,8 Z" fill="#94A3B8" />
                                  </svg>
                                  <span className="cpx-nocomma-label nowrap">(no comma)</span>
                                </span>
                              </span>
                            </p>
                          </div>

                          <div className="cpx-swap-slot">
                            <button
                              type="button"
                              className="cpx-swap-btn"
                              onClick={toggleOrder}
                              aria-label="Swap clause order to Dependent Front Order"
                              title="Click to swap clauses"
                            >
                              <ArrowLeftRight size={16} />
                              <small>Swap</small>
                            </button>
                          </div>

                          <div className="clause-block dependent cpx-card-2">
                            <span className="clause-badge dep">Dependent Clause</span>
                            <p className="cmp-clause-text cpx-annotated-row">
                              <span className="cpx-subord-anchor">
                                <span className="subord-circle">[{subEntry.backWord}]</span>
                                <span className="cpx-drop cpx-subord-drop" aria-hidden="true">
                                  <svg width="10" height="14" viewBox="0 0 10 14">
                                    <line x1="5" y1="0" x2="5" y2="9" stroke="#FBBF24" strokeWidth="1.8" />
                                    <path d="M2,8 L5,13 L8,8 Z" fill="#FBBF24" />
                                  </svg>
                                  <span className="cpx-subord-label">
                                    subordinating
                                    <br />
                                    conjunction
                                  </span>
                                </span>
                              </span>{' '}
                              <span>{subEntry.depBodyBack}</span>
                            </p>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Rule & Interactive Subordinating Conjunction Pills */}
                    <div className="cmp-bridge-callout reveal-card" role="region" aria-label="Subordinating conjunction rule and examples">
                      <div className="cmp-callout-top">
                        <span className="pill pill-purple">{subEntry.pillLabel}</span>
                        <p>{subEntry.meaningNote}</p>
                      </div>

                      <div className="fanboys-legend-row" role="group" aria-label="Subordinating conjunction examples">
                        <span className="fanboys-legend-label">Subordinating:</span>
                        <div className="fanboys-pills-wrap">
                          {SUBORD_ORDER.map((key) => {
                            const item = SUBORD_EXAMPLES[key];
                            const isActive = activeSubord === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                className={`fanboys-pill-btn ${isActive ? 'active' : ''}`}
                                aria-pressed={isActive}
                                onClick={() => {
                                  setActiveSubord(key);
                                  setComplexAnimKey((k) => k + 1);
                                }}
                              >
                                <span>{item.pillLabel}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Detail Panel 4: COMPOUND-COMPLEX SENTENCE */}
              {activeStructure === 'compound_complex' && (
                <div
                  className="schematic-detail-card reveal-card"
                  role="region"
                  aria-label="Compound-Complex Sentence"
                >
                  <div className="detail-card-head">
                    <span className="pill pill-amber">Compound-Complex Sentence · Merge</span>
                  </div>

                  <div className={`cc-merge-stage ${compoundComplexMerged ? 'merged' : ''}`}>
                    <div className="cc-chip compound-chip">
                      <strong>Compound</strong>
                      <span>2 Independent Clauses (, FANBOYS / ;)</span>
                    </div>
                    <span className="cc-plus">+</span>
                    <div className="cc-chip complex-chip">
                      <strong>Complex</strong>
                      <span>At least 1 Dependent Clause</span>
                    </div>
                    <span className="cc-equals">=</span>
                    <div className="cc-chip result-chip">
                      <CheckCircle2 size={17} color="#4ADE80" />
                      <strong>Compound-Complex</strong>
                    </div>
                  </div>

                  <p className="schematic-card-copy" style={{ marginTop: 12 }}>
                    A compound-complex sentence merges both structures: it combines{' '}
                    <strong>two independent clauses</strong> with{' '}
                    <strong>at least one dependent clause</strong>. Example:{' '}
                    <span className="subord-circle">[After]</span>{' '}
                    <em>she finished eating, Kayla went to sleep, and her brother washed up.</em>
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer links */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 18 }}>
          <Link to="/grammatical-techniques" className="btn btn-glass">
            <ArrowLeft size={16} />
            <span>Back to Grammatical Techniques</span>
          </Link>
          <Link to="/practice-questions" className="btn btn-primary">
            <span>Practise in Checkpoint</span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
};
