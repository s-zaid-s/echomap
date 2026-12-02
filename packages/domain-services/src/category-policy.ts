import { DomainError, err, ok, type Result, type VoiceCategory } from '@echomap/core';
import type { DropVoiceNoteInput, ICategoryPolicy } from '@echomap/ports';

function checkRadius(input: DropVoiceNoteInput, min: number, max: number): Result<void> {
  if (input.radiusMetres < min || input.radiusMetres > max) {
    return err(
      new DomainError('VALIDATION_ERROR', `${input.category} radius must be between ${min}m and ${max}m.`)
    );
  }
  return ok(undefined);
}

/** Open/Closed strategy registry tailored to each of the 4 EchoMap voicenote categories. */
export const DEFAULT_CATEGORY_POLICIES: Readonly<Record<VoiceCategory, ICategoryPolicy>> = {
  CHIT_CHAT: {
    category: 'CHIT_CHAT',
    minRadiusMetres: 15,
    maxRadiusMetres: 200,
    defaultTtlHours: 48,
    validate: (input) => checkRadius(input, 15, 200),
  },
  PSA: {
    category: 'PSA',
    minRadiusMetres: 30,
    maxRadiusMetres: 1500,
    defaultTtlHours: 72,
    validate: (input) => {
      const radiusCheck = checkRadius(input, 30, 1500);
      if (!radiusCheck.ok) return radiusCheck;
      if (!input.urgency) {
        return err(new DomainError('VALIDATION_ERROR', 'PSA voicenotes must specify an urgency level.'));
      }
      return ok(undefined);
    },
  },
  STORIES: {
    category: 'STORIES',
    minRadiusMetres: 20,
    maxRadiusMetres: 500,
    defaultTtlHours: null,
    validate: (input) => checkRadius(input, 20, 500),
  },
  PROMOTIONS: {
    category: 'PROMOTIONS',
    minRadiusMetres: 20,
    maxRadiusMetres: 400,
    defaultTtlHours: 168,
    validate: (input) => {
      const radiusCheck = checkRadius(input, 20, 400);
      if (!radiusCheck.ok) return radiusCheck;
      if (!input.businessName || input.businessName.trim().length === 0) {
        return err(new DomainError('VALIDATION_ERROR', 'Promotions must clearly state a businessName.'));
      }
      return ok(undefined);
    },
  },
};
