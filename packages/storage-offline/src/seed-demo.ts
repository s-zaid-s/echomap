import type { AudioQuest, CountryCode, IsoTimestamp, QuestId, QuestStopId, UserId } from '@echomap/core';
import type { IAudioVault, IEchoMapClient, IRepositoryRegistry } from '@echomap/ports';
import { SyntheticOfflineRecorder } from '@echomap/audio-engine';

/** Seeds an instant offline world across all 4 categories, a 2-stop quest, and an abroad drop. */
export async function seedOfflineDemoWorld(
  client: IEchoMapClient,
  repos: IRepositoryRegistry,
  audioVault: IAudioVault
): Promise<void> {
  const recorder = new SyntheticOfflineRecorder();
  const demoNotes = [
    {
      title: 'Canal Footbridge Coffee Chat',
      category: 'CHIT_CHAT' as const,
      coordinates: { lat: 53.4722, lng: -2.2986 },
      radiusMetres: 80,
      transcript: 'Lovely sunny morning by the water — swans are right beside the footbridge today!',
    },
    {
      title: 'Towpath Wet Paint Advisory',
      category: 'PSA' as const,
      coordinates: { lat: 53.4721, lng: -2.2984 },
      radiusMetres: 200,
      urgency: 'ADVISORY' as const,
      transcript: 'Heads up walkers: railings along the north edge are freshly painted until 4pm.',
    },
    {
      title: '1894 Manchester Ship Canal Opening Story',
      category: 'STORIES' as const,
      coordinates: { lat: 53.4723, lng: -2.2985 },
      radiusMetres: 150,
      transcript: 'Stand facing the dock basin and picture cargo steamers arriving here over a century ago.',
    },
    {
      title: 'Quayside Roasters — 15% Off Flat Whites',
      category: 'PROMOTIONS' as const,
      coordinates: { lat: 53.4720, lng: -2.2987 },
      radiusMetres: 120,
      businessName: 'Quayside Roasters',
      voucherCode: 'ECHO15',
      transcript: 'Pop in before 2pm and mention ECHO15 for 15% off any coffee.',
    },
  ];

  for (const item of demoNotes) {
    const wav = recorder.createPlayableWavClip(item.category, 2);
    await client.dropVoiceNote({
      authorId: 'usr_demo_guide' as UserId,
      mimeType: wav.mimeType,
      audioBytes: wav.bytes,
      durationSeconds: wav.durationSeconds,
      ...item,
    });
  }

  const stop1Wav = recorder.createPlayableWavClip('STORIES', 2);
  const stop2Wav = recorder.createPlayableWavClip('STORIES', 2);
  const [aud1, aud2] = await Promise.all([
    audioVault.put(stop1Wav.mimeType, stop1Wav.bytes, stop1Wav.durationSeconds),
    audioVault.put(stop2Wav.mimeType, stop2Wav.bytes, stop2Wav.durationSeconds),
  ]);

  const demoQuest: AudioQuest = {
    id: 'quest_salford_mystery' as QuestId,
    creatorId: 'usr_demo_guide' as UserId,
    title: 'Salford Quays Dockside Trail',
    summary: 'Walk from the footbridge to the theatre plaza unlocking hidden waterfront stories.',
    theme: 'History',
    sequential: true,
    published: true,
    createdAt: '2026-01-01T09:00:00.000Z' as IsoTimestamp,
    stops: [
      {
        id: 'stop_bridge' as QuestStopId,
        orderIndex: 0,
        title: 'The MediaCity Footbridge',
        clueText: 'Begin on the pedestrian footbridge looking across the water.',
        coordinates: { lat: 53.4722, lng: -2.2986 },
        unlockRadiusMetres: 60,
        audioBlobId: aud1.id,
      },
      {
        id: 'stop_plaza' as QuestStopId,
        orderIndex: 1,
        title: 'The Lowry Plaza',
        clueText: 'Walk south-east towards the steel-clad arts centre plaza.',
        coordinates: { lat: 53.4706, lng: -2.2960 },
        unlockRadiusMetres: 60,
        audioBlobId: aud2.id,
      },
    ],
  };
  await repos.quests.save(demoQuest);

  const abroadClip = recorder.createPlayableWavClip('STORIES', 2);
  await client.sendAbroadVoicenote(
    'usr_kyoto_stranger' as UserId,
    'JP' as CountryCode,
    'STORIES',
    abroadClip.bytes,
    abroadClip.durationSeconds,
    undefined,
    'Describe the sounds outside your window right now.'
  );
}
