import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { CAULDRON_SHELVES, CAULDRON_WORDS, CauldronWord } from '../data/cauldronWords';
import { MasteryStatus } from '../types';

interface DescriptiveCauldronPageProps {
  onMarkSeen: (topicId: string, label: string, path: string) => void;
  onUpdateTopicStatus: (
    topicId: string,
    status: MasteryStatus,
    label?: string,
    path?: string
  ) => void;
}

type BrewStage = 'idle' | 'tossing' | 'brewing' | 'revealed';

const SPARK_ANGLES = [-76, -50, -24, -4, 14, 36, 60, 82];

interface ShelfBayConfig {
  id: string;
  slotClass: string;
  tone: 'amber' | 'cyan' | 'purple';
  label?: string;
  wordIds: string[];
}

const DESKTOP_SHELF_BAYS: ShelfBayConfig[] = [
  {
    id: 'left-top',
    slotClass: 'bay-left-1',
    tone: 'amber',
    label: 'Visual Nouns',
    wordIds: ['behemoth', 'elegance', 'labyrinth'],
  },
  {
    id: 'left-mid',
    slotClass: 'bay-left-2',
    tone: 'amber',
    wordIds: ['silhouette', 'minotaur', 'radiance'],
  },
  {
    id: 'left-bot',
    slotClass: 'bay-left-3',
    tone: 'cyan',
    label: 'Visual Adjectives',
    wordIds: ['haunted', 'grotesque', 'luminous'],
  },
  {
    id: 'right-top',
    slotClass: 'bay-right-1',
    tone: 'cyan',
    label: 'Visual Adjectives',
    wordIds: ['dilapidated', 'jagged', 'glittering'],
  },
  {
    id: 'right-mid',
    slotClass: 'bay-right-2',
    tone: 'purple',
    label: 'Visual Verbs',
    wordIds: ['slithering', 'billowing', 'shattering'],
  },
  {
    id: 'right-bot',
    slotClass: 'bay-right-3',
    tone: 'purple',
    wordIds: ['flickering', 'crumbling', 'whirling'],
  },
];

