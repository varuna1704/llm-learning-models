import React from 'react';
import { GLOSSARY } from '../data/curriculum';
import type { TermSpot } from './glossaryText';

export const TermCard: React.FC<{ spot: TermSpot | null }> = ({ spot }) => {
  if (!spot) return null;
  const term = GLOSSARY[spot.id];
  const below = spot.y < 200;
  return (
    <div className="term-card" role="tooltip" style={{ left: spot.x, top: below ? spot.y + 28 : spot.y - 8, transform: below ? 'translateX(-50%)' : 'translate(-50%, -100%)' }}>
      <strong>{term.term}</strong>
      <p>{term.definition}</p>
    </div>
  );
};
