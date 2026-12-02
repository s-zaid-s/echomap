import React from 'react';
import type { AudioQuest, QuestProgress } from '@echomap/core';

export interface QuestProgressBarProps {
  readonly quest: AudioQuest;
  readonly progress?: QuestProgress | null;
  readonly onCheckIn?: (quest: AudioQuest) => void;
}

export const QuestProgressBar: React.FC<QuestProgressBarProps> = ({ quest, progress, onCheckIn }) => {
  const unlocked = progress?.unlockedStopIds.length ?? 0;
  const total = quest.stops.length;
  const percent = total === 0 ? 0 : Math.round((unlocked / total) * 100);
  const nextStop = quest.stops.find((s) => !(progress?.unlockedStopIds ?? []).includes(s.id));

  return (
    <section aria-label={`Quest progress for ${quest.title}`} style={{ border: '1px solid #d4d4d8', borderRadius: 10, padding: 14, marginBottom: 12 }}>
      <strong>{quest.title}</strong> ({quest.theme}) — {unlocked}/{total} stops unlocked ({percent}%)
      <p style={{ margin: '6px 0', fontSize: 13 }}>{quest.summary}</p>
      <div style={{ height: 8, background: '#e4e4e7', borderRadius: 4, margin: '8px 0' }}>
        <div style={{ width: `${percent}%`, height: '100%', background: '#2563eb', borderRadius: 4 }} />
      </div>
      {nextStop ? (
        <p style={{ margin: '6px 0', fontSize: 13 }}>Next clue: <em>{nextStop.clueText}</em></p>
      ) : (
        <p style={{ margin: '6px 0', fontSize: 13, fontWeight: 600 }}>Quest Completed!</p>
      )}
      {onCheckIn && nextStop && (
        <button type="button" onClick={() => onCheckIn(quest)}>Check In at Current Location</button>
      )}
    </section>
  );
};
