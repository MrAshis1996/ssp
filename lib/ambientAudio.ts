/**
 * SSP HOTEL — Luxury Web Audio Ambient Soundscape Engine
 * Synthesizes a warm, serene 5-star hotel lounge & culinary ambience directly
 * in the browser (no external MP3 files required, zero network errors).
 * Automatically unlocks on user click in compliance with browser autoplay rules.
 */
class LuxuryAmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private chordTimer: number | null = null;
  private isPlaying = false;
  private chordStep = 0;

  // Warm lush hotel lounge major-9 / sus2 chord voicings (Hz)
  private readonly chords: number[][] = [
    [130.81, 196.0, 246.94, 293.66, 392.0], // Cmaj9
    [146.83, 220.0, 261.63, 329.63, 392.0], // Dm11
    [110.0, 164.81, 196.0, 246.94, 329.63], // Am9
    [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
  ];

  public start(): boolean {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      if (this.isPlaying) return true;

      this.isPlaying = true;
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.gain.exponentialRampToValueAtTime(
        0.16,
        this.ctx.currentTime + 1.8
      );

      // Gentle warm low-pass filter so chords feel velvety like a lounge room
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(680, this.ctx.currentTime);
      filter.Q.setValueAtTime(0.8, this.ctx.currentTime);

      filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.playChord(filter);
      this.chordTimer = window.setInterval(() => {
        if (!this.isPlaying || !this.ctx) return;
        this.playChord(filter);
      }, 6200);

      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  private playChord(destination: AudioNode) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = this.chords[this.chordStep % this.chords.length];
    this.chordStep += 1;

    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now);
      // Subtle organic detune shimmer
      osc.detune.setValueAtTime((idx - 2) * 3.5, now);

      const peak = idx === 0 ? 0.22 : 0.1 / (idx * 0.45 + 1);
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(peak, now + 2.2);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 7.4);

      osc.connect(noteGain);
      noteGain.connect(destination);

      osc.start(now);
      osc.stop(now + 7.8);
      this.oscillators.push(osc);
    });

    // Keep oscillator list bounded
    if (this.oscillators.length > 30) {
      this.oscillators = this.oscillators.slice(-15);
    }
  }

  /** Soft crystal chime played when transitioning scenes while audio is active */
  public playSceneChime() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(783.99, now); // G5
      osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.18); // C6
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.07, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.5);
    } catch {
      // ignore chime failures
    }
  }

  public stop() {
    this.isPlaying = false;
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      try {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(
          Math.max(0.0001, this.masterGain.gain.value),
          now
        );
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      } catch {
        // ignore ramp error
      }
    }
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        // already stopped
      }
    });
    this.oscillators = [];
  }
}

export const luxuryAudio = new LuxuryAmbientAudio();
