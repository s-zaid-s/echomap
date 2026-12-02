import type { Coordinates, Geohash } from '@echomap/core';
import type { IGeoEngine } from '@echomap/ports';
import { encodeGeohash } from './geohash.js';

const EARTH_RADIUS_METRES = 6_371_000;
const CARDINALS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
const toRad = (deg: number): number => (deg * Math.PI) / 180;
const toDeg = (rad: number): number => (rad * 180) / Math.PI;

export class HaversineGeoEngine implements IGeoEngine {
  public isValid(coords: Coordinates): boolean {
    return (
      Number.isFinite(coords.lat) &&
      Number.isFinite(coords.lng) &&
      coords.lat >= -90 && coords.lat <= 90 &&
      coords.lng >= -180 && coords.lng <= 180
    );
  }

  public distanceMetres(a: Coordinates, b: Coordinates): number {
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const sinLat = Math.sin(dLat / 2);
    const sinLng = Math.sin(dLng / 2);
    const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
    return 2 * EARTH_RADIUS_METRES * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  public bearingDegrees(from: Coordinates, to: Coordinates): number {
    if (from.lat === to.lat && from.lng === to.lng) return 0;
    const lat1 = toRad(from.lat);
    const lat2 = toRad(to.lat);
    const dLng = toRad(to.lng - from.lng);
    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  }

  public cardinalDirection(bearingDegrees: number): string {
    const index = Math.round(((bearingDegrees % 360) + 360) % 360 / 45) % 8;
    return CARDINALS[index] ?? 'N';
  }

  public isWithinRadius(userCoords: Coordinates, targetCoords: Coordinates, radiusMetres: number): boolean {
    if (!this.isValid(userCoords) || !this.isValid(targetCoords) || radiusMetres <= 0) return false;
    return this.distanceMetres(userCoords, targetCoords) <= radiusMetres;
  }

  public encodeGeohash(coords: Coordinates, precision = 7): Geohash {
    return encodeGeohash(coords, precision);
  }
}

export function formatUkDistance(metres: number): string {
  if (metres < 1000) return `${Math.round(metres)}m`;
  return `${(metres / 1000).toFixed(1)}km`;
}
