import React from 'react';
import { VOICE_CATEGORY_LABELS, type VoiceCategory } from '@echomap/core';

const CATEGORY_COLOURS: Readonly<Record<VoiceCategory, string>> = {
  CHIT_CHAT: '#e0f2fe',
  PSA: '#fee2e2',
  STORIES: '#ede9fe',
  PROMOTIONS: '#fef3c7',
};

export const CategoryBadge: React.FC<{ readonly category: VoiceCategory }> = ({ category }) => (
  <span
    data-category={category}
    style={{
      padding: '3px 10px',
      borderRadius: 12,
      background: CATEGORY_COLOURS[category],
      fontSize: 12,
      fontWeight: 600,
    }}
  >
    {VOICE_CATEGORY_LABELS[category]}
  </span>
);
