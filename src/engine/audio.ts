/**
 * 100% procedural Web Audio API sound effects & prison ambient hum.
 * Zero external audio assets or 404s.
 */
export type SoundEffect =
  | 'pickup'
  | 'metal_open'
  | 'wood_open'
  | 'locked'
  | 'unlock'
  | 'paper'
  | 'switch'
  | 'cut'
  | 'alarm'
  | 'victory'
  | 'step';

export class PrisonAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  private ambientGain: GainNode | null = null;
  private ambientOsc: OscillatorNode | null = null;
  private ambientStarted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public startAmbience() {
    if (this.muted || this.ambientStarted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.value = 54; // Low fluorescent ballast / ventilation hum
      filter.type = 'lowpass';
      filter.frequency.value = 120;
      gain.gain.value = 0.018;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      this.ambientOsc = osc;
      this.ambientGain = gain;
      this.ambientStarted = true;
    } catch {
      // Ignore autoplay restrictions before user gesture
    }
  }

  public setPaused(paused: boolean) {
    if (!this.ambientGain || !this.ctx) return;
    const target = paused || this.muted ? 0 : 0.018;
    this.ambientGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(muted ? 0 : 0.018, this.ctx.currentTime, 0.05);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public play(effect: SoundEffect) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

    const tone = (
      freqStart: number,
      freqEnd: number,
      dur: number,
      type: OscillatorType,
      vol: number,
      delay = 0,
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart * jitter, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd * jitter), now + delay + dur);
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(vol, now + delay + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (effect) {
      case 'step':
        tone(95, 42, 0.07, 'triangle', 0.045);
        break;
      case 'pickup':
        tone(520, 780, 0.09, 'sine', 0.06);
        tone(820, 1080, 0.12, 'triangle', 0.04, 0.06);
        break;
      case 'paper':
        tone(340, 210, 0.08, 'sawtooth', 0.025);
        tone(460, 280, 0.07, 'triangle', 0.02, 0.05);
        break;
      case 'wood_open':
        tone(140, 78, 0.18, 'sawtooth', 0.055);
        tone(96, 64, 0.16, 'triangle', 0.045, 0.07);
        break;
      case 'metal_open':
        tone(220, 145, 0.22, 'sawtooth', 0.05);
        tone(680, 420, 0.14, 'square', 0.025, 0.03);
        break;
      case 'locked':
        tone(130, 88, 0.09, 'square', 0.045);
        tone(110, 72, 0.09, 'square', 0.04, 0.09);
        break;
      case 'unlock':
        tone(360, 520, 0.1, 'triangle', 0.06);
        tone(540, 740, 0.14, 'sine', 0.055, 0.08);
        break;
      case 'switch':
        tone(620, 440, 0.05, 'square', 0.04);
        break;
      case 'cut':
        tone(880, 320, 0.08, 'sawtooth', 0.06);
        tone(520, 180, 0.1, 'square', 0.035, 0.05);
        break;
      case 'alarm':
        tone(440, 380, 0.18, 'sawtooth', 0.075);
        tone(440, 380, 0.18, 'sawtooth', 0.075, 0.22);
        break;
      case 'victory':
        tone(261.6, 261.6, 0.25, 'triangle', 0.07, 0);
        tone(329.6, 329.6, 0.25, 'triangle', 0.07, 0.14);
        tone(392.0, 392.0, 0.35, 'triangle', 0.08, 0.28);
        tone(523.2, 523.2, 0.55, 'sine', 0.08, 0.42);
        break;
    }
  }

  public dispose() {
    if (this.ambientOsc) {
      try {
        this.ambientOsc.stop();
      } catch {
        // ignore
      }
      this.ambientOsc.disconnect();
      this.ambientOsc = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.ambientStarted = false;
  }
}
