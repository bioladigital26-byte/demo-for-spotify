import { useRef, useState } from 'react';
import { Track, formatDuration } from '../data/catalog';
import { CoverArt } from './CoverArt';
import { RightPanelMode } from './RightPanel';

export type RepeatMode = 'off' | 'all' | 'one';

interface PlayerBarProps {
  currentTrack: Track;
  isPlaying: boolean;
  currentTime: number;
  shuffle: boolean;
  repeat: RepeatMode;
  volume: number;
  muted: boolean;
  isLiked: boolean;
  rightPanelMode: RightPanelMode;
  miniPlayerOpen: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (timeSec: number) => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onToggleLike: () => void;
  onToggleRightPanel: (mode: Exclude<RightPanelMode, null>) => void;
  onToggleMiniPlayer: () => void;
  onToggleFullscreen: () => void;
  onOpenTrackAlbum: () => void;
}

const DEVICES = [
  { id: 'browser', name: 'This Web Browser', icon: 'computer' },
  { id: 'living-room', name: 'Living Room Studio Monitors', icon: 'speaker' },
  { id: 'headphones', name: 'Wireless Studio Headphones', icon: 'headphones' },
];

export function PlayerBar({
  currentTrack,
  isPlaying,
  currentTime,
  shuffle,
  repeat,
  volume,
  muted,
  isLiked,
  rightPanelMode,
  miniPlayerOpen,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onToggleShuffle,
  onCycleRepeat,
  onVolumeChange,
  onToggleMute,
  onToggleLike,
  onToggleRightPanel,
  onToggleMiniPlayer,
  onToggleFullscreen,
  onOpenTrackAlbum,
}: PlayerBarProps) {
  const [devicesOpen, setDevicesOpen] = useState(false);
  const [activeDeviceId, setActiveDeviceId] = useState('browser');
  const progressRef = useRef<HTMLDivElement | null>(null);
  const volumeRef = useRef<HTMLDivElement | null>(null);

  const progressPct =
    currentTrack.durationSec > 0
      ? Math.min(100, Math.max(0, (currentTime / currentTrack.durationSec) * 100))
      : 0;

  const displayVolPct = muted ? 0 : Math.round(volume * 100);

  const handleProgressSeek = (clientX: number) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onSeek(Math.round(ratio * currentTrack.durationSec));
  };

  const handleVolumeSeek = (clientX: number) => {
    if (!volumeRef.current) return;
    const rect = volumeRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onVolumeChange(ratio);
  };

  const volumeIcon =
    muted || volume === 0
      ? 'volume_off'
      : volume < 0.45
        ? 'volume_down'
        : 'volume_up';

  return (
    <footer className="fixed bottom-0 left-0 right-0 h-[90px] bg-surface z-40 px-3 sm:px-space-md flex items-center justify-between select-none shadow-[0_-4px_16px_rgba(0,0,0,0.5)]">
      {/* Left: Track Info */}
      <div className="flex items-center gap-3 sm:gap-space-md w-[30%] min-w-[150px] sm:min-w-[200px]">
        <button
          type="button"
          onClick={onOpenTrackAlbum}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-surface-container-high overflow-hidden flex-shrink-0 flex items-center justify-center hover:opacity-90 transition-opacity"
          aria-label="Open track details"
        >
          <CoverArt
            src={currentTrack.coverUrl}
            alt={currentTrack.title}
            fallbackIcon="music_note"
            iconClassName="text-3xl text-primary"
          />
        </button>

        <div className="flex flex-col min-w-0">
          <button
            type="button"
            onClick={onOpenTrackAlbum}
            className="text-left text-[0.875rem] font-bold text-on-surface truncate hover:underline cursor-pointer"
          >
            {currentTrack.title}
          </button>
          <button
            type="button"
            onClick={onOpenTrackAlbum}
            className="text-left text-[0.75rem] text-on-surface-variant truncate hover:underline cursor-pointer"
          >
            {currentTrack.artist}
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleLike}
          className={`hover:scale-105 transition-transform ml-1 flex-shrink-0 ${
            isLiked
              ? 'text-primary'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
          aria-label={isLiked ? 'Unlike song' : 'Like song'}
        >
          <span
            className="material-symbols-outlined text-xl"
            style={
              isLiked ? { fontVariationSettings: "'FILL' 1" } : undefined
            }
          >
            favorite
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleMiniPlayer}
          className={`hidden md:flex transition-colors flex-shrink-0 ${
            miniPlayerOpen
              ? 'text-primary'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
          aria-label="Toggle mini player"
          title="Mini player"
        >
          <span className="material-symbols-outlined text-xl">
            picture_in_picture_alt
          </span>
        </button>
      </div>

      {/* Center: Playback Controls & Progress */}
      <div className="flex flex-col items-center gap-space-xs max-w-2xl w-[40%] px-2">
        <div className="flex items-center gap-3 sm:gap-space-lg">
          <button
            type="button"
            onClick={onToggleShuffle}
            className={`hidden sm:flex transition-colors ${
              shuffle
                ? 'text-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
            aria-label="Shuffle"
            title="Shuffle"
          >
            <span className="material-symbols-outlined text-xl">shuffle</span>
          </button>

          <button
            type="button"
            onClick={onPrev}
            className="text-on-surface-variant hover:text-on-surface transition-colors"
            aria-label="Previous track"
          >
            <span
              className="material-symbols-outlined text-2xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              skip_previous
            </span>
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className="w-9 h-9 rounded-full bg-on-surface text-surface flex items-center justify-center hover:scale-105 transition-transform"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            <span
              className="material-symbols-outlined text-2xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
          </button>

          <button
            type="button"
            onClick={onNext}
            className="text-on-surface-variant hover:text-on-surface transition-colors"
            aria-label="Next track"
          >
            <span
              className="material-symbols-outlined text-2xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              skip_next
            </span>
          </button>

          <button
            type="button"
            onClick={onCycleRepeat}
            className={`hidden sm:flex transition-colors ${
              repeat !== 'off'
                ? 'text-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
            aria-label={`Repeat mode: ${repeat}`}
            title={`Repeat: ${repeat}`}
          >
            <span className="material-symbols-outlined text-xl">
              {repeat === 'one' ? 'repeat_one' : 'repeat'}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-space-sm w-full">
          <span className="text-[0.75rem] text-on-surface-variant min-w-[34px] text-right tabular-nums">
            {formatDuration(currentTime)}
          </span>
          <div
            ref={progressRef}
            role="slider"
            tabIndex={0}
            aria-label="Playback progress"
            aria-valuemin={0}
            aria-valuemax={currentTrack.durationSec}
            aria-valuenow={Math.round(currentTime)}
            onClick={(e) => handleProgressSeek(e.clientX)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') onSeek(Math.min(currentTrack.durationSec, currentTime + 5));
              if (e.key === 'ArrowLeft') onSeek(Math.max(0, currentTime - 5));
            }}
            className="flex-1 h-3 flex items-center cursor-pointer group relative"
          >
            <div className="w-full h-1 bg-surface-container-highest rounded-full relative flex items-center">
              <div
                className="h-full bg-primary rounded-full group-hover:bg-primary-container transition-colors"
                style={{ width: `${progressPct}%` }}
              />
              <div
                className="w-3 h-3 rounded-full bg-on-surface opacity-0 group-hover:opacity-100 absolute -translate-x-1/2 shadow-md transition-opacity"
                style={{ left: `${progressPct}%` }}
              />
            </div>
          </div>
          <span className="text-[0.75rem] text-on-surface-variant min-w-[34px] tabular-nums">
            {formatDuration(currentTrack.durationSec)}
          </span>
        </div>
      </div>

      {/* Right: Utility & Audio Controls */}
      <div className="relative flex items-center justify-end gap-2 sm:gap-space-md w-[30%] min-w-[120px] sm:min-w-[200px] text-on-surface-variant">
        <button
          type="button"
          onClick={() => onToggleRightPanel('now-playing')}
          className={`hidden xl:flex transition-colors ${
            rightPanelMode === 'now-playing'
              ? 'text-primary'
              : 'hover:text-on-surface'
          }`}
          aria-label="Now Playing view"
          title="Now Playing view"
        >
          <span className="material-symbols-outlined text-xl">slideshow</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleRightPanel('lyrics')}
          className={`hidden md:flex transition-colors ${
            rightPanelMode === 'lyrics'
              ? 'text-primary'
              : 'hover:text-on-surface'
          }`}
          aria-label="Lyrics"
          title="Lyrics"
        >
          <span className="material-symbols-outlined text-xl">mic</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleRightPanel('queue')}
          className={`transition-colors ${
            rightPanelMode === 'queue'
              ? 'text-primary'
              : 'hover:text-on-surface'
          }`}
          aria-label="Queue"
          title="Queue"
        >
          <span className="material-symbols-outlined text-xl">queue_music</span>
        </button>

        <button
          type="button"
          onClick={() => setDevicesOpen((o) => !o)}
          className={`hidden lg:flex transition-colors ${
            devicesOpen ? 'text-primary' : 'hover:text-on-surface'
          }`}
          aria-label="Connect to a device"
          title="Connect to a device"
        >
          <span className="material-symbols-outlined text-xl">
            speaker_group
          </span>
        </button>

        <div className="hidden sm:flex items-center gap-space-xs">
          <button
            type="button"
            onClick={onToggleMute}
            className="hover:text-on-surface transition-colors"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            <span className="material-symbols-outlined text-xl">
              {volumeIcon}
            </span>
          </button>
          <div
            ref={volumeRef}
            role="slider"
            tabIndex={0}
            aria-label="Volume"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={displayVolPct}
            onClick={(e) => handleVolumeSeek(e.clientX)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') onVolumeChange(Math.min(1, volume + 0.1));
              if (e.key === 'ArrowLeft') onVolumeChange(Math.max(0, volume - 0.1));
            }}
            className="w-20 lg:w-24 h-3 flex items-center cursor-pointer group relative"
          >
            <div className="w-full h-1 bg-surface-container-highest rounded-full relative flex items-center">
              <div
                className="h-full bg-on-surface rounded-full group-hover:bg-primary transition-colors"
                style={{ width: `${displayVolPct}%` }}
              />
              <div
                className="w-2.5 h-2.5 rounded-full bg-on-surface opacity-0 group-hover:opacity-100 absolute -translate-x-1/2 transition-opacity"
                style={{ left: `${displayVolPct}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleMiniPlayer}
          className={`hidden xl:flex transition-colors ${
            miniPlayerOpen ? 'text-primary' : 'hover:text-on-surface'
          }`}
          aria-label="Open mini player"
          title="Open mini player"
        >
          <span className="material-symbols-outlined text-xl">open_in_new</span>
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          className="hover:text-on-surface transition-colors"
          aria-label="Fullscreen player"
          title="Fullscreen"
        >
          <span className="material-symbols-outlined text-xl">fullscreen</span>
        </button>

        {/* Connect to a device popover */}
        {devicesOpen && (
          <div className="absolute right-4 bottom-20 w-72 bg-surface-container-high rounded-xl shadow-2xl p-space-md z-50 border border-outline-variant/40 text-on-surface">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold">Connect to a device</h4>
              <button
                type="button"
                onClick={() => setDevicesOpen(false)}
                className="text-xs text-on-surface-variant hover:text-on-surface"
              >
                Close
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              {DEVICES.map((dev) => {
                const active = dev.id === activeDeviceId;
                return (
                  <button
                    key={dev.id}
                    type="button"
                    onClick={() => {
                      setActiveDeviceId(dev.id);
                      setDevicesOpen(false);
                    }}
                    className={`flex items-center gap-3 p-2.5 rounded-lg text-left transition-colors ${
                      active
                        ? 'bg-primary-container/15 text-primary'
                        : 'hover:bg-surface-bright text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-xl">
                      {dev.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold truncate">{dev.name}</p>
                      <p className="text-[11px] opacity-75">
                        {active ? 'Listening on this device' : 'Available'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </footer>
  );
}
