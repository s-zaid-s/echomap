import type { AudioQuest, Coordinates, QuestProgress, QuestStop } from '@echomap/core';
import type { IGeoEngine } from '@echomap/ports';

export function normaliseRiddleAnswer(answer: string): string {
  return answer.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export class QuestProgressEvaluator {
  public constructor(private readonly geo: IGeoEngine) {}

  public findUnlockableStop(
    quest: AudioQuest,
    progress: QuestProgress,
    userCoords: Coordinates,
    riddleAnswer?: string
  ): QuestStop | null {
    const unlocked = new Set(progress.unlockedStopIds);
    const orderedStops = [...quest.stops].sort((a, b) => a.orderIndex - b.orderIndex);

    const canUnlock = (stop: QuestStop): boolean => {
      if (!this.geo.isWithinRadius(userCoords, stop.coordinates, stop.unlockRadiusMetres)) {
        return false;
      }
      if (stop.riddleAnswerNormalized) {
        if (!riddleAnswer) return false;
        return normaliseRiddleAnswer(riddleAnswer) === normaliseRiddleAnswer(stop.riddleAnswerNormalized);
      }
      return true;
    };

    if (quest.sequential) {
      const nextStop = orderedStops.find((s) => !unlocked.has(s.id));
      return nextStop && canUnlock(nextStop) ? nextStop : null;
    }

    return orderedStops.find((s) => !unlocked.has(s.id) && canUnlock(s)) ?? null;
  }
}
