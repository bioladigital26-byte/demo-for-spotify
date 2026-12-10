import { useEffect, useRef, useState } from 'react';
import { STITCH_ASSETS } from '../data/catalog';

interface TopHeaderProps {
  expandedSidebar: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onGoBack: () => void;
  onGoForward: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchFocus: () => void;
  onOpenInstallModal: () => void;
  onOpenMobileMenu: () => void;
  likedCount: number;
  playlistCount: number;
  onNavigateHome: () => void;
  onNavigateLiked: () => void;
  devMode: boolean;
  onToggleDevMode: () => void;
}

const NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'New Release from The Weeknd',
    detail: 'After Hours (Deluxe) remastered mix is ready to stream.',
    time: '2h ago',
  },
  {
    id: 'n2',
    title: 'Your Discover Weekly refreshed',
    detail: '30 fresh synth, indie, and lofi tracks curated for you.',
    time: 'Today',
  },
  {
    id: 'n3',
    title: 'Sound Craft Podcast Ep. 42',
    detail: 'Inside Modern Synth Design — new 30 min episode out now.',
    time: 'Yesterday',
  },
];

export function TopHeader({
  expandedSidebar,
  canGoBack,
  canGoForward,
  onGoBack,
  onGoForward,
  searchQuery,
  onSearchChange,
  onSearchFocus,
  onOpenInstallModal,
  onOpenMobileMenu,
  likedCount,
  playlistCount,
  onNavigateHome,
  onNavigateLiked,
  devMode,
  onToggleDevMode,
}: TopHeaderProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [avatarErr, setAvatarErr] = useState(false);
  const rightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (rightRef.current && !rightRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <header
      className={`fixed top-0 right-0 h-16 bg-surface/80 backdrop-blur-xl z-20 px-4 lg:px-space-lg flex items-center justify-between gap-space-md transition-all duration-200 left-0 ${
        expandedSidebar ? 'lg:left-80 xl:left-96' : 'lg:left-72'
      }`}
    >
      <div className="flex items-center gap-space-md flex-1 max-w-xl min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden w-9 h-9 rounded-full bg-surface-container-lowest flex items-center justify-center text-on-surface-variant hover:text-on-surface shrink-0"
          aria-label="Open menu"
        >
          <span className="material-symbols-outlined text-xl">menu</span>
        </button>

        <div className="hidden sm:flex items-center gap-space-xs shrink-0">
          <button
            type="button"
            onClick={onGoBack}
            disabled={!canGoBack}
            className={`w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center transition-colors ${
              canGoBack
                ? 'text-on-surface hover:bg-surface-container-high cursor-pointer'
                : 'text-on-surface-variant/40 cursor-not-allowed'
            }`}
            aria-label="Go back"
          >
            <span className="material-symbols-outlined text-lg">
              chevron_left
            </span>
          </button>
          <button
            type="button"
            onClick={onGoForward}
            disabled={!canGoForward}
            className={`w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center transition-colors ${
              canGoForward
                ? 'text-on-surface hover:bg-surface-container-high cursor-pointer'
                : 'text-on-surface-variant/40 cursor-not-allowed'
            }`}
            aria-label="Go forward"
          >
            <span className="material-symbols-outlined text-lg">
              chevron_right
            </span>
          </button>
        </div>

        <div className="relative flex-1 min-w-0">
          <span className="material-symbols-outlined absolute left-space-md top-1/2 -translate-y-1/2 text-on-surface-variant text-xl pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onFocus={onSearchFocus}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="What do you want to play?"
            aria-label="What do you want to play?"
            className="w-full h-11 pl-11 pr-9 rounded-full bg-surface-container-high text-on-surface placeholder:text-on-surface-variant text-[0.875rem] outline-none focus:bg-surface-bright focus:ring-2 focus:ring-on-surface/20 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
              aria-label="Clear search"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          )}
        </div>
      </div>

      <div ref={rightRef} className="relative flex items-center gap-space-md shrink-0">
        <button
          type="button"
          onClick={onToggleDevMode}
          aria-pressed={devMode}
          title="Toggle Audio & Dev Studio (Shift+D)"
          className={`flex items-center gap-space-xs px-space-md py-1.5 rounded-full text-[0.875rem] font-bold transition-colors whitespace-nowrap shrink-0 ${
            devMode
              ? 'bg-primary-container text-on-primary-container hover:bg-primary'
              : 'bg-surface-container-high text-on-surface hover:bg-surface-bright'
          }`}
        >
          <span className="material-symbols-outlined text-base">tune</span>
          <span>Dev Mode</span>
        </button>

        <button
          type="button"
          onClick={onOpenInstallModal}
          className="hidden sm:flex items-center gap-space-xs px-space-md py-1.5 rounded-full bg-surface-container-high text-on-surface hover:bg-surface-bright text-[0.875rem] font-bold transition-colors whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-base">
            download_for_offline
          </span>
          <span>Install App</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setNotifOpen((o) => !o);
            setProfileOpen(false);
          }}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
            notifOpen
              ? 'bg-surface-container-high text-on-surface'
              : 'bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
          }`}
          aria-label="What's new notifications"
        >
          <span className="material-symbols-outlined text-xl">
            notifications
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setProfileOpen((o) => !o);
            setNotifOpen(false);
          }}
          className="flex items-center gap-space-xs p-1 rounded-full bg-surface-container hover:bg-surface-container-high transition-colors cursor-pointer"
          aria-label="Account profile"
        >
          {!avatarErr ? (
            <img
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover"
              src={STITCH_ASSETS.profileAvatar}
              referrerPolicy="no-referrer"
              onError={() => setAvatarErr(true)}
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-xs">
              B
            </div>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-12 top-12 w-80 bg-surface-container-high rounded-xl shadow-2xl p-space-md z-50 border border-outline-variant/40">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-on-surface">What&apos;s New</h3>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                className="text-xs text-on-surface-variant hover:text-on-surface"
              >
                Close
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {NOTIFICATIONS.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-lg bg-surface-container hover:bg-surface-bright transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-on-surface truncate">
                      {item.title}
                    </span>
                    <span className="text-[11px] text-on-surface-variant shrink-0">
                      {item.time}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {profileOpen && (
          <div className="absolute right-0 top-12 w-60 bg-surface-container-high rounded-xl shadow-2xl p-2 z-50 border border-outline-variant/40">
            <div className="px-3 py-2 border-b border-outline-variant/30 mb-1">
              <p className="text-sm font-bold text-on-surface">Listener Profile</p>
              <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
                {likedCount} liked songs · {playlistCount} library items
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                onNavigateHome();
              }}
              className="w-full text-left px-3 py-2 text-sm text-on-surface hover:bg-surface-bright rounded-lg transition-colors flex items-center justify-between"
            >
              <span>Home Feed</span>
              <span className="material-symbols-outlined text-base text-on-surface-variant">
                home
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                onNavigateLiked();
              }}
              className="w-full text-left px-3 py-2 text-sm text-on-surface hover:bg-surface-bright rounded-lg transition-colors flex items-center justify-between"
            >
              <span>Liked Songs</span>
              <span className="material-symbols-outlined text-base text-primary">
                favorite
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                onToggleDevMode();
              }}
              className="w-full text-left px-3 py-2 text-sm text-on-surface hover:bg-surface-bright rounded-lg transition-colors flex items-center justify-between"
            >
              <span>{devMode ? 'Exit Dev Mode' : 'Dev Mode Studio'}</span>
              <span
                className={`material-symbols-outlined text-base ${
                  devMode ? 'text-primary' : 'text-on-surface-variant'
                }`}
              >
                tune
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                onOpenInstallModal();
              }}
              className="w-full text-left px-3 py-2 text-sm text-on-surface hover:bg-surface-bright rounded-lg transition-colors flex items-center justify-between"
            >
              <span>Desktop App Info</span>
              <span className="material-symbols-outlined text-base text-on-surface-variant">
                open_in_new
              </span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
