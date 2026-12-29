import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Eye,
  Maximize2,
  Minimize2,
  PenLine,
  Search,
  Sparkles,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getWordSuggestions, lookupWord } from '../data/dictionary';
import { getOrCreateIllustration } from '../services/illustrationCache';
import { DictogramProgress } from '../types';

interface DictoscopePageProps {
  progress: DictogramProgress;
  onWordSeen: (word: string) => void;
  onToggleSave: (word: string) => boolean;
  onSentencePractised: (word: string) => void;
}

const FOUR_STEPS = [
  {
    num: 1,
    title: 'See it',
    desc: 'A learner types a word and sees it as a visual illustration, so the word sticks in memory.',
  },
  {
    num: 2,
    title: 'Learn it',
    desc: 'The learner sees meaning, word class, and an example sentence, plus how the word is used in real writing.',
  },
  {
    num: 3,
    title: 'Use it',
    desc: 'The learner practises the word with Language Devices, Grammatical Techniques, Spelling Bee, and writing tasks.',
  },
  {
    num: 4,
    title: 'Understand it',
    desc: 'The learner practises comprehension with Fiction, Non-Fiction, Reading Techniques like Scanning, Scheming, Word Mapping, Atmosphere, Visualization, Characterization, Explicit Reading, Implicit Reading, and Text Structure, then checks understanding in Story Mode and Practice Questions.',
  },
];

