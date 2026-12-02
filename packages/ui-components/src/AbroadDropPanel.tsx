import React from 'react';
import type { AbroadVoicenote, CountryCode } from '@echomap/core';

export interface AbroadDropPanelProps {
  readonly activeCountry: CountryCode;
  readonly drops: readonly AbroadVoicenote[];
  readonly onSendAbroad: () => void;
  readonly onCatchAbroad: () => void;
  readonly onReply: (drop: AbroadVoicenote) => void;
}

export const AbroadDropPanel: React.FC<AbroadDropPanelProps> = ({
  activeCountry, drops, onSendAbroad, onCatchAbroad, onReply,
}) => (
  <section aria-label="Anonymous Abroad Voicenotes">
    <p>Active simulated country: <strong>{activeCountry}</strong></p>
    <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
      <button type="button" onClick={onSendAbroad}>Send Anonymous Voicenote Abroad</button>
      <button type="button" onClick={onCatchAbroad}>Catch a Voicenote from Abroad</button>
    </div>
    {drops.length === 0 ? (
      <p>No abroad exchanges yet. Send a bottle or switch countries in the sandbox bar to catch one.</p>
    ) : (
      drops.map((d) => (
        <article key={d.id} style={{ border: '1px solid #d4d4d8', borderRadius: 8, padding: 10, marginBottom: 8 }}>
          <strong>From {d.senderCountry}</strong> → {d.recipientCountry ?? d.targetCountry ?? 'Anywhere Abroad'} · Status: {d.status}
          {d.status === 'DELIVERED' && (
            <div style={{ marginTop: 6 }}>
              <button type="button" onClick={() => onReply(d)}>Send Anonymous Voice Reply</button>
            </div>
          )}
        </article>
      ))
    )}
  </section>
);
