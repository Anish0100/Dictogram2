import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  FileText,
  FolderUp,
  Layers,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ENABLE_AUTHOR_IMPORT } from '../data/practiceIndex';
import {
  groupPapersByStageChronological,
  importAuthorJsonFolder,
  loadAllPracticePapers,
} from '../data/practicePapers';
import { PracticePaperJSON } from '../data/practiceSchema';
import {
  getAllAttemptSummaries,
  resetPracticeAttempt,
} from '../services/practiceStorage';

export const CheckpointSelectPage: React.FC = () => {
  const navigate = useNavigate();
  const [papers, setPapers] = useState<PracticePaperJSON[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPaperNum, setSelectedPaperNum] = useState<1 | 2 | null>(1);
  const [selectedPaperId, setSelectedPaperId] = useState<string>('');
  const [authorModalOpen, setAuthorModalOpen] = useState(false);
  const [importLog, setImportLog] = useState<string[]>([]);
  const [attemptSummaries, setAttemptSummaries] = useState(() => getAllAttemptSummaries());
  const [confirmingRestart, setConfirmingRestart] = useState(false);
  const [restartNotice, setRestartNotice] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    loadAllPracticePapers().then((loaded) => {
      if (!mounted) return;
      setPapers(loaded);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const stageGroups = useMemo(() => {
    if (!selectedPaperNum) return [];
    return groupPapersByStageChronological(papers, selectedPaperNum);
  }, [papers, selectedPaperNum]);

  const flatAvailable = useMemo(
    () => stageGroups.flatMap((g) => g.papers),
    [stageGroups]
  );

  // Sync default selected paper ID whenever data-driven options change
  useEffect(() => {
    setConfirmingRestart(false);
    setRestartNotice(null);
    if (flatAvailable.length === 0) {
      setSelectedPaperId('');
      return;
    }
    if (!flatAvailable.some((p) => p.id === selectedPaperId)) {
      setSelectedPaperId(flatAvailable[0].id);
    }
  }, [flatAvailable, selectedPaperId]);

  const chosenPaper = flatAvailable.find((p) => p.id === selectedPaperId);
  const paper1Count = papers.filter((p) => p.paper === 1).length;
  const paper2Count = papers.filter((p) => p.paper === 2).length;

  const chosenAttempt = chosenPaper ? attemptSummaries[chosenPaper.id] : undefined;
  const answeredCount = chosenAttempt
    ? Object.keys(chosenAttempt.answers).length + Object.keys(chosenAttempt.theoryDrafts).length
    : 0;
  const hasSavedProgress =
    answeredCount > 0 ||
    Boolean(
      chosenAttempt &&
        (chosenAttempt.checkedQuestionNumbers.length > 0 ||
          chosenAttempt.completed ||
          chosenAttempt.timingChosen ||
          chosenAttempt.studentUnderlines.length > 0)
    );

  const handleConfirmRestart = () => {
    if (!chosenPaper) return;
    resetPracticeAttempt(chosenPaper.id);
    setAttemptSummaries(getAllAttemptSummaries());
    setConfirmingRestart(false);
    setRestartNotice('Saved progress cleared. Attempt reset.');
  };

  const handleAuthorFolderChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const result = await importAuthorJsonFolder(files);
    setImportLog([
      `Imported ${result.imported} validated paper(s), skipped ${result.skipped}.`,
      ...result.details,
    ]);
    const reloaded = await loadAllPracticePapers();
    setPapers(reloaded);
  };

  return (
    <div className="focus-page checkpoint-select-page">
      <div className="focus-wrap" style={{ maxWidth: 960 }}>
        <div className="focus-breadcrumb">
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={15} />
            <span>Home</span>
          </Link>
          <span>/</span>
          <Link to="/practice-questions">Practice Questions</Link>
          <span>/</span>
          <span style={{ color: 'var(--text-title)' }}>Cambridge Checkpoint</span>
        </div>

        <div className="cp-select-head hero-split compact">
          <div className="hero-split-copy">
            <span className="pill pill-amber">
              <Sparkles size={13} />
              <span>CAMBRIDGE CHECKPOINT PRACTICE</span>
            </span>
            <h1 className="focus-title" style={{ marginTop: 12 }}>
              Choose your paper &amp; session
            </h1>
            <p className="focus-lead" style={{ marginBottom: 16 }}>
              Pick Paper 1 (Non-Fiction) or Paper 2 (Fiction), then select from available stages and
              exam sessions.
            </p>
            {ENABLE_AUTHOR_IMPORT && (
              <button
                type="button"
                className="btn btn-glass"
                onClick={() => setAuthorModalOpen(true)}
              >
                <FolderUp size={17} />
                <span>Author Import</span>
              </button>
            )}
          </div>

          <div className="hero-visual-frame">
            <img
              src="/images/hero-checkpoint.png"
              alt="Cambridge Checkpoint exam folio with purple ribbon bookmark and hourglass timer"
              className="hero-visual-img"
            />
          </div>
        </div>

        {/* Step 1: Choose Paper 1 or Paper 2 */}
        <section aria-label="Step 1 Choose Paper" className="cp-step-block">
          <h2 className="cp-step-heading">Step 1 — Choose Paper</h2>

          <div className="cp-paper-grid">
            <button
              type="button"
              className={`glass-card glass-card-interactive cp-paper-card ${
                selectedPaperNum === 1 ? 'selected' : ''
              }`}
              onClick={() => setSelectedPaperNum(1)}
              aria-pressed={selectedPaperNum === 1}
            >
              <div className="card-thumb-wrap">
                <img
                  src="/images/cards/paper-nonfiction.svg"
                  alt="Paper 1 non-fiction gazette and cinema article artwork"
                  className="card-thumb-img"
                />
              </div>
              <div className="cp-paper-top">
                <div className="topic-icon-wrap">
                  <FileText size={20} color="#A78BFA" />
                </div>
                <span className="pill pill-purple">{paper1Count} papers</span>
              </div>
              <strong className="cp-paper-title">Paper 1 (Non-Fiction)</strong>
              <p className="cp-paper-desc">
                Non-fiction reading passage, evidence linking, and structured writing.
              </p>
            </button>

            <button
              type="button"
              className={`glass-card glass-card-interactive cp-paper-card ${
                selectedPaperNum === 2 ? 'selected' : ''
              }`}
              onClick={() => setSelectedPaperNum(2)}
              aria-pressed={selectedPaperNum === 2}
            >
              <div className="card-thumb-wrap">
                <img
                  src="/images/cards/fiction.png"
                  alt="Paper 2 fiction storybook lantern world artwork"
                  className="card-thumb-img"
                />
              </div>
              <div className="cp-paper-top">
                <div className="topic-icon-wrap">
                  <BookOpen size={20} color="#FBBF24" />
                </div>
                <span className="pill pill-amber">{paper2Count} papers</span>
              </div>
              <strong className="cp-paper-title">Paper 2 (Fiction)</strong>
              <p className="cp-paper-desc">
                Fiction narrative extract, inference, craft analysis, and extended response.
              </p>
            </button>
          </div>
        </section>

        {/* Step 2: Data-Driven Stage & Session Dropdown */}
        <section aria-label="Step 2 Choose Stage and Session" className="cp-step-block">
          <h2 className="cp-step-heading">Step 2 — Stage &amp; Session</h2>

          <div className="glass-card cp-session-box cp-session-visual-row">
            <img
              src="/images/cards/exam-checkpoint.png"
              alt="Stage 7 reading paper and compass dividers"
              className="cp-session-thumb"
            />
            <div className="cp-session-main">
            {loading ? (
              <p style={{ color: 'var(--text-body)' }}>Loading available papers...</p>
            ) : flatAvailable.length === 0 ? (
              <div className="cp-empty-paper">
                <p>
                  No Paper {selectedPaperNum} ({selectedPaperNum === 1 ? 'Non-Fiction' : 'Fiction'})
                  JSON packs are loaded yet (0 papers).
                </p>
              </div>
            ) : (
              <>
                <label htmlFor="checkpoint-session-select" className="cp-select-label">
                  Select Stage &amp; Session (sorted chronologically)
                </label>

                <select
                  id="checkpoint-session-select"
                  className="cp-session-select"
                  value={selectedPaperId}
                  onChange={(e) => setSelectedPaperId(e.target.value)}
                >
                  {stageGroups.map((group) => (
                    <optgroup key={group.stage} label={group.stage}>
                      {group.papers.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.stage} · {p.monthLabel} —{' '}
                          {p.title ??
                            `Paper ${p.paper} (${p.paper === 1 ? 'Non-Fiction' : 'Fiction'})`}{' '}
                          ({p.questions.length} questions)
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>

                {chosenPaper && (
                  <div className="cp-chosen-meta">
                    <span className="pill pill-purple">
                      <Layers size={13} />
                      <span>{chosenPaper.stage}</span>
                    </span>
                    <span className="pill pill-amber">
                      <Calendar size={13} />
                      <span>{chosenPaper.monthLabel}</span>
                    </span>
                    <span className="pill pill-purple">
                      {chosenPaper.paragraphs.length} paragraphs · {chosenPaper.questions.length}{' '}
                      questions
                    </span>
                    {answeredCount > 0 && (
                      <span className="pill pill-green">
                        Saved progress: {answeredCount}/{chosenPaper.questions.length} answered
                      </span>
                    )}
                  </div>
                )}

                <div className="cp-start-row">
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!chosenPaper}
                    onClick={() => {
                      if (chosenPaper) {
                        navigate(`/practice-questions/checkpoint/${encodeURIComponent(chosenPaper.id)}`);
                      }
                    }}
                  >
                    <span>
                      {answeredCount > 0 || chosenAttempt?.completed
                        ? 'Resume Practice'
                        : 'Open Test Book'}
                    </span>
                    <ArrowRight size={17} />
                  </button>

                  {chosenPaper && hasSavedProgress && !confirmingRestart && (
                    <button
                      type="button"
                      className="btn btn-glass cp-restart-btn"
                      onClick={() => {
                        setRestartNotice(null);
                        setConfirmingRestart(true);
                      }}
                    >
                      <RotateCcw size={16} />
                      <span>Restart</span>
                    </button>
                  )}

                  {chosenPaper && confirmingRestart && (
                    <div className="cp-restart-confirm" role="alertdialog" aria-label="Confirm restart">
                      <span className="cp-restart-prompt">Clear saved progress?</span>
                      <button
                        type="button"
                        className="btn cp-restart-confirm-yes"
                        onClick={handleConfirmRestart}
                      >
                        Confirm Restart
                      </button>
                      <button
                        type="button"
                        className="btn btn-glass"
                        onClick={() => setConfirmingRestart(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                {restartNotice && (
                  <p className="cp-restart-notice" role="status">
                    {restartNotice}
                  </p>
                )}
              </>
            )}
            </div>
          </div>
        </section>
      </div>

      {/* Author-only local folder import modal (hidden unless ENABLE_AUTHOR_IMPORT=true) */}
      {ENABLE_AUTHOR_IMPORT && authorModalOpen && (
        <div className="lightbox-overlay" role="dialog" aria-modal="true" aria-label="Author folder import">
          <div className="glass-card" style={{ maxWidth: 560, width: '100%', padding: 24 }}>
            <h2 className="section-title">Author Paper Import (Local IndexedDB)</h2>
            <p className="section-subtitle" style={{ marginTop: 6, marginBottom: 14 }}>
              Select a local folder containing Zod-valid Checkpoint JSON files.
            </p>
            <input
              type="file"
              // @ts-expect-error webkitdirectory is supported in Chromium for authoring
              webkitdirectory=""
              multiple
              onChange={(e) => void handleAuthorFolderChange(e)}
            />
            {importLog.length > 0 && (
              <ul className="focus-list" style={{ marginTop: 12 }}>
                {importLog.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            )}
            <button
              type="button"
              className="btn btn-glass"
              style={{ marginTop: 16 }}
              onClick={() => setAuthorModalOpen(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
