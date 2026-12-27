import React from 'react';
import { recordLabStep } from '../../data/progress';

/** A row of choices where one is active. */
export function Choices<T extends string | number>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="choices" role="group" aria-label={label}>
      {options.map(o => <button type="button" key={o.value} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  );
}

export const TextField: React.FC<{ label: string; value: string; onChange: (v: string) => void; lab: string; maxLength?: number }> = ({ label, value, onChange, lab, maxLength = 160 }) => (
  <label className="field">{label}
    <input type="text" value={value} maxLength={maxLength} onChange={e => onChange(e.target.value)} onBlur={() => recordLabStep(lab)} />
  </label>
);

export const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="lab-note">{children}</p>;
