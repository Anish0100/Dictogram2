import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Eraser,
  Keyboard,
  Mic,
  MicOff,
  RotateCcw,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import {
  DictogramProgress,
  SpellingAttempt,
  SpellingLevel,
  SpellingWordItem,
  SpellMode,
} from '../types';
import {
  getSpellingLevelById,
  shuffleWords,
} from '../data/spellingLevels';
import {
  buildTeachingFeedback,
  parseSpokenLetters,
} from '../services/spellingFeedback';
import { stopAllSpellingAudio } from '../services/spellingAudio';
import { SpellingAudioPlayer } from '../components/SpellingAudioPlayer';
import { SpellingBeeHomeView } from '../components/SpellingBeeHomeView';
import { SubtleConfetti } from '../components/SubtleConfetti';
import { WordThumbnail } from '../components/WordThumbnail';

type GamePhase = 'home' | 'rules' | 'playing' | 'end';

const TOTAL_ROUNDS = 10;
const ROUND_SECONDS = 20;
const TIMEOUT_ADVANCE_MS = 4200;

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface SpellingBeePageProps {
  progress: DictogramProgress;
  onMarkSeen: (topicId: string, label: string, path: string) => void;
  onToggleSaveWord: (word: string) => boolean;
  onGameStart: (levelId: string, levelTitle: string, mode: SpellMode) => void;
  onGameComplete: (params: {
    levelId: string;
    levelTitle: string;
    mode: SpellMode;
    score: number;
    correctWords: string[];
  }) => void;
}

