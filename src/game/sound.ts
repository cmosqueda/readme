import type { FloorStyle } from "./world";

const MUTE_STORAGE_KEY = "rp-sfx-muted";

type AudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

type ToneOptions = {
  type?: OscillatorType;
  freqStart: number;
  freqEnd?: number;
  duration: number;
  delay?: number;
  gain?: number;
  cutoff?: number;
};

type NoiseOptions = {
  duration: number;
  delay?: number;
  gain?: number;
  filterType?: BiquadFilterType;
  freqStart: number;
  freqEnd?: number;
  q?: number;
};

function readInitialMuted(): boolean {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(MUTE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

class GameAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted: boolean = readInitialMuted();
  private stepParity = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;

    if (!this.ctx) {
      const AudioCtor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.24;
      this.master.connect(this.ctx.destination);

      const length = Math.max(1, Math.floor(this.ctx.sampleRate * 0.3));
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, muted ? "1" : "0");
    } catch {
      // Ignore storage failures in restricted contexts
    }
    if (this.master && this.ctx) {
      this.master.gain.setValueAtTime(muted ? 0 : 0.24, this.ctx.currentTime);
    }
    if (!muted) this.ensureContext();
  }

  public toggleMuted(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private playTone({
    type = "triangle",
    freqStart,
    freqEnd,
    duration,
    delay = 0,
    gain = 0.2,
    cutoff = 2800,
  }: ToneOptions): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;

    const start = ctx.currentTime + delay;
    const stop = start + duration;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), stop);
    }

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, start);

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gain, start + Math.min(0.012, duration * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, stop);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.master);

    osc.start(start);
    osc.stop(stop + 0.01);
  }

  private playNoise({
    duration,
    delay = 0,
    gain = 0.14,
    filterType = "bandpass",
    freqStart,
    freqEnd,
    q = 1.6,
  }: NoiseOptions): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.master || !this.noiseBuffer) return;

    const start = ctx.currentTime + delay;
    const stop = start + duration;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freqStart, start);
    if (freqEnd !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), stop);
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gain, start + Math.min(0.01, duration * 0.2));
    env.gain.exponentialRampToValueAtTime(0.0001, stop);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.master);

    src.start(start);
    src.stop(stop + 0.01);
  }

  public playStep(floorStyle: FloorStyle): void {
    this.stepParity = 1 - this.stepParity;
    const pitchShift = this.stepParity === 0 ? 1 : 0.92;

    if (floorStyle === "lounge") {
      this.playTone({
        type: "sine",
        freqStart: 115 * pitchShift,
        freqEnd: 58,
        duration: 0.036,
        gain: 0.11,
        cutoff: 700,
      });
      return;
    }

    if (floorStyle === "bio") {
      this.playTone({
        type: "triangle",
        freqStart: 160 * pitchShift,
        freqEnd: 78,
        duration: 0.034,
        gain: 0.12,
        cutoff: 1200,
      });
      this.playNoise({
        duration: 0.025,
        gain: 0.04,
        freqStart: 1300,
        freqEnd: 650,
        q: 1.2,
      });
      return;
    }

    // Metallic hull/grate/bridge/copper boot tap
    this.playTone({
      type: "triangle",
      freqStart: 220 * pitchShift,
      freqEnd: 92,
      duration: 0.032,
      gain: 0.13,
      cutoff: 1800,
    });
    this.playNoise({
      duration: 0.024,
      gain: 0.055,
      freqStart: 1900 * pitchShift,
      freqEnd: 950,
      q: 1.8,
    });
  }

  public playLadderStep(): void {
    this.stepParity = 1 - this.stepParity;
    const base = this.stepParity === 0 ? 430 : 500;
    this.playTone({
      type: "triangle",
      freqStart: base,
      freqEnd: base * 0.84,
      duration: 0.034,
      gain: 0.14,
      cutoff: 2400,
    });
  }

  public playJump(): void {
    this.playTone({
      type: "square",
      freqStart: 190,
      freqEnd: 440,
      duration: 0.115,
      gain: 0.13,
      cutoff: 1900,
    });
    this.playTone({
      type: "triangle",
      freqStart: 260,
      freqEnd: 540,
      duration: 0.1,
      gain: 0.14,
      cutoff: 2400,
    });
  }

  public playLand(): void {
    this.playTone({
      type: "triangle",
      freqStart: 130,
      freqEnd: 56,
      duration: 0.06,
      gain: 0.22,
      cutoff: 900,
    });
    this.playNoise({
      duration: 0.04,
      gain: 0.08,
      freqStart: 800,
      freqEnd: 320,
      q: 1.4,
    });
  }

  public playJetpack(): void {
    this.playNoise({
      duration: 0.075,
      gain: 0.11,
      freqStart: 660,
      freqEnd: 360,
      q: 1.2,
    });
    this.playTone({
      type: "sawtooth",
      freqStart: 135,
      freqEnd: 105,
      duration: 0.07,
      gain: 0.06,
      cutoff: 700,
    });
  }

  public playUse(): void {
    this.playTone({
      type: "square",
      freqStart: 523.25,
      duration: 0.055,
      gain: 0.14,
      cutoff: 2400,
    });
    this.playTone({
      type: "square",
      freqStart: 783.99,
      duration: 0.075,
      delay: 0.052,
      gain: 0.15,
      cutoff: 2600,
    });
  }

  public playClose(): void {
    this.playTone({
      type: "triangle",
      freqStart: 440,
      duration: 0.045,
      gain: 0.15,
      cutoff: 1800,
    });
    this.playTone({
      type: "triangle",
      freqStart: 311.13,
      duration: 0.055,
      delay: 0.04,
      gain: 0.14,
      cutoff: 1600,
    });
  }

  public playDoorSlide(opening: boolean): void {
    this.playNoise({
      duration: 0.11,
      gain: 0.09,
      freqStart: opening ? 620 : 1250,
      freqEnd: opening ? 1400 : 520,
      q: 2.0,
    });
    this.playTone({
      type: "triangle",
      freqStart: opening ? 210 : 280,
      freqEnd: opening ? 290 : 180,
      duration: 0.08,
      gain: 0.06,
      cutoff: 1100,
    });
  }

  public playLiftStart(): void {
    this.playTone({
      type: "triangle",
      freqStart: 150,
      freqEnd: 230,
      duration: 0.24,
      gain: 0.18,
      cutoff: 1200,
    });
    this.playNoise({
      duration: 0.14,
      gain: 0.06,
      freqStart: 520,
      freqEnd: 920,
      q: 2.2,
    });
  }

  public playLiftArrive(): void {
    this.playTone({
      type: "sine",
      freqStart: 659.25,
      duration: 0.11,
      gain: 0.2,
      cutoff: 2600,
    });
    this.playTone({
      type: "sine",
      freqStart: 880,
      duration: 0.16,
      delay: 0.09,
      gain: 0.22,
      cutoff: 2800,
    });
  }

  public playWarp(): void {
    const notes = [330, 440, 659.25, 880];
    notes.forEach((freq, i) => {
      this.playTone({
        type: "triangle",
        freqStart: freq,
        duration: 0.05,
        delay: i * 0.04,
        gain: 0.16,
        cutoff: 2800,
      });
    });
  }

  public playUiClick(): void {
    this.playTone({
      type: "triangle",
      freqStart: 620,
      freqEnd: 520,
      duration: 0.028,
      gain: 0.13,
      cutoff: 2400,
    });
  }
}

export const gameAudio = new GameAudio();
