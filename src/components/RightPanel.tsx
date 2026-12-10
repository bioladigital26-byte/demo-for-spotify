import { Track, formatDuration } from '../data/catalog';
import { CoverArt } from './CoverArt';

export type RightPanelMode = 'now-playing' | 'lyrics' | 'queue' | null;

interface RightPanelProps {
  mode: RightPanelMode;
  onClose: () => void;
  onChangeMode: (mode: Exclude<RightPanelMode, null>) => void;
  currentTrack: Track;
  currentTime: number;
  isPlaying: boolean;
  isLiked: boolean;
  onToggleLike: () => void;
  onSeek: (timeSec: number) => void;
  queueTracks: Track[];
  upNextTracks: Track[];
  onPlayTrack: (trackId: string) => void;
  onRemoveFromQueue: (index: number) => void;
  onClearQueue: () => void;
}

export function RightPanel({
  mode,
  onClose,
  onChangeMode,
  currentTrack,
  currentTime,
  isPlaying,
  isLiked,
  onToggleLike,
  onSeek,
  queueTracks,
  upNextTracks,
  onPlayTrack,
  onRemoveFromQueue,
  onClearQueue,
}: RightPanelProps) {
  if (!mode) return null;

  const activeLyricIndex = currentTrack.lyrics.reduce((acc, line, idx) => {
    if (currentTime >= line.time) return idx;
    return acc;
  }, 0);

  return (
    <aside className="fixed top-16 right-0 bottom-[90px] w-80 xl:w-96 bg-surface border-l border-outline-variant/20 z-20 flex flex-col overflow-hidden shadow-2xl">
      {/* Header Tabs */}
      <div className="px-space-md py-3 border-b border-outline-variant/20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-surface-container rounded-lg p-1">
          <button
            type="button"
            onClick={() => onChangeMode('now-playing')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
              mode === 'now-playing'
                ? 'bg-surface-container-high text-on-surface'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Playing
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('lyrics')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
              mode === 'lyrics'
                ? 'bg-surface-container-high text-on-surface'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Lyrics
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('queue')}
            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
              mode === 'queue'
                ? 'bg-surface-container-high text-on-surface'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Queue
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
          aria-label="Close panel"
        >
          <span className="material-symbols-outlined text-lg">close</span>
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-space-md">
        {mode === 'now-playing' && (
          <div className="flex flex-col gap-space-md">
            <div className="w-full aspect-square rounded-xl overflow-hidden bg-surface-container-high shadow-xl">
              <CoverArt
                src={currentTrack.coverUrl}
                alt={currentTrack.title}
                iconClassName="text-6xl text-primary"
              />
            </div>

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-xl font-extrabold text-on-surface truncate">
                  {currentTrack.title}
                </h3>
                <p className="text-sm text-on-surface-variant truncate mt-0.5">
                  {currentTrack.artist}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleLike}
                className={`mt-1 transition-transform hover:scale-110 ${
                  isLiked ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                }`}
                aria-label="Toggle favorite"
              >
                <span
                  className="material-symbols-outlined text-2xl"
                  style={
                    isLiked ? { fontVariationSettings: "'FILL' 1" } : undefined
                  }
                >
                  favorite
                </span>
              </button>
            </div>

            <div className="bg-surface-container rounded-xl p-space-md flex flex-col gap-2">
              <span className="text-xs font-bold text-on-surface">
                About the track
              </span>
              <div className="flex items-center justify-between text-xs text-on-surface-variant">
                <span>Album</span>
                <span className="text-on-surface font-medium truncate max-w-[170px]">
                  {currentTrack.album}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-on-surface-variant">
                <span>Tempo</span>
                <span className="text-on-surface font-mono tabular-nums">
                  {currentTrack.bpm} BPM
                </span>
              </div>
              {currentTrack.plays && (
                <div className="flex items-center justify-between text-xs text-on-surface-variant">
                  <span>Streams</span>
                  <span className="text-on-surface font-mono tabular-nums">
                    {currentTrack.plays}
                  </span>
                </div>
              )}
            </div>

            {upNextTracks.length > 0 && (
              <div className="bg-surface-container rounded-xl p-space-md flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-on-surface">
                    Next in queue
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeMode('queue')}
                    className="text-xs font-bold text-on-surface-variant hover:text-on-surface"
                  >
                    Open queue
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onPlayTrack(upNextTracks[0].id)}
                  className="flex items-center gap-3 p-1.5 rounded-lg hover:bg-surface-container-high transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded overflow-hidden shrink-0 bg-surface-bright">
                    <CoverArt
                      src={upNextTracks[0].coverUrl}
                      alt={upNextTracks[0].title}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-on-surface truncate">
                      {upNextTracks[0].title}
                    </p>
                    <p className="text-xs text-on-surface-variant truncate">
                      {upNextTracks[0].artist}
                    </p>
                  </div>
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'lyrics' && (
          <div className="flex flex-col gap-space-md">
            <div className="flex items-center gap-3 pb-3 border-b border-outline-variant/20">
              <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-surface-bright">
                <CoverArt src={currentTrack.coverUrl} alt={currentTrack.title} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-on-surface truncate">
                  {currentTrack.title}
                </p>
                <p className="text-xs text-on-surface-variant truncate">
                  {currentTrack.artist}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 py-2">
              {currentTrack.lyrics.map((line, idx) => {
                const isActive = idx === activeLyricIndex;
                const isPast = idx < activeLyricIndex;
                return (
                  <button
                    key={`${line.time}-${idx}`}
                    type="button"
                    onClick={() => onSeek(line.time)}
                    className={`text-left transition-colors rounded-lg px-2 py-1.5 hover:bg-surface-container ${
                      isActive
                        ? 'text-primary font-extrabold text-lg leading-snug'
                        : isPast
                          ? 'text-on-surface/75 font-semibold text-base'
                          : 'text-on-surface-variant font-semibold text-base'
                    }`}
                  >
                    <span className="text-[10px] font-mono tabular-nums opacity-60 block mb-0.5">
                      {formatDuration(line.time)}
                    </span>
                    {line.text}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {mode === 'queue' && (
          <div className="flex flex-col gap-space-lg">
            <div>
              <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">
                Now playing
              </h4>
              <div className="flex items-center gap-3 p-2 rounded-lg bg-surface-container-high">
                <div className="w-11 h-11 rounded overflow-hidden shrink-0 bg-surface-bright">
                  <CoverArt
                    src={currentTrack.coverUrl}
                    alt={currentTrack.title}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-primary truncate">
                    {currentTrack.title}
                  </p>
                  <p className="text-xs text-on-surface-variant truncate">
                    {currentTrack.artist}
                  </p>
                </div>
                {isPlaying && (
                  <span className="material-symbols-outlined text-primary text-lg">
                    graphic_eq
                  </span>
                )}
              </div>
            </div>

            {queueTracks.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                    Next in queue
                  </h4>
                  <button
                    type="button"
                    onClick={onClearQueue}
                    className="text-xs font-bold text-on-surface-variant hover:text-on-surface"
                  >
                    Clear queue
                  </button>
                </div>
                <div className="flex flex-col gap-1">
                  {queueTracks.map((track, idx) => (
                    <div
                      key={`${track.id}-q-${idx}`}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-surface-container group"
                    >
                      <button
                        type="button"
                        onClick={() => onPlayTrack(track.id)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left"
                      >
                        <div className="w-10 h-10 rounded overflow-hidden shrink-0 bg-surface-bright">
                          <CoverArt src={track.coverUrl} alt={track.title} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-on-surface truncate">
                            {track.title}
                          </p>
                          <p className="text-xs text-on-surface-variant truncate">
                            {track.artist}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFromQueue(idx)}
                        className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-error"
                        aria-label="Remove from queue"
                      >
                        <span className="material-symbols-outlined text-lg">
                          close
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">
                Next up
              </h4>
              <div className="flex flex-col gap-1">
                {upNextTracks.slice(0, 8).map((track) => (
                  <button
                    key={`${track.id}-up`}
                    type="button"
                    onClick={() => onPlayTrack(track.id)}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-container text-left transition-colors"
                  >
                    <div className="w-10 h-10 rounded overflow-hidden shrink-0 bg-surface-bright">
                      <CoverArt src={track.coverUrl} alt={track.title} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-on-surface truncate">
                        {track.title}
                      </p>
                      <p className="text-xs text-on-surface-variant truncate">
                        {track.artist}
                      </p>
                    </div>
                    <span className="text-xs text-on-surface-variant tabular-nums">
                      {formatDuration(track.durationSec)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
