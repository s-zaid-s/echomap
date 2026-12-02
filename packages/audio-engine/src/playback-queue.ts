import type { NearbyVoiceNote, NoteId, VoiceCategory } from '@echomap/core';

const CATEGORY_PRIORITY: Readonly<Record<VoiceCategory, number>> = {
  PSA: 0,
  STORIES: 1,
  CHIT_CHAT: 2,
  PROMOTIONS: 3,
};

/**
 * Hands-free walking queue: prioritises PSAs first, then nearest unheard voicenotes.
 */
export class WalkingAudioQueue {
  private readonly heardIds = new Set<NoteId>();
  private queue: NearbyVoiceNote[] = [];
  private current: NearbyVoiceNote | null = null;

  public enqueue(candidates: readonly NearbyVoiceNote[]): void {
    const queuedIds = new Set(this.queue.map((q) => q.note.id));
    for (const item of candidates) {
      if (this.heardIds.has(item.note.id) || queuedIds.has(item.note.id)) continue;
      if (this.current?.note.id === item.note.id) continue;
      this.queue.push(item);
      queuedIds.add(item.note.id);
    }
    this.queue.sort((a, b) => {
      const pDiff = CATEGORY_PRIORITY[a.note.category] - CATEGORY_PRIORITY[b.note.category];
      return pDiff !== 0 ? pDiff : a.distanceMetres - b.distanceMetres;
    });
  }

  public next(): NearbyVoiceNote | null {
    if (this.current) this.heardIds.add(this.current.note.id);
    this.current = this.queue.shift() ?? null;
    return this.current;
  }

  public peekQueue(): readonly NearbyVoiceNote[] {
    return [...this.queue];
  }
}
