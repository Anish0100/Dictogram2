import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Eye, Flame } from 'lucide-react';
import { TOPICS } from '../data/navigation';
import { lookupWord } from '../data/dictionary';
import { DictogramProgress } from '../types';
import { WordThumbnail } from '../components/WordThumbnail';
import { StatusPill } from '../components/StatusPill';

interface ProgressPageProps {
  progress: DictogramProgress;
}

export const ProgressPage: React.FC<ProgressPageProps> = ({ progress }) => {
  return (
    <div className="focus-page">
      <div className="focus-wrap">
        <div className="hero-split compact" style={{ marginBottom: 24 }}>
          <div className="hero-split-copy">
            <span className="pill pill-amber" style={{ marginBottom: 14 }}>
              <Flame size={14} />
              <span>Simple progress</span>
            </span>
            <h1 className="focus-title">Your learning progress</h1>
            <p className="focus-lead" style={{ marginBottom: 0 }}>
              Keep it steady and joyful—every word seen, saved, and used counts as a small win.
            </p>
          </div>
          <div className="hero-visual-frame">
            <img
              src="/images/hero-home.png"
              alt="Enchanted open book floating above a quiet scholar's desk"
              className="hero-visual-img"
            />
          </div>
        </div>

        <div className="progress-stats-row">
          <div className="focus-step-card">
            <div className="progress-tile-head">
              <div className="progress-tile-label">
                <Flame size={14} color="#FBBF24" />
                <span>Streak</span>
              </div>
              <img
                src="/images/cards/spelling-bee.png"
                alt=""
                className="tile-thumb-img"
                aria-hidden="true"
              />
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--text-title)' }}>
              {progress.streakDays} {progress.streakDays === 1 ? 'day' : 'days'}
            </div>
          </div>

          <div className="focus-step-card">
            <div className="progress-tile-head">
              <div className="progress-tile-label">
                <Eye size={14} color="#A78BFA" />
                <span>Words seen</span>
              </div>
              <img
                src="/images/cards/reading-tech.svg"
                alt=""
                className="tile-thumb-img"
                aria-hidden="true"
              />
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--text-title)' }}>
              {progress.seenWords.length}
            </div>
          </div>

          <div className="focus-step-card">
            <div className="progress-tile-head">
              <div className="progress-tile-label">
                <Bookmark size={14} color="#86EFAC" />
                <span>Saved words</span>
              </div>
              <img
                src="/images/cards/story-mode.png"
                alt=""
                className="tile-thumb-img"
                aria-hidden="true"
              />
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', color: 'var(--text-title)' }}>
              {progress.savedWords.length}
            </div>
          </div>
        </div>

        <h2 className="section-title" style={{ marginBottom: 14 }}>
          Saved words
        </h2>
        {progress.savedWords.length > 0 ? (
          <div className="saved-words-grid">
            {progress.savedWords.map((word) => {
              const info = lookupWord(word);
              return (
                <Link
                  key={word}
                  to={`/dictoscope?q=${encodeURIComponent(word)}`}
                  className="glass-card glass-card-interactive saved-word-row"
                >
                  <WordThumbnail word={word} size="md" />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-title)', textTransform: 'capitalize' }}>
                      {word}
                    </div>
                    <div
                      style={{
                        fontSize: '0.88rem',
                        color: 'var(--text-muted)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {info ? `${info.wordClass} — ${info.meaning}` : 'Open in Dictoscope'}
                    </div>
                  </div>
                  <ArrowRight size={16} color="#A78BFA" />
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="focus-lead" style={{ fontSize: '0.96rem' }}>
            You haven&apos;t saved any words yet. Open Dictoscope and tap <strong>Save word</strong>.
          </p>
        )}

        <h2 className="section-title" style={{ marginBottom: 14 }}>
          Topic tracker
        </h2>
        <div className="topic-status-list">
          {TOPICS.map((topic) => (
            <Link key={topic.id} to={topic.path} className="topic-status-row">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                <img
                  src={topic.thumbnailSrc}
                  alt={topic.thumbnailAlt}
                  className="tile-thumb-img"
                />
                <span style={{ fontWeight: 600, color: 'var(--text-title)' }}>{topic.title}</span>
              </span>
              <StatusPill status={progress.topicStatus[topic.id] ?? topic.defaultStatus} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
