import React from 'react';
import type { NearbyVoiceNote } from '@echomap/core';
import { CategoryBadge } from './CategoryBadge.js';

export interface VoiceNoteCardProps {
  readonly item: NearbyVoiceNote;
  readonly onPlay: (item: NearbyVoiceNote) => void;
  readonly onReport?: (item: NearbyVoiceNote) => void;
}

export const VoiceNoteCard: React.FC<VoiceNoteCardProps> = ({ item, onPlay, onReport }) => (
  <article style={{ border: '1px solid #d4d4d8', borderRadius: 10, padding: 14, marginBottom: 10 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
      <strong>{item.note.title}</strong>
      <CategoryBadge category={item.note.category} />
    </div>
    <p style={{ margin: '6px 0', fontSize: 13, color: '#52525b' }}>
      {Math.round(item.distanceMetres)}m {item.cardinalDirection} · {item.note.durationSeconds}s audio
      {item.note.businessName ? ` · Sponsored by ${item.note.businessName}` : ''}
      {item.note.urgency ? ` · ${item.note.urgency}` : ''}
    </p>
    {item.note.transcript && <p style={{ margin: '6px 0', fontSize: 14 }}>"{item.note.transcript}"</p>}
    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
      <button type="button" onClick={() => onPlay(item)}>Listen</button>
      {onReport && <button type="button" onClick={() => onReport(item)}>Report</button>}
    </div>
  </article>
);
