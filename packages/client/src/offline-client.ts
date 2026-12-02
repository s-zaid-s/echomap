import type { IsoTimestamp } from '@echomap/core';
import type { IAudioVault, IClock, IEchoMapClient, IIdGenerator, IRepositoryRegistry } from '@echomap/ports';
import { HaversineGeoEngine } from '@echomap/geo-engine';
import { QuestProgressEvaluator } from '@echomap/quest-engine';
import { createInMemoryRepositories, InMemoryAudioVault } from '@echomap/storage-offline';
import {
  AbroadDropService, ModerationService, QuestService, SynchronousEventBus, VoiceNoteService,
} from '@echomap/domain-services';

export interface OfflineClientConfig {
  readonly clock?: IClock;
  readonly ids?: IIdGenerator;
  readonly repositories?: IRepositoryRegistry;
  readonly audioVault?: IAudioVault;
}

export interface OfflineEchoMapBundle {
  readonly client: IEchoMapClient;
  readonly repositories: IRepositoryRegistry;
  readonly audioVault: IAudioVault;
}

export function createOfflineEchoMapBundle(config: OfflineClientConfig = {}): OfflineEchoMapBundle {
  let seq = 0;
  const clock: IClock = config.clock ?? { now: () => new Date().toISOString() as IsoTimestamp };
  const ids: IIdGenerator = config.ids ?? { nextId: (prefix) => `${prefix}_${++seq}` };
  const repositories = config.repositories ?? createInMemoryRepositories();
  const audioVault = config.audioVault ?? new InMemoryAudioVault(ids);
  const geo = new HaversineGeoEngine();
  const events = new SynchronousEventBus();

  const voiceNotes = new VoiceNoteService(repositories.voiceNotes, audioVault, geo, clock, ids, events);
  const quests = new QuestService(repositories.quests, repositories.questProgress, new QuestProgressEvaluator(geo), clock, events);
  const abroad = new AbroadDropService(repositories.abroadDrops, audioVault, clock, ids, events);
  const moderation = new ModerationService(repositories.voiceNotes, repositories.moderation, clock, ids, events);

  const client: IEchoMapClient = {
    dropVoiceNote: (input) => voiceNotes.drop(input),
    discoverNearby: (coords, category) => voiceNotes.discoverNearby(coords, category),
    getAudio: (blobId) => audioVault.get(blobId),
    listQuests: () => quests.listQuests(),
    getQuestProgress: (qId, uId) => quests.getProgress(qId, uId),
    checkInQuestStop: (qId, uId, coords, answer) => quests.checkIn(qId, uId, coords, answer),
    sendAbroadVoicenote: (sId, sC, cat, bytes, dur, tC, prompt) => abroad.sendAbroad(sId, sC, cat, bytes, dur, tC, prompt),
    receiveAbroadVoicenote: (rId, rC) => abroad.receiveFromAbroad(rId, rC),
    replyToAbroadVoicenote: (dId, rId, bytes, dur) => abroad.reply(dId, rId, bytes, dur),
    listUserAbroadDrops: (uId) => abroad.listForUser(uId),
    reportVoiceNote: (nId, rId, reason, details) => moderation.reportVoiceNote(nId, rId, reason, details),
  };

  return { client, repositories, audioVault };
}

export function createOfflineEchoMapClient(config: OfflineClientConfig = {}): IEchoMapClient {
  return createOfflineEchoMapBundle(config).client;
}
