import type { VoiceCategory } from '@echomap/core';

const CATEGORY_FREQUENCY_HZ: Readonly<Record<VoiceCategory, number>> = {
  CHIT_CHAT: 440,
  PSA: 660,
  STORIES: 523.25,
  PROMOTIONS: 392,
};

/**
 * Synthesises genuine playable 8-bit PCM WAV bytes purely in TypeScript
 * so offline browser testing plays audible audio with zero microphone hardware.
 */
export class SyntheticOfflineRecorder {
  public createPlayableWavClip(
    category: VoiceCategory,
    durationSeconds = 2,
    sampleRate = 8000
  ): { readonly bytes: Uint8Array; readonly mimeType: string; readonly durationSeconds: number } {
    const clampedSeconds = Math.max(0.5, Math.min(10, durationSeconds));
    const numSamples = Math.floor(sampleRate * clampedSeconds);
    const buffer = new ArrayBuffer(44 + numSamples);
    const view = new DataView(buffer);

    writeAscii(view, 0, 'RIFF');
    view.setUint32(4, 36 + numSamples, true);
    writeAscii(view, 8, 'WAVE');
    writeAscii(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    writeAscii(view, 36, 'data');
    view.setUint32(40, numSamples, true);

    const freq = CATEGORY_FREQUENCY_HZ[category];
    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const envelope = Math.min(1, i / 400) * Math.min(1, (numSamples - i) / 400);
      const sample = Math.sin(2 * Math.PI * freq * t) * 0.35 * envelope;
      view.setUint8(44 + i, Math.round((sample + 1) * 127.5));
    }

    return {
      bytes: new Uint8Array(buffer),
      mimeType: 'audio/wav',
      durationSeconds: clampedSeconds,
    };
  }
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}
