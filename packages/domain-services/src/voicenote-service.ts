import {
  DomainError, err, ok, sanitiseShortText, validateCoordinates,
  type Coordinates, type IEventBus, type IsoTimestamp, type NearbyVoiceNote,
  type NoteId, type Result, type VoiceCategory, type VoiceNote,
} from '@echomap/core';
import type {
  DropVoiceNoteInput, IAudioVault, ICategoryPolicy, IClock, IGeoEngine,
  IIdGenerator, IVoiceNoteRepository,
} from '@echomap/ports';
import { validateAudioClip } from '@echomap/audio-engine';
import { DEFAULT_CATEGORY_POLICIES } from './category-policy.js';

export class VoiceNoteService {
  public constructor(
    private readonly notes: IVoiceNoteRepository,
    private readonly audioVault: IAudioVault,
    private readonly geo: IGeoEngine,
    private readonly clock: IClock,
    private readonly ids: IIdGenerator,
    private readonly events: IEventBus,
    private readonly policies: Readonly<Record<VoiceCategory, ICategoryPolicy>> = DEFAULT_CATEGORY_POLICIES
  ) {}

  public async drop(input: DropVoiceNoteInput): Promise<Result<VoiceNote>> {
    const coordCheck = validateCoordinates(input.coordinates);
    if (!coordCheck.ok) return coordCheck;

    const titleCheck = sanitiseShortText(input.title, 'Title', 100);
    if (!titleCheck.ok) return titleCheck;

    const policy = this.policies[input.category];
    const policyCheck = policy.validate(input);
    if (!policyCheck.ok) return policyCheck;

    const audioCheck = validateAudioClip(input.audioBytes, input.durationSeconds);
    if (!audioCheck.ok) return audioCheck;

    const stored = await this.audioVault.put(input.mimeType, input.audioBytes, input.durationSeconds);
    const now = this.clock.now();
    const expiresAt = policy.defaultTtlHours
      ? (new Date(Date.parse(now) + policy.defaultTtlHours * 3_600_000).toISOString() as IsoTimestamp)
      : undefined;

    const note: VoiceNote = {
      id: this.ids.nextId('note') as NoteId,
      authorId: input.authorId,
      title: titleCheck.value,
      category: input.category,
      coordinates: input.coordinates,
      geohash: this.geo.encodeGeohash(input.coordinates, 7),
      radiusMetres: input.radiusMetres,
      audioBlobId: stored.id,
      durationSeconds: input.durationSeconds,
      waveformPeaks: audioCheck.value.peaks,
      ...(input.transcript ? { transcript: input.transcript.trim() } : {}),
      ...(input.urgency ? { urgency: input.urgency } : {}),
      ...(input.businessName ? { businessName: input.businessName.trim() } : {}),
      ...(input.voucherCode ? { voucherCode: input.voucherCode.trim() } : {}),
      status: 'ACTIVE',
      createdAt: now,
      ...(expiresAt ? { expiresAt } : {}),
    };

    await this.notes.save(note);
    this.events.publish({ type: 'VoiceNoteDropped', noteId: note.id, authorId: note.authorId, at: now });
    return ok(note);
  }

  public async discoverNearby(coords: Coordinates, category?: VoiceCategory): Promise<readonly NearbyVoiceNote[]> {
    if (!this.geo.isValid(coords)) return [];
    const nowMs = Date.parse(this.clock.now());
    const active = await this.notes.listActive(category);

    return active
      .filter((note) => !note.expiresAt || Date.parse(note.expiresAt) > nowMs)
      .map((note) => {
        const distanceMetres = this.geo.distanceMetres(coords, note.coordinates);
        const bearingDegrees = this.geo.bearingDegrees(coords, note.coordinates);
        return {
          note,
          distanceMetres,
          bearingDegrees,
          cardinalDirection: this.geo.cardinalDirection(bearingDegrees),
        };
      })
      .filter(({ note, distanceMetres }) => distanceMetres <= note.radiusMetres)
      .sort((a, b) => {
        if (a.note.category === 'PSA' && b.note.category !== 'PSA') return -1;
        if (b.note.category === 'PSA' && a.note.category !== 'PSA') return 1;
        return a.distanceMetres - b.distanceMetres;
      });
  }
}
