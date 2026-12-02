import React, { useState } from 'react';
import { VOICE_CATEGORIES, VOICE_CATEGORY_LABELS, type PsaUrgency, type VoiceCategory } from '@echomap/core';

export interface DropFormSubmission {
  readonly title: string;
  readonly category: VoiceCategory;
  readonly radiusMetres: number;
  readonly transcript: string;
  readonly urgency?: PsaUrgency;
  readonly businessName?: string;
}

export const DropVoiceNoteForm: React.FC<{ readonly onSubmit: (data: DropFormSubmission) => void }> = ({ onSubmit }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<VoiceCategory>('CHIT_CHAT');
  const [radiusMetres, setRadiusMetres] = useState(80);
  const [transcript, setTranscript] = useState('');
  const [urgency, setUrgency] = useState<PsaUrgency>('INFO');
  const [businessName, setBusinessName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      category,
      radiusMetres,
      transcript,
      ...(category === 'PSA' ? { urgency } : {}),
      ...(category === 'PROMOTIONS' ? { businessName } : {}),
    });
    setTitle('');
    setTranscript('');
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 10, maxWidth: 480 }}>
      <label>Title <input required value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <label>
        Category{' '}
        <select value={category} onChange={(e) => setCategory(e.target.value as VoiceCategory)}>
          {VOICE_CATEGORIES.map((c) => <option key={c} value={c}>{VOICE_CATEGORY_LABELS[c]}</option>)}
        </select>
      </label>
      <label>Radius (metres) <input type="number" min={15} max={1500} value={radiusMetres} onChange={(e) => setRadiusMetres(Number(e.target.value))} /></label>
      {category === 'PSA' && (
        <label>
          Urgency{' '}
          <select value={urgency} onChange={(e) => setUrgency(e.target.value as PsaUrgency)}>
            <option value="INFO">Info</option>
            <option value="ADVISORY">Advisory</option>
            <option value="URGENT">Urgent</option>
          </select>
        </label>
      )}
      {category === 'PROMOTIONS' && (
        <label>Business Name <input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} /></label>
      )}
      <label>Captions / Transcript <textarea rows={2} value={transcript} onChange={(e) => setTranscript(e.target.value)} /></label>
      <button type="submit">Record Sample &amp; Drop Here</button>
    </form>
  );
};
