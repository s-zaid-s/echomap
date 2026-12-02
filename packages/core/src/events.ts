import type { AbroadDropId, IsoTimestamp, NoteId, QuestId, QuestStopId, ReportId, UserId } from './primitives.js';

export type DomainEvent =
  | { type: 'VoiceNoteDropped'; noteId: NoteId; authorId: UserId; at: IsoTimestamp }
  | { type: 'VoiceNoteQuarantined'; noteId: NoteId; reportCount: number; at: IsoTimestamp }
  | { type: 'VoiceNoteReported'; reportId: ReportId; noteId: NoteId; reporterId: UserId; at: IsoTimestamp }
  | { type: 'QuestCreated'; questId: QuestId; creatorId: UserId; at: IsoTimestamp }
  | { type: 'QuestStopUnlocked'; questId: QuestId; stopId: QuestStopId; userId: UserId; at: IsoTimestamp }
  | { type: 'QuestCompleted'; questId: QuestId; userId: UserId; at: IsoTimestamp }
  | { type: 'AbroadDropSent'; dropId: AbroadDropId; senderId: UserId; at: IsoTimestamp }
  | { type: 'AbroadDropDelivered'; dropId: AbroadDropId; recipientId: UserId; at: IsoTimestamp }
  | { type: 'AbroadDropReplied'; dropId: AbroadDropId; recipientId: UserId; at: IsoTimestamp };

export type DomainEventListener = (event: DomainEvent) => void;

export interface IEventBus {
  publish(event: DomainEvent): void;
  subscribe(listener: DomainEventListener): () => void;
}
