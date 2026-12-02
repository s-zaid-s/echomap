import type {
  AbroadDropId, AbroadVoicenote, AudioQuest, CountryCode, ModerationReport,
  NoteId, QuestId, QuestProgress, UserId, VoiceCategory, VoiceNote,
} from '@echomap/core';

export interface IVoiceNoteRepository {
  findById(id: NoteId): Promise<VoiceNote | null>;
  listActive(category?: VoiceCategory): Promise<readonly VoiceNote[]>;
  save(note: VoiceNote): Promise<void>;
}

export interface IQuestRepository {
  findById(id: QuestId): Promise<AudioQuest | null>;
  listPublished(): Promise<readonly AudioQuest[]>;
  save(quest: AudioQuest): Promise<void>;
}

export interface IQuestProgressRepository {
  find(questId: QuestId, userId: UserId): Promise<QuestProgress | null>;
  save(progress: QuestProgress): Promise<void>;
}

export interface IAbroadDropRepository {
  findById(id: AbroadDropId): Promise<AbroadVoicenote | null>;
  listDriftingForCountry(excludeCountry: CountryCode, recipientCountry: CountryCode): Promise<readonly AbroadVoicenote[]>;
  listByUser(userId: UserId): Promise<readonly AbroadVoicenote[]>;
  save(drop: AbroadVoicenote): Promise<void>;
}

export interface IModerationRepository {
  listByNote(noteId: NoteId): Promise<readonly ModerationReport[]>;
  save(report: ModerationReport): Promise<void>;
}

export interface IRepositoryRegistry {
  readonly voiceNotes: IVoiceNoteRepository;
  readonly quests: IQuestRepository;
  readonly questProgress: IQuestProgressRepository;
  readonly abroadDrops: IAbroadDropRepository;
  readonly moderation: IModerationRepository;
}
