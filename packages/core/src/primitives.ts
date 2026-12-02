declare const brand: unique symbol;
export type Brand<T, Name extends string> = T & { readonly [brand]: Name };

export type UserId = Brand<string, 'UserId'>;
export type NoteId = Brand<string, 'NoteId'>;
export type AudioBlobId = Brand<string, 'AudioBlobId'>;
export type QuestId = Brand<string, 'QuestId'>;
export type QuestStopId = Brand<string, 'QuestStopId'>;
export type AbroadDropId = Brand<string, 'AbroadDropId'>;
export type ReportId = Brand<string, 'ReportId'>;
export type IsoTimestamp = Brand<string, 'IsoTimestamp'>;
export type CountryCode = Brand<string, 'CountryCode'>;
export type Geohash = Brand<string, 'Geohash'>;

export type VoiceCategory = 'CHIT_CHAT' | 'PSA' | 'STORIES' | 'PROMOTIONS';

export const VOICE_CATEGORIES: readonly VoiceCategory[] = [
  'CHIT_CHAT',
  'PSA',
  'STORIES',
  'PROMOTIONS',
];

export const VOICE_CATEGORY_LABELS: Readonly<Record<VoiceCategory, string>> = {
  CHIT_CHAT: 'Just Chit-Chat',
  PSA: 'PSA',
  STORIES: 'Stories',
  PROMOTIONS: 'Promotions',
};

export interface Coordinates {
  readonly lat: number;
  readonly lng: number;
}

export type PsaUrgency = 'INFO' | 'ADVISORY' | 'URGENT';
export type UserRole = 'USER' | 'VERIFIED_BUSINESS' | 'MODERATOR';
