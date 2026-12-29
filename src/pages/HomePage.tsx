import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookmarkCheck,
  Compass,
  Flame,
  Search,
  Sparkles,
  Target,
} from 'lucide-react';
import { TOPICS } from '../data/navigation';
import { getWordOfTheDay } from '../data/dictionary';
import { DictogramProgress } from '../types';
import { TopicIcon } from '../components/TopicIcon';
import { StatusPill } from '../components/StatusPill';
import { WordThumbnail } from '../components/WordThumbnail';

interface HomePageProps {
  progress: DictogramProgress;
}

export const HomePage: React.FC<HomePageProps> = ({ progress }) => {
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();
  const wordOfDay = getWordOfTheDay();

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickQuery.trim();
    if (cleaned) {
      navigate(`/dictoscope?q=${encodeURIComponent(cleaned)}`);
    } else {
      navigate('/dictoscope');
    }
  };

  return (
    <div className="home-page">
      {/* Subtle aurora + 10% opacity blurred rocky texture behind Home hero only */}
      <div className="home-hero-backdrop" aria-hidden="true">
        <div className="home-rock-texture" />
        <div className="home-aurora" />
      </div>

      <div className="page-wrap">
        {/* Hero with Large Visual */}
        <section className="home-hero hero-split">
          <div className="hero-split-copy">
            <div className="hero-eyebrow">
              <Sparkles size={14} />
              <span>Your free online English Tutor</span>
            </div>

            <h1 className="hero-title hero-title-medieval">
              <span>Dictogram</span>
            </h1>

            <svg
              className="hero-medieval-flourish"
              viewBox="0 0 360 16"
              fill="none"
              aria-hidden="true"
            >
              <line x1="16" y1="8" x2="168" y2="8" stroke="currentColor" strokeWidth="1.2" opacity="0.85" />
              <line x1="192" y1="8" x2="344" y2="8" stroke="currentColor" strokeWidth="1.2" opacity="0.85" />
              <circle cx="8" cy="8" r="2" fill="currentColor" />
              <circle cx="14" cy="8" r="1.3" fill="currentColor" opacity="0.7" />
              <polygon points="180,2 186,8 180,14 174,8" stroke="currentColor" strokeWidth="1.2" fill="rgba(196,181,253,0.35)" />
              <circle cx="180" cy="8" r="1.6" fill="currentColor" />
              <polygon points="354,8 346,4.5 348,8 346,11.5" fill="currentColor" />
            </svg>

            <p className="hero-summary">
              A fun, visual, interactive way to learn English. See words as pictures, play with
              language, practise reading, and remember it all.
            </p>

            <div className="promise-chips" aria-label="Learning promises">
              <span className="pill pill-purple">Visual</span>
              <span className="pill pill-purple">Interactive</span>
              <span className="pill pill-amber">Gamified but simple</span>
            </div>

            <div className="hero-actions">
              <Link to="/dictoscope" className="btn btn-primary">
                <span>Open Dictogram</span>
                <ArrowRight size={18} />
              </Link>
              <Link to="/practice-questions" className="btn btn-glass">
                <Target size={18} />
                <span>Start Practice Questions</span>
              </Link>
            </div>

            <form
              className="quick-search-form"
              onSubmit={handleQuickSearch}
              role="search"
              aria-label="Quick word lookup"
            >
              <Search size={18} color="#9894A8" aria-hidden="true" />
              <input
                type="text"
                className="quick-search-input"
                placeholder="Quick look up a word"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                aria-label="Quick look up a word"
              />
              <button type="submit" className="quick-search-btn">
                Search
              </button>
            </form>
          </div>

          <div className="hero-visual-frame">
            <img
              src="/images/hero-home.png"
              alt="Enchanted open book floating above a quiet scholar's desk with glowing lanterns, quill, and magnifying glass"
              className="hero-visual-img"
            />
          </div>
        </section>

        {/* Topic Modules Grid */}
        <section aria-labelledby="topics-heading">
          <div className="section-heading-row">
            <div>
              <h2 id="topics-heading" className="section-title">
                Explore every skill
              </h2>
              <p className="section-subtitle">
                Short, visual lessons built around Learn, Try, Review.
              </p>
            </div>
            <span className="pill pill-purple">See it · Play with it · Remember it</span>
          </div>

          <div className="topics-grid">
            {TOPICS.map((topic) => {
              const status = progress.topicStatus[topic.id] ?? topic.defaultStatus;
              return (
                <Link
                  key={topic.id}
                  to={topic.path}
                  className="glass-card glass-card-interactive topic-card"
                >
                  <div className="card-thumb-wrap">
                    <img
                      src={topic.thumbnailSrc}
                      alt={topic.thumbnailAlt}
                      className="card-thumb-img"
                      loading="lazy"
                    />
                  </div>

                  <div className="topic-card-top">
                    <div className="topic-icon-wrap">
                      <TopicIcon name={topic.icon} size={20} />
                    </div>
                    <StatusPill status={status} />
                  </div>

                  <div>
                    <h3 className="topic-card-title">{topic.title}</h3>
                  </div>

                  <p className="topic-card-desc">{topic.oneLine}</p>

                  <div className="topic-card-footer">
                    <span>Open</span>
                    <ArrowRight size={16} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Word of the Day + Progress Strip */}
        <section className="home-bottom-grid" aria-label="Word of the Day and progress">
          <div className="glass-card glass-card-interactive wotd-card">
            <div className="wotd-label">Word of the Day</div>

            <div className="wotd-row">
              <WordThumbnail word={wordOfDay.word} size="lg" />
              <div style={{ minWidth: 0 }}>
                <div className="wotd-word">{wordOfDay.word}</div>
                <span className="pill pill-amber" style={{ marginTop: 6 }}>
                  {wordOfDay.wordClass}
                </span>
              </div>
            </div>

            <p className="wotd-snippet">
              See today&apos;s cached picture and try it inside Dictoscope.
            </p>

            <Link
              to={`/dictoscope?q=${encodeURIComponent(wordOfDay.word)}`}
              className="progress-tile-link"
            >
              <span>Open in Dictoscope</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="progress-strip-grid">
            <div className="glass-card progress-tile">
              <div className="progress-tile-head">
                <div className="progress-tile-label">
                  <Compass size={14} />
                  <span>Continue where you left off</span>
                </div>
                <img
                  src="/images/cards/practice-questions.png"
                  alt=""
                  className="tile-thumb-img"
                  aria-hidden="true"
                />
              </div>
              <div className="progress-tile-value">{progress.lastVisitedLabel}</div>
              <p className="progress-tile-note">
                Pick up right where you paused last time.
              </p>
              <Link to={progress.lastVisitedPath} className="progress-tile-link">
                <span>Resume</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="glass-card progress-tile">
              <div className="progress-tile-head">
                <div className="progress-tile-label">
                  <BookmarkCheck size={14} />
                  <span>Today&apos;s focus</span>
                </div>
                <img
                  src="/images/cards/reading-tech.svg"
                  alt=""
                  className="tile-thumb-img"
                  aria-hidden="true"
                />
              </div>
              <div className="progress-tile-value">3 visual words</div>
              <p className="progress-tile-note">
                {progress.seenWords.length} seen · {progress.savedWords.length} saved
              </p>
              <Link to="/dictoscope" className="progress-tile-link">
                <span>Go to Dictoscope</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="glass-card progress-tile">
              <div className="progress-tile-head">
                <div className="progress-tile-label">
                  <Flame size={14} color="#FBBF24" />
                  <span>Your streak</span>
                </div>
                <img
                  src="/images/cards/spelling-bee.png"
                  alt=""
                  className="tile-thumb-img"
                  aria-hidden="true"
                />
              </div>
              <div className="progress-tile-value">
                {progress.streakDays} {progress.streakDays === 1 ? 'day' : 'days'}
              </div>
              <p className="progress-tile-note">
                Small daily wins build lasting vocabulary.
              </p>
              <Link to="/progress" className="progress-tile-link">
                <span>View progress</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
