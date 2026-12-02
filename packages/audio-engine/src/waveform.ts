import { DomainError, err, ok, type Result } from '@echomap/core';

export interface AudioValidationPolicy {
  readonly maxDurationSeconds: number;
  readonly maxBytes: number;
}

export const DEFAULT_AUDIO_POLICY: AudioValidationPolicy = {
  maxDurationSeconds: 180,
  maxBytes: 4 * 1024 * 1024,
};

export function validateAudioClip(
  bytes: Uint8Array,
  durationSeconds: number,
  policy: AudioValidationPolicy = DEFAULT_AUDIO_POLICY
): Result<{ readonly peaks: readonly number[] }> {
  if (bytes.byteLength === 0 || bytes.byteLength > policy.maxBytes) {
    return err(new DomainError('VALIDATION_ERROR', `Audio clip must be between 1 byte and ${policy.maxBytes} bytes.`));
  }
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0 || durationSeconds > policy.maxDurationSeconds) {
    return err(new DomainError('VALIDATION_ERROR', `Audio duration must be between 1 and ${policy.maxDurationSeconds} seconds.`));
  }
  return ok({ peaks: extractPreviewPeaks(bytes, 24) });
}

export function extractPreviewPeaks(bytes: Uint8Array, buckets = 24): readonly number[] {
  const step = Math.max(1, Math.floor(bytes.length / buckets));
  const peaks: number[] = [];
  for (let i = 0; i < buckets; i++) {
    let maxByte = 0;
    const start = i * step;
    const end = Math.min(bytes.length, start + step);
    for (let j = start; j < end; j++) {
      const value = bytes[j] ?? 0;
      if (value > maxByte) maxByte = value;
    }
    peaks.push(Number((maxByte / 255).toFixed(2)));
  }
  return peaks;
}
