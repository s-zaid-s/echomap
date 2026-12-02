import {
  DomainError, err, ok,
  type AudioQuest, type Coordinates, type IEventBus,
  type QuestId, type QuestProgress, type Result, type UserId,
} from '@echomap/core';
import type { IClock, IQuestProgressRepository, IQuestRepository } from '@echomap/ports';
import type { QuestProgressEvaluator } from '@echomap/quest-engine';

export class QuestService {
  public constructor(
    private readonly quests: IQuestRepository,
    private readonly progressRepo: IQuestProgressRepository,
    private readonly evaluator: QuestProgressEvaluator,
    private readonly clock: IClock,
    private readonly events: IEventBus
  ) {}

  public async listQuests(): Promise<readonly AudioQuest[]> {
    return this.quests.listPublished();
  }

  public async getProgress(questId: QuestId, userId: UserId): Promise<QuestProgress | null> {
    return this.progressRepo.find(questId, userId);
  }

  public async checkIn(
    questId: QuestId,
    userId: UserId,
    coords: Coordinates,
    riddleAnswer?: string
  ): Promise<Result<QuestProgress>> {
    const quest = await this.quests.findById(questId);
    if (!quest || !quest.published) return err(new DomainError('NOT_FOUND', 'Audio quest not found.'));

    const existing: QuestProgress = (await this.progressRepo.find(questId, userId)) ?? {
      questId,
      userId,
      unlockedStopIds: [],
    };
    const unlockedStop = this.evaluator.findUnlockableStop(quest, existing, coords, riddleAnswer);
    if (!unlockedStop) {
      return err(
        new DomainError('OUT_OF_RANGE', 'Walk closer to the next quest stop (and check any riddle answer) to unlock this clue.')
      );
    }

    const now = this.clock.now();
    const nextIds = [...existing.unlockedStopIds, unlockedStop.id];
    const completed = nextIds.length === quest.stops.length;
    const updated: QuestProgress = {
      ...existing,
      startedAt: existing.startedAt ?? now,
      unlockedStopIds: nextIds,
      ...(completed ? { completedAt: now } : {}),
    };

    await this.progressRepo.save(updated);
    this.events.publish({ type: 'QuestStopUnlocked', questId, stopId: unlockedStop.id, userId, at: now });
    if (completed) {
      this.events.publish({ type: 'QuestCompleted', questId, userId, at: now });
    }
    return ok(updated);
  }
}
