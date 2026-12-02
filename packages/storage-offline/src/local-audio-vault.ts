import type { AudioBlobId } from '@echomap/core';
import type { IAudioVault, IIdGenerator, StoredAudio } from '@echomap/ports';

export class InMemoryAudioVault implements IAudioVault {
  private readonly blobs = new Map<AudioBlobId, StoredAudio>();

  public constructor(private readonly ids: IIdGenerator) {}

  public async put(mimeType: string, bytes: Uint8Array, durationSeconds: number): Promise<StoredAudio> {
    const id = this.ids.nextId('aud') as AudioBlobId;
    const stored: StoredAudio = { id, mimeType, bytes: new Uint8Array(bytes), durationSeconds };
    this.blobs.set(id, stored);
    return stored;
  }

  public async get(id: AudioBlobId): Promise<StoredAudio | null> {
    const found = this.blobs.get(id);
    return found ? { ...found, bytes: new Uint8Array(found.bytes) } : null;
  }
}
