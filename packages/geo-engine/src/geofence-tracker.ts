import type { Coordinates, NoteId } from '@echomap/core';
import type { IGeoEngine } from '@echomap/ports';

export interface GeofencePin {
  readonly id: NoteId;
  readonly coordinates: Coordinates;
  readonly radiusMetres: number;
}

export interface GeofenceTransition {
  readonly pinId: NoteId;
  readonly event: 'ENTERED' | 'EXITED';
  readonly distanceMetres: number;
}

/**
 * Prevents GPS boundary flicker using an explicit exit hysteresis buffer.
 */
export class GeofenceTracker {
  private readonly activePins = new Set<NoteId>();

  public constructor(
    private readonly geo: IGeoEngine,
    private readonly exitBufferMetres = 12
  ) {}

  public updatePosition(userCoords: Coordinates, pins: readonly GeofencePin[]): readonly GeofenceTransition[] {
    const transitions: GeofenceTransition[] = [];
    for (const pin of pins) {
      const distance = this.geo.distanceMetres(userCoords, pin.coordinates);
      const isActive = this.activePins.has(pin.id);

      if (!isActive && distance <= pin.radiusMetres) {
        this.activePins.add(pin.id);
        transitions.push({ pinId: pin.id, event: 'ENTERED', distanceMetres: distance });
      } else if (isActive && distance > pin.radiusMetres + this.exitBufferMetres) {
        this.activePins.delete(pin.id);
        transitions.push({ pinId: pin.id, event: 'EXITED', distanceMetres: distance });
      }
    }
    return transitions;
  }

  public getActivePinIds(): readonly NoteId[] {
    return [...this.activePins];
  }
}
