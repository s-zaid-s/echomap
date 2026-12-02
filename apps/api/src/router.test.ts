import { describe, expect, it } from 'vitest';
import type { CountryCode, UserId } from '@echomap/core';
import { createOfflineEchoMapClient, EchoMapHttpClient, type HttpResponse } from '@echomap/client';
import { createApiRouter } from './router.js';

describe('Full-Stack Offline HTTP Contract (EchoMapHttpClient -> createApiRouter)', () => {
  it('round-trips voicenotes, audio retrieval, and abroad drops in-process with zero sockets', async () => {
    const router = createApiRouter(createOfflineEchoMapClient());
    const httpClient = new EchoMapHttpClient({
      request: async <T>(method: 'GET' | 'POST', path: string, body?: unknown) =>
        (await router({ method, url: path, body })) as HttpResponse<T>,
    });

    const dropped = await httpClient.dropVoiceNote({
      authorId: 'usr_1' as UserId,
      title: 'Canal Towpath Story',
      category: 'STORIES',
      coordinates: { lat: 53.4722, lng: -2.2986 },
      radiusMetres: 100,
      mimeType: 'audio/wav',
      audioBytes: new Uint8Array([10, 20, 30, 40]),
      durationSeconds: 18,
    });
    expect(dropped.ok).toBe(true);
    if (!dropped.ok) return;

    const nearby = await httpClient.discoverNearby({ lat: 53.4723, lng: -2.2986 }, 'STORIES');
    expect(nearby).toHaveLength(1);

    const audio = await httpClient.getAudio(dropped.value.audioBlobId);
    expect(audio?.bytes.byteLength).toBe(4);

    const sent = await httpClient.sendAbroadVoicenote(
      'usr_gb' as UserId, 'GB' as CountryCode, 'CHIT_CHAT', new Uint8Array([1, 2, 3]), 9
    );
    expect(sent.ok).toBe(true);
    const caught = await httpClient.receiveAbroadVoicenote('usr_fr' as UserId, 'FR' as CountryCode);
    expect(caught.ok).toBe(true);
  });
});
