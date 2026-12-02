import type {
  AbroadDropId, AbroadVoicenote, AudioQuest, ModerationReport, NoteId,
  QuestId, QuestProgress, UserId, VoiceNote,
} from '@echomap/core';
import type { IRepositoryRegistry } from '@echomap/ports';

export function createInMemoryRepositories(): IRepositoryRegistry {
  const voiceNotes = new Map<NoteId, VoiceNote>();
  const quests = new Map<QuestId, AudioQuest>();
  const questProgress = new Map<string, QuestProgress>();
  const abroadDrops = new Map<AbroadDropId, AbroadVoicenote>();
  const reports: ModerationReport[] = [];

  const progressKey = (questId: QuestId, userId: UserId): string => `${questId}::${userId}`;

  return {
    voiceNotes: {
      findById: async (id) => voiceNotes.get(id) ?? null,
      listActive: async (category) =>
        [...voiceNotes.values()].filter(
          (n) => n.status === 'ACTIVE' && (!category ? true : n.category === category)
        ),
      save: async (note) => { voiceNotes.set(note.id, note); },
    },
    quests: {
      findById: async (id) => quests.get(id) ?? null,
      listPublished: async () => [...quests.values()].filter((q) => q.published),
      save: async (quest) => { quests.set(quest.id, quest); },
    },
    questProgress: {
      find: async (qId, uId) => questProgress.get(progressKey(qId, uId)) ?? null,
      save: async (p) => { questProgress.set(progressKey(p.questId, p.userId), p); },
    },
    abroadDrops: {
      findById: async (id) => abroadDrops.get(id) ?? null,
      listDriftingForCountry: async (excludeCountry, recipientCountry) =>
        [...abroadDrops.values()].filter(
          (d) =>
            d.status === 'DRIFTING' &&
            d.senderCountry !== excludeCountry &&
            (!d.targetCountry || d.targetCountry === recipientCountry)
        ),
      listByUser: async (userId) =>
        [...abroadDrops.values()].filter((d) => d.senderId === userId || d.recipientId === userId),
      save: async (drop) => { abroadDrops.set(drop.id, drop); },
    },
    moderation: {
      listByNote: async (noteId) => reports.filter((r) => r.noteId === noteId),
      save: async (report) => { reports.push(report); },
    },
  };
}
