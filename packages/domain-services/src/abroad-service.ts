import {
  DomainError, err, ok, parseCountryCode,
  type AbroadDropId, type AbroadVoicenote, type CountryCode,
  type IEventBus, type Result, type UserId, type VoiceCategory,
} from '@echomap/core';
import type { IAbroadDropRepository, IAudioVault, IClock, IIdGenerator } from '@echomap/ports';
import { validateAudioClip } from '@echomap/audio-engine';

export class AbroadDropService {
  public constructor(
    private readonly drops: IAbroadDropRepository,
    private readonly audioVault: IAudioVault,
    private readonly clock: IClock,
    private readonly ids: IIdGenerator,
    private readonly events: IEventBus
  ) {}

  public async sendAbroad(
    senderId: UserId,
    senderCountryRaw: CountryCode,
    category: VoiceCategory,
    audioBytes: Uint8Array,
    durationSeconds: number,
    targetCountryRaw?: CountryCode,
    promptUsed?: string
  ): Promise<Result<AbroadVoicenote>> {
    const senderCountryRes = parseCountryCode(senderCountryRaw);
    if (!senderCountryRes.ok) return senderCountryRes;

    let targetCountry: CountryCode | undefined;
    if (targetCountryRaw) {
      const targetRes = parseCountryCode(targetCountryRaw);
      if (!targetRes.ok) return targetRes;
      if (targetRes.value === senderCountryRes.value) {
        return err(new DomainError('VALIDATION_ERROR', 'Abroad voicenotes must target a country outside your own.'));
      }
      targetCountry = targetRes.value;
    }

    const audioCheck = validateAudioClip(audioBytes, durationSeconds);
    if (!audioCheck.ok) return audioCheck;

    const stored = await this.audioVault.put('audio/wav', audioBytes, durationSeconds);
    const now = this.clock.now();
    const drop: AbroadVoicenote = {
      id: this.ids.nextId('abr') as AbroadDropId,
      senderId,
      senderCountry: senderCountryRes.value,
      ...(targetCountry ? { targetCountry } : {}),
      category,
      audioBlobId: stored.id,
      ...(promptUsed ? { promptUsed: promptUsed.trim() } : {}),
      status: 'DRIFTING',
      createdAt: now,
    };
    await this.drops.save(drop);
    this.events.publish({ type: 'AbroadDropSent', dropId: drop.id, senderId, at: now });
    return ok(drop);
  }

  public async receiveFromAbroad(
    recipientId: UserId,
    recipientCountryRaw: CountryCode
  ): Promise<Result<AbroadVoicenote>> {
    const countryRes = parseCountryCode(recipientCountryRaw);
    if (!countryRes.ok) return countryRes;

    const candidates = await this.drops.listDriftingForCountry(countryRes.value, countryRes.value);
    const match = candidates
      .filter((c) => c.senderId !== recipientId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];

    if (!match) {
      return err(new DomainError('NOT_FOUND', 'No drifting voicenotes from abroad are waiting right now.'));
    }

    const now = this.clock.now();
    const delivered: AbroadVoicenote = {
      ...match,
      recipientId,
      recipientCountry: countryRes.value,
      status: 'DELIVERED',
      deliveredAt: now,
    };
    await this.drops.save(delivered);
    this.events.publish({ type: 'AbroadDropDelivered', dropId: delivered.id, recipientId, at: now });
    return ok(delivered);
  }

  public async reply(
    dropId: AbroadDropId,
    recipientId: UserId,
    audioBytes: Uint8Array,
    durationSeconds: number
  ): Promise<Result<AbroadVoicenote>> {
    const drop = await this.drops.findById(dropId);
    if (!drop || drop.recipientId !== recipientId) {
      return err(new DomainError('UNAUTHORIZED', 'Only the matched recipient can reply to this abroad voicenote.'));
    }
    if (drop.status !== 'DELIVERED') {
      return err(new DomainError('CONFLICT', 'This abroad voicenote has already been replied to or closed.'));
    }

    const audioCheck = validateAudioClip(audioBytes, durationSeconds);
    if (!audioCheck.ok) return audioCheck;

    const stored = await this.audioVault.put('audio/wav', audioBytes, durationSeconds);
    const replied: AbroadVoicenote = { ...drop, replyAudioBlobId: stored.id, status: 'REPLIED' };
    await this.drops.save(replied);
    this.events.publish({ type: 'AbroadDropReplied', dropId: drop.id, recipientId, at: this.clock.now() });
    return ok(replied);
  }

  public async listForUser(userId: UserId): Promise<readonly AbroadVoicenote[]> {
    return this.drops.listByUser(userId);
  }
}
