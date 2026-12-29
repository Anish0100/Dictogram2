import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Telescope } from 'lucide-react';
import { findNavByPath } from '../data/navigation';
import { DictogramProgress } from '../types';
import { StatusPill } from '../components/StatusPill';

interface TopicPlaceholderPageProps {
  progress: DictogramProgress;
  onMarkSeen: (topicId: string, label: string, path: string) => void;
}

/**
 * Calm Focus mode placeholder route for Prompt 2 & 3 topics.
 * Flat dark charcoal (#121014), NO photo, NO aurora, high contrast, generous whitespace.
 */
export const TopicPlaceholderPage: React.FC<TopicPlaceholderPageProps> = ({
  progress,
  onMarkSeen,
}) => {
  const { pathname } = useLocation();
  const match = findNavByPath(pathname);

  const topicId = match?.parent?.id ?? pathname.replace(/\//g, '') ?? 'topic';
  const title = match?.title ?? 'Learning Topic';
  const summary =
    match?.summary ??
    'This focused learning module is ready for its Learn, Try, and Review lessons in Prompt 2.';
  const status = progress.topicStatus[topicId] ?? 'Seen';

  useEffect(() => {
    if (match?.parent) {
      onMarkSeen(match.parent.id, title, pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const learnPoints = match?.parent?.learnPreview ?? [
    '2 to 3 crisp, visual examples showing the technique in action.',
    'Short notes written in clear, friendly English.',
  ];

  return (
    <div className="focus-page">
      <div className="focus-wrap topic-focus-wrap">
        <div className="focus-breadcrumb">
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={15} />
            <span>Home</span>
          </Link>
          {match?.subLabel && (
            <>
              <span>/</span>
              <Link to={match.parent?.path ?? '/'}>{match.subLabel}</Link>
            </>
          )}
          <span>/</span>
          <span style={{ color: 'var(--text-title)' }}>{title}</span>
        </div>

        <div className="hero-split compact topic-focus-hero" style={{ marginBottom: 24 }}>
          <div className="hero-split-copy">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <StatusPill status={status} />
              <span className="pill pill-purple">Focus mode · Coming soon</span>
            </div>
            <h1 className="focus-title topic-title-medieval">{title}</h1>
            <p className="focus-lead" style={{ marginBottom: 0 }}>
              {summary}
            </p>
          </div>
          <div className="hero-visual-frame">
            <img
              src={match?.parent?.thumbnailSrc ?? '/images/hero-home.png'}
              alt={match?.parent?.thumbnailAlt ?? `${title} illustration`}
              className="hero-visual-img"
            />
          </div>
        </div>

        <div className="focus-flow-grid" aria-label="Upcoming Learn, Try, Review flow">
          <div className="focus-step-card">
            <div className="card-thumb-row">
              <img
                src="/images/cards/language-devices.png"
                alt="Visual example illustration"
                className="timing-card-thumb"
              />
              <span className="focus-step-label">1 · Learn</span>
            </div>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-title)', fontWeight: 600 }}>
              2–3 clear visual examples
            </p>
            <ul className="focus-list">
              {learnPoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>

          <div className="focus-step-card">
            <div className="card-thumb-row">
              <img
                src="/images/cards/practice-questions.png"
                alt="Interactive workbook and trophy illustration"
                className="timing-card-thumb"
              />
              <span className="focus-step-label amber">2 · Try</span>
            </div>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-title)', fontWeight: 600 }}>
              5 calm practice questions
            </p>
            <p style={{ fontSize: '0.94rem', color: 'var(--text-body)' }}>
              {match?.parent?.tryPreview ??
                'One question at a time with instant teaching feedback—never just “Wrong”.'}
            </p>
          </div>

          <div className="focus-step-card">
            <div className="card-thumb-row">
              <img
                src="/images/cards/reading-tech.svg"
                alt="Magnifying glass highlighting feedback details"
                className="timing-card-thumb"
              />
              <span className="focus-step-label green">3 · Review</span>
            </div>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-title)', fontWeight: 600 }}>
              Understand every answer
            </p>
            <p style={{ fontSize: '0.94rem', color: 'var(--text-body)' }}>
              {match?.parent?.reviewPreview ??
                'Shows what was missed and why, using green for correct, amber to try again, and red only for wrong answers.'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <Link to="/dictoscope" className="btn btn-primary">
            <Telescope size={18} />
            <span>Explore words in Dictoscope</span>
          </Link>
          <Link to="/" className="btn btn-glass">
            <span>Back to Home</span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
};
