import React from 'react';
import { getOrCreateIllustration } from '../services/illustrationCache';
import { lookupWord } from '../data/dictionary';

interface WordThumbnailProps {
  word: string;
  size?: 'sm' | 'md' | 'lg';
}

export const WordThumbnail: React.FC<WordThumbnailProps> = ({ word, size = 'md' }) => {
  const entry = lookupWord(word);
  const art = getOrCreateIllustration(word, entry?.category ?? 'emotion');

  return (
    <div className={`word-thumb ${size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : ''}`}>
      <img src={art.url} alt={`Illustration for ${word}`} loading="lazy" />
    </div>
  );
};
