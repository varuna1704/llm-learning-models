import React from 'react';
import { BADGES, isUnlocked, unlockedCount, useProgress } from '../../data/progress';
import { LABS } from '../../data/labs';
import { CURRICULUM } from '../../data/curriculum';
import { Modal } from '../Modal';

export const ProgressModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const progress = useProgress();
  const stats = [
    { value: `${progress.completedLabs.length} / ${LABS.length}`, label: 'labs completed' },
    { value: `${progress.completedTopics.length} / ${CURRICULUM.length}`, label: 'chapter quizzes passed' },
    { value: `${unlockedCount(progress)} / ${BADGES.length}`, label: 'badges' },
    { value: `${progress.streakDays}`, label: progress.streakDays === 1 ? 'day in a row' : 'days in a row' }
  ];

  return (
    <Modal title="Your progress" onClose={onClose}>
      <dl className="stat-row">
        {stats.map(s => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
      </dl>
      <ul className="badge-grid">
        {BADGES.map(badge => {
          const done = badge.labs.filter(id => progress.completedLabs.includes(id)).length;
          const unlocked = isUnlocked(badge, progress);
          return (
            <li key={badge.id} className={unlocked ? 'unlocked' : ''}>
              <span className="badge-icon" aria-hidden="true">{badge.icon}</span>
              <strong>{badge.title}</strong>
              <p>{badge.description}</p>
              <small>{unlocked ? 'Unlocked' : `${done} of ${badge.labs.length} done`}</small>
            </li>
          );
        })}
      </ul>
      <p className="modal-note">Progress is saved only in this browser. Clearing your browser data removes it.</p>
    </Modal>
  );
};
