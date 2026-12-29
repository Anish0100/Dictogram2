import React, { useCallback, useEffect, useState } from 'react';
import { Gauge, Play, RotateCcw, Volume2 } from 'lucide-react';
import {
  AudioSourceKind,
  playSpellingWord,
  stopAllSpellingAudio,
} from '../services/spellingAudio';

interface SpellingAudioPlayerProps {
  word: string;
  roundKey: number;
  autoPlay?: boolean;
}

export const SpellingAudioPlayer: React.FC<SpellingAudioPlayerProps> = ({
  word,
  roundKey,
  autoPlay = true,
}) => {
  const [slow, setSlow] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sourceKind, setSourceKind] = useState<AudioSourceKind | null>(null);

  const handlePlay = useCallback(
    async (useSlow: boolean) => {
      setIsPlaying(true);
      const kind = await playSpellingWord(word, useSlow);
      setSourceKind(kind);
      window.setTimeout(() => setIsPlaying(false), useSlow ? 1600 : 1000);
    },
    [word]
  );

  // Auto-play on new round
  useEffect(() => {
    if (autoPlay && word) {
      void handlePlay(slow);
    }
    return () => {
      stopAllSpellingAudio();
    };
    // Intentionally trigger on round change only (not when toggling slow)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundKey, word]);

  const toggleSlow = () => {
    const nextSlow = !slow;
    setSlow(nextSlow);
    void handlePlay(nextSlow);
  };

  return (
    <div className="sb-audio-card" aria-label="Word audio player">
      <div className="sb-audio-main">
        <button
          type="button"
          className="btn btn-primary sb-audio-play-btn"
          onClick={() => void handlePlay(slow)}
          aria-label="Play word audio"
        >
          <Play size={18} fill="currentColor" />
          <span>{isPlaying ? 'Playing...' : 'Play'}</span>
        </button>

        <button
          type="button"
          className="btn btn-glass"
          onClick={() => void handlePlay(slow)}
          aria-label="Replay word audio"
        >
          <RotateCcw size={17} />
          <span>Replay</span>
        </button>

        <button
          type="button"
          className={`btn ${slow ? 'btn-amber-active' : 'btn-glass'}`}
          onClick={toggleSlow}
          aria-pressed={slow}
          aria-label="Toggle slow speed"
        >
          <Gauge size={17} />
          <span>{slow ? 'Slow: On' : 'Slow speed'}</span>
        </button>
      </div>

      <div className="sb-audio-meta">
        <Volume2 size={14} />
        <span>
          {sourceKind === 'dictionary-api'
            ? 'Live Dictionary API audio'
            : sourceKind === 'speech-fallback'
              ? 'Clear browser voice'
              : 'Listen closely before spelling'}
        </span>
      </div>
    </div>
  );
};
