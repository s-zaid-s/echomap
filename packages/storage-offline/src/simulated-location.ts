import type { Coordinates } from '@echomap/core';
import type { ILocationProvider } from '@echomap/ports';

/** Enables 100% offline testing of walking into geofences without real GPS hardware. */
export class SimulatedLocationProvider implements ILocationProvider {
  private current: Coordinates;
  private readonly listeners = new Set<(coords: Coordinates) => void>();

  public constructor(initial: Coordinates = { lat: 53.4722, lng: -2.2986 }) {
    this.current = initial;
  }

  public async getCurrentPosition(): Promise<Coordinates> {
    return this.current;
  }

  public moveTo(next: Coordinates): void {
    this.current = next;
    for (const listener of this.listeners) listener(next);
  }

  public watchPosition(listener: (coords: Coordinates) => void): () => void {
    this.listeners.add(listener);
    listener(this.current);
    return () => { this.listeners.delete(listener); };
  }
}
