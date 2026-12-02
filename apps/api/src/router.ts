import type {
  AbroadDropId, AudioBlobId, Coordinates, CountryCode, DomainError,
  NoteId, QuestId, ReportReason, Result, UserId, VoiceCategory,
} from '@echomap/core';
import type { DropVoiceNoteInput, IEchoMapClient } from '@echomap/ports';

export interface ApiRequest {
  readonly method: string;
  readonly url: string;
  readonly body?: unknown;
}

export interface ApiResponse {
  readonly status: number;
  readonly body: unknown;
}

function errorStatus(error: DomainError): number {
  switch (error.code) {
    case 'VALIDATION_ERROR': return 400;
    case 'UNAUTHORIZED': return 401;
    case 'NOT_FOUND': return 404;
    case 'CONFLICT': return 409;
    case 'OUT_OF_RANGE': return 422;
    case 'RATE_LIMITED': return 429;
    default: return 500;
  }
}

function respond<T>(result: Result<T>, okStatus = 200): ApiResponse {
  if (result.ok) return { status: okStatus, body: result.value };
  return {
    status: errorStatus(result.error),
    body: { error: { code: result.error.code, message: result.error.message } },
  };
}

/** Pure in-process REST router: runs over HTTP in production and 100% offline in tests. */
export function createApiRouter(client: IEchoMapClient) {
  return async function handle(req: ApiRequest): Promise<ApiResponse> {
    const parsed = new URL(req.url, 'http://localhost');
    const path = parsed.pathname;

    if (req.method === 'GET' && path === '/api/v1/health') {
      return { status: 200, body: { status: 'ok', service: 'echomap-api' } };
    }

    if (req.method === 'POST' && path === '/api/v1/voicenotes') {
      const payload = req.body as Omit<DropVoiceNoteInput, 'audioBytes'> & { audioBytes: number[] };
      const result = await client.dropVoiceNote({ ...payload, audioBytes: new Uint8Array(payload.audioBytes ?? []) });
      return respond(result, 201);
    }

    if (req.method === 'GET' && path === '/api/v1/voicenotes/nearby') {
      const lat = Number(parsed.searchParams.get('lat'));
      const lng = Number(parsed.searchParams.get('lng'));
      const category = (parsed.searchParams.get('category') ?? undefined) as VoiceCategory | undefined;
      return { status: 200, body: { items: await client.discoverNearby({ lat, lng }, category) } };
    }

    const reportMatch = path.match(/^\/api\/v1\/voicenotes\/([^/]+)\/report$/);
    if (req.method === 'POST' && reportMatch) {
      const b = req.body as { reporterId: UserId; reason: ReportReason; details?: string };
      return respond(await client.reportVoiceNote(reportMatch[1] as NoteId, b.reporterId, b.reason, b.details), 201);
    }

    const audioMatch = path.match(/^\/api\/v1\/audio\/([^/]+)$/);
    if (req.method === 'GET' && audioMatch) {
      const audio = await client.getAudio(audioMatch[1] as AudioBlobId);
      if (!audio) return { status: 404, body: { error: { code: 'NOT_FOUND', message: 'Audio not found.' } } };
      return { status: 200, body: { ...audio, bytes: Array.from(audio.bytes) } };
    }

    if (req.method === 'GET' && path === '/api/v1/quests') {
      return { status: 200, body: { quests: await client.listQuests() } };
    }

    const progressMatch = path.match(/^\/api\/v1\/quests\/([^/]+)\/progress$/);
    if (req.method === 'GET' && progressMatch) {
      const userId = parsed.searchParams.get('userId') as UserId;
      return { status: 200, body: { progress: await client.getQuestProgress(progressMatch[1] as QuestId, userId) } };
    }

    const checkinMatch = path.match(/^\/api\/v1\/quests\/([^/]+)\/checkin$/);
    if (req.method === 'POST' && checkinMatch) {
      const b = req.body as { userId: UserId; coords: Coordinates; riddleAnswer?: string };
      return respond(await client.checkInQuestStop(checkinMatch[1] as QuestId, b.userId, b.coords, b.riddleAnswer));
    }

    if (req.method === 'POST' && path === '/api/v1/abroad/send') {
      const b = req.body as {
        senderId: UserId; senderCountry: CountryCode; category: VoiceCategory;
        audioBytes: number[]; durationSeconds: number; targetCountry?: CountryCode; promptUsed?: string;
      };
      return respond(
        await client.sendAbroadVoicenote(b.senderId, b.senderCountry, b.category, new Uint8Array(b.audioBytes), b.durationSeconds, b.targetCountry, b.promptUsed),
        201
      );
    }

    if (req.method === 'POST' && path === '/api/v1/abroad/receive') {
      const b = req.body as { recipientId: UserId; recipientCountry: CountryCode };
      return respond(await client.receiveAbroadVoicenote(b.recipientId, b.recipientCountry));
    }

    const replyMatch = path.match(/^\/api\/v1\/abroad\/([^/]+)\/reply$/);
    if (req.method === 'POST' && replyMatch) {
      const b = req.body as { recipientId: UserId; audioBytes: number[]; durationSeconds: number };
      return respond(await client.replyToAbroadVoicenote(replyMatch[1] as AbroadDropId, b.recipientId, new Uint8Array(b.audioBytes), b.durationSeconds));
    }

    if (req.method === 'GET' && path === '/api/v1/abroad') {
      const userId = parsed.searchParams.get('userId') as UserId;
      return { status: 200, body: { drops: await client.listUserAbroadDrops(userId) } };
    }

    return { status: 404, body: { error: { code: 'NOT_FOUND', message: 'Route not found.' } } };
  };
}
