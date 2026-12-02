import type {
  AbroadDropId, AudioBlobId, Coordinates, CountryCode, Geohash, IsoTimestamp,
  NoteId, PsaUrgency, QuestId, QuestStopId, ReportId, UserId, UserRole, VoiceCategory,
} from './primitives.js';

export interface UserProfile {
  readonly id: UserId;
  readonly displayName: string;
  readonly role: UserRole;
  readonly homeCountry: CountryCode;
  readonly createdAt: IsoTimestamp;
}

export type VoiceNoteStatus = 'ACTIVE' | 'EXPIRED' | 'QUARANTINED' | 'REMOVED';

export interface VoiceNote {
  readonly id: NoteId;
  readonly authorId: UserId;
  readonly title: string;
  readonly category: VoiceCategory;
  readonly coordinates: Coordinates;
  readonly geohash: Geohash;
  readonly radiusMetres: number;
  readonly audioBlobId: AudioBlobId;
  readonly durationSeconds: number;
  readonly waveformPeaks: readonly number[];
  readonly transcript?: string;
  readonly urgency?: PsaUrgency;
  readonly businessName?: string;
  readonly voucherCode?: string;
  readonly status: VoiceNoteStatus;
  readonly createdAt: IsoTimestamp;
  readonly expiresAt?: IsoTimestamp;
}

export interface NearbyVoiceNote {
  readonly note: VoiceNote;
  readonly distanceMetres: number;
  readonly bearingDegrees: number;
  readonly cardinalDirection: string;
}

export interface QuestStop {
  readonly id: QuestStopId;
  readonly orderIndex: number;
  readonly title: string;
  readonly clueText: string;
  readonly coordinates: Coordinates;
  readonly unlockRadiusMetres: number;
  readonly audioBlobId: AudioBlobId;
  readonly hideExactPin?: boolean;
  readonly riddlePrompt?: string;
  readonly riddleAnswerNormalized?: string;
}

export interface AudioQuest {
  readonly id: QuestId;
  readonly creatorId: UserId;
  readonly title: string;
  readonly summary: string;
  readonly theme: string;
  readonly sequential: boolean;
  readonly stops: readonly QuestStop[];
  readonly published: boolean;
  readonly createdAt: IsoTimestamp;
}

export interface QuestProgress {
  readonly questId: QuestId;
  readonly userId: UserId;
  readonly unlockedStopIds: readonly QuestStopId[];
  readonly startedAt?: IsoTimestamp;
  readonly completedAt?: IsoTimestamp;
}

export type AbroadDropStatus = 'DRIFTING' | 'DELIVERED' | 'REPLIED' | 'EXPIRED';

export interface AbroadVoicenote {
  readonly id: AbroadDropId;
  readonly senderId: UserId;
  readonly senderCountry: CountryCode;
  readonly targetCountry?: CountryCode;
  readonly recipientId?: UserId;
  readonly recipientCountry?: CountryCode;
  readonly category: VoiceCategory;
  readonly audioBlobId: AudioBlobId;
  readonly replyAudioBlobId?: AudioBlobId;
  readonly promptUsed?: string;
  readonly status: AbroadDropStatus;
  readonly createdAt: IsoTimestamp;
  readonly deliveredAt?: IsoTimestamp;
}

export type ReportReason = 'HARASSMENT' | 'SPAM' | 'UNSAFE_LOCATION' | 'MISLEADING_PROMO';

export interface ModerationReport {
  readonly id: ReportId;
  readonly noteId: NoteId;
  readonly reporterId: UserId;
  readonly reason: ReportReason;
  readonly details?: string;
  readonly createdAt: IsoTimestamp;
}
