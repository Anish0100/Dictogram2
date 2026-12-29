import React from 'react';
import { MasteryStatus } from '../types';

interface StatusPillProps {
  status: MasteryStatus;
}

export const StatusPill: React.FC<StatusPillProps> = ({ status }) => {
  const className =
    status === 'Seen'
      ? 'seen'
      : status === 'Practising'
        ? 'practising'
        : status === 'Mastered'
          ? 'mastered'
          : 'not-started';

  return <span className={`status-pill ${className}`}>{status}</span>;
};
