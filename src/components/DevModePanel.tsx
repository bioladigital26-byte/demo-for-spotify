import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_SYNTH_PARAMS,
  SynthParams,
  synthEngine,
} from '../audio/synthEngine';
import { Track, formatDuration } from '../data/catalog';
import { ActiveRoute } from './Sidebar';

interface DevModePanelProps {
  open: boolean;
  onClose: () => void;
  currentTrack: Track;
  currentTime: number;
  isPlaying: boolean;
  synthParams: SynthParams;
  onChangeSynthParams: (next: SynthParams) => void;
  activeCollectionId: string | null;
  queueCount: number;
  likedCount: number;
  route: ActiveRoute;
  onSeekNearEnd: () => void;
  onTogglePlay: () => void;
  onResetStorage: () => void;
}

export function DevModePanel({
  open,
  onClose,
  currentTrack,
  currentTime,
  isPlaying,
  synthParams,
  onChangeSynthParams,
  activeCollectionId,
  queueCount,
  likedCount,
  route,
  onSeekNearEnd,
  onTogglePlay,
  onResetStorage,
}: DevModePanelProps) {
  const [vizType, setVizType] = useState<'spectrum' | 'waveform'>('spectrum');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const diag = synthEngine.getDiagnostics();
    const bins = new Uint8Array(diag.fftBins);
    const wave = new Uint8Array(diag.fftBins * 2);
    let rafId = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle background grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      for (let y = h / 4; y < h; y += h / 4) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      if (vizType === 'spectrum') {
        const hasAudio = synthEngine.getFrequencyData(bins);
        const barCount = 32;
        const barWidth = (w - (barCount - 1) * 3) / barCount;

        for (let i = 0; i < barCount; i++) {
          const val = hasAudio && isPlaying ? bins[i] / 255 : 0.04;
          const barHeight = Math.max(3, val * (h - 12));
          const x = i * (barWidth + 3);
          const y = h - barHeight;

          ctx.fillStyle =
            val > 0.65
              ? '#4cf479'
              : val > 0.25
                ? '#1ed760'
                : 'rgba(187, 203, 184, 0.35)';
          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, 2);
          ctx.fill();
        }
      } else {
        const hasWave = synthEngine.getWaveformData(wave);
        ctx.strokeStyle = isPlaying ? '#4cf479' : 'rgba(187, 203, 184, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const len = wave.length;
        for (let i = 0; i < len; i++) {
          const v = hasWave && isPlaying ? wave[i] / 128.0 : 1.0;
          const y = (v * h) / 2;
          const x = (i / (len - 1)) * w;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, vizType, isPlaying]);

  if (!open) return null;

  const diag = synthEngine.getDiagnostics();
  const effectiveBpm = Math.round(currentTrack.bpm * synthParams.speed);
  const effectiveHz = (
    currentTrack.rootHz * Math.pow(2, synthParams.pitchSemitones / 12)
  ).toFixed(1);

  const stateSnapshot = {
    route,
    playback: {
      trackId: currentTrack.id,
      title: currentTrack.title,
      isPlaying,
      position: `${formatDuration(currentTime)} / ${formatDuration(currentTrack.durationSec)}`,
      activeCollectionId,
      queueCount,
      likedCount,
    },
    dsp: {
      ...synthParams,
      effectiveBpm,
      effectiveRootHz: Number(effectiveHz),
      audioContextState: diag.state,
      sampleRate: diag.sampleRate,
    },
  };

  const handleCopyJson = () => {
    navigator.clipboard
      ?.writeText(JSON.stringify(stateSnapshot, null, 2))
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {});
  };

  return (
    <aside
      aria-label="Developer Audio Studio"
      className="fixed top-16 right-0 bottom-[90px] w-80 xl:w-96 bg-surface border-l border-outline-variant/25 z-25 flex flex-col overflow-hidden shadow-2xl"
    >
      {/* Header */}
      <div className="px-space-md py-3 border-b border-outline-variant/20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-primary text-xl">
            tune
          </span>
          <h2 className="text-sm font-bold text-on-surface truncate">
            Audio &amp; Dev Studio
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
          aria-label="Close Dev Mode"
        >
          <span className="material-symbols-outlined text-lg">close</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-space-md flex flex-col gap-space-md">
        {/* Live Web Audio Analyzer */}
        <section className="bg-surface-container rounded-xl p-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-on-surface">
              Web Audio Output
            </span>
            <div className="flex items-center gap-1 bg-surface-container-lowest rounded-md p-0.5">
              <button
                type="button"
                onClick={() => setVizType('spectrum')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
                  vizType === 'spectrum'
                    ? 'bg-surface-container-high text-on-surface'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Spectrum
              </button>
              <button
                type="button"
                onClick={() => setVizType('waveform')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
                  vizType === 'waveform'
                    ? 'bg-surface-container-high text-on-surface'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Wave
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={320}
            height={88}
            className="w-full h-[88px] rounded-lg bg-surface-container-lowest"
          />

          {!isPlaying && (
            <button
              type="button"
              onClick={onTogglePlay}
              className="w-full py-1.5 rounded-lg bg-primary-container text-on-primary-container text-xs font-bold hover:bg-primary transition-colors flex items-center justify-center gap-1.5"
            >
              <span
                className="material-symbols-outlined text-base"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                play_arrow
              </span>
              Start Audio Synth
            </button>
          )}
        </section>

        {/* Live DSP Parameters */}
        <section className="bg-surface-container rounded-xl p-3 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-on-surface">
              Synth DSP Controls
            </span>
            <button
              type="button"
              onClick={() => onChangeSynthParams({ ...DEFAULT_SYNTH_PARAMS })}
              className="text-[11px] font-bold text-primary hover:underline"
            >
              Reset
            </button>
          </div>

          {/* Playback Speed */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-on-surface-variant">Tempo Speed</span>
              <span className="font-mono tabular-nums text-on-surface">
                {synthParams.speed.toFixed(2)}x · {effectiveBpm} BPM
              </span>
            </div>
            <input
              type="range"
              min={0.6}
              max={1.6}
              step={0.05}
              value={synthParams.speed}
              onChange={(e) =>
                onChangeSynthParams({
                  ...synthParams,
                  speed: Number(e.target.value),
                })
              }
              aria-label="Tempo Speed"
              className="w-full accent-[#1ed760] cursor-pointer"
            />
          </div>

          {/* Pitch Transpose */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-on-surface-variant">Pitch Shift</span>
              <span className="font-mono tabular-nums text-on-surface">
                {synthParams.pitchSemitones > 0
                  ? `+${synthParams.pitchSemitones}`
                  : synthParams.pitchSemitones}{' '}
                st · {effectiveHz} Hz
              </span>
            </div>
            <input
              type="range"
              min={-12}
              max={12}
              step={1}
              value={synthParams.pitchSemitones}
              onChange={(e) =>
                onChangeSynthParams({
                  ...synthParams,
                  pitchSemitones: Number(e.target.value),
                })
              }
              aria-label="Pitch Shift"
              className="w-full accent-[#1ed760] cursor-pointer"
            />
          </div>

          {/* Low-Pass Filter */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-on-surface-variant">Low-Pass Cutoff</span>
              <span className="font-mono tabular-nums text-on-surface">
                {synthParams.filterCutoffHz} Hz
              </span>
            </div>
            <input
              type="range"
              min={250}
              max={4000}
              step={50}
              value={synthParams.filterCutoffHz}
              onChange={(e) =>
                onChangeSynthParams({
                  ...synthParams,
                  filterCutoffHz: Number(e.target.value),
                })
              }
              aria-label="Low-Pass Cutoff"
              className="w-full accent-[#1ed760] cursor-pointer"
            />
          </div>

          {/* Oscillator Waveform */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-on-surface-variant">
              Oscillator Waveform
            </span>
            <div className="grid grid-cols-5 gap-1">
              {(
                ['auto', 'sine', 'triangle', 'sawtooth', 'square'] as const
              ).map((wf) => (
                <button
                  key={wf}
                  type="button"
                  onClick={() =>
                    onChangeSynthParams({ ...synthParams, waveform: wf })
                  }
                  className={`py-1.5 rounded text-[11px] font-bold capitalize transition-colors ${
                    synthParams.waveform === wf
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {wf === 'sawtooth' ? 'saw' : wf === 'triangle' ? 'tri' : wf}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Track & State Inspector */}
        <section className="bg-surface-container rounded-xl p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-on-surface">
              Player State Inspector
            </span>
            <button
              type="button"
              onClick={handleCopyJson}
              className="text-[11px] font-bold text-primary hover:underline"
            >
              {copied ? 'Copied' : 'Copy JSON'}
            </button>
          </div>

          <div className="bg-surface-container-lowest rounded-lg p-2.5 text-[11px] font-mono tabular-nums text-on-surface-variant flex flex-col gap-1">
            <div className="flex justify-between gap-2">
              <span>track.id</span>
              <span className="text-on-surface truncate">
                {currentTrack.id}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>track.mood</span>
              <span className="text-on-surface">{currentTrack.mood}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span>audio.ctx</span>
              <span className="text-on-surface">
                {diag.state} ({diag.sampleRate} Hz)
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>route</span>
              <span className="text-on-surface truncate">
                {route.view === 'collection' ? route.id : route.view}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>queue / liked</span>
              <span className="text-on-surface">
                {queueCount} / {likedCount}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={onSeekNearEnd}
              className="py-1.5 px-2 rounded-lg bg-surface-container-high hover:bg-surface-bright text-xs font-bold text-on-surface transition-colors whitespace-nowrap"
            >
              Skip to -3s
            </button>
            <button
              type="button"
              onClick={onResetStorage}
              className="py-1.5 px-2 rounded-lg bg-surface-container-high hover:bg-error-container hover:text-on-error-container text-xs font-bold text-on-surface transition-colors whitespace-nowrap"
            >
              Reset Library
            </button>
          </div>
        </section>
      </div>
    </aside>
  );
}
