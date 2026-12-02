import { describe, expect, it } from 'vitest';
import type { NoteId } from '@echomap/core';
import { decodeGeohashCentre, encodeGeohash } from './geohash.js';
import { GeofenceTracker } from './geofence-tracker.js';
import { HaversineGeoEngine } from './haversine.js';

describe('Geo Engine', () => {
  const geo = new HaversineGeoEngine();
  const salfordQuays = { lat: 53.4722, lng: -2.2986 };
  const nearbyNorth = { lat: 53.4724, lng: -2.2986 };
  const edgeWobble = { lat: 53.4727, lng: -2.2986 };
  const farAway = { lat: 53.4740, lng: -2.2986 };

  it('computes distance, bearing, and geohash round-trip accurately', () => {
    expect(geo.isWithinRadius(nearbyNorth, salfordQuays, 50)).toBe(true);
    expect(geo.cardinalDirection(geo.bearingDegrees(salfordQuays, nearbyNorth))).toBe('N');
    const hash = encodeGeohash(salfordQuays, 7);
    const decoded = decodeGeohashCentre(hash);
    expect(geo.distanceMetres(salfordQuays, decoded)).toBeLessThan(150);
  });

  it('avoids geofence flicker on minor GPS edge wobble via exit buffer', () => {
    const tracker = new GeofenceTracker(geo, 15);
    const pins = [{ id: 'note_1' as NoteId, coordinates: salfordQuays, radiusMetres: 50 }];

    expect(tracker.updatePosition(nearbyNorth, pins)).toHaveLength(1);
    expect(tracker.updatePosition(edgeWobble, pins)).toHaveLength(0);
    const exit = tracker.updatePosition(farAway, pins);
    expect(exit[0]?.event).toBe('EXITED');
  });
});