export const SpellingBeePage: React.FC<SpellingBeePageProps> = ({
  progress,
  onMarkSeen,
  onToggleSaveWord,
  onGameStart,
  onGameComplete,
}) => {
  const [phase, setPhase] = useState<GamePhase>('home');
  const [selectedLevel, setSelectedLevel] = useState<SpellingLevel | null>(null);
  const [selectedMode, setSelectedMode] = useState<SpellMode | null>(null);
  const [activeMode, setActiveMode] = useState<SpellMode>('type');

  const [rounds, setRounds] = useState<SpellingWordItem[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [answerText, setAnswerText] = useState('');
  const [attempts, setAttempts] = useState<SpellingAttempt[]>([]);
  const [roundFeedback, setRoundFeedback] = useState<SpellingAttempt | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Say It mode state
  const [micPermissionState, setMicPermissionState] = useState<
    'prompt' | 'granted' | 'denied' | 'unsupported'
  >('prompt');
  const [micRequesting, setMicRequesting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [unclearSpeechMsg, setUnclearSpeechMsg] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const autoAdvanceRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  // Mark Spelling Bee as Seen on open
  useEffect(() => {
    onMarkSeen('spelling-bee', 'Spelling Bee', '/spelling-bee');
    return () => {
      stopAllSpellingAudio();
      stopListening();
      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentItem = rounds[roundIdx];

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setIsListening(false);
  }, []);

  const clearAutoAdvance = () => {
    if (autoAdvanceRef.current) {
      window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  };

  const showToastMessage = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const launchRules = (lvl: SpellingLevel, mode: SpellMode) => {
    setSelectedLevel(lvl);
    setSelectedMode(mode);
    setActiveMode(mode);
    setPhase('rules');
  };

  const handleContinueLast = () => {
    const lastLevel = getSpellingLevelById(progress.lastSpellingLevelId);
    if (!lastLevel || !progress.lastSpellingMode) return;
    launchRules(lastLevel, progress.lastSpellingMode);
  };

  const startNewGame = useCallback(
    (level: SpellingLevel, mode: SpellMode) => {
      clearAutoAdvance();
      stopListening();
      stopAllSpellingAudio();

      const picked = shuffleWords(level.words).slice(0, TOTAL_ROUNDS);
      setRounds(picked);
      setRoundIdx(0);
      setTimeLeft(ROUND_SECONDS);
      setAnswerText('');
      setAttempts([]);
      setRoundFeedback(null);
      setUnclearSpeechMsg(null);
      setShowReview(false);
      setActiveMode(mode);
      setMicPermissionState(getSpeechRecognitionCtor() ? 'prompt' : 'unsupported');
      finishedRef.current = false;

      onGameStart(level.id, level.title, mode);
      setPhase('playing');
    },
    [onGameStart, stopListening]
  );

  // Focus typing box automatically on new round
  useEffect(() => {
    if (phase === 'playing' && activeMode === 'type' && !roundFeedback) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [phase, activeMode, roundIdx, roundFeedback]);

  const finishGame = useCallback(
    (allAttempts: SpellingAttempt[]) => {
      if (finishedRef.current || !selectedLevel) return;
      finishedRef.current = true;
      clearAutoAdvance();
      stopListening();
      stopAllSpellingAudio();

      const correctWords = allAttempts
        .filter((a) => a.correct)
        .map((a) => a.item.word);
      const score = correctWords.length;

      onGameComplete({
        levelId: selectedLevel.id,
        levelTitle: selectedLevel.title,
        mode: activeMode,
        score,
        correctWords,
      });
      setPhase('end');
    },
    [activeMode, onGameComplete, selectedLevel, stopListening]
  );

  const advanceRound = useCallback(
    (attemptsList: SpellingAttempt[]) => {
      clearAutoAdvance();
      stopListening();
      setUnclearSpeechMsg(null);

      if (roundIdx + 1 >= TOTAL_ROUNDS) {
        finishGame(attemptsList);
        return;
      }
      setRoundIdx((i) => i + 1);
      setTimeLeft(ROUND_SECONDS);
      setAnswerText('');
      setRoundFeedback(null);
    },
    [finishGame, roundIdx, stopListening]
  );

  const evaluateRound = useCallback(
    (rawAttempt: string, timedOut: boolean) => {
      if (!currentItem || roundFeedback) return;
      stopListening();
      setUnclearSpeechMsg(null);

      const fb = buildTeachingFeedback(currentItem, rawAttempt, timedOut);
      const attempt: SpellingAttempt = {
        item: currentItem,
        userAnswer: rawAttempt.trim(),
        correct: fb.correct,
        timedOut,
        mode: activeMode,
        feedbackTitle: fb.title,
        feedbackDetail: fb.detail,
      };

      const nextAttempts = [...attempts, attempt];
      setAttempts(nextAttempts);
      setRoundFeedback(attempt);

      // On timeout, show teaching feedback briefly then move to next round automatically
      if (timedOut) {
        autoAdvanceRef.current = window.setTimeout(() => {
          advanceRound(nextAttempts);
        }, TIMEOUT_ADVANCE_MS);
      }
    },
    [activeMode, advanceRound, attempts, currentItem, roundFeedback, stopListening]
  );

  // 20-second round timer — PAUSES cleanly while teaching feedback or mic prompt is showing!
  useEffect(() => {
    if (phase !== 'playing' || roundFeedback || micRequesting || !currentItem) return;

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          window.setTimeout(() => evaluateRound(answerText, true), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, roundFeedback, micRequesting, roundIdx, currentItem]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (roundFeedback) {
      advanceRound(attempts);
      return;
    }
    if (!answerText.trim()) {
      if (activeMode === 'say') {
        setUnclearSpeechMsg(
          'We did not catch that clearly. Try again, say each letter slowly.'
        );
      }
      return;
    }
    evaluateRound(answerText, false);
  };

  // Global Enter key support during feedback and Say It mode
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && roundFeedback) {
        e.preventDefault();
        advanceRound(attempts);
      } else if (e.key === 'Enter' && activeMode === 'say' && !roundFeedback) {
        e.preventDefault();
        handleSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Start microphone recording & letter-by-letter recognition
  const handleStartListening = async () => {
    setUnclearSpeechMsg(null);
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicPermissionState('unsupported');
      return;
    }

    stopListening();

    // Ask for mic permission with noise suppression / echo cancellation
    setMicRequesting(true);
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await Promise.race<MediaStream>([
          navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          }),
          new Promise<MediaStream>((_, reject) =>
            window.setTimeout(() => reject(new Error('timeout')), 4000)
          ),
        ]);
        mediaStreamRef.current = stream;
      }
      setMicPermissionState('granted');
    } catch {
      setMicPermissionState('denied');
      setMicRequesting(false);
      return;
    }
    setMicRequesting(false);

    try {
      const rec = new Ctor();
      rec.lang = 'en-GB';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      let capturedAny = false;

      rec.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += ` ${event.results[i][0].transcript}`;
        }
        const joined = parseSpokenLetters(transcript);
        if (joined) {
          capturedAny = true;
          setAnswerText(joined);
          setUnclearSpeechMsg(null);
        }
      };

      rec.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicPermissionState('denied');
        } else {
          setUnclearSpeechMsg(
            'We did not catch that clearly. Try again, say each letter slowly.'
          );
        }
        stopListening();
      };

      rec.onend = () => {
        setIsListening(false);
        if (!capturedAny) {
          setUnclearSpeechMsg(
            'We did not catch that clearly. Try again, say each letter slowly.'
          );
        }
      };

      recognitionRef.current = rec;
      setAnswerText('');
      setIsListening(true);
      rec.start();
    } catch {
      setUnclearSpeechMsg(
        'We did not catch that clearly. Try again, say each letter slowly.'
      );
      stopListening();
    }
  };

  const handleQuitToHome = () => {
    clearAutoAdvance();
    stopListening();
    stopAllSpellingAudio();
    setShowReview(false);
    setPhase('home');
  };

  const finalScore = attempts.filter((a) => a.correct).length;
  const didWin = finalScore >= 7;

  // ---------- PHASE 1: HOME ----------
  if (phase === 'home') {
    return (
      <SpellingBeeHomeView
        progress={progress}
        selectedLevel={selectedLevel}
        selectedMode={selectedMode}
        onSelectLevel={(lvl) => setSelectedLevel(lvl)}
        onSelectMode={(mode) => setSelectedMode(mode)}
        onStartGame={() => {
          if (selectedLevel && selectedMode) {
            launchRules(selectedLevel, selectedMode);
          }
        }}
        onContinueLast={handleContinueLast}
      />
    );
  }

  // ---------- PHASE 2: RULES OF THE GAME ----------
  if (phase === 'rules' && selectedLevel && selectedMode) {
    return (
      <div className="focus-page">
        <div className="focus-wrap sb-rules-wrap">
          <div className="glass-card sb-rules-card">
            <div className="sb-rules-head">
              <div>
                <span className="pill pill-amber">
                  {selectedLevel.title} · {selectedMode === 'say' ? 'Say It' : 'Type It'}
                </span>
                <h1 className="focus-title" style={{ marginTop: 14 }}>
                  Rules Of The Game
                </h1>
              </div>
              <img
                src="/images/cards/spelling-bee.png"
                alt="Spelling Bee stage spotlight"
                className="ob-results-thumb"
              />
            </div>

            <ul className="sb-rules-list">
              <li>There are 10 rounds in this game.</li>
              <li>Each round, you will have 20 seconds to spell the word.</li>
              <li>Listen to the audio of the word.</li>
              <li>Check the meaning provided.</li>
              <li>
                Spell the word carefully, by typing or by speaking, depending on your Spell Mode.
              </li>
              <li>Press Enter or Submit to move on to the next round.</li>
            </ul>

            <div className="sb-trophies-row" aria-label="Trophies">
              <div className="sb-trophy-tile gold">
                <Trophy size={24} />
                <strong>1st Place</strong>
                <span>9–10 / 10</span>
              </div>
              <div className="sb-trophy-tile silver">
                <Trophy size={24} />
                <strong>2nd Place</strong>
                <span>8 / 10</span>
              </div>
              <div className="sb-trophy-tile bronze">
                <Trophy size={24} />
                <strong>3rd Place</strong>
                <span>7 / 10</span>
              </div>
            </div>

            <div className="sb-rules-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => startNewGame(selectedLevel, selectedMode)}
              >
                Proceed
              </button>
              <button type="button" className="btn btn-glass" onClick={handleQuitToHome}>
                Exit
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- PHASE 3: CALM FOCUS MODE GAMEPLAY ----------
  if (phase === 'playing' && currentItem) {
    const timerPercent = Math.max(0, Math.min(100, (timeLeft / ROUND_SECONDS) * 100));
    const timerLow = timeLeft <= 6;

    return (
      <div className="focus-page sb-focus-gameplay">
        <div className="sb-game-wrap">
          <div className="sb-game-topbar">
            <span className="pill pill-purple">
              {selectedLevel?.title} · {activeMode === 'say' ? 'Say It' : 'Type It'}
            </span>
            <button
              type="button"
              className="btn btn-glass sb-exit-mini"
              onClick={handleQuitToHome}
            >
              <X size={16} />
              <span>Exit</span>
            </button>
          </div>

          {/* Audio Player */}
          <SpellingAudioPlayer word={currentItem.word} roundKey={roundIdx} />

          {/* Round X of 10 + 20s Timer Bar */}
          <div className="sb-round-meta">
            <span className="sb-round-counter">
              Round {roundIdx + 1} of {TOTAL_ROUNDS}
            </span>
            <span className={`sb-timer-text ${timerLow ? 'low' : ''} ${roundFeedback ? 'paused' : ''}`}>
              <Timer size={16} />
              <span>{roundFeedback ? 'Paused' : `${timeLeft}s`}</span>
            </span>
          </div>
          <div className="sb-timer-track" role="progressbar" aria-valuenow={timeLeft} aria-valuemin={0} aria-valuemax={ROUND_SECONDS}>
            <div
              className={`sb-timer-fill ${timerLow ? 'low' : ''}`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>

          {/* Meaning (kept visible during round) */}
          <div className="sb-meaning-box">
            <div className="sb-meaning-header">
              <span className="meaning-block-label" style={{ marginBottom: 0 }}>
                Meaning
              </span>
              <span className="pill pill-amber">{currentItem.wordClass}</span>
            </div>
            <p className="sb-meaning-text">{currentItem.meaning}</p>
          </div>

          {/* Answer Area */}
          {activeMode === 'type' ? (
            <form className="sb-answer-form" onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                type="text"
                className="sb-type-input"
                placeholder="Type spelling here"
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="none"
                disabled={Boolean(roundFeedback)}
                aria-label="Type spelling here"
              />
              {!roundFeedback && (
                <button type="submit" className="btn btn-primary sb-submit-btn">
                  Submit
                </button>
              )}
            </form>
          ) : (
            <div className="sb-say-area">
              <p className="sb-mic-privacy">
                We need your microphone to hear your spelling. No audio is saved without your
                permission.
              </p>

              {(micPermissionState === 'denied' || micPermissionState === 'unsupported') && (
                <div className="feedback-note retry sb-mic-fallback">
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <MicOff size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <p>
                        {micPermissionState === 'unsupported'
                          ? 'Voice recognition is not available in this browser.'
                          : 'Microphone access was blocked. You can allow it in your browser or switch to typing.'}
                      </p>
                      <button
                        type="button"
                        className="btn btn-glass"
                        style={{ marginTop: 10, minHeight: 38, padding: '0 14px', fontSize: '0.88rem' }}
                        onClick={() => {
                          stopListening();
                          setActiveMode('type');
                        }}
                      >
                        <Keyboard size={16} />
                        <span>Switch to Type It</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="sb-say-live-box" aria-live="polite">
                <span className="sb-say-live-label">Joined letters</span>
                <div className="sb-say-letters">
                  {answerText ? answerText.toUpperCase() : 'Tap Mic and say each letter slowly'}
                </div>
              </div>

              {unclearSpeechMsg && (
                <div className="feedback-note retry" role="status">
                  <p>{unclearSpeechMsg}</p>
                  <button
                    type="button"
                    className="btn btn-glass"
                    style={{ marginTop: 10, minHeight: 38, padding: '0 14px', fontSize: '0.88rem' }}
                    onClick={() => {
                      stopListening();
                      setUnclearSpeechMsg(null);
                      setActiveMode('type');
                    }}
                  >
                    <Keyboard size={16} />
                    <span>Switch to Type It</span>
                  </button>
                </div>
              )}

              {!roundFeedback && (
                <div className="sb-say-controls">
                  <button
                    type="button"
                    className={`btn sb-mic-btn ${isListening ? 'listening' : 'btn-primary'}`}
                    disabled={micRequesting}
                    onClick={() => {
                      if (isListening) {
                        stopListening();
                      } else {
                        void handleStartListening();
                      }
                    }}
                  >
                    <Mic size={20} />
                    <span>
                      {micRequesting
                        ? 'Asking for mic...'
                        : isListening
                          ? 'Listening... tap to stop'
                          : answerText
                            ? 'Re-record'
                            : 'Mic'}
                    </span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-glass"
                    onClick={() => {
                      setAnswerText('');
                      setUnclearSpeechMsg(null);
                    }}
                    disabled={!answerText}
                  >
                    <Eraser size={17} />
                    <span>Clear</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleSubmit()}
                    disabled={!answerText.trim()}
                  >
                    Submit
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Modern Polish 4: Live Teaching Feedback (timer paused!) */}
          {roundFeedback && (
            <div
              className={`sb-feedback-panel ${roundFeedback.correct ? 'correct' : 'retry'}`}
              aria-live="polite"
            >
              <div className="sb-feedback-head">
                {roundFeedback.correct ? (
                  <CheckCircle2 size={22} />
                ) : (
                  <AlertCircle size={22} />
                )}
                <strong>{roundFeedback.feedbackTitle}</strong>
              </div>

              {!roundFeedback.correct && (
                <div className="sb-correct-reveal">
                  <span>Correct spelling:</span>{' '}
                  <strong>{roundFeedback.item.word}</strong>
                  {roundFeedback.userAnswer && (
                    <span className="sb-your-attempt">
                      {' '}
                      · You {roundFeedback.mode === 'say' ? 'said' : 'typed'}:{' '}
                      <em>{roundFeedback.userAnswer}</em>
                    </span>
                  )}
                </div>
              )}

              <p className="sb-feedback-detail">{roundFeedback.feedbackDetail}</p>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => advanceRound(attempts)}
                style={{ alignSelf: 'flex-start', marginTop: 6 }}
              >
                {roundIdx + 1 >= TOTAL_ROUNDS ? 'See Results' : 'Next Round'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------- PHASE 4: END SCREEN ----------
  return (
    <div className="focus-page">
      {didWin && <SubtleConfetti />}
      <div className="focus-wrap sb-end-wrap">
        <div className="glass-card sb-end-card">
          <span className={`sb-result-badge ${didWin ? 'win' : 'lose'}`}>
            {didWin ? 'YOU WIN' : 'YOU LOSE'}
          </span>

          <div className="sb-score-box" aria-label={`Final score ${finalScore} out of ${TOTAL_ROUNDS}`}>
            <span className="sb-score-num">{finalScore}</span>
            <span className="sb-score-of">/ {TOTAL_ROUNDS}</span>
          </div>

          <p className="focus-lead" style={{ textAlign: 'center', margin: '0 auto 24px' }}>
            {finalScore >= 8
              ? `Mastered ${selectedLevel?.title}! Your streak and mastered words are updated.`
              : didWin
                ? `Strong round on ${selectedLevel?.title}! Score 8+ next time to mark this level Mastered.`
                : `Good practice on ${selectedLevel?.title}. Review the tips below — every round builds sharper recall.`}
          </p>

          <div className="sb-end-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (selectedLevel) startNewGame(selectedLevel, activeMode);
              }}
            >
              <RotateCcw size={17} />
              <span>Replay</span>
            </button>

            <button
              type="button"
              className={`btn ${showReview ? 'btn-amber-active' : 'btn-glass'}`}
              onClick={() => setShowReview((v) => !v)}
            >
              <span>{showReview ? 'Hide Review' : 'Review'}</span>
            </button>

            <button type="button" className="btn btn-glass" onClick={handleQuitToHome}>
              <span>Quit</span>
            </button>
          </div>
        </div>

        {/* Review all 10 words with cached Dictoscope thumbnails + Save word */}
        {showReview && (
          <section className="sb-review-section" aria-label="Round review">
            <h2 className="section-title" style={{ marginBottom: 14 }}>
              Review all {attempts.length} words
            </h2>

            <div className="sb-review-list">
              {attempts.map((att, idx) => {
                const isSaved = progress.savedWords.includes(att.item.word.toLowerCase());
                return (
                  <div key={`${att.item.word}-${idx}`} className="glass-card sb-review-row">
                    <WordThumbnail word={att.item.word} size="md" />

                    <div className="sb-review-body">
                      <div className="sb-review-top">
                        <strong className="sb-review-word">{att.item.word}</strong>
                        <span
                          className={`status-pill ${
                            att.correct ? 'mastered' : att.timedOut ? 'practising' : 'wrong-pill'
                          }`}
                        >
                          {att.correct ? 'Correct' : att.timedOut ? 'Timed out' : 'Missed'}
                        </span>
                      </div>

                      <p className="sb-review-meaning">{att.item.meaning}</p>

                      <p className="sb-review-attempt">
                        What we {att.mode === 'say' ? 'heard' : 'received'}:{' '}
                        <strong>{att.userAnswer || '—'}</strong>
                      </p>

                      <p className="sb-review-why">{att.feedbackDetail}</p>
                    </div>

                    <button
                      type="button"
                      className={`btn ${isSaved ? 'btn-amber-active' : 'btn-glass'} sb-save-btn`}
                      onClick={() => {
                        const savedNow = onToggleSaveWord(att.item.word);
                        showToastMessage(
                          savedNow
                            ? `Saved "${att.item.word}" to Dictoscope.`
                            : `Removed "${att.item.word}".`
                        );
                      }}
                    >
                      {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                      <span>{isSaved ? 'Saved' : 'Save word'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {toast && (
        <div className="toast-banner" role="status">
          <CheckCircle2 size={17} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};
