import { useMemo } from 'react';
import {
  CollectionItem,
  STITCH_ASSETS,
  Track,
  formatDuration,
} from '../data/catalog';
import { CoverArt } from './CoverArt';

interface SearchViewProps {
  query: string;
  onQueryChange: (q: string) => void;
  tracks: Track[];
  collections: CollectionItem[];
  likedTrackIds: Set<string>;
  activeTrackId: string;
  isPlaying: boolean;
  onPlayTrack: (trackId: string, collectionId?: string) => void;
  onOpenCollection: (id: string) => void;
  onToggleLikeTrack: (trackId: string) => void;
  onAddToQueue: (trackId: string) => void;
}

const BROWSE_CATEGORIES = [
  {
    id: 'pop',
    label: 'Pop',
    query: 'Pop',
    color: 'from-pink-600 to-rose-900',
    img: STITCH_ASSETS.todaysTopHits,
  },
  {
    id: 'hiphop',
    label: 'Hip-Hop',
    query: 'Kendrick',
    color: 'from-amber-600 to-stone-900',
    img: STITCH_ASSETS.rapCaviar,
  },
  {
    id: 'synthwave',
    label: 'Synthwave',
    query: 'Weeknd',
    color: 'from-fuchsia-700 to-indigo-950',
    img: STITCH_ASSETS.dailyMix1,
  },
  {
    id: 'indie',
    label: 'Indie & Alt',
    query: 'Tame Impala',
    color: 'from-purple-700 to-slate-900',
    img: STITCH_ASSETS.currents,
  },
  {
    id: 'lofi',
    label: 'Focus & Lofi',
    query: 'Lofi',
    color: 'from-emerald-700 to-teal-950',
    img: STITCH_ASSETS.lofiBeats,
  },
  {
    id: 'rock',
    label: 'Rock',
    query: 'Rock',
    color: 'from-red-700 to-neutral-950',
    img: STITCH_ASSETS.rockClassics,
  },
  {
    id: 'country',
    label: 'Country',
    query: 'Country',
    color: 'from-orange-700 to-amber-950',
    img: STITCH_ASSETS.hotCountry,
  },
  {
    id: 'podcasts',
    label: 'Podcasts',
    query: 'Podcast',
    color: 'from-teal-700 to-emerald-950',
    img: STITCH_ASSETS.discoverWeekly,
  },
];

