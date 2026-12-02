import { describe, expect, it } from 'vitest';
import type { CountryCode, UserId } from '@echomap/core';
import { createOfflineEchoMapClient } from '@echomap/client';

describe('Domain Services (Offline End-to-End)', () => {
  it('enforces category rules and auto-quarantines a voicenote after 3 distinct reports', async () => {
    const client = createOfflineEchoMapClient();

    const badPromo = await client.dropVoiceNote({
      authorId: 'u_biz' as UserId,
      title: 'Missing Business Name',
      category: 'PROMOTIONS',
      coordinates: { lat: 53.4722, lng: -2.2986 },
      radiusMetres: 100,
      mimeType: 'audio/wav',
      audioBytes: new Uint8Array([1, 2, 3, 4]),
      durationSeconds: 10,
    });
    expect(badPromo.ok).toBe(false);

    const dropped = await client.dropVoiceNote({
      authorId: 'u_1' as UserId,
      title: 'Quick Park Chat',
      category: 'CHIT_CHAT',
      coordinates: { lat: 53.4722, lng: -2.2986 },
      radiusMetres: 100,
      mimeType: 'audio/wav',
      audioBytes: new Uint8Array([1, 2, 3, 4]),
      durationSeconds: 10,
    });
    expect(dropped.ok).toBe(true);
    if (!dropped.ok) return;

    await client.reportVoiceNote(dropped.value.id, 'u_2' as UserId, 'SPAM');
    await client.reportVoiceNote(dropped.value.id, 'u_3' as UserId, 'SPAM');
    await client.reportVoiceNote(dropped.value.id, 'u_4' as UserId, 'SPAM');

    const nearby = await client.discoverNearby({ lat: 53.4722, lng: -2.2986 });
    expect(nearby).toHaveLength(0);
  });

  it('matches anonymous abroad drops strictly across different countries and supports replies', async () => {
    const client = createOfflineEchoMapClient();
    const sent = await client.sendAbroadVoicenote(
      'u_uk' as UserId, 'GB' as CountryCode, 'STORIES', new Uint8Array([5, 6, 7]), 12
    );
    expect(sent.ok).toBe(true);

    const domestic = await client.receiveAbroadVoicenote('u_uk2' as UserId, 'GB' as CountryCode);
    expect(domestic.ok).toBe(false);

    const received = await client.receiveAbroadVoicenote('u_jp' as UserId, 'JP' as CountryCode);
    expect(received.ok).toBe(true);
    if (!received.ok) return;

    const reply = await client.replyToAbroadVoicenote(received.value.id, 'u_jp' as UserId, new Uint8Array([8, 9]), 8);
    expect(reply.ok).toBe(true);
    if (reply.ok) expect(reply.value.status).toBe('REPLIED');
  });
});