export const DescriptiveCauldronPage: React.FC<DescriptiveCauldronPageProps> = ({
  onMarkSeen,
  onUpdateTopicStatus,
}) => {
  const [selectedWord, setSelectedWord] = useState<CauldronWord | null>(null);
  const [stage, setStage] = useState<BrewStage>('idle');
  const [dragOver, setDragOver] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [pulseActive, setPulseActive] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const handleResetCauldron = useCallback(() => {
    clearTimers();
    setStage('idle');
    setSelectedWord(null);
    setDragOver(false);
    setDraggedId(null);
  }, [clearTimers]);

  useEffect(() => {
    onMarkSeen('grammatical-techniques', 'The Descriptive Cauldron', '/cauldron');
    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (stage !== 'revealed') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleResetCauldron();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, handleResetCauldron]);

  // Continuous staggered border/glow pulse across the 18 bottles with a 5-second pause between cycles
  useEffect(() => {
    if (stage !== 'idle') {
      setPulseActive(false);
      return;
    }

    let hideTimer: number | undefined;
    let pauseTimer: number | undefined;
    let cancelled = false;

    const triggerWave = () => {
      if (cancelled) return;
      setPulseActive(true);
      hideTimer = window.setTimeout(() => {
        if (cancelled) return;
        setPulseActive(false);
        pauseTimer = window.setTimeout(triggerWave, 5000);
      }, 2600);
    };

    triggerWave();

    return () => {
      cancelled = true;
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
      if (pauseTimer !== undefined) window.clearTimeout(pauseTimer);
    };
  }, [stage]);

  const handleTossBottle = (wordObj: CauldronWord) => {
    if (stage !== 'idle') return;
    clearTimers();
    setSelectedWord(wordObj);
    setStage('tossing');

    onUpdateTopicStatus(
      'grammatical-techniques',
      'Practising',
      'Sentences — Descriptive Cauldron',
      '/cauldron'
    );

    const t1 = window.setTimeout(() => setStage('brewing'), 440);
    const t2 = window.setTimeout(() => setStage('revealed'), 1020);
    timersRef.current.push(t1, t2);
  };

  const renderBottle = (
    item: CauldronWord,
    tone: 'amber' | 'cyan' | 'purple',
    staggerIndex: number
  ) => {
    const isUsed = selectedWord?.id === item.id;
    const lockedOut = stage !== 'idle';
    return (
      <button
        key={item.id}
        type="button"
        role="listitem"
        draggable={!lockedOut}
        disabled={lockedOut}
        className={`wiz-glass-bottle tone-${tone} ${
          isUsed && stage === 'tossing' ? 'tossing' : ''
        } ${isUsed && stage !== 'idle' ? 'in-cauldron' : ''} ${
          pulseActive ? 'bottle-stagger-pulse' : ''
        }`}
        style={
          pulseActive
            ? ({ '--bottle-stagger-delay': `${staggerIndex * 90}ms` } as React.CSSProperties)
            : undefined
        }
        onClick={() => handleTossBottle(item)}
        onDragStart={(e) => {
          setDraggedId(item.id);
          e.dataTransfer.setData('text/plain', item.id);
          e.dataTransfer.effectAllowed = 'move';
        }}
        onDragEnd={() => {
          setDraggedId(null);
          setDragOver(false);
        }}
        aria-label={`Toss ${item.word} (${item.partOfSpeech}) into cauldron`}
      >
        <span className="wiz-bottle-cork" aria-hidden="true" />
        <span className="wiz-bottle-neck" aria-hidden="true" />
        <span className="wiz-bottle-flask" aria-hidden="true">
          <span className="wiz-bottle-glow" />
          <span className="wiz-bottle-shine" />
        </span>
        <span className="wiz-bottle-label">{item.word}</span>
      </button>
    );
  };

  const smokeClass =
    selectedWord?.category === 'noun'
      ? 'smoke-amber'
      : selectedWord?.category === 'adjective'
      ? 'smoke-cyan'
      : 'smoke-purple';

  return (
    <div className="cauldron-page wiz-lab-page">
      {/* Slim Single-Row Header Bar */}
      <header className="wiz-lab-topbar">
        <Link
          to="/grammatical-techniques/sentences?branch=purpose&purpose=descriptive"
          className="wiz-topbar-back"
        >
          <ArrowLeft size={16} />
          <span className="wiz-topbar-inline">
            <strong>Back to Purpose</strong>
            <span className="wiz-topbar-sep">&middot;</span>
            <span>Branch C: Purpose &middot; The Descriptive Cauldron</span>
          </span>
        </Link>

        {stage === 'idle' && (
          <p className="wiz-topbar-hint">
            Tap or drag any glowing bottle into the cauldron
          </p>
        )}
        {(stage === 'tossing' || stage === 'brewing') && selectedWord && (
          <p className="wiz-topbar-hint is-brewing" aria-live="polite">
            Conjuring <strong>{selectedWord.word}</strong>&hellip;
          </p>
        )}
      </header>

      {/* Zero-Overflow Viewport Stage Wrapper */}
      <div className="wiz-stage-viewport">
        <div
          className={`wiz-stage-canvas ${dragOver ? 'drag-over' : ''} ${
            stage === 'brewing' ? 'is-brewing' : ''
          }`}
          onDragOver={(e) => {
            if (stage !== 'idle') return;
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (stage !== 'idle') return;
            const id = e.dataTransfer.getData('text/plain') || draggedId;
            const found = CAULDRON_WORDS.find((w) => w.id === id);
            if (found) handleTossBottle(found);
          }}
        >
          {/* Full-bleed Painted 3-Shelf Chamber Artwork */}
          <img
            src="/images/cauldron/wizard-lab-3shelf-bg.jpg"
            alt="Enchanted stone wizard's workshop with two three-tier oak shelves framing a smiling purple-robed sorcerer stirring a glowing cauldron over hearth embers"
            className="wiz-stage-bg-img"
          />

          {/* Subtle Live Shimmer on the Wizard's Raised Wand Tip */}
          <span className="wiz-wand-twinkle" aria-hidden="true" />

          {/* Desktop: 6 Wooden Shelf Bays Holding 3 Bottles Each (18 Total) */}
          <section
            className="wiz-shelves-desktop"
            aria-label="Word potion shelves"
          >
            {DESKTOP_SHELF_BAYS.map((bay, bayIdx) => {
              const items = bay.wordIds
                .map((id) => CAULDRON_WORDS.find((w) => w.id === id))
                .filter((w): w is CauldronWord => Boolean(w));
              return (
                <div key={bay.id} className={`wiz-shelf-bay ${bay.slotClass}`}>
                  {bay.label && (
                    <h2 className={`wiz-shelf-pill tone-${bay.tone}`}>
                      {bay.label}
                    </h2>
                  )}
                  <div className="wiz-bottles-trio" role="list">
                    {items.map((item, itemIdx) =>
                      renderBottle(item, bay.tone, bayIdx * 3 + itemIdx)
                    )}
                  </div>
                </div>
              );
            })}
          </section>

          {/* Mobile: Stacked Category Cards (6 Bottles per Category) */}
          <section
            className="wiz-shelves-mobile"
            aria-label="Word potion shelves"
          >
            {CAULDRON_SHELVES.map((shelf) => {
              const items = CAULDRON_WORDS.filter((w) => w.category === shelf.category);
              return (
                <div
                  key={shelf.category}
                  className={`wiz-mobile-shelf shelf-${shelf.smokeTone}`}
                >
                  <h2 className={`wiz-shelf-pill tone-${shelf.smokeTone}`}>
                    {shelf.title}
                  </h2>
                  <div className="wiz-mobile-bottles-grid" role="list">
                    {items.map((item, itemIdx) =>
                      renderBottle(item, shelf.smokeTone, itemIdx)
                    )}
                  </div>
                </div>
              );
            })}
          </section>

          {/* Interactive Cauldron Hearth Effects */}
          <div className="wiz-cauldron-fx-layer" aria-hidden="true">
            <div className="wiz-cauldron-drop-ring" />

            <div className="wiz-ember-particles">
              <span className="ember-dot e1" />
              <span className="ember-dot e2" />
              <span className="ember-dot e3" />
              <span className="ember-dot e4" />
              <span className="ember-dot e5" />
            </div>

            <div
              className={`cauldron-smoke-layer ${smokeClass} ${
                stage === 'tossing' || stage === 'brewing' ? 'burst' : ''
              }`}
            >
              <span className="smoke-puff p1" />
              <span className="smoke-puff p2" />
              <span className="smoke-puff p3" />
              <span className="smoke-puff p4" />
            </div>

            {stage === 'brewing' && (
              <div className={`wiz-splash-stage ${smokeClass}`}>
                <span className="cauldron-splash-ring" />
                {SPARK_ANGLES.map((deg) => (
                  <span
                    key={deg}
                    className="cauldron-spark"
                    style={{ '--spark-angle': `${deg}deg` } as React.CSSProperties}
                  />
                ))}
              </div>
            )}

            {stage === 'tossing' && selectedWord && (
              <div className={`arcing-bottle tone-${selectedWord.category}`}>
                {selectedWord.word}
              </div>
            )}
          </div>

          {/* Ornate Frosted-Glass Reveal Overlay Centered in Archway */}
          {stage === 'revealed' && selectedWord && (
            <div
              className="cauldron-overlay-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="cauldron-modal-word"
            >
              <div className={`cauldron-overlay-card tone-${selectedWord.category} reveal-card`}>
                <span className="ornate-corner tl" aria-hidden="true" />
                <span className="ornate-corner tr" aria-hidden="true" />
                <span className="ornate-corner bl" aria-hidden="true" />
                <span className="ornate-corner br" aria-hidden="true" />

                <div className="cauldron-overlay-inner">
                  <div className="cauldron-overlay-image-frame">
                    <img
                      src={selectedWord.imageSrc}
                      alt={selectedWord.imageAlt}
                      className="cauldron-reveal-img"
                    />
                  </div>

                  <div className="cauldron-overlay-body">
                    <span
                      className={`wiz-result-badge tone-${
                        selectedWord.category === 'noun'
                          ? 'amber'
                          : selectedWord.category === 'adjective'
                          ? 'cyan'
                          : 'purple'
                      }`}
                    >
                      {selectedWord.partOfSpeech}
                    </span>

                    <h2 id="cauldron-modal-word" className="cauldron-overlay-word">
                      {selectedWord.word}
                    </h2>

                    <p className="cauldron-overlay-sentence">&ldquo;{selectedWord.sentence}&rdquo;</p>

                    <button
                      type="button"
                      className="btn btn-primary cauldron-brew-again-btn"
                      onClick={handleResetCauldron}
                      autoFocus
                    >
                      <RotateCcw size={16} />
                      <span>Brew another</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
