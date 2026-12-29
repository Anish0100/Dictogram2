import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpenCheck, Clock, Lock, Target } from 'lucide-react';
import { DictogramProgress } from '../types';

interface PracticeHubPageProps {
  progress: DictogramProgress;
  onMarkSeen: (topicId: string, label: string, path: string) => void;
}

interface PracticeBoardItem {
  id: string;
  title: string;
  subtitle: string;
  enabled: boolean;
  path?: string;
  badge: string;
  thumbnailSrc: string;
  thumbnailAlt: string;
}

const PRACTICE_SUBSECTIONS: PracticeBoardItem[] = [
  {
    id: 'cambridge-checkpoint',
    title: 'Cambridge Checkpoint',
    subtitle: 'Open-book Insert & Paper 1 / Paper 2 exam-style questions with evidence links.',
    enabled: true,
    path: '/practice-questions/checkpoint',
    badge: 'Ready',
    thumbnailSrc: '/images/cards/exam-checkpoint.png',
    thumbnailAlt: 'Open exam folio with ribbon bookmark and brass compass dividers',
  },
  {
    id: 'igcse',
    title: 'IGCSE',
    subtitle: 'Extended reading, writer’s effect, and directed writing papers.',
    enabled: false,
    badge: 'Coming soon',
    thumbnailSrc: '/images/cards/exam-igcse.png',
    thumbnailAlt: 'Classic university library archway beside bound notebook and golden globe',
  },
  {
    id: 'gcse',
    title: 'GCSE',
    subtitle: 'UK GCSE English Language Paper 1 & Paper 2 practice packs.',
    enabled: false,
    badge: 'Coming soon',
    thumbnailSrc: '/images/cards/exam-gcse.png',
    thumbnailAlt: 'Stacked classic books tied with gold ribbon beside glass inkwell and quill',
  },
  {
    id: 'waec-grammar',
    title: 'WAEC (Grammar)',
    subtitle: 'Lexis, structure, tense control, and sentence precision.',
    enabled: false,
    badge: 'Coming soon',
    thumbnailSrc: '/images/cards/exam-waec-grammar.png',
    thumbnailAlt: 'Balanced brass scales with amethyst gems above a neatly ruled notebook',
  },
  {
    id: 'waec-phonetics',
    title: 'WAEC (Phonetics)',
    subtitle: 'Vowel sounds, consonant contrasts, word stress, and rhyme.',
    enabled: false,
    badge: 'Coming soon',
    thumbnailSrc: '/images/cards/exam-waec-phonetics.svg',
    thumbnailAlt: 'Golden tuning fork radiating violet soundwave arcs',
  },
  {
    id: 'waec-register',
    title: 'WAEC (Register)',
    subtitle: 'Context vocabulary across science, trade, law, and everyday life.',
    enabled: false,
    badge: 'Coming soon',
    thumbnailSrc: '/images/cards/exam-waec-register.svg',
    thumbnailAlt: 'Three golden subject medallions orbiting a glowing star',
  },
];

export const PracticeHubPage: React.FC<PracticeHubPageProps> = ({ onMarkSeen }) => {
  useEffect(() => {
    onMarkSeen('practice-questions', 'Practice Questions Hub', '/practice-questions');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="focus-page practice-hub-page">
      <div className="page-wrap">
        <div className="focus-breadcrumb">
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={15} />
            <span>Home</span>
          </Link>
          <span>/</span>
          <span style={{ color: 'var(--text-title)' }}>Practice Questions</span>
        </div>

        <header className="practice-hub-header hero-split compact">
          <div className="hero-split-copy">
            <span className="pill pill-purple">
              <Target size={14} />
              <span>PRACTICE QUESTION HUB</span>
            </span>
            <h1 className="focus-title" style={{ marginTop: 12 }}>
              Choose your exam track
            </h1>
            <p className="focus-lead">
              Open-book reading passages paired with calm, mark-scheme-guided questions. Start with
              Cambridge Checkpoint today; IGCSE, GCSE, and WAEC tracks are on the way.
            </p>
          </div>
          <div className="hero-visual-frame">
            <img
              src="/images/hero-practice.png"
              alt="Calm evening open-book study desk with fountain pen and glowing light"
              className="hero-visual-img"
            />
          </div>
        </header>

        <section className="topics-grid" aria-label="Practice exam tracks">
          {PRACTICE_SUBSECTIONS.map((item) =>
            item.enabled && item.path ? (
              <Link
                key={item.id}
                to={item.path}
                className="glass-card glass-card-interactive topic-card practice-hub-card enabled"
              >
                <div className="card-thumb-wrap">
                  <img
                    src={item.thumbnailSrc}
                    alt={item.thumbnailAlt}
                    className="card-thumb-img"
                    loading="lazy"
                  />
                </div>
                <div className="topic-card-top">
                  <div className="topic-icon-wrap">
                    <BookOpenCheck size={20} color="#FBBF24" />
                  </div>
                  <span className="pill pill-amber">{item.badge}</span>
                </div>

                <div>
                  <h2 className="topic-card-title">{item.title}</h2>
                </div>

                <p className="topic-card-desc">{item.subtitle}</p>

                <div className="topic-card-footer">
                  <span>Open Cambridge Checkpoint</span>
                  <ArrowRight size={16} />
                </div>
              </Link>
            ) : (
              <div
                key={item.id}
                className="glass-card topic-card practice-hub-card disabled"
                aria-disabled="true"
              >
                <div className="card-thumb-wrap muted">
                  <img
                    src={item.thumbnailSrc}
                    alt={item.thumbnailAlt}
                    className="card-thumb-img"
                    loading="lazy"
                  />
                </div>
                <div className="topic-card-top">
                  <div className="topic-icon-wrap">
                    <Lock size={19} color="#9894A8" />
                  </div>
                  <span className="pill practice-soon-pill">
                    <Clock size={12} />
                    <span>{item.badge}</span>
                  </span>
                </div>

                <div>
                  <h2 className="topic-card-title">{item.title}</h2>
                </div>

                <p className="topic-card-desc">{item.subtitle}</p>

                <div className="topic-card-footer" style={{ color: 'var(--text-muted)' }}>
                  <span>Coming soon</span>
                </div>
              </div>
            )
          )}
        </section>
      </div>
    </div>
  );
};
