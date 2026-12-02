import type { Coordinates, Geohash } from '@echomap/core';

const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

export function encodeGeohash(coords: Coordinates, precision = 7): Geohash {
  let latMin = -90;
  let latMax = 90;
  let lngMin = -180;
  let lngMax = 180;
  let isEvenBit = true;
  let bit = 0;
  let ch = 0;
  let hash = '';

  while (hash.length < precision) {
    if (isEvenBit) {
      const mid = (lngMin + lngMax) / 2;
      if (coords.lng >= mid) {
        ch = (ch << 1) | 1;
        lngMin = mid;
      } else {
        ch <<= 1;
        lngMax = mid;
      }
    } else {
      const mid = (latMin + latMax) / 2;
      if (coords.lat >= mid) {
        ch = (ch << 1) | 1;
        latMin = mid;
      } else {
        ch <<= 1;
        latMax = mid;
      }
    }

    isEvenBit = !isEvenBit;
    bit += 1;

    if (bit === 5) {
      hash += BASE32[ch] ?? '0';
      bit = 0;
      ch = 0;
    }
  }

  return hash as Geohash;
}

export function decodeGeohashCentre(geohash: Geohash): Coordinates {
  let latMin = -90;
  let latMax = 90;
  let lngMin = -180;
  let lngMax = 180;
  let isEvenBit = true;

  for (const char of geohash) {
    const idx = BASE32.indexOf(char);
    if (idx === -1) continue;
    for (let mask = 16; mask > 0; mask >>= 1) {
      if (isEvenBit) {
        const mid = (lngMin + lngMax) / 2;
        if ((idx & mask) !== 0) lngMin = mid;
        else lngMax = mid;
      } else {
        const mid = (latMin + latMax) / 2;
        if ((idx & mask) !== 0) latMin = mid;
        else latMax = mid;
      }
      isEvenBit = !isEvenBit;
    }
  }

  return { lat: (latMin + latMax) / 2, lng: (lngMin + lngMax) / 2 };
}
