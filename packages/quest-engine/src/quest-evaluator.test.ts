import { describe, expect, it } from 'vitest';
import type { AudioBlobId, AudioQuest, IsoTimestamp, QuestId, QuestStopId, UserId } from '@echomap/core';
import { HaversineGeoEngine } from '@echomap/geo-engine';
import { computeProximityRadar } from './proximity-radar.js';
import { QuestProgressEvaluator } from './quest-evaluator.js';

describe('Quest Engine', () => {
  const geo = new HaversineGeoEngine();
  const evaluator = new QuestProgressEvaluator(geo);
  const quest: AudioQuest = {
    id: 'q_1' as QuestId,
    creatorId: 'usr_1' as UserId,
    title: 'Quays Mystery Walk',
    summary: 'Follow two audio clues along the dock.',
    theme: 'Mystery',
    sequential: true,
    published: true,
    createdAt: '2026-01-01T00:00:00.000Z' as IsoTimestamp,
    stops: [
      {
        id: 's_1' as QuestStopId, orderIndex: 0, title: 'Footbridge', clueText: 'Cross the water',
        coordinates: { lat: 53.4722, lng: -2.2986 }, unlockRadiusMetres: 40, audioBlobId: 'aud_1' as AudioBlobId,
      },
      {
        id: 's_2' as QuestStopId, orderIndex: 1, title: 'Theatre Plaza', clueText: 'Name the famous painter',
        coordinates: { lat: 53.4706, lng: -2.2960 }, unlockRadiusMetres: 40, audioBlobId: 'aud_2' as AudioBlobId,
        riddlePrompt: 'Who is the gallery named after?', riddleAnswerNormalized: 'lowry',
      },
    ],
  };

  it('enforces stop order, riddle answers, and Hotter/Colder radar', () => {
    const emptyProgress = { questId: quest.id, userId: 'usr_2' as UserId, unlockedStopIds: [] };
    expect(evaluator.findUnlockableStop(quest, emptyProgress, { lat: 53.4706, lng: -2.2960 })).toBeNull();
    expect(evaluator.findUnlockableStop(quest, emptyProgress, { lat: 53.4722, lng: -2.2986 })?.id).toBe('s_1');

    const afterFirst = { ...emptyProgress, unlockedStopIds: ['s_1' as QuestStopId] };
    expect(evaluator.findUnlockableStop(quest, afterFirst, { lat: 53.4706, lng: -2.2960 }, 'wrong')).toBeNull();
    expect(evaluator.findUnlockableStop(quest, afterFirst, { lat: 53.4706, lng: -2.2960 }, 'Lowry!')?.id).toBe('s_2');

    const radar = computeProximityRadar(geo, { lat: 53.4722, lng: -2.2986 }, quest.stops[1]!);
    expect(radar.temperature).toBe('COOL');
  });
});
