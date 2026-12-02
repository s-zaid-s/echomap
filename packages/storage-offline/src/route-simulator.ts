import type { Coordinates } from '@echomap/core';
import type { SimulatedLocationProvider } from './simulated-location.js';

export interface DemoRoute {
  readonly id: string;
  readonly name: string;
  readonly waypoints: readonly Coordinates[];
}

export const SALFORD_QUAYS_DEMO_ROUTE: DemoRoute = {
  id: 'route_salford_quays',
  name: 'Salford Quays Waterfront Walk',
  waypoints: [
    { lat: 53.4722, lng: -2.2986 },
    { lat: 53.4718, lng: -2.2977 },
    { lat: 53.4712, lng: -2.2968 },
    { lat: 53.4706, lng: -2.2960 },
  ],
};

/** Steps smoothly along waypoints for deterministic offline route walkthroughs. */
export class WalkingRoutePlayer {
  private index = 0;

  public constructor(
    private readonly location: SimulatedLocationProvider,
    private readonly route: DemoRoute
  ) {}

  public stepNext(): Coordinates {
    const next = this.route.waypoints[this.index] ?? this.route.waypoints[0]!;
    this.location.moveTo(next);
    this.index = (this.index + 1) % this.route.waypoints.length;
    return next;
  }

  public reset(): void {
    this.index = 0;
    const first = this.route.waypoints[0];
    if (first) this.location.moveTo(first);
  }
}
