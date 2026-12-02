import {
  DomainError, err, ok,
  type AbroadDropId, type AbroadVoicenote, type AudioBlobId, type AudioQuest,
  type Coordinates, type CountryCode, type ModerationReport, type NearbyVoiceNote,
  type NoteId, type QuestId, type QuestProgress, type ReportReason, type Result,
  type UserId, type VoiceCategory, type VoiceNote,
} from '@echomap/core';
import type { DropVoiceNoteInput, IEchoMapClient, StoredAudio } from '@echomap/ports';

export interface HttpResponse<T = unknown> {
  readonly status: number;
  readonly body: T;
}

export interface HttpTransport {
  request<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<HttpResponse<T>>;
}

interface ErrorEnvelope {
  readonly error?: { readonly code?: DomainError['code']; readonly message?: string };
}

function toResult<T>(res: HttpResponse<T | ErrorEnvelope>): Result<T> {
  if (res.status >= 200 && res.status < 300) return ok(res.body as T);
  const envelope = res.body as ErrorEnvelope;
  return err(new DomainError(envelope.error?.code ?? 'VALIDATION_ERROR', envelope.error?.message ?? 'Request failed.'));
}

/**
 * Full IEchoMapClient HTTP adapter: plugs into apps/api over fetch in production
 * OR directly into createApiRouter() in-process during offline tests.
 */
export class EchoMapHttpClient implements IEchoMapClient {
  public constructor(private readonly transport: HttpTransport) {}

  public async dropVoiceNote(input: DropVoiceNoteInput): Promise<Result<VoiceNote>> {
    const res = await this.transport.request<VoiceNote>('POST', '/api/v1/voicenotes', {
      ...input,
      audioBytes: Array.from(input.audioBytes),
    });
    return toResult(res);
  }

  public async discoverNearby(coords: Coordinates, category?: VoiceCategory): Promise<readonly NearbyVoiceNote[]> {
    const q = new URLSearchParams({ lat: String(coords.lat), lng: String(coords.lng) });
    if (category) q.set('category', category);
    const res = await this.transport.request<{ items: readonly NearbyVoiceNote[] }>('GET', `/api/v1/voicenotes/nearby?${q.toString()}`);
    return res.status === 200 ? res.body.items : [];
  }

  public async getAudio(blobId: AudioBlobId): Promise<StoredAudio | null> {
    const res = await this.transport.request<Omit<StoredAudio, 'bytes'> & { bytes: number[] }>('GET', `/api/v1/audio/${blobId}`);
    if (res.status !== 200) return null;
    return { ...res.body, bytes: new Uint8Array(res.body.bytes) };
  }

  public async listQuests(): Promise<readonly AudioQuest[]> {
    const res = await this.transport.request<{ quests: readonly AudioQuest[] }>('GET', '/api/v1/quests');
    return res.status === 200 ? res.body.quests : [];
  }

  public async getQuestProgress(questId: QuestId, userId: UserId): Promise<QuestProgress | null> {
    const res = await this.transport.request<{ progress: QuestProgress | null }>('GET', `/api/v1/quests/${questId}/progress?userId=${userId}`);
    return res.status === 200 ? res.body.progress : null;
  }

  public async checkInQuestStop(questId: QuestId, userId: UserId, coords: Coordinates, riddleAnswer?: string): Promise<Result<QuestProgress>> {
    const res = await this.transport.request<QuestProgress>('POST', `/api/v1/quests/${questId}/checkin`, { userId, coords, riddleAnswer });
    return toResult(res);
  }

  public async sendAbroadVoicenote(
    senderId: UserId, senderCountry: CountryCode, category: VoiceCategory,
    audioBytes: Uint8Array, durationSeconds: number, targetCountry?: CountryCode, promptUsed?: string
  ): Promise<Result<AbroadVoicenote>> {
    const res = await this.transport.request<AbroadVoicenote>('POST', '/api/v1/abroad/send', {
      senderId, senderCountry, category, audioBytes: Array.from(audioBytes), durationSeconds, targetCountry, promptUsed,
    });
    return toResult(res);
  }

  public async receiveAbroadVoicenote(recipientId: UserId, recipientCountry: CountryCode): Promise<Result<AbroadVoicenote>> {
    const res = await this.transport.request<AbroadVoicenote>('POST', '/api/v1/abroad/receive', { recipientId, recipientCountry });
    return toResult(res);
  }

  public async replyToAbroadVoicenote(dropId: AbroadDropId, recipientId: UserId, audioBytes: Uint8Array, durationSeconds: number): Promise<Result<AbroadVoicenote>> {
    const res = await this.transport.request<AbroadVoicenote>('POST', `/api/v1/abroad/${dropId}/reply`, {
      recipientId, audioBytes: Array.from(audioBytes), durationSeconds,
    });
    return toResult(res);
  }

  public async listUserAbroadDrops(userId: UserId): Promise<readonly AbroadVoicenote[]> {
    const res = await this.transport.request<{ drops: readonly AbroadVoicenote[] }>('GET', `/api/v1/abroad?userId=${userId}`);
    return res.status === 200 ? res.body.drops : [];
  }

  public async reportVoiceNote(noteId: NoteId, reporterId: UserId, reason: ReportReason, details?: string): Promise<Result<ModerationReport>> {
    const res = await this.transport.request<ModerationReport>('POST', `/api/v1/voicenotes/${noteId}/report`, { reporterId, reason, details });
    return toResult(res);
  }
}
