import type {
  AbroadDropId, AbroadVoicenote, AudioBlobId, AudioQuest, Coordinates,
  CountryCode, Geohash, IsoTimestamp, ModerationReport, NearbyVoiceNote,
  NoteId, PsaUrgency, QuestId, QuestProgress, ReportReason, Result,
  UserId, VoiceCategory, VoiceNote,
} from '@echomap/core';

export interface IClock {
  now(): IsoTimestamp;
}

export interface IIdGenerator {
  nextId(prefix: string): string;
}

export interface IGeoEngine {
  isValid(coords: Coordinates): boolean;
  distanceMetres(a: Coordinates, b: Coordinates): number;
  bearingDegrees(from: Coordinates, to: Coordinates): number;
  cardinalDirection(bearingDegrees: number): string;
  isWithinRadius(userCoords: Coordinates, targetCoords: Coordinates, radiusMetres: number): boolean;
  encodeGeohash(coords: Coordinates, precision?: number): Geohash;
}

export interface StoredAudio {
  readonly id: AudioBlobId;
  readonly mimeType: string;
  readonly bytes: Uint8Array;
  readonly durationSeconds: number;
}

export interface IAudioVault {
  put(mimeType: string, bytes: Uint8Array, durationSeconds: number): Promise<StoredAudio>;
  get(id: AudioBlobId): Promise<StoredAudio | null>;
}

export interface ILocationProvider {
  getCurrentPosition(): Promise<Coordinates>;
  watchPosition(listener: (coords: Coordinates) => void): () => void;
}

export interface ICategoryPolicy {
  readonly category: VoiceCategory;
  readonly minRadiusMetres: number;
  readonly maxRadiusMetres: number;
  readonly defaultTtlHours: number | null;
  validate(input: DropVoiceNoteInput): Result<void>;
}

export interface DropVoiceNoteInput {
  readonly authorId: UserId;
  readonly title: string;
  readonly category: VoiceCategory;
  readonly coordinates: Coordinates;
  readonly radiusMetres: number;
  readonly mimeType: string;
  readonly audioBytes: Uint8Array;
  readonly durationSeconds: number;
  readonly transcript?: string;
  readonly urgency?: PsaUrgency;
  readonly businessName?: string;
  readonly voucherCode?: string;
}

export interface IEchoMapClient {
  dropVoiceNote(input: DropVoiceNoteInput): Promise<Result<VoiceNote>>;
  discoverNearby(coords: Coordinates, category?: VoiceCategory): Promise<readonly NearbyVoiceNote[]>;
  getAudio(blobId: AudioBlobId): Promise<StoredAudio | null>;
  listQuests(): Promise<readonly AudioQuest[]>;
  getQuestProgress(questId: QuestId, userId: UserId): Promise<QuestProgress | null>;
  checkInQuestStop(questId: QuestId, userId: UserId, coords: Coordinates, riddleAnswer?: string): Promise<Result<QuestProgress>>;
  sendAbroadVoicenote(
    senderId: UserId,
    senderCountry: CountryCode,
    category: VoiceCategory,
    audioBytes: Uint8Array,
    durationSeconds: number,
    targetCountry?: CountryCode,
    promptUsed?: string
  ): Promise<Result<AbroadVoicenote>>;
  receiveAbroadVoicenote(recipientId: UserId, recipientCountry: CountryCode): Promise<Result<AbroadVoicenote>>;
  replyToAbroadVoicenote(dropId: AbroadDropId, recipientId: UserId, audioBytes: Uint8Array, durationSeconds: number): Promise<Result<AbroadVoicenote>>;
  listUserAbroadDrops(userId: UserId): Promise<readonly AbroadVoicenote[]>;
  reportVoiceNote(noteId: NoteId, reporterId: UserId, reason: ReportReason, details?: string): Promise<Result<ModerationReport>>;
}
