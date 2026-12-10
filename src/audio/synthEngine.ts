import type { Track } from '../data/catalog';

export interface SynthParams {
  speed: number;
  pitchSemitones: number;
  filterCutoffHz: number;
  waveform: 'auto' | 'sine' | 'triangle' | 'sawtooth' | 'square';
}

export const DEFAULT_SYNTH_PARAMS: SynthParams = {
  speed: 1,
  pitchSemitones: 0,
  filterCutoffHz: 1800,
  waveform: 'auto',
};

class WebAudioSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private stepTimer: number | null = null;
  private currentTrack: Track | null = null;
  private stepIndex = 0;
  private volume = 0.7;
  private muted = false;
  private params: SynthParams = { ...DEFAULT_SYNTH_PARAMS };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterFilter = this.ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.value = this.params.filterCutoffHz;
      this.masterFilter.Q.value = 1.2;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume * 0.25;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.8;

      this.masterFilter.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolume(vol: number, isMuted: boolean) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.muted = isMuted;
    if (this.masterGain && this.ctx) {
      const target = this.muted ? 0 : this.volume * 0.25;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
    }
  }

  public setParams(next: SynthParams) {
    const speedChanged = next.speed !== this.params.speed;
    this.params = { ...next };

    if (this.masterFilter && this.ctx) {
      this.masterFilter.frequency.setTargetAtTime(
        this.params.filterCutoffHz,
        this.ctx.currentTime,
        0.04
      );
    }

    if (speedChanged && this.stepTimer !== null && this.currentTrack) {
      this.start(this.currentTrack);
    }
  }

  public getDiagnostics() {
    return {
      state: this.ctx?.state ?? 'uninitialized',
      sampleRate: this.ctx?.sampleRate ?? 48000,
      fftBins: this.analyser?.frequencyBinCount ?? 64,
    };
  }

  public getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser) return false;
    this.analyser.getByteFrequencyData(target);
    return true;
  }

  public getWaveformData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser) return false;
    this.analyser.getByteTimeDomainData(target);
    return true;
  }

  public start(track: Track) {
    this.stop();
    this.currentTrack = track;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterFilter) return;

    const effectiveBpm = track.bpm * Math.max(0.5, this.params.speed);
    const stepMs = Math.max(110, Math.round((60 / effectiveBpm) * 500));
    this.triggerStep();
    this.stepTimer = window.setInterval(() => {
      this.triggerStep();
    }, stepMs);
  }

  public stop() {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private getPitchRatio(): number {
    return Math.pow(2, this.params.pitchSemitones / 12);
  }

  private triggerStep() {
    if (!this.ctx || !this.masterFilter || !this.currentTrack) return;
    if (this.ctx.state === 'suspended') return;

    const now = this.ctx.currentTime;
    const root = this.currentTrack.rootHz * this.getPitchRatio();
    const mood = this.currentTrack.mood;
    const step = this.stepIndex % 16;
    this.stepIndex += 1;

    const chordRoots =
      mood === 'pop' || mood === 'country'
        ? [1, 1.122, 1.335, 1.498]
        : [1, 0.891, 0.794, 0.891];
    const chordMult = chordRoots[Math.floor(step / 4) % chordRoots.length];

    const overrideWave =
      this.params.waveform === 'auto' ? null : this.params.waveform;

    // Warm pad / chord hit on beat 0 of every 4-step bar
    if (step % 4 === 0) {
      const intervals =
        mood === 'lofi' || mood === 'podcast'
          ? [1, 1.189, 1.498, 1.782]
          : [1, 1.25, 1.5];
      intervals.forEach((ratio) => {
        if (!this.ctx || !this.masterFilter) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type =
          overrideWave ??
          (mood === 'synthwave'
            ? 'sawtooth'
            : mood === 'rock'
              ? 'triangle'
              : 'sine');
        osc.frequency.setValueAtTime(root * chordMult * ratio * 2, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(
          mood === 'lofi' ? 680 : 1200,
          now
        );

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterFilter);

        osc.start(now);
        osc.stop(now + 0.9);
      });
    }

    // Bass groove
    if (
      mood !== 'podcast' &&
      (step % 2 === 0 || (mood === 'hiphop' && step % 3 === 0))
    ) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type =
        overrideWave ?? (mood === 'synthwave' ? 'triangle' : 'sine');
      osc.frequency.setValueAtTime(root * chordMult, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

      osc.connect(gain);
      gain.connect(this.masterFilter);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    // Subtle arpeggio / melody pluck
    if (mood !== 'podcast' && (step % 2 === 1 || mood === 'synthwave')) {
      const pentatonic = [1, 1.189, 1.335, 1.498, 1.782, 2];
      const noteMult = pentatonic[(step * 3) % pentatonic.length];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type =
        overrideWave ??
        (mood === 'indie' || mood === 'rock' ? 'triangle' : 'sine');
      osc.frequency.setValueAtTime(root * 4 * noteMult, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.masterFilter);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  }
}

export const synthEngine = new WebAudioSynthEngine();
