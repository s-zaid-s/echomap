import type { Coordinates, QuestStop } from '@echomap/core';
import type { IGeoEngine } from '@echomap/ports';

export type RadarTemperature = 'BURNING' | 'HOT' | 'WARM' | 'COOL' | 'FREEZING';

export interface RadarReading {
  readonly temperature: RadarTemperature;
  readonly cardinalHint: string;
  readonly approximateDistanceBand: string;
}

/**
 * Pure Hotter/Colder radar for treasure-hunt quest stops with hidden map pins.
 */
export function computeProximityRadar(
  geo: IGeoEngine,
  userCoords: Coordinates,
  stop: QuestStop
): RadarReading {
  const dist = geo.distanceMetres(userCoords, stop.coordinates);
  const cardinalHint = geo.cardinalDirection(geo.bearingDegrees(userCoords, stop.coordinates));

  if (dist <= stop.unlockRadiusMetres) {
    return { temperature: 'BURNING', cardinalHint, approximateDistanceBand: 'Right here!' };
  }
  if (dist <= 80) {
    return { temperature: 'HOT', cardinalHint, approximateDistanceBand: 'Under 80m away' };
  }
  if (dist <= 200) {
    return { temperature: 'WARM', cardinalHint, approximateDistanceBand: 'Within 200m' };
  }
  if (dist <= 500) {
    return { temperature: 'COOL', cardinalHint, approximateDistanceBand: 'Within 500m' };
  }
  return { temperature: 'FREEZING', cardinalHint, approximateDistanceBand: 'Over 500m away' };
}
