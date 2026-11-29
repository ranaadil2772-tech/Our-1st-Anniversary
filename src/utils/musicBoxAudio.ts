/**
 * Gentle, original royalty-free romantic music-box waltz synthesized cleanly
 * via the browser Web Audio API. Only starts upon explicit user interaction.
 */

const MELODY_NOTES: Array<{ freq: number; duration: number }> = [
  // Measure 1 (F major romantic arpeggio)
  { freq: 349.23, duration: 0.55 }, // F4
  { freq: 440.0, duration: 0.55 },  // A4
  { freq: 523.25, duration: 0.55 }, // C5
  { freq: 698.46, duration: 1.1 },  // F5
  { freq: 659.25, duration: 0.55 }, // E5

  // Measure 2 (D minor warmth)
  { freq: 587.33, duration: 0.55 }, // D5
  { freq: 523.25, duration: 0.55 }, // C5
  { freq: 440.0, duration: 0.55 },  // A4
  { freq: 587.33, duration: 1.1 },  // D5
  { freq: 523.25, duration: 0.55 }, // C5

  // Measure 3 (Bb major tenderness)
  { freq: 466.16, duration: 0.55 }, // Bb4
  { freq: 587.33, duration: 0.55 }, // D5
  { freq: 698.46, duration: 0.55 }, // F5
  { freq: 659.25, duration: 1.1 },  // E5
  { freq: 523.25, duration: 0.55 }, // C5

  // Measure 4 (C7 -> F resolution)
  { freq: 587.33, duration: 0.55 }, // D5
  { freq: 440.0, duration: 0.55 },  // A4
  { freq: 493.88, duration: 0.55 }, // B4
  { freq: 523.25, duration: 1.3 },  // C5
  { freq: 440.0, duration: 0.45 },  // A4
];

export class RomanticMusicBox {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private stepIndex = 0;
  private timerId: number | null = null;
  private volume = 0.5;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.22;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.22, this.ctx.currentTime, 0.05);
    }
  }

  public start() {
    if (this.isPlaying) return;
    this.ensureContext();
    this.isPlaying = true;
    this.scheduleNext();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private playTone(freq: number, duration: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.12, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.65, now + 0.03);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 1.45);

    osc.connect(noteGain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration * 1.5);
    overtone.stop(now + duration * 1.5);
  }

  private scheduleNext() {
    if (!this.isPlaying) return;
    const note = MELODY_NOTES[this.stepIndex % MELODY_NOTES.length];
    this.playTone(note.freq, note.duration);
    this.stepIndex += 1;
    this.timerId = window.setTimeout(() => this.scheduleNext(), note.duration * 1000);
  }
}
