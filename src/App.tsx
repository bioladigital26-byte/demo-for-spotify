import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SYNTH_PARAMS,
  SynthParams,
  synthEngine,
} from './audio/synthEngine';
import { CoverArt } from './components/CoverArt';
import { DevModePanel } from './components/DevModePanel';
import { HomeView } from './components/HomeView';
import { PlayerBar, RepeatMode } from './components/PlayerBar';
import { PlaylistView } from './components/PlaylistView';
import { RightPanel, RightPanelMode } from './components/RightPanel';
import { SearchView } from './components/SearchView';
import { ActiveRoute, Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import {
  CollectionItem,
  INITIAL_COLLECTIONS,
  SIDEBAR_LIBRARY_DEFAULT_IDS,
  TRACKS,
  Track,
  formatDuration,
} from './data/catalog';

const STORAGE_KEYS = {
  liked: 'spotify_clone_liked_v1',
  customPlaylists: 'spotify_clone_custom_playlists_v1',
  libraryIds: 'spotify_clone_library_ids_v1',
};

export default function App() {
  // Navigation history stack
  const [history, setHistory] = useState<ActiveRoute[]>([{ view: 'home' }]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const currentRoute = history[historyIdx];

  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSidebar, setExpandedSidebar] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // User library & liked tracks
  const [customPlaylists, setCustomPlaylists] = useState<CollectionItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.customPlaylists);
      return raw ? (JSON.parse(raw) as CollectionItem[]) : [];
    } catch {
      return [];
    }
  });

  const [libraryIds, setLibraryIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.libraryIds);
      return raw ? (JSON.parse(raw) as string[]) : SIDEBAR_LIBRARY_DEFAULT_IDS;
    } catch {
      return SIDEBAR_LIBRARY_DEFAULT_IDS;
    }
  });

  const [likedIdsList, setLikedIdsList] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.liked);
      return raw
        ? (JSON.parse(raw) as string[])
        : [
            'track-starboy',
            'track-blinding-lights',
            'track-espresso',
            'track-the-less-i-know',
            'track-kill-bill',
            'track-midnight-city',
          ];
    } catch {
      return ['track-starboy', 'track-blinding-lights', 'track-espresso'];
    }
  });

  const likedTrackIds = useMemo(() => new Set(likedIdsList), [likedIdsList]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.liked, JSON.stringify(likedIdsList));
    } catch {
      // ignore storage quota errors
    }
  }, [likedIdsList]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.customPlaylists,
        JSON.stringify(customPlaylists)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [customPlaylists]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.libraryIds, JSON.stringify(libraryIds));
    } catch {
      // ignore storage quota errors
    }
  }, [libraryIds]);

  const collections = useMemo(
    () => [...customPlaylists, ...INITIAL_COLLECTIONS],
    [customPlaylists]
  );

  // Playback State (initial state matches Stitch player bar: Starboy at 2:14 / 3:50)
  const [activeTrackId, setActiveTrackId] = useState<string>('track-starboy');
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(
    'playlist-daily-mix'
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(134);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('off');
  const [volume, setVolume] = useState(0.7);
  const [muted, setMuted] = useState(false);
  const [queueIds, setQueueIds] = useState<string[]>([]);

  // Overlays & Panels
  const [rightPanelMode, setRightPanelMode] = useState<RightPanelMode>(null);
  const [devModeOpen, setDevModeOpen] = useState(true);
  const [synthParams, setSynthParams] = useState<SynthParams>(
    DEFAULT_SYNTH_PARAMS
  );
  const [miniPlayerOpen, setMiniPlayerOpen] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const currentTrack = useMemo(
    () => TRACKS.find((t) => t.id === activeTrackId) || TRACKS[0],
    [activeTrackId]
  );

  const activeCollectionTracks = useMemo(() => {
    if (activeCollectionId === 'playlist-liked-songs') {
      const liked = TRACKS.filter((t) => likedTrackIds.has(t.id));
      return liked.length > 0 ? liked : TRACKS;
    }
    const found = collections.find((c) => c.id === activeCollectionId);
    if (found && found.trackIds.length > 0) {
      const resolved = found.trackIds
        .map((id) => TRACKS.find((t) => t.id === id))
        .filter((t): t is Track => Boolean(t));
      if (resolved.length > 0) return resolved;
    }
    return TRACKS;
  }, [activeCollectionId, collections, likedTrackIds]);

  const queueTracks = useMemo(
    () =>
      queueIds
        .map((id) => TRACKS.find((t) => t.id === id))
        .filter((t): t is Track => Boolean(t)),
    [queueIds]
  );

  const upNextTracks = useMemo(() => {
    const idx = activeCollectionTracks.findIndex((t) => t.id === activeTrackId);
    if (idx === -1) return activeCollectionTracks;
    return [
      ...activeCollectionTracks.slice(idx + 1),
      ...activeCollectionTracks.slice(0, idx),
    ];
  }, [activeCollectionTracks, activeTrackId]);

  // Navigation helper
  const navigate = useCallback(
    (nextRoute: ActiveRoute) => {
      setHistory((prev) => {
        const current = prev[historyIdx];
        if (
          current.view === nextRoute.view &&
          (current.view !== 'collection' ||
            (nextRoute.view === 'collection' && current.id === nextRoute.id))
        ) {
          return prev;
        }
        const sliced = prev.slice(0, historyIdx + 1);
        const updated = [...sliced, nextRoute];
        setHistoryIdx(updated.length - 1);
        return updated;
      });
    },
    [historyIdx]
  );

  const handleGoBack = () => {
    if (historyIdx > 0) setHistoryIdx((i) => i - 1);
  };

  const handleGoForward = () => {
    if (historyIdx < history.length - 1) setHistoryIdx((i) => i + 1);
  };

  // Sync audio synth engine
  useEffect(() => {
    synthEngine.setVolume(volume, muted);
  }, [volume, muted]);

  useEffect(() => {
    synthEngine.setParams(synthParams);
  }, [synthParams]);

  useEffect(() => {
    if (isPlaying) {
      synthEngine.start(currentTrack);
    } else {
      synthEngine.stop();
    }
    return () => synthEngine.stop();
  }, [isPlaying, currentTrack]);

  // Playback next/prev handlers
  const handleNext = useCallback(() => {
    if (queueIds.length > 0) {
      const [nextId, ...rest] = queueIds;
      setQueueIds(rest);
      setActiveTrackId(nextId);
      setCurrentTime(0);
      setIsPlaying(true);
      return;
    }

    const list = activeCollectionTracks;
    if (list.length === 0) return;

    if (shuffle && list.length > 1) {
      const others = list.filter((t) => t.id !== activeTrackId);
      const picked = others[Math.floor(Math.random() * others.length)];
      setActiveTrackId(picked.id);
      setCurrentTime(0);
      setIsPlaying(true);
      return;
    }

    const idx = list.findIndex((t) => t.id === activeTrackId);
    const nextIdx = (idx + 1) % list.length;
    setActiveTrackId(list[nextIdx].id);
    setCurrentTime(0);
    if (nextIdx === 0 && repeat === 'off' && idx === list.length - 1) {
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  }, [
    queueIds,
    activeCollectionTracks,
    shuffle,
    activeTrackId,
    repeat,
  ]);

  const handlePrev = useCallback(() => {
    if (currentTime > 3) {
      setCurrentTime(0);
      return;
    }
    const list = activeCollectionTracks;
    if (list.length === 0) return;
    const idx = list.findIndex((t) => t.id === activeTrackId);
    const prevIdx = (idx - 1 + list.length) % list.length;
    setActiveTrackId(list[prevIdx].id);
    setCurrentTime(0);
    setIsPlaying(true);
  }, [currentTime, activeCollectionTracks, activeTrackId]);

  // Playback timer (scaled by synthParams.speed)
  useEffect(() => {
    if (!isPlaying) return;
    const tickMs = Math.max(400, Math.round(1000 / synthParams.speed));
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          if (repeat === 'one') {
            return 0;
          }
          window.setTimeout(() => handleNext(), 0);
          return 0;
        }
        return prev + 1;
      });
    }, tickMs);
    return () => window.clearInterval(interval);
  }, [isPlaying, currentTrack.durationSec, repeat, handleNext, synthParams.speed]);

  // Spacebar play/pause & Shift+D Dev Mode shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setDevModeOpen((d) => {
          const next = !d;
          if (next) setRightPanelMode(null);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handlePlayTrack = (trackId: string, collectionId?: string) => {
    if (collectionId) {
      setActiveCollectionId(collectionId);
    }
    if (trackId === activeTrackId) {
      setIsPlaying((p) => !p);
    } else {
      setActiveTrackId(trackId);
      setCurrentTime(0);
      setIsPlaying(true);
    }
  };

  const handlePlayCollection = (collectionId: string) => {
    if (activeCollectionId === collectionId) {
      setIsPlaying((p) => !p);
      return;
    }

    const col = collections.find((c) => c.id === collectionId);
    let firstTrackId = TRACKS[0].id;
    if (collectionId === 'playlist-liked-songs') {
      const firstLiked = TRACKS.find((t) => likedTrackIds.has(t.id));
      if (firstLiked) firstTrackId = firstLiked.id;
    } else if (col && col.trackIds.length > 0) {
      firstTrackId = col.trackIds[0];
    }

    setActiveCollectionId(collectionId);
    setActiveTrackId(firstTrackId);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleToggleLikeTrack = (trackId: string) => {
    setLikedIdsList((prev) => {
      const exists = prev.includes(trackId);
      const next = exists
        ? prev.filter((id) => id !== trackId)
        : [trackId, ...prev];
      showToast(
        exists ? 'Removed from Liked Songs' : 'Added to Liked Songs'
      );
      return next;
    });
  };

  const handleToggleLibraryCollection = (collectionId: string) => {
    setLibraryIds((prev) => {
      const exists = prev.includes(collectionId);
      showToast(
        exists ? 'Removed from Your Library' : 'Saved to Your Library'
      );
      return exists
        ? prev.filter((id) => id !== collectionId)
        : [collectionId, ...prev];
    });
  };

  const handleAddToQueue = (trackId: string) => {
    setQueueIds((prev) => [...prev, trackId]);
    const t = TRACKS.find((tr) => tr.id === trackId);
    if (t) showToast(`Added "${t.title}" to queue`);
  };

  const handleCreatePlaylistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title =
      newPlaylistName.trim() || `My Playlist #${customPlaylists.length + 1}`;
    const id = `custom-playlist-${Date.now()}`;
    const newItem: CollectionItem = {
      id,
      title,
      subtitle: 'Playlist • You',
      description: 'Custom playlist created in Spotify Web Player.',
      kind: 'playlist',
      category: 'music',
      curator: 'You',
      fallbackIcon: 'queue_music',
      accentColor: '#1ed760',
      gradientFrom: 'from-[#166534]/70 via-[#0a2915]/30',
      trackIds: [activeTrackId],
      sectionTags: [],
    };
    setCustomPlaylists((prev) => [newItem, ...prev]);
    setLibraryIds((prev) => [
      'playlist-liked-songs',
      id,
      ...prev.filter((x) => x !== 'playlist-liked-songs'),
    ]);
    setCreateModalOpen(false);
    setNewPlaylistName('');
    navigate({ view: 'collection', id });
    showToast(`Created "${title}"`);
  };

  const handleAddTrackToCollection = (collectionId: string, trackId: string) => {
    setCustomPlaylists((prev) =>
      prev.map((col) =>
        col.id === collectionId && !col.trackIds.includes(trackId)
          ? { ...col, trackIds: [...col.trackIds, trackId] }
          : col
      )
    );
    showToast('Added song to playlist');
  };

  const handleRemoveTrackFromCollection = (
    collectionId: string,
    trackId: string
  ) => {
    setCustomPlaylists((prev) =>
      prev.map((col) =>
        col.id === collectionId
          ? { ...col, trackIds: col.trackIds.filter((id) => id !== trackId) }
          : col
      )
    );
    showToast('Removed song from playlist');
  };

  const activeCollectionView =
    currentRoute.view === 'collection'
      ? collections.find((c) => c.id === currentRoute.id) || collections[0]
      : null;

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface">
      <Sidebar
        route={currentRoute}
        onNavigate={navigate}
        collections={collections}
        libraryIds={libraryIds}
        likedCount={likedTrackIds.size}
        activeCollectionId={activeCollectionId}
        isPlaying={isPlaying}
        expanded={expandedSidebar}
        onToggleExpand={() => setExpandedSidebar((e) => !e)}
        onCreatePlaylist={() => setCreateModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={`transition-all duration-200 ${
          expandedSidebar ? 'lg:pl-80 xl:pl-96' : 'lg:pl-72'
        } ${rightPanelMode || devModeOpen ? 'lg:pr-80 xl:pr-96' : ''}`}
      >
        <TopHeader
          expandedSidebar={expandedSidebar}
          canGoBack={historyIdx > 0}
          canGoForward={historyIdx < history.length - 1}
          onGoBack={handleGoBack}
          onGoForward={handleGoForward}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (currentRoute.view !== 'search') {
              navigate({ view: 'search' });
            }
          }}
          onSearchFocus={() => {
            if (currentRoute.view !== 'search') {
              navigate({ view: 'search' });
            }
          }}
          onOpenInstallModal={() => setInstallModalOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          likedCount={likedTrackIds.size}
          playlistCount={libraryIds.length}
          onNavigateHome={() => navigate({ view: 'home' })}
          onNavigateLiked={() =>
            navigate({ view: 'collection', id: 'playlist-liked-songs' })
          }
          devMode={devModeOpen}
          onToggleDevMode={() => {
            setDevModeOpen((d) => {
              const next = !d;
              if (next) setRightPanelMode(null);
              return next;
            });
          }}
        />

        <main className="w-full pt-16 pb-[105px] min-h-screen px-4 lg:px-space-lg bg-surface-container-lowest">
          {currentRoute.view === 'home' && (
            <HomeView
              collections={collections}
              activeCollectionId={activeCollectionId}
              isPlaying={isPlaying}
              onOpenCollection={(id) => navigate({ view: 'collection', id })}
              onPlayCollection={handlePlayCollection}
            />
          )}

          {currentRoute.view === 'search' && (
            <SearchView
              query={searchQuery}
              onQueryChange={setSearchQuery}
              tracks={TRACKS}
              collections={collections}
              likedTrackIds={likedTrackIds}
              activeTrackId={activeTrackId}
              isPlaying={isPlaying}
              onPlayTrack={handlePlayTrack}
              onOpenCollection={(id) => navigate({ view: 'collection', id })}
              onToggleLikeTrack={handleToggleLikeTrack}
              onAddToQueue={handleAddToQueue}
            />
          )}

          {currentRoute.view === 'collection' && activeCollectionView && (
            <PlaylistView
              collection={activeCollectionView}
              allTracks={TRACKS}
              likedTrackIds={likedTrackIds}
              libraryIds={libraryIds}
              activeTrackId={activeTrackId}
              activeCollectionId={activeCollectionId}
              isPlaying={isPlaying}
              shuffle={shuffle}
              onPlayTrack={handlePlayTrack}
              onPlayCollection={handlePlayCollection}
              onToggleShuffle={() => setShuffle((s) => !s)}
              onToggleLikeTrack={handleToggleLikeTrack}
              onToggleLibraryCollection={handleToggleLibraryCollection}
              onAddToQueue={handleAddToQueue}
              onAddTrackToCollection={handleAddTrackToCollection}
              onRemoveTrackFromCollection={handleRemoveTrackFromCollection}
            />
          )}
        </main>
      </div>

      <RightPanel
        mode={rightPanelMode}
        onClose={() => setRightPanelMode(null)}
        onChangeMode={(m) => {
          setDevModeOpen(false);
          setRightPanelMode(m);
        }}
        currentTrack={currentTrack}
        currentTime={currentTime}
        isPlaying={isPlaying}
        isLiked={likedTrackIds.has(currentTrack.id)}
        onToggleLike={() => handleToggleLikeTrack(currentTrack.id)}
        onSeek={(sec) => setCurrentTime(sec)}
        queueTracks={queueTracks}
        upNextTracks={upNextTracks}
        onPlayTrack={(id) => handlePlayTrack(id)}
        onRemoveFromQueue={(idx) =>
          setQueueIds((prev) => prev.filter((_, i) => i !== idx))
        }
        onClearQueue={() => setQueueIds([])}
      />

      <DevModePanel
        open={devModeOpen && !rightPanelMode}
        onClose={() => setDevModeOpen(false)}
        currentTrack={currentTrack}
        currentTime={currentTime}
        isPlaying={isPlaying}
        synthParams={synthParams}
        onChangeSynthParams={setSynthParams}
        activeCollectionId={activeCollectionId}
        queueCount={queueIds.length}
        likedCount={likedTrackIds.size}
        route={currentRoute}
        onSeekNearEnd={() =>
          setCurrentTime(Math.max(0, currentTrack.durationSec - 3))
        }
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onResetStorage={() => {
          localStorage.removeItem(STORAGE_KEYS.liked);
          localStorage.removeItem(STORAGE_KEYS.customPlaylists);
          localStorage.removeItem(STORAGE_KEYS.libraryIds);
          setCustomPlaylists([]);
          setLibraryIds(SIDEBAR_LIBRARY_DEFAULT_IDS);
          setLikedIdsList([
            'track-starboy',
            'track-blinding-lights',
            'track-espresso',
            'track-the-less-i-know',
            'track-kill-bill',
            'track-midnight-city',
          ]);
          showToast('Reset saved library to defaults');
        }}
      />

      <PlayerBar
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        currentTime={currentTime}
        shuffle={shuffle}
        repeat={repeat}
        volume={volume}
        muted={muted}
        isLiked={likedTrackIds.has(currentTrack.id)}
        rightPanelMode={rightPanelMode}
        miniPlayerOpen={miniPlayerOpen}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onNext={handleNext}
        onPrev={handlePrev}
        onSeek={(sec) => setCurrentTime(sec)}
        onToggleShuffle={() => setShuffle((s) => !s)}
        onCycleRepeat={() =>
          setRepeat((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off'))
        }
        onVolumeChange={(v) => {
          setVolume(v);
          if (muted && v > 0) setMuted(false);
        }}
        onToggleMute={() => setMuted((m) => !m)}
        onToggleLike={() => handleToggleLikeTrack(currentTrack.id)}
        onToggleRightPanel={(mode) => {
          setDevModeOpen(false);
          setRightPanelMode((prev) => (prev === mode ? null : mode));
        }}
        onToggleMiniPlayer={() => setMiniPlayerOpen((m) => !m)}
        onToggleFullscreen={() => setFullscreenOpen(true)}
        onOpenTrackAlbum={() => {
          if (activeCollectionId) {
            navigate({ view: 'collection', id: activeCollectionId });
          } else {
            setDevModeOpen(false);
            setRightPanelMode('now-playing');
          }
        }}
      />

      {/* Floating Mini Player */}
      {miniPlayerOpen && !fullscreenOpen && (
        <div className="fixed bottom-[106px] right-6 w-72 bg-surface-container-high rounded-xl shadow-2xl p-3 z-40 border border-outline-variant/40 flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-surface-bright">
            <CoverArt src={currentTrack.coverUrl} alt={currentTrack.title} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-on-surface truncate">
              {currentTrack.title}
            </p>
            <p className="text-xs text-on-surface-variant truncate">
              {currentTrack.artist}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 hover:scale-105 transition-transform"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            <span
              className="material-symbols-outlined text-xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMiniPlayerOpen(false)}
            className="text-on-surface-variant hover:text-on-surface"
            aria-label="Close mini player"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}

      {/* Fullscreen Player Overlay */}
      {fullscreenOpen && (
        <div
          className={`fixed inset-0 z-50 bg-gradient-to-b ${currentTrack.accentGradient} flex flex-col justify-between p-6 sm:p-12`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-on-surface-variant font-bold">
                Playing from
              </p>
              <p className="text-sm font-bold text-on-surface">
                {collections.find((c) => c.id === activeCollectionId)?.title ||
                  currentTrack.album}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFullscreenOpen(false)}
              className="w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors"
              aria-label="Exit fullscreen"
            >
              <span className="material-symbols-outlined text-2xl">
                close_fullscreen
              </span>
            </button>
          </div>

          <div className="flex flex-col items-center text-center gap-6 my-auto max-w-xl mx-auto w-full">
            <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-2xl overflow-hidden shadow-2xl bg-surface-container-high">
              <CoverArt
                src={currentTrack.coverUrl}
                alt={currentTrack.title}
                iconClassName="text-7xl text-primary"
              />
            </div>

            <div className="w-full">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white truncate">
                {currentTrack.title}
              </h2>
              <p className="text-lg text-on-surface-variant mt-1 truncate">
                {currentTrack.artist}
              </p>
            </div>

            <div className="w-full flex items-center gap-3">
              <span className="text-xs text-on-surface-variant tabular-nums min-w-[38px] text-right">
                {formatDuration(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={currentTrack.durationSec}
                value={currentTime}
                onChange={(e) => setCurrentTime(Number(e.target.value))}
                aria-label="Seek"
                className="flex-1 accent-[#1ed760] cursor-pointer"
              />
              <span className="text-xs text-on-surface-variant tabular-nums min-w-[38px]">
                {formatDuration(currentTrack.durationSec)}
              </span>
            </div>

            <div className="flex items-center justify-center gap-6">
              <button
                type="button"
                onClick={() => setShuffle((s) => !s)}
                className={
                  shuffle
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-white'
                }
                aria-label="Shuffle"
              >
                <span className="material-symbols-outlined text-2xl">
                  shuffle
                </span>
              </button>
              <button
                type="button"
                onClick={handlePrev}
                className="text-white hover:scale-105 transition-transform"
                aria-label="Previous"
              >
                <span
                  className="material-symbols-outlined text-4xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  skip_previous
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform shadow-2xl"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                <span
                  className="material-symbols-outlined text-4xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {isPlaying ? 'pause' : 'play_arrow'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="text-white hover:scale-105 transition-transform"
                aria-label="Next"
              >
                <span
                  className="material-symbols-outlined text-4xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  skip_next
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setRepeat((r) =>
                    r === 'off' ? 'all' : r === 'all' ? 'one' : 'off'
                  )
                }
                className={
                  repeat !== 'off'
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:text-white'
                }
                aria-label="Repeat"
              >
                <span className="material-symbols-outlined text-2xl">
                  {repeat === 'one' ? 'repeat_one' : 'repeat'}
                </span>
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-on-surface-variant">
            Press Space to play or pause
          </div>
        </div>
      )}

      {/* Create Playlist Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePlaylistSubmit}
            className="w-full max-w-md bg-surface-container-high rounded-2xl p-6 shadow-2xl border border-outline-variant/30"
          >
            <h3 className="text-xl font-extrabold text-on-surface mb-2">
              Create playlist
            </h3>
            <p className="text-xs text-on-surface-variant mb-4">
              Give your new playlist a name. You can add or remove tracks anytime.
            </p>
            <input
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder={`My Playlist #${customPlaylists.length + 1}`}
              autoFocus
              className="w-full h-11 px-4 rounded-lg bg-surface-container text-on-surface placeholder:text-on-surface-variant text-sm outline-none focus:ring-2 focus:ring-primary mb-5"
            />
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setCreateModalOpen(false);
                  setNewPlaylistName('');
                }}
                className="px-5 py-2 rounded-full text-sm font-bold text-on-surface-variant hover:text-on-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-full bg-primary-container text-on-primary-container text-sm font-bold hover:bg-primary transition-colors"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Install App Modal */}
      {installModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-surface-container-high rounded-2xl p-6 shadow-2xl border border-outline-variant/30">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xl font-extrabold text-on-surface">
                Spotify Web Player
              </h3>
              <button
                type="button"
                onClick={() => setInstallModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-bright"
                aria-label="Close"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed mb-4">
              You are running the high-contrast Spotify Web Player with built-in
              Web Audio playback, keyboard shortcuts (Space to play/pause),
              interactive playlists, synced lyrics, and queue management.
            </p>
            <div className="bg-surface-container rounded-xl p-3 text-xs text-on-surface-variant flex flex-col gap-1.5 mb-5">
              <div className="flex justify-between">
                <span>Playback Engine</span>
                <span className="text-on-surface font-semibold">
                  Web Audio Synth
                </span>
              </div>
              <div className="flex justify-between">
                <span>Keyboard Shortcut</span>
                <span className="text-on-surface font-mono">Spacebar</span>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setInstallModalOpen(false)}
                className="px-6 py-2 rounded-full bg-primary-container text-on-primary-container text-sm font-bold hover:bg-primary transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toastMsg && (
        <div className="fixed bottom-[106px] left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-primary-container text-on-primary-container text-xs font-bold shadow-xl pointer-events-none">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
