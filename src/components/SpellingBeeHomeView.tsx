import React from 'react';
import {
  ArrowRight,
  Award,
  Flame,
  Keyboard,
  Mic,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  SPELLING_LEVELS,
  getSpellingLevelById,
} from '../data/spellingLevels';
import { DictogramProgress, SpellingLevel, SpellMode } from '../types';

interface SpellingBeeHomeViewProps {
  progress: DictogramProgress;
  selectedLevel: SpellingLevel | null;
  selectedMode: SpellMode | null;
  onSelectLevel: (level: SpellingLevel) => void;
  onSelectMode: (mode: SpellMode) => void;
  onStartGame: () => void;
  onContinueLast: () => void;
}

export const SpellingBeeHomeView: React.FC<SpellingBeeHomeViewProps> = ({
  progress,
  selectedLevel,
  selectedMode,
  onSelectLevel,
  onSelectMode,
  onStartGame,
  onContinueLast,
}) => {
  const coreLevels = SPELLING_LEVELS.filter((l) => l.group === 'core');
  const originLevels = SPELLING_LEVELS.filter((l) => l.group === 'origin');
  const lastLevel = getSpellingLevelById(progress.lastSpellingLevelId);
  const canContinue = Boolean(lastLevel && progress.lastSpellingMode);

  const badgeClass = (difficulty: SpellingLevel['difficulty']) => {
    if (difficulty === 'Easy') return 'sb-diff easy';
    if (difficulty === 'Medium') return 'sb-diff medium';
    if (difficulty === 'Challenging') return 'sb-diff challenging';
    return 'sb-diff expert';
  };

  return (
    <div className="sb-home">
      {/* Subtle 10% blurred honeycomb backdrop behind Spelling Bee hero ONLY */}
      <div className="sb-honeycomb-backdrop" aria-hidden="true">
        <div className="sb-honeycomb-pattern" />
        <div className="sb-hero-glow" />
      </div>

      <div className="page-wrap">
        <header className="sb-hero hero-split compact">
          <div className="hero-split-copy">
            <div className="hero-eyebrow">
              <Sparkles size={14} />
              <span>DICTOGRAM · INTERACTIVE SPELLER</span>
            </div>
            <h1 className="sb-title">SPELLING BEE</h1>
            <p className="sb-subtitle">Listen. Spell. Recall.</p>

            {/* Modern Polish 1: Streak & progress at a glance */}
            <div className="sb-stats-strip" aria-label="Spelling Bee stats">
              <div className="glass-card sb-stat-card">
                <div className="progress-tile-head">
                  <div className="progress-tile-label">
                    <Flame size={14} color="#FBBF24" />
                    <span>Your streak</span>
                  </div>
                  <img
                    src="/images/cards/spelling-bee.png"
                    alt=""
                    aria-hidden="true"
                    className="tile-thumb-img"
                  />
                </div>
                <div className="sb-stat-value">
                  {progress.streakDays} {progress.streakDays === 1 ? 'day' : 'days'}
                </div>
              </div>

              <div className="glass-card sb-stat-card">
                <div className="progress-tile-head">
                  <div className="progress-tile-label">
                    <Award size={14} color="#A78BFA" />
                    <span>Words mastered</span>
                  </div>
                  <img
                    src="/images/cards/language-devices.png"
                    alt=""
                    aria-hidden="true"
                    className="tile-thumb-img"
                  />
                </div>
                <div className="sb-stat-value">
                  {progress.masteredSpellingWords.length}{' '}
                  {progress.masteredSpellingWords.length === 1 ? 'word' : 'words'}
                </div>
              </div>

              <div className="glass-card sb-stat-card">
                <div className="progress-tile-head">
                  <div className="progress-tile-label">
                    <Sparkles size={14} color="#86EFAC" />
                    <span>Last level played</span>
                  </div>
                  <img
                    src="/images/cards/story-mode.png"
                    alt=""
                    aria-hidden="true"
                    className="tile-thumb-img"
                  />
                </div>
                <div className="sb-stat-value">
                  {lastLevel ? lastLevel.title : 'Not played yet'}
                </div>
              </div>
            </div>

            {canContinue && lastLevel && (
              <button
                type="button"
                className="btn btn-glass sb-continue-btn"
                onClick={onContinueLast}
              >
                <Play size={16} />
                <span>
                  Continue where you left off ({lastLevel.title} ·{' '}
                  {progress.lastSpellingMode === 'say' ? 'Say It' : 'Type It'})
                </span>
                <ArrowRight size={16} />
              </button>
            )}
          </div>

          <div className="hero-visual-frame">
            <img
              src="/images/cards/spelling-bee.png"
              alt="Golden striped bee beside luminous glowing hexagons"
              className="hero-visual-img"
            />
          </div>
        </header>

        {/* STEP 1: Choose your level as modern cards */}
        <section className="sb-section" aria-labelledby="sb-step-1-heading">
          <div className="sb-step-heading-row">
            <span className="pill pill-amber">Step 1</span>
            <h2 id="sb-step-1-heading" className="section-title">
              Choose your level
            </h2>
          </div>

          <div className="sb-levels-grid">
            {coreLevels.map((lvl) => {
              const active = selectedLevel?.id === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  className={`glass-card glass-card-interactive sb-level-card ${active ? 'selected' : ''}`}
                  onClick={() => onSelectLevel(lvl)}
                  aria-pressed={active}
                >
                  <div className="sb-level-head-row">
                    <img
                      src={
                        ({
                          beginner: '/images/cards/spelling-bee.png',
                          intermediate: '/images/cards/grammatical-tech.png',
                          advanced: '/images/cards/language-devices.png',
                          'spelling-bee': '/images/cards/exam-checkpoint.png',
                          british: '/images/cards/exam-gcse.png',
                          french: '/images/cards/fiction.png',
                          latin: '/images/cards/text-structure.png',
                          greek: '/images/cards/story-mode.png',
                        } as Record<string, string>)[lvl.id] || '/images/cards/spelling-bee.png'
                      }
                      alt={`${lvl.title} level illustration`}
                      className="sb-level-thumb"
                    />
                    <div className="sb-level-top">
                      <span className="sb-level-title">{lvl.title}</span>
                      <span className={badgeClass(lvl.difficulty)}>{lvl.difficulty}</span>
                    </div>
                  </div>
                  <p className="sb-level-desc">{lvl.oneLine}</p>
                </button>
              );
            })}
          </div>

          <h3 className="sb-origin-heading">By Origin</h3>
          <div className="sb-origin-grid">
            {originLevels.map((lvl) => {
              const active = selectedLevel?.id === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  className={`glass-card glass-card-interactive sb-level-card compact ${active ? 'selected' : ''}`}
                  onClick={() => onSelectLevel(lvl)}
                  aria-pressed={active}
                >
                  <div className="sb-level-head-row">
                    <img
                      src={
                        ({
                          beginner: '/images/cards/spelling-bee.png',
                          intermediate: '/images/cards/grammatical-tech.png',
                          advanced: '/images/cards/language-devices.png',
                          'spelling-bee': '/images/cards/exam-checkpoint.png',
                          british: '/images/cards/exam-gcse.png',
                          french: '/images/cards/fiction.png',
                          latin: '/images/cards/text-structure.png',
                          greek: '/images/cards/story-mode.png',
                        } as Record<string, string>)[lvl.id] || '/images/cards/spelling-bee.png'
                      }
                      alt={`${lvl.title} level illustration`}
                      className="sb-level-thumb"
                    />
                    <div className="sb-level-top">
                      <span className="sb-level-title">{lvl.title}</span>
                      <span className={badgeClass(lvl.difficulty)}>{lvl.difficulty}</span>
                    </div>
                  </div>
                  <p className="sb-level-desc">{lvl.oneLine}</p>
                </button>
              );
            })}
          </div>

          {/* Modern Polish 2: Level preview panel */}
          {selectedLevel && (
            <div className="glass-card sb-level-preview" aria-live="polite">
              <div className="sb-preview-info">
                <span className="pill pill-purple">{selectedLevel.title} preview</span>
                <p className="sb-preview-line">{selectedLevel.previewLine}</p>
              </div>
              <div className="sb-preview-words" aria-label="Example words">
                {selectedLevel.previewWords.map((w) => (
                  <span key={w} className="pill pill-amber sb-preview-chip">
                    {w}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* STEP 2: Choose Spell Mode */}
        <section
          className={`sb-section ${!selectedLevel ? 'sb-dimmed' : ''}`}
          aria-labelledby="sb-step-2-heading"
          aria-disabled={!selectedLevel}
        >
          <div className="sb-step-heading-row">
            <span className="pill pill-purple">Step 2</span>
            <h2 id="sb-step-2-heading" className="section-title">
              How do you want to spell?
            </h2>
            {!selectedLevel && (
              <span className="sb-gate-hint">Pick a level to continue</span>
            )}
          </div>

          <div className="sb-modes-grid">
              <button
                type="button"
                className={`glass-card glass-card-interactive sb-mode-card ${selectedMode === 'type' ? 'selected' : ''}`}
                onClick={() => selectedLevel && onSelectMode('type')}
                disabled={!selectedLevel}
                aria-pressed={selectedMode === 'type'}
              >
                <img
                  src="/images/cards/grammatical-tech.png"
                  alt="Brass fountain pen and purple blocks for typing mode"
                  className="timing-card-thumb"
                />
                <div className="sb-mode-icon">
                  <Keyboard size={24} />
                </div>
                <div className="sb-mode-text">
                  <span className="sb-mode-title">Type It</span>
                  <span className="sb-mode-desc">
                    Type the spelling in the box. Best for quiet places and careful spelling.
                  </span>
                </div>
              </button>

              <button
                type="button"
                className={`glass-card glass-card-interactive sb-mode-card ${selectedMode === 'say' ? 'selected' : ''}`}
                onClick={() => selectedLevel && onSelectMode('say')}
                disabled={!selectedLevel}
                aria-pressed={selectedMode === 'say'}
              >
                <img
                  src="/images/cards/exam-waec-phonetics.svg"
                  alt="Golden tuning fork with glowing violet soundwaves for speech mode"
                  className="timing-card-thumb"
                />
                <div className="sb-mode-icon amber">
                  <Mic size={24} />
                </div>
                <div className="sb-mode-text">
                  <span className="sb-mode-title">Say It</span>
                  <span className="sb-mode-desc">
                    Spell out loud, letter by letter. We join your letters together.
                  </span>
                </div>
              </button>
          </div>
        </section>

        {/* STEP 3: Start Game */}
        <section
          className={`sb-section sb-start-row ${!selectedLevel || !selectedMode ? 'sb-dimmed' : ''}`}
          aria-label="Start Spelling Bee game"
        >
          <button
            type="button"
            className="btn btn-primary sb-start-btn"
            disabled={!selectedLevel || !selectedMode}
            onClick={onStartGame}
          >
            <Play size={18} fill="currentColor" />
            <span>Start Game</span>
          </button>
          {!selectedLevel ? (
            <span className="sb-gate-hint">Pick a level to continue</span>
          ) : !selectedMode ? (
            <span className="sb-gate-hint">Pick how you want to spell</span>
          ) : (
            <span className="sb-ready-hint">
              Ready: <strong>{selectedLevel.title}</strong> ·{' '}
              <strong>{selectedMode === 'say' ? 'Say It' : 'Type It'}</strong> (10 rounds · 20s each)
            </span>
          )}
        </section>
      </div>
    </div>
  );
};
