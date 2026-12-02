import React, { useCallback, useEffect, useState } from 'react';
import {
  VOICE_CATEGORY_LABELS,
  type AbroadVoicenote, type AudioQuest, type Coordinates, type CountryCode,
  type NearbyVoiceNote, type QuestProgress, type UserId, type VoiceCategory,
} from '@echomap/core';
import type { IEchoMapClient, ILocationProvider } from '@echomap/ports';
import { SyntheticOfflineRecorder } from '@echomap/audio-engine';
import {
  AbroadDropPanel, DropVoiceNoteForm, OfflineWalkControls, QuestProgressBar, VoiceNoteCard,
  type DropFormSubmission,
} from '@echomap/ui-components';

type Tab = 'DISCOVER' | 'DROP' | 'QUESTS' | 'ABROAD';

export interface AppProps {
  readonly client: IEchoMapClient;
  readonly location: ILocationProvider;
  readonly onSimulateWalk: (next: Coordinates) => void;
  readonly onWalkRouteStep: () => void;
  readonly onSeedDemo: () => Promise<void>;
}

const recorder = new SyntheticOfflineRecorder();

export const App: React.FC<AppProps> = ({
  client, location, onSimulateWalk, onWalkRouteStep, onSeedDemo,
}) => {
  const [tab, setTab] = useState<Tab>('DISCOVER');
  const [coords, setCoords] = useState<Coordinates>({ lat: 53.4722, lng: -2.2986 });
  const [country, setCountry] = useState<CountryCode>('GB' as CountryCode);
  const [category, setCategory] = useState<VoiceCategory | 'ALL'>('ALL');
  const [nearby, setNearby] = useState<readonly NearbyVoiceNote[]>([]);
  const [quests, setQuests] = useState<readonly AudioQuest[]>([]);
  const [questProgress, setQuestProgress] = useState<Record<string, QuestProgress | null>>({});
  const [abroadDrops, setAbroadDrops] = useState<readonly AbroadVoicenote[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const activeUserId = (`usr_${country.toLowerCase()}_walker`) as UserId;

  const refreshAll = useCallback(async () => {
    const [foundNotes, foundQuests, foundAbroad] = await Promise.all([
      client.discoverNearby(coords, category === 'ALL' ? undefined : category),
      client.listQuests(),
      client.listUserAbroadDrops(activeUserId),
    ]);
    setNearby(foundNotes);
    setQuests(foundQuests);
    setAbroadDrops(foundAbroad);

    const progressEntries = await Promise.all(
      foundQuests.map(async (q) => [q.id, await client.getQuestProgress(q.id, activeUserId)] as const)
    );
    setQuestProgress(Object.fromEntries(progressEntries));
  }, [client, coords, category, activeUserId]);

  useEffect(() => location.watchPosition(setCoords), [location]);
  useEffect(() => { void refreshAll(); }, [refreshAll]);

  const handlePlay = async (item: NearbyVoiceNote) => {
    const stored = await client.getAudio(item.note.audioBlobId);
    if (!stored) return;
    const url = URL.createObjectURL(new Blob([stored.bytes], { type: stored.mimeType }));
    const audio = new Audio(url);
    audio.onended = () => URL.revokeObjectURL(url);
    void audio.play().catch(() => setStatusMessage(`Loaded "${item.note.title}" (${stored.durationSeconds}s offline audio).`));
  };

  const handleDropSubmit = async (data: DropFormSubmission) => {
    const clip = recorder.createPlayableWavClip(data.category, 2);
    const res = await client.dropVoiceNote({
      authorId: activeUserId,
      coordinates: coords,
      mimeType: clip.mimeType,
      audioBytes: clip.bytes,
      durationSeconds: clip.durationSeconds,
      ...data,
    });
    setStatusMessage(res.ok ? `Dropped "${res.value.title}" at your current coordinates.` : res.error.message);
    if (res.ok) setTab('DISCOVER');
    await refreshAll();
  };

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 920, margin: '1.5rem auto', padding: '0 1rem' }}>
      <h1>EchoMap — Location Voicenotes, Audio Quests &amp; Abroad Drops</h1>
      <p style={{ fontSize: 13, color: '#52525b' }}>
        Position: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)} · Active Persona: {activeUserId} ({country})
      </p>

      <OfflineWalkControls
        current={coords}
        activeCountry={country}
        onStep={onSimulateWalk}
        onWalkRouteStep={onWalkRouteStep}
        onChangeCountry={setCountry}
        onSeedDemo={async () => { await onSeedDemo(); setStatusMessage('Seeded demo Salford Quays world.'); await refreshAll(); }}
      />

      <nav style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {(['DISCOVER', 'DROP', 'QUESTS', 'ABROAD'] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} style={{ fontWeight: tab === t ? 700 : 400 }}>
            {t}
          </button>
        ))}
      </nav>

      {statusMessage && <p role="status" style={{ padding: 8, background: '#f4f4f5', borderRadius: 6 }}>{statusMessage}</p>}

      {tab === 'DISCOVER' && (
        <section>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button type="button" onClick={() => setCategory('ALL')}>All</button>
            {(Object.keys(VOICE_CATEGORY_LABELS) as VoiceCategory[]).map((cat) => (
              <button key={cat} type="button" onClick={() => setCategory(cat)}>{VOICE_CATEGORY_LABELS[cat]}</button>
            ))}
          </div>
          {nearby.length === 0 ? (
            <p>No voicenotes in range. Click "Seed Demo City" above to populate Salford Quays instantly.</p>
          ) : (
            nearby.map((item) => (
              <VoiceNoteCard
                key={item.note.id}
                item={item}
                onPlay={handlePlay}
                onReport={async (n) => {
                  const res = await client.reportVoiceNote(n.note.id, activeUserId, 'SPAM');
                  setStatusMessage(res.ok ? 'Reported voicenote.' : res.error.message);
                  await refreshAll();
                }}
              />
            ))
          )}
        </section>
      )}

      {tab === 'DROP' && <DropVoiceNoteForm onSubmit={handleDropSubmit} />}

      {tab === 'QUESTS' && (
        <section>
          {quests.length === 0 ? (
            <p>No published quests yet. Click "Seed Demo City" to load the Salford Quays Dockside Trail.</p>
          ) : (
            quests.map((q) => (
              <QuestProgressBar
                key={q.id}
                quest={q}
                progress={questProgress[q.id]}
                onCheckIn={async (quest) => {
                  const res = await client.checkInQuestStop(quest.id, activeUserId, coords);
                  setStatusMessage(res.ok ? 'Quest stop unlocked!' : res.error.message);
                  await refreshAll();
                }}
              />
            ))
          )}
        </section>
      )}

      {tab === 'ABROAD' && (
        <AbroadDropPanel
          activeCountry={country}
          drops={abroadDrops}
          onSendAbroad={async () => {
            const clip = recorder.createPlayableWavClip('CHIT_CHAT', 2);
            const res = await client.sendAbroadVoicenote(activeUserId, country, 'CHIT_CHAT', clip.bytes, clip.durationSeconds);
            setStatusMessage(res.ok ? 'Sent anonymous voicenote abroad!' : res.error.message);
            await refreshAll();
          }}
          onCatchAbroad={async () => {
            const res = await client.receiveAbroadVoicenote(activeUserId, country);
            setStatusMessage(res.ok ? `Caught an anonymous voicenote from ${res.value.senderCountry}!` : res.error.message);
            await refreshAll();
          }}
          onReply={async (drop) => {
            const clip = recorder.createPlayableWavClip('CHIT_CHAT', 2);
            const res = await client.replyToAbroadVoicenote(drop.id, activeUserId, clip.bytes, clip.durationSeconds);
            setStatusMessage(res.ok ? 'Sent anonymous voice reply!' : res.error.message);
            await refreshAll();
          }}
        />
      )}
    </main>
  );
};
