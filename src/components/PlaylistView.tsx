import { useMemo, useState } from 'react';
import {
  CollectionItem,
  Track,
  formatDuration,
} from '../data/catalog';
import { CoverArt } from './CoverArt';

interface PlaylistViewProps {
  collection: CollectionItem;
  allTracks: Track[];
  likedTrackIds: Set<string>;
  libraryIds: string[];
  activeTrackId: string;
  activeCollectionId: string | null;
  isPlaying: boolean;
  shuffle: boolean;
  onPlayTrack: (trackId: string, collectionId: string) => void;
  onPlayCollection: (collectionId: string) => void;
  onToggleShuffle: () => void;
  onToggleLikeTrack: (trackId: string) => void;
  onToggleLibraryCollection: (collectionId: string) => void;
  onAddToQueue: (trackId: string) => void;
  onAddTrackToCollection?: (collectionId: string, trackId: string) => void;
  onRemoveTrackFromCollection?: (collectionId: string, trackId: string) => void;
}

export function PlaylistView({
  collection,
  allTracks,
  likedTrackIds,
  libraryIds,
  activeTrackId,
  activeCollectionId,
  isPlaying,
  shuffle,
  onPlayTrack,
  onPlayCollection,
  onToggleShuffle,
  onToggleLikeTrack,
  onToggleLibraryCollection,
  onAddToQueue,
  onAddTrackToCollection,
  onRemoveTrackFromCollection,
}: PlaylistViewProps) {
  const [filterText, setFilterText] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);

  const isLikedCollection = collection.id === 'playlist-liked-songs';
  const isCustomPlaylist = collection.id.startsWith('custom-playlist-');
  const isSavedInLibrary = libraryIds.includes(collection.id);

  const collectionTracks = useMemo(() => {
    if (isLikedCollection) {
      return allTracks.filter((t) => likedTrackIds.has(t.id));
    }
    return collection.trackIds
      .map((id) => allTracks.find((t) => t.id === id))
      .filter((t): t is Track => Boolean(t));
  }, [collection, allTracks, isLikedCollection, likedTrackIds]);

  const filteredTracks = useMemo(() => {
    if (!filterText.trim()) return collectionTracks;
    const q = filterText.toLowerCase();
    return collectionTracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q)
    );
  }, [collectionTracks, filterText]);

  const totalDurationSec = useMemo(
    () => collectionTracks.reduce((acc, t) => acc + t.durationSec, 0),
    [collectionTracks]
  );

  const formatTotalDuration = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    if (hrs > 0) return `${hrs} hr ${mins} min`;
    return `${mins} min`;
  };

  const isCollectionPlaying =
    activeCollectionId === collection.id && isPlaying;

  const availableToAdd = useMemo(() => {
    const existing = new Set(collection.trackIds);
    return allTracks.filter((t) => !existing.has(t.id));
  }, [allTracks, collection.trackIds]);

  return (
    <div className="flex flex-col w-full relative pb-space-xl">
      {/* Dynamic Atmospheric Header Gradient */}
      <div
        className={`absolute -top-16 -left-4 lg:-left-space-lg -right-4 lg:-right-space-lg h-[380px] bg-gradient-to-b ${collection.gradientFrom} to-transparent pointer-events-none z-0`}
      />

      <div className="relative z-10 flex flex-col gap-space-lg">
        {/* Hero Header */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-space-lg pt-space-md">
          <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-xl overflow-hidden shadow-2xl flex-shrink-0 bg-surface-container-high">
            {isLikedCollection ? (
              <div className="w-full h-full bg-gradient-to-br from-[#450af5] to-[#8e8ee5] flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-white text-6xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  favorite
                </span>
              </div>
            ) : (
              <CoverArt
                src={collection.coverUrl}
                alt={collection.title}
                fallbackIcon={collection.fallbackIcon || 'queue_music'}
                iconClassName="text-5xl text-on-surface-variant"
              />
            )}
          </div>

          <div className="flex flex-col gap-space-sm min-w-0">
            <span className="text-xs font-bold tracking-wider uppercase text-on-surface/90">
              {collection.kind}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-on-surface text-balance leading-tight">
              {collection.title}
            </h1>
            <p className="text-sm text-on-surface-variant max-w-2xl">
              {collection.description}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 text-sm text-on-surface mt-1 tabular-nums">
              <span className="font-bold">{collection.curator}</span>
              <span aria-hidden="true">·</span>
              <span>
                {collectionTracks.length}{' '}
                {collectionTracks.length === 1 ? 'song' : 'songs'}
              </span>
              {totalDurationSec > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-on-surface-variant">
                    {formatTotalDuration(totalDurationSec)}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-space-md py-space-xs">
          <div className="flex items-center gap-space-md">
            <button
              type="button"
              onClick={() => onPlayCollection(collection.id)}
              disabled={collectionTracks.length === 0}
              className="w-14 h-14 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center hover:scale-105 hover:bg-primary transition-transform shadow-xl disabled:opacity-40"
              aria-label={isCollectionPlaying ? 'Pause' : 'Play'}
            >
              <span
                className="material-symbols-outlined text-3xl"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                {isCollectionPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleShuffle}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                shuffle
                  ? 'text-primary bg-surface-container-high'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
              title="Toggle shuffle"
              aria-label="Toggle shuffle"
            >
              <span className="material-symbols-outlined text-2xl">
                shuffle
              </span>
            </button>

            {!isLikedCollection && (
              <button
                type="button"
                onClick={() => onToggleLibraryCollection(collection.id)}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  isSavedInLibrary
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
                title={
                  isSavedInLibrary
                    ? 'Remove from Your Library'
                    : 'Save to Your Library'
                }
                aria-label={
                  isSavedInLibrary
                    ? 'Remove from Your Library'
                    : 'Save to Your Library'
                }
              >
                <span
                  className="material-symbols-outlined text-2xl"
                  style={
                    isSavedInLibrary
                      ? { fontVariationSettings: "'FILL' 1" }
                      : undefined
                  }
                >
                  {isSavedInLibrary ? 'check_circle' : 'add_circle'}
                </span>
              </button>
            )}

            {isCustomPlaylist && onAddTrackToCollection && (
              <button
                type="button"
                onClick={() => setAddModalOpen((prev) => !prev)}
                className="px-4 py-2 rounded-full bg-surface-container-high hover:bg-surface-bright text-on-surface text-xs font-bold transition-colors whitespace-nowrap shrink-0"
              >
                {addModalOpen ? 'Done adding' : '+ Add songs'}
              </button>
            )}
          </div>

          <div className="relative w-full sm:w-64">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">
              search
            </span>
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter in playlist"
              className="w-full h-9 pl-9 pr-3 rounded-full bg-surface-container-high/80 text-sm text-on-surface placeholder:text-on-surface-variant outline-none focus:bg-surface-bright"
            />
          </div>
        </div>

        {/* Add Tracks Drawer for Custom Playlists */}
        {isCustomPlaylist && addModalOpen && onAddTrackToCollection && (
          <div className="bg-surface-container rounded-xl p-space-md border border-outline-variant/30">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-on-surface">
                Recommended songs to add
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="text-xs text-on-surface-variant hover:text-on-surface"
              >
                Close
              </button>
            </div>
            {availableToAdd.length === 0 ? (
              <p className="text-xs text-on-surface-variant">
                All catalog tracks are already in this playlist.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                {availableToAdd.map((track) => (
                  <div
                    key={track.id}
                    className="flex items-center justify-between gap-3 p-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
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
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onAddTrackToCollection(collection.id, track.id)
                      }
                      className="px-3 py-1 rounded-full border border-outline-variant hover:border-on-surface text-xs font-bold text-on-surface shrink-0"
                    >
                      Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tracklist Table */}
        {filteredTracks.length === 0 ? (
          <div className="py-12 text-center bg-surface-container-low/50 rounded-xl">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-2">
              music_off
            </span>
            <p className="text-sm font-bold text-on-surface">
              {collectionTracks.length === 0
                ? 'This playlist has no songs yet'
                : 'No songs match your filter'}
            </p>
            <p className="text-xs text-on-surface-variant mt-1">
              {collectionTracks.length === 0
                ? 'Like songs or add tracks from the catalog to build this collection.'
                : 'Try clearing your filter query.'}
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/30 text-xs text-on-surface-variant">
                  <th className="py-2.5 pl-3 pr-2 w-10 font-medium">#</th>
                  <th className="py-2.5 px-2 font-medium">Title</th>
                  <th className="py-2.5 px-2 font-medium hidden md:table-cell">
                    Album
                  </th>
                  <th className="py-2.5 px-2 font-medium hidden lg:table-cell text-right">
                    Plays
                  </th>
                  <th className="py-2.5 pl-2 pr-3 w-28 text-right font-medium">
                    <span className="material-symbols-outlined text-base align-middle">
                      schedule
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTracks.map((track, idx) => {
                  const isCurrent = activeTrackId === track.id;
                  const isCurrentPlaying = isCurrent && isPlaying;
                  const liked = likedTrackIds.has(track.id);

                  return (
                    <tr
                      key={track.id}
                      onClick={() => onPlayTrack(track.id, collection.id)}
                      className={`group cursor-pointer rounded-lg transition-colors ${
                        isCurrent
                          ? 'bg-surface-container-high/80'
                          : 'hover:bg-surface-container/70'
                      }`}
                    >
                      <td className="py-2.5 pl-3 pr-2 w-10 text-sm tabular-nums text-on-surface-variant">
                        <div className="w-5 flex items-center justify-center">
                          <span
                            className={`group-hover:hidden ${
                              isCurrent ? 'text-primary font-bold' : ''
                            }`}
                          >
                            {isCurrentPlaying ? (
                              <span className="material-symbols-outlined text-primary text-base">
                                graphic_eq
                              </span>
                            ) : (
                              idx + 1
                            )}
                          </span>
                          <span
                            className="hidden group-hover:inline-block material-symbols-outlined text-on-surface text-lg"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            {isCurrentPlaying ? 'pause' : 'play_arrow'}
                          </span>
                        </div>
                      </td>

                      <td className="py-2.5 px-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded overflow-hidden flex-shrink-0 bg-surface-bright">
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
                            <p className="text-xs text-on-surface-variant truncate flex items-center gap-1.5">
                              {track.explicit && (
                                <span
                                  className="inline-flex items-center justify-center w-4 h-4 rounded-[3px] bg-on-surface-variant/30 text-[10px] font-bold text-on-surface shrink-0"
                                  title="Explicit"
                                >
                                  E
                                </span>
                              )}
                              <span className="truncate">{track.artist}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-2 text-xs text-on-surface-variant hidden md:table-cell truncate max-w-[200px]">
                        {track.album}
                      </td>

                      <td className="py-2.5 px-2 text-xs text-on-surface-variant hidden lg:table-cell text-right tabular-nums">
                        {track.plays || '—'}
                      </td>

                      <td
                        className="py-2.5 pl-2 pr-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleLikeTrack(track.id)}
                            aria-label={
                              liked ? 'Remove from Liked Songs' : 'Save to Liked Songs'
                            }
                            className={`transition-opacity ${
                              liked
                                ? 'text-primary opacity-100'
                                : 'text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-on-surface'
                            }`}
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
                            title="Add to queue"
                            aria-label="Add to queue"
                            className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-on-surface transition-opacity"
                          >
                            <span className="material-symbols-outlined text-lg">
                              playlist_add
                            </span>
                          </button>

                          {isCustomPlaylist && onRemoveTrackFromCollection && (
                            <button
                              type="button"
                              onClick={() =>
                                onRemoveTrackFromCollection(
                                  collection.id,
                                  track.id
                                )
                              }
                              title="Remove from playlist"
                              aria-label="Remove from playlist"
                              className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-error transition-opacity"
                            >
                              <span className="material-symbols-outlined text-lg">
                                delete
                              </span>
                            </button>
                          )}

                          <span className="text-xs text-on-surface-variant tabular-nums min-w-[36px] text-right">
                            {formatDuration(track.durationSec)}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
