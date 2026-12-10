import { useMemo, useState } from 'react';
import {
  CollectionItem,
  CollectionKind,
  STITCH_ASSETS,
} from '../data/catalog';
import { CoverArt } from './CoverArt';

export type ActiveRoute =
  | { view: 'home' }
  | { view: 'search' }
  | { view: 'collection'; id: string };

interface SidebarProps {
  route: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  collections: CollectionItem[];
  libraryIds: string[];
  likedCount: number;
  activeCollectionId: string | null;
  isPlaying: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onCreatePlaylist: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

type LibraryFilter = 'all' | 'playlist' | 'artist' | 'podcast';
type LibrarySort = 'recents' | 'alpha' | 'creator';

export function Sidebar({
  route,
  onNavigate,
  collections,
  libraryIds,
  likedCount,
  activeCollectionId,
  isPlaying,
  expanded,
  onToggleExpand,
  onCreatePlaylist,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [sortBy, setSortBy] = useState<LibrarySort>('recents');
  const [searchOpen, setSearchOpen] = useState(false);
  const [libraryQuery, setLibraryQuery] = useState('');
  const [logoError, setLogoError] = useState(false);

  const libraryItems = useMemo(() => {
    const base = libraryIds
      .map((id) => collections.find((c) => c.id === id))
      .filter((c): c is CollectionItem => Boolean(c));

    const filtered = base.filter((item) => {
      if (filter !== 'all' && item.kind !== filter) return false;
      if (libraryQuery.trim()) {
        const q = libraryQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.curator.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === 'alpha') {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'creator') {
      return [...filtered].sort((a, b) => a.curator.localeCompare(b.curator));
    }
    return filtered;
  }, [collections, libraryIds, filter, libraryQuery, sortBy]);

  const cycleSort = () => {
    setSortBy((prev) =>
      prev === 'recents' ? 'alpha' : prev === 'alpha' ? 'creator' : 'recents'
    );
  };

  const sortLabel =
    sortBy === 'recents'
      ? 'Recents'
      : sortBy === 'alpha'
        ? 'Alphabetical'
        : 'Creator';

  const handleFilterClick = (target: Exclude<LibraryFilter, 'all'>) => {
    setFilter((prev) => (prev === target ? 'all' : target));
  };

  const kindLabel = (kind: CollectionKind) => {
    if (kind === 'artist') return 'Artist';
    if (kind === 'podcast') return 'Podcast';
    if (kind === 'album') return 'Album';
    return 'Playlist';
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed left-0 top-0 bottom-[90px] p-space-xs flex flex-col gap-space-xs z-30 transition-all duration-200 bg-surface-container-lowest ${
          expanded ? 'w-80 xl:w-96' : 'w-72'
        } ${
          mobileOpen
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Nav Card */}
        <div className="bg-surface rounded-xl p-space-md flex flex-col gap-space-md">
          <div className="flex items-center justify-between px-space-xs py-space-xs">
            <button
              type="button"
              onClick={() => {
                onNavigate({ view: 'home' });
                onCloseMobile();
              }}
              className="flex items-center gap-space-sm focus-visible:outline-2 focus-visible:outline-primary rounded-md"
            >
              {!logoError ? (
                <img
                  alt="Spotify Logo"
                  className="h-8 w-auto object-contain"
                  src={STITCH_ASSETS.spotifyLogo}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl">
                    graphic_eq
                  </span>
                </span>
              )}
              <span className="text-[1rem] font-bold text-on-surface tracking-tight whitespace-nowrap">
                Spotify
              </span>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
              aria-label="Close sidebar"
            >
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          <nav className="flex flex-col gap-space-xs" aria-label="Main">
            <button
              type="button"
              onClick={() => {
                onNavigate({ view: 'home' });
                onCloseMobile();
              }}
              aria-current={route.view === 'home' ? 'page' : undefined}
              className={`flex items-center gap-space-md px-space-sm py-space-sm rounded-lg transition-colors text-left ${
                route.view === 'home'
                  ? 'text-on-surface font-bold bg-surface-container/60'
                  : 'text-on-surface-variant hover:text-on-surface font-bold'
              }`}
            >
              <span
                className="material-symbols-outlined text-2xl"
                style={
                  route.view === 'home'
                    ? { fontVariationSettings: "'FILL' 1" }
                    : undefined
                }
              >
                home
              </span>
              <span className="text-[0.875rem] tracking-[0.02em]">Home</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onNavigate({ view: 'search' });
                onCloseMobile();
              }}
              aria-current={route.view === 'search' ? 'page' : undefined}
              className={`flex items-center gap-space-md px-space-sm py-space-sm rounded-lg transition-colors text-left ${
                route.view === 'search'
                  ? 'text-on-surface font-bold bg-surface-container/60'
                  : 'text-on-surface-variant hover:text-on-surface font-bold'
              }`}
            >
              <span
                className="material-symbols-outlined text-2xl"
                style={
                  route.view === 'search'
                    ? { fontVariationSettings: "'FILL' 1" }
                    : undefined
                }
              >
                search
              </span>
              <span className="text-[0.875rem] tracking-[0.02em]">Search</span>
            </button>
          </nav>
        </div>

        {/* Your Library Card */}
        <div className="bg-surface rounded-xl flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="p-space-md pb-space-sm shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between mb-space-md">
              <button
                type="button"
                onClick={onToggleExpand}
                className="flex items-center gap-space-sm text-on-surface-variant hover:text-on-surface transition-colors"
                title={expanded ? 'Collapse Your Library' : 'Expand Your Library'}
              >
                <span className="material-symbols-outlined text-2xl">
                  bookmark
                </span>
                <span className="text-[1rem] font-bold tracking-tight whitespace-nowrap">
                  Your Library
                </span>
              </button>

              <div className="flex items-center gap-space-xs">
                <button
                  type="button"
                  onClick={onCreatePlaylist}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                  title="Create playlist"
                  aria-label="Create playlist"
                >
                  <span className="material-symbols-outlined text-xl">add</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleExpand}
                  className="hidden lg:flex w-8 h-8 rounded-full items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                  title={expanded ? 'Shrink library' : 'Show more'}
                  aria-label={expanded ? 'Shrink library' : 'Expand library'}
                >
                  <span className="material-symbols-outlined text-xl">
                    {expanded ? 'arrow_back' : 'arrow_forward'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-space-xs overflow-x-auto pb-space-xs">
              {filter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="w-7 h-7 rounded-full bg-surface-container text-on-surface hover:bg-surface-container-high flex items-center justify-center shrink-0 transition-colors"
                  aria-label="Clear filter"
                >
                  <span className="material-symbols-outlined text-base">
                    close
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleFilterClick('playlist')}
                className={`px-space-md py-1.5 rounded-full text-[0.75rem] font-bold transition-colors whitespace-nowrap shrink-0 ${
                  filter === 'playlist'
                    ? 'bg-on-surface text-surface'
                    : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                }`}
              >
                Playlists
              </button>
              <button
                type="button"
                onClick={() => handleFilterClick('artist')}
                className={`px-space-md py-1.5 rounded-full text-[0.75rem] font-bold transition-colors whitespace-nowrap shrink-0 ${
                  filter === 'artist'
                    ? 'bg-on-surface text-surface'
                    : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                }`}
              >
                Artists
              </button>
              <button
                type="button"
                onClick={() => handleFilterClick('podcast')}
                className={`px-space-md py-1.5 rounded-full text-[0.75rem] font-bold transition-colors whitespace-nowrap shrink-0 ${
                  filter === 'podcast'
                    ? 'bg-on-surface text-surface'
                    : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                }`}
              >
                Podcasts
              </button>
            </div>
          </div>

          {/* Search & Sort Row */}
          <div className="px-space-md py-space-xs flex items-center justify-between gap-2 text-on-surface-variant">
            {searchOpen ? (
              <div className="flex items-center gap-1.5 flex-1 bg-surface-container rounded-md px-2 py-1">
                <span className="material-symbols-outlined text-base">
                  search
                </span>
                <input
                  type="text"
                  value={libraryQuery}
                  onChange={(e) => setLibraryQuery(e.target.value)}
                  placeholder="Filter library"
                  autoFocus
                  className="bg-transparent text-xs text-on-surface placeholder:text-on-surface-variant outline-none w-full"
                />
                <button
                  type="button"
                  onClick={() => {
                    setLibraryQuery('');
                    setSearchOpen(false);
                  }}
                  className="text-on-surface-variant hover:text-on-surface"
                  aria-label="Close library search"
                >
                  <span className="material-symbols-outlined text-sm">
                    close
                  </span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="w-7 h-7 rounded-full flex items-center justify-center hover:text-on-surface hover:bg-surface-container transition-colors"
                aria-label="Search in Your Library"
              >
                <span className="material-symbols-outlined text-lg">
                  search
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={cycleSort}
              className="flex items-center gap-space-xs text-[0.75rem] font-bold tracking-[0.04em] hover:text-on-surface transition-colors whitespace-nowrap shrink-0"
            >
              <span>{sortLabel}</span>
              <span className="material-symbols-outlined text-base">list</span>
            </button>
          </div>

          {/* Library List */}
          <nav
            className="flex-1 overflow-y-auto px-space-xs pb-space-md flex flex-col gap-space-xs"
            aria-label="Library items"
          >
            {libraryItems.length === 0 ? (
              <div className="px-space-md py-space-lg text-center">
                <p className="text-xs text-on-surface-variant mb-2">
                  No matching items in your library.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilter('all');
                    setLibraryQuery('');
                  }}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              libraryItems.map((item) => {
                const isSelected =
                  route.view === 'collection' && route.id === item.id;
                const isActivePlaying =
                  activeCollectionId === item.id && isPlaying;

                const subtitleText =
                  item.id === 'playlist-liked-songs'
                    ? `Playlist • ${likedCount} songs`
                    : item.subtitle.includes('•')
                      ? item.subtitle
                      : `${kindLabel(item.kind)} • ${item.curator}`;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate({ view: 'collection', id: item.id });
                      onCloseMobile();
                    }}
                    className={`flex items-center gap-space-md p-space-sm rounded-lg transition-all text-left w-full ${
                      isSelected
                        ? 'bg-surface-container-high text-on-surface'
                        : 'hover:bg-surface-container text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {item.id === 'playlist-liked-songs' ? (
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-700 to-emerald-400 flex items-center justify-center flex-shrink-0">
                        <span
                          className="material-symbols-outlined text-white text-xl"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          favorite
                        </span>
                      </div>
                    ) : item.fallbackIcon && !item.coverUrl ? (
                      <div className="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center flex-shrink-0">
                        <span
                          className={`material-symbols-outlined text-2xl ${
                            item.id === 'playlist-discover-weekly'
                              ? 'text-primary'
                              : 'text-on-surface-variant'
                          }`}
                        >
                          {item.fallbackIcon}
                        </span>
                      </div>
                    ) : item.id === 'playlist-discover-weekly' ||
                      item.id === 'playlist-daily-mix' ||
                      item.id === 'playlist-release-radar' ||
                      item.id === 'playlist-chill-lofi' ? (
                      <div className="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {item.fallbackIcon ? (
                          <span
                            className={`material-symbols-outlined text-2xl ${
                              item.id === 'playlist-discover-weekly'
                                ? 'text-primary'
                                : 'text-on-surface-variant'
                            }`}
                          >
                            {item.fallbackIcon}
                          </span>
                        ) : (
                          <CoverArt
                            src={item.coverUrl}
                            alt={item.title}
                            fallbackIcon="queue_music"
                          />
                        )}
                      </div>
                    ) : (
                      <div
                        className={`w-12 h-12 bg-surface-container-high flex items-center justify-center flex-shrink-0 overflow-hidden ${
                          item.kind === 'artist' ? 'rounded-full' : 'rounded-lg'
                        }`}
                      >
                        <CoverArt
                          src={item.coverUrl}
                          alt={item.title}
                          fallbackIcon={
                            item.kind === 'artist' ? 'person' : 'queue_music'
                          }
                        />
                      </div>
                    )}

                    <div className="flex flex-col min-w-0 flex-1">
                      <span
                        className={`text-[0.875rem] font-bold truncate ${
                          isActivePlaying ? 'text-primary' : 'text-on-surface'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="text-[0.75rem] text-on-surface-variant truncate flex items-center gap-1">
                        {item.pinned && (
                          <span
                            className="material-symbols-outlined text-primary text-xs"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            push_pin
                          </span>
                        )}
                        <span className="truncate">{subtitleText}</span>
                      </span>
                    </div>

                    {isActivePlaying && (
                      <span className="material-symbols-outlined text-primary text-lg flex-shrink-0">
                        volume_up
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </nav>
        </div>
      </aside>
    </>
  );
}