export function SearchView({
  query,
  onQueryChange,
  tracks,
  collections,
  likedTrackIds,
  activeTrackId,
  isPlaying,
  onPlayTrack,
  onOpenCollection,
  onToggleLikeTrack,
  onAddToQueue,
}: SearchViewProps) {
  const trimmed = query.trim().toLowerCase();

  const matchingTracks = useMemo(() => {
    if (!trimmed) return [];
    return tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(trimmed) ||
        t.artist.toLowerCase().includes(trimmed) ||
        t.album.toLowerCase().includes(trimmed) ||
        t.mood.toLowerCase().includes(trimmed)
    );
  }, [tracks, trimmed]);

  const matchingCollections = useMemo(() => {
    if (!trimmed) return [];
    return collections.filter(
      (c) =>
        c.title.toLowerCase().includes(trimmed) ||
        c.subtitle.toLowerCase().includes(trimmed) ||
        c.curator.toLowerCase().includes(trimmed) ||
        c.description.toLowerCase().includes(trimmed)
    );
  }, [collections, trimmed]);

  if (!trimmed) {
    return (
      <div className="flex flex-col gap-space-lg pb-space-xl">
        <div>
          <h1 className="text-[1.75rem] font-extrabold text-on-surface tracking-tight">
            Browse all
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Explore curated mixes, genres, and podcasts or type in the search bar above.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-space-md">
          {BROWSE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onQueryChange(cat.query)}
              className={`relative h-32 rounded-xl overflow-hidden bg-gradient-to-br ${cat.color} p-space-md text-left group hover:scale-[1.02] transition-transform shadow-md`}
            >
              <span className="text-lg font-extrabold text-white relative z-10">
                {cat.label}
              </span>
              <div className="w-20 h-20 rounded-lg overflow-hidden shadow-xl absolute -bottom-2 -right-2 rotate-[20deg] group-hover:rotate-[14deg] transition-transform">
                <CoverArt src={cat.img} alt={cat.label} />
              </div>
            </button>
          ))}
        </div>

        <section className="flex flex-col gap-space-md mt-space-sm">
          <h2 className="text-xl font-bold text-on-surface">Popular tracks right now</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {tracks.slice(0, 6).map((track) => {
              const current = activeTrackId === track.id;
              return (
                <div
                  key={track.id}
                  onClick={() => onPlayTrack(track.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onPlayTrack(track.id);
                    }
                  }}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-surface-container-low/70 hover:bg-surface-container-high transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-md overflow-hidden shrink-0 bg-surface-bright relative">
                      <CoverArt src={track.coverUrl} alt={track.title} />
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-bold truncate ${
                          current ? 'text-primary' : 'text-on-surface'
                        }`}
                      >
                        {track.title}
                      </p>
                      <p className="text-xs text-on-surface-variant truncate">
                        {track.artist}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-on-surface-variant tabular-nums">
                      {formatDuration(track.durationSec)}
                    </span>
                    <span
                      className="material-symbols-outlined text-primary text-2xl opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {current && isPlaying ? 'pause_circle' : 'play_circle'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  const topTrack = matchingTracks[0];
  const topCollection = matchingCollections[0];

  if (matchingTracks.length === 0 && matchingCollections.length === 0) {
    return (
      <div className="py-20 text-center">
        <span className="material-symbols-outlined text-5xl text-on-surface-variant mb-3">
          search_off
        </span>
        <h2 className="text-xl font-bold text-on-surface">
          No results found for &ldquo;{query}&rdquo;
        </h2>
        <p className="text-sm text-on-surface-variant mt-1">
          Check your spelling or try searching for an artist, album, or genre.
        </p>
        <button
          type="button"
          onClick={() => onQueryChange('')}
          className="mt-4 px-5 py-2 rounded-full bg-on-surface text-surface text-sm font-bold hover:scale-105 transition-transform"
        >
          Browse all genres
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-space-xl pb-space-xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        {/* Top Result */}
        {(topTrack || topCollection) && (
          <div className="lg:col-span-5 flex flex-col gap-space-sm">
            <h2 className="text-xl font-bold text-on-surface">Top result</h2>
            {topTrack ? (
              <div
                onClick={() => onPlayTrack(topTrack.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPlayTrack(topTrack.id);
                  }
                }}
                className="group relative bg-surface-container-low/80 hover:bg-surface-container-high p-space-lg rounded-xl transition-colors cursor-pointer flex flex-col justify-between min-h-[210px]"
              >
                <div className="w-24 h-24 rounded-lg overflow-hidden shadow-xl bg-surface-bright">
                  <CoverArt src={topTrack.coverUrl} alt={topTrack.title} />
                </div>
                <div className="mt-4">
                  <h3 className="text-2xl font-extrabold text-on-surface truncate">
                    {topTrack.title}
                  </h3>
                  <p className="text-sm text-on-surface-variant mt-1">
                    Song · <span className="text-on-surface font-medium">{topTrack.artist}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayTrack(topTrack.id);
                  }}
                  aria-label={`Play ${topTrack.title}`}
                  className="absolute bottom-5 right-5 w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all shadow-xl hover:scale-105 hover:bg-primary"
                >
                  <span
                    className="material-symbols-outlined text-3xl"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    {activeTrackId === topTrack.id && isPlaying ? 'pause' : 'play_arrow'}
                  </span>
                </button>
              </div>
            ) : topCollection ? (
              <div
                onClick={() => onOpenCollection(topCollection.id)}
                role="button"
                tabIndex={0}
                className="group relative bg-surface-container-low/80 hover:bg-surface-container-high p-space-lg rounded-xl transition-colors cursor-pointer flex flex-col justify-between min-h-[210px]"
              >
                <div className="w-24 h-24 rounded-lg overflow-hidden shadow-xl bg-surface-bright">
                  <CoverArt
                    src={topCollection.coverUrl}
                    alt={topCollection.title}
                  />
                </div>
                <div className="mt-4">
                  <h3 className="text-2xl font-extrabold text-on-surface truncate">
                    {topCollection.title}
                  </h3>
                  <p className="text-sm text-on-surface-variant mt-1 capitalize">
                    {topCollection.kind} · {topCollection.curator}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* Songs */}
        {matchingTracks.length > 0 && (
          <div className="lg:col-span-7 flex flex-col gap-space-sm">
            <h2 className="text-xl font-bold text-on-surface">Songs</h2>
            <div className="flex flex-col gap-1">
              {matchingTracks.slice(0, 5).map((track) => {
                const isCurrent = activeTrackId === track.id;
                const liked = likedTrackIds.has(track.id);
                return (
                  <div
                    key={track.id}
                    onClick={() => onPlayTrack(track.id)}
                    className={`group flex items-center justify-between gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-surface-container-high'
                        : 'hover:bg-surface-container'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded overflow-hidden shrink-0 bg-surface-bright">
                        <CoverArt src={track.coverUrl} alt={track.title} />
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-bold truncate ${
                            isCurrent ? 'text-primary' : 'text-on-surface'
                          }`}
                        >
                          {track.title}
                        </p>
                        <p className="text-xs text-on-surface-variant truncate">
                          {track.artist}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-3 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleLikeTrack(track.id)}
                        className={
                          liked
                            ? 'text-primary'
                            : 'text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-on-surface'
                        }
                        aria-label="Like track"
                      >
                        <span
                          className="material-symbols-outlined text-lg"
                          style={
                            liked
                              ? { fontVariationSettings: "'FILL' 1" }
                              : undefined
                          }
                        >
                          favorite
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToQueue(track.id)}
                        className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-on-surface"
                        aria-label="Add to queue"
                      >
                        <span className="material-symbols-outlined text-lg">
                          playlist_add
                        </span>
                      </button>
                      <span className="text-xs text-on-surface-variant tabular-nums min-w-[36px] text-right">
                        {formatDuration(track.durationSec)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Playlists & Albums */}
      {matchingCollections.length > 0 && (
        <section className="flex flex-col gap-space-md">
          <h2 className="text-xl font-bold text-on-surface">
            Playlists &amp; Albums
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-space-lg">
            {matchingCollections.map((item) => (
              <div
                key={item.id}
                onClick={() => onOpenCollection(item.id)}
                role="button"
                tabIndex={0}
                className="group bg-surface-container-low/70 hover:bg-surface-container-high/70 p-space-md rounded-xl transition-all cursor-pointer flex flex-col"
              >
                <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-space-md bg-surface-bright shadow-md">
                  <CoverArt
                    src={item.coverUrl}
                    alt={item.title}
                    fallbackIcon={item.fallbackIcon || 'album'}
                  />
                </div>
                <h3 className="text-sm font-bold text-on-surface truncate">
                  {item.title}
                </h3>
                <p className="text-xs text-on-surface-variant truncate mt-1">
                  {item.subtitle}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