export const DictoscopePage: React.FC<DictoscopePageProps> = ({
  progress,
  onWordSeen,
  onToggleSave,
  onSentencePractised,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? 'corpulent';

  const [inputValue, setInputValue] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [sentenceDraft, setSentenceDraft] = useState('');
  const [sentenceFeedback, setSentenceFeedback] = useState<{
    kind: 'correct' | 'retry';
    message: string;
  } | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Sync whenever URL query changes (e.g. jumping from Home quick search)
  useEffect(() => {
    const paramWord = searchParams.get('q');
    const resolved = paramWord?.trim() || 'corpulent';
    setInputValue(resolved);
    setActiveQuery(resolved);
    setIsZoomed(false);
    setSentenceDraft('');
    setSentenceFeedback(null);
  }, [searchParams]);

  const entry = useMemo(() => lookupWord(activeQuery), [activeQuery]);

  // Mark word seen when found
  useEffect(() => {
    if (entry) {
      onWordSeen(entry.word);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry?.word]);

  const illustration = useMemo(() => {
    if (!entry) return null;
    return getOrCreateIllustration(entry.word, entry.category);
  }, [entry]);

  const suggestions = useMemo(() => {
    if (!inputValue.trim()) return [];
    return getWordSuggestions(inputValue, 5);
  }, [inputValue]);

  const isSaved = entry ? progress.savedWords.includes(entry.word) : false;

  // Escape closes fullscreen modal
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
        setShowSuggestions(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  };

  const commitSearch = (rawWord: string) => {
    const trimmed = rawWord.trim();
    if (!trimmed) return;
    setInputValue(trimmed);
    setActiveQuery(trimmed);
    setShowSuggestions(false);
    setIsZoomed(false);
    setSentenceDraft('');
    setSentenceFeedback(null);
    setSearchParams({ q: trimmed });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    commitSearch(inputValue);
  };

  const handleSave = () => {
    if (!entry) return;
    const savedNow = onToggleSave(entry.word);
    showToast(savedNow ? `Saved "${entry.word}" to your word list.` : `Removed "${entry.word}".`);
  };

  const handleSpeak = () => {
    if (!entry) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast('Speech playback is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(`${entry.word}. ${entry.example}`);
    utter.rate = 0.92;
    utter.pitch = 1.0;
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const handleCheckSentence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entry) return;
    const cleaned = sentenceDraft.trim();
    const wordLower = entry.word.toLowerCase();
    const usesWord =
      cleaned.toLowerCase().includes(wordLower) ||
      (entry.aliases?.some((a) => cleaned.toLowerCase().includes(a.toLowerCase())) ?? false);
    const wordsCount = cleaned.split(/\s+/).filter(Boolean).length;

    if (!usesWord) {
      setSentenceFeedback({
        kind: 'retry',
        message: `Almost there! Try including the word "${entry.word}" in your sentence. Hint: ${entry.word} means ${entry.meaning}.`,
      });
      return;
    }

    if (wordsCount < 5) {
      setSentenceFeedback({
        kind: 'retry',
        message: `Good start using "${entry.word}". Add a few more details so a reader can picture the scene clearly. Try again.`,
      });
      return;
    }

    onSentencePractised(entry.word);
    setSentenceFeedback({
      kind: 'correct',
      message: `Brilliant! You used "${entry.word}" naturally in a clear sentence. Small win earned.`,
    });
  };

  // Ensure default chips corpulent, serene, vivid always appear cleanly
  const recentChips = useMemo(() => {
    const defaults = ['corpulent', 'serene', 'vivid'];
    const merged = [...progress.recentWords];
    for (const d of defaults) {
      if (!merged.includes(d)) merged.push(d);
    }
    return merged.slice(0, 8);
  }, [progress.recentWords]);

  return (
    <div className="dictoscope-page">
      <div className="page-wrap">
        {/* Header */}
        <header className="dicto-header">
          <div>
            <h1 className="dicto-title">Dictoscope</h1>
            <p className="dicto-subtitle">Visual Dictionary - See it, Learn it, Use it</p>
          </div>
          {entry && illustration && (
            <span className="pill pill-purple">
              <Sparkles size={14} />
              <span>
                {illustration.source === 'studio'
                  ? 'Cached studio illustration'
                  : illustration.source === 'cached'
                    ? 'Loaded from illustration cache'
                    : 'Generated & cached once'}
              </span>
            </span>
          )}
        </header>

        {/* Compact 4-step quick pills right under the header (keeps search + visual above the fold) */}
        <div className="dicto-quick-steps" aria-label="4-step learning journey">
          {FOUR_STEPS.map((step) => (
            <span
              key={step.num}
              className={`dicto-quick-pill ${step.num <= 2 ? 'active' : ''}`}
            >
              <span className="dicto-step-num">{step.num}</span>
              <span>{step.title}</span>
            </span>
          ))}
        </div>

        {/* Large Search Bar */}
        <div className="dicto-search-wrap">
          <form
            className="dicto-search-form"
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Search visual dictionary"
          >
            <Search size={22} color="#A78BFA" aria-hidden="true" />
            <input
              type="text"
              className="dicto-search-input"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => window.setTimeout(() => setShowSuggestions(false), 160)}
              placeholder="Search a word to see it (try corpulent, serene, vivid, ingenious...)"
              aria-label="Search a word in Dictoscope"
            />
            <button type="submit" className="btn btn-primary" style={{ minHeight: 46 }}>
              Search
            </button>
          </form>

          {showSuggestions && suggestions.length > 0 && (
            <div className="suggestions-dropdown" role="listbox" aria-label="Word suggestions">
              {suggestions.map((s) => (
                <button
                  key={s.word}
                  type="button"
                  className="suggestion-row"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commitSearch(s.word);
                  }}
                >
                  <span className="suggestion-word">{s.word}</span>
                  <span className="suggestion-meaning">{s.meaning}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Stage: Left Large Illustration Card + Right Always-Visible Meaning Box */}
        <section className="dicto-stage" aria-label="Word visual and meaning">
          {/* Left: Illustration Card (NO video player, NO timeline, NO 0:00 controls) */}
          <div className="glass-card illustration-card">
            <div className="illustration-viewport">
              {entry && illustration ? (
                <>
                  <img
                    src={illustration.url}
                    alt={`Visual illustration representing ${entry.word}`}
                    className={`illustration-img ${isZoomed ? 'zoomed' : ''}`}
                    onClick={() => setIsZoomed((z) => !z)}
                  />
                  <span className="illustration-badge">
                    {isZoomed ? 'Zoomed · Click to reset' : 'Cached visual'}
                  </span>
                </>
              ) : (
                <div className="not-found-visual">
                  <Eye size={42} color="#8B5CF6" />
                  <p>No cached visual for &ldquo;{activeQuery}&rdquo; yet.</p>
                  <span style={{ fontSize: '0.88rem' }}>
                    Pick a recent chip below or try words like <strong>serene</strong> or{' '}
                    <strong>ingenious</strong>.
                  </span>
                </div>
              )}
            </div>

            <div className="illustration-actions">
              <button
                type="button"
                className={`btn ${isSaved ? 'btn-amber-active' : 'btn-glass'}`}
                onClick={handleSave}
                disabled={!entry}
              >
                {isSaved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
                <span>{isSaved ? 'Saved' : 'Save word'}</span>
              </button>

              <button
                type="button"
                className={`btn ${isZoomed ? 'btn-primary' : 'btn-glass'}`}
                onClick={() => setIsZoomed((z) => !z)}
                disabled={!entry}
              >
                {isZoomed ? <ZoomOut size={17} /> : <ZoomIn size={17} />}
                <span>Zoom</span>
              </button>

              <button
                type="button"
                className="btn btn-glass"
                onClick={() => setIsFullscreen(true)}
                disabled={!entry}
              >
                <Maximize2 size={17} />
                <span>Fullscreen</span>
              </button>
            </div>
          </div>

          {/* Right: Always-visible Meaning Box (white text on dark translucent blur) */}
          <div className="meaning-card" aria-live="polite">
            {entry ? (
              <>
                <div className="meaning-top-meta">
                  <span className="pill pill-amber">{entry.wordClass}</span>
                  <span className="meaning-pronunciation">{entry.pronunciation}</span>
                </div>

                <h2 className="meaning-word">{entry.word}</h2>

                <div className="meaning-divider" />

                <div>
                  <div className="meaning-block-label">Meaning</div>
                  <p className="meaning-definition">{entry.meaning}</p>
                </div>

                <div>
                  <div className="meaning-block-label">Example sentence</div>
                  <p className="meaning-example">&ldquo;{entry.example}&rdquo;</p>
                </div>

                <div>
                  <div className="meaning-block-label">In real writing</div>
                  <p className="meaning-usage">{entry.realWritingTip}</p>
                </div>

                {entry.etymology && (
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    <strong>Origin:</strong> {entry.etymology}
                  </p>
                )}

                <div className="synonyms-row" aria-label="Related words">
                  {entry.synonyms.map((syn) => (
                    <span key={syn} className="pill pill-purple">
                      {syn}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <div className="not-found-box">
                <span className="pill pill-amber" style={{ alignSelf: 'flex-start' }}>
                  Try another word
                </span>
                <h2 className="meaning-word" style={{ fontSize: '1.9rem' }}>
                  Meaning not found yet. Try another word.
                </h2>
                <p className="meaning-usage">
                  We couldn&apos;t find &ldquo;{activeQuery}&rdquo; in the visual word bank yet.
                  Try searching <strong>corpulent</strong>, <strong>serene</strong>,{' '}
                  <strong>vivid</strong>, <strong>exquisite</strong>, <strong>ingenious</strong>,
                  or <strong>persevere</strong>.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* See it, Say it, Use it */}
        <section className="practice-trio" aria-label="See it, Say it, Use it">
          <div className="glass-card trio-card">
            <div className="trio-head">
              <div className="trio-icon">
                <Eye size={18} />
              </div>
              <span>See it</span>
            </div>
            <p className="trio-body">
              {entry?.visualPromptNote ??
                'Study the shapes, lighting, and mood in the illustration for 5 seconds so your brain pairs the picture with the word.'}
            </p>
          </div>

          <div className="glass-card trio-card">
            <div className="trio-head">
              <div className="trio-icon amber">
                <Volume2 size={18} />
              </div>
              <span>Say it out loud</span>
            </div>
            <p className="trio-body">
              {entry
                ? `Read it slowly: ${entry.pronunciation}. Hearing your own voice strengthens memory.`
                : 'Search a word above to hear its pronunciation and example sentence.'}
            </p>
            <button
              type="button"
              className="btn btn-glass"
              onClick={handleSpeak}
              disabled={!entry}
              style={{ alignSelf: 'flex-start', minHeight: 40, padding: '0 16px' }}
            >
              <Volume2 size={16} />
              <span>{isSpeaking ? 'Speaking...' : 'Listen & repeat'}</span>
            </button>
          </div>

          <div className="glass-card trio-card">
            <div className="trio-head">
              <div className="trio-icon">
                <PenLine size={18} />
              </div>
              <span>Use it in a sentence</span>
            </div>

            <form className="use-it-form" onSubmit={handleCheckSentence}>
              <input
                type="text"
                className="use-it-input"
                value={sentenceDraft}
                onChange={(e) => setSentenceDraft(e.target.value)}
                placeholder={
                  entry ? `Write your own sentence with "${entry.word}"...` : 'Pick a word first...'
                }
                disabled={!entry}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!entry || !sentenceDraft.trim()}
                style={{ alignSelf: 'flex-start', minHeight: 38, padding: '0 16px', fontSize: '0.88rem' }}
              >
                Check sentence
              </button>
            </form>

            {sentenceFeedback && (
              <div className={`feedback-note ${sentenceFeedback.kind}`}>
                {sentenceFeedback.message}
              </div>
            )}
          </div>
        </section>

        {/* Recent Word Chips */}
        <section className="recent-words-bar" aria-label="Recent words">
          <span className="recent-label">Recent words:</span>
          {recentChips.map((chipWord) => {
            const chipEntry = lookupWord(chipWord);
            const chipArt = getOrCreateIllustration(chipWord, chipEntry?.category ?? 'emotion');
            return (
              <button
                key={chipWord}
                type="button"
                className={`word-chip ${activeQuery.toLowerCase() === chipWord.toLowerCase() ? 'active' : ''}`}
                onClick={() => commitSearch(chipWord)}
              >
                <span className="word-chip-thumb">
                  <img src={chipArt.url} alt="" />
                </span>
                <span>{chipWord}</span>
              </button>
            );
          })}
        </section>

        {/* Saved Words List (includes words saved in Dictoscope and Spelling Bee Review) */}
        <section
          className="recent-words-bar"
          style={{ marginTop: 14 }}
          aria-label="Saved words"
        >
          <span className="recent-label">Saved words:</span>
          {progress.savedWords.length > 0 ? (
            progress.savedWords.map((savedWord) => {
              const savedEntry = lookupWord(savedWord);
              const savedArt = getOrCreateIllustration(
                savedWord,
                savedEntry?.category ?? 'emotion'
              );
              return (
                <button
                  key={savedWord}
                  type="button"
                  className={`word-chip ${activeQuery.toLowerCase() === savedWord.toLowerCase() ? 'active' : ''}`}
                  onClick={() => commitSearch(savedWord)}
                >
                  <span className="word-chip-thumb">
                    <img src={savedArt.url} alt="" />
                  </span>
                  <span>{savedWord}</span>
                </button>
              );
            })
          ) : (
            <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              No saved words yet — tap Save word here or in Spelling Bee Review.
            </span>
          )}
        </section>

        {/* Full 4-Step Guide */}
        <section
          className="dicto-steps-strip"
          style={{ marginTop: 28, marginBottom: 0 }}
          aria-label="How Dictoscope works in 4 steps"
        >
          {FOUR_STEPS.map((step) => (
            <div
              key={step.num}
              className={`dicto-step-chip ${step.num <= 2 ? 'active' : ''}`}
            >
              <div className="dicto-step-head">
                <span className="dicto-step-num">{step.num}</span>
                <span>{step.title}</span>
              </div>
              <p className="dicto-step-text">{step.desc}</p>
            </div>
          ))}
        </section>
      </div>

      {/* Fullscreen Lightbox */}
      {isFullscreen && entry && illustration && (
        <div
          className="lightbox-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen illustration for ${entry.word}`}
          onClick={() => setIsFullscreen(false)}
        >
          <div className="lightbox-frame" onClick={(e) => e.stopPropagation()}>
            <img src={illustration.url} alt={`Fullscreen visual for ${entry.word}`} />
            <div className="lightbox-bar">
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.35rem',
                    color: '#FFFFFF',
                    fontWeight: 600,
                  }}
                >
                  {entry.word}
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-body)' }}>
                  {entry.wordClass} — {entry.meaning}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-glass"
                onClick={() => setIsFullscreen(false)}
                aria-label="Close fullscreen"
                style={{ minHeight: 40, padding: '0 14px' }}
              >
                <Minimize2 size={16} />
                <span>Close</span>
                <X size={15} />
              </button>
            </div>
          </div>
        </div>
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
