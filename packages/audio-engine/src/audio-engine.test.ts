import { describe, expect, it } from 'vitest';
import type { NearbyVoiceNote, NoteId } from '@echomap/core';
import { SyntheticOfflineRecorder } from './synthetic-recorder.js';
import { WalkingAudioQueue } from './playback-queue.js';
import { validateAudioClip } from './waveform.js';

describe('Audio Engine', () => {
  it('generates valid RIFF/WAVE audio clips offline', () => {
    const recorder = new SyntheticOfflineRecorder();
    const clip = recorder.createPlayableWavClip('STORIES', 2);
    expect(new TextDecoder().decode(clip.bytes.slice(0, 4))).toBe('RIFF');
    const validated = validateAudioClip(clip.bytes, clip.durationSeconds);
    expect(validated.ok).toBe(true);
  });

  it('plays urgent PSAs ahead of closer Just Chit-Chat notes', () => {
    const queue = new WalkingAudioQueue();
    const chat = { note: { id: 'n1' as NoteId, category: 'CHIT_CHAT' }, distanceMetres: 10 } as NearbyVoiceNote;
    const psa = { note: { id: 'n2' as NoteId, category: 'PSA' }, distanceMetres: 80 } as NearbyVoiceNote;
    queue.enqueue([chat, psa]);
    expect(queue.next()?.note.id).toBe('n2');
    expect(queue.next()?.note.id).toBe('n1');
  });
});
