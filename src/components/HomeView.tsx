import { useState } from 'react';
import { CollectionItem } from '../data/catalog';
import { CoverArt } from './CoverArt';

export type HomeCategoryFilter = 'all' | 'music' | 'podcasts';

interface HomeViewProps {
  collections: CollectionItem[];
  activeCollectionId: string | null;
  isPlaying: boolean;
  onOpenCollection: (id: string) => void;
  onPlayCollection: (id: string) => void;
}

export function HomeView({
  collections,
  activeCollectionId,
  isPlaying,
  onOpenCollection,
  onPlayCollection,
}: HomeViewProps) {
  const [category, setCategory] = useState<HomeCategoryFilter>('all');
  const [hoveredGradient, setHoveredGradient] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const shortcuts = collections.filter((c) => c.sectionTags.includes('shortcut'));
  const madeForYou = collections.filter((c) =>
    c.sectionTags.includes('made-for-you')
  );
  const recentlyPlayed = collections.filter((c) =>
    c.sectionTags.includes('recently-played')
  );
  const biggestHits = collections.filter((c) =>
    c.sectionTags.includes('biggest-hits')
  );
  const podcasts = collections.filter((c) => c.category === 'podcasts');

  const topGradient =
    hoveredGradient || 'from-[#134e2c]/70 via-[#0e2c1a]/30';

  const toggleShowAll = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderPlayButton = (
    item: CollectionItem,
    size: 'sm' | 'md'
  ) => {
    const active = activeCollectionId === item.id && isPlaying;
    const sizeClasses = size === 'sm' ? 'w-11 h-11' : 'w-12 h-12';
    const iconSize = size === 'sm' ? 'text-2xl' : 'text-3xl';

    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPlayCollection(item.id);
        }}
        aria-label={active ? `Pause ${item.title}` : `Play ${item.title}`}
        className={`${sizeClasses} rounded-full bg-primary-container text-on-primary-container flex items-center justify-center transition-all duration-200 shadow-xl hover:scale-105 hover:bg-primary ${
          active
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0'
        }`}
      >
        <span
          className={`material-symbols-outlined ${iconSize}`}
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          {active ? 'pause' : 'play_arrow'}
        </span>
      </button>
    );
  };

  const renderSection = (
    sectionKey: string,
    title: string,
    items: CollectionItem[],
    subtitleAsLineClamp: boolean
  ) => {
    if (items.length === 0) return null;
    const isExpanded = Boolean(expandedSections[sectionKey]);
    const displayItems = isExpanded ? collections.filter((c) => c.category === items[0].category).slice(0, 10) : items;

    return (
      <section className="flex flex-col gap-space-md mt-space-md">
        <div className="flex items-center justify-between">
          <h2
            onClick={() => toggleShowAll(sectionKey)}
            className="text-[1.5rem] leading-[2rem] tracking-[-0.02em] font-bold text-on-surface hover:underline cursor-pointer"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={() => toggleShowAll(sectionKey)}
            className="text-[0.875rem] font-bold tracking-[0.02em] text-on-surface-variant hover:underline hover:text-on-surface transition-colors whitespace-nowrap shrink-0"
          >
            {isExpanded ? 'Show less' : 'Show all'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-space-lg">
          {displayItems.map((item) => (
            <div
              key={`${sectionKey}-${item.id}`}
              onClick={() => onOpenCollection(item.id)}
              onMouseEnter={() => setHoveredGradient(item.gradientFrom)}
              onMouseLeave={() => setHoveredGradient(null)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenCollection(item.id);
                }
              }}
              className="group bg-surface-container-low/70 hover:bg-surface-container-high/70 p-space-md rounded-xl transition-all duration-300 cursor-pointer flex flex-col hover:shadow-xl"
            >
              <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-space-md bg-surface-bright shadow-md">
                <CoverArt
                  src={item.coverUrl}
                  alt={item.title}
                  fallbackIcon={item.fallbackIcon || 'album'}
                />
                <div className="absolute bottom-2 right-2">
                  {renderPlayButton(item, 'md')}
                </div>
              </div>
              <h3 className="text-[1rem] font-bold text-on-surface truncate mb-space-xs group-hover:text-white">
                {item.title}
              </h3>
              <p
                className={`text-[0.75rem] leading-[1rem] text-on-surface-variant ${
                  subtitleAsLineClamp ? 'line-clamp-2' : 'truncate'
                }`}
              >
                {item.subtitle}
              </p>
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="flex flex-col w-full relative">
      {/* Dynamic Atmospheric Top Gradient Layer */}
      <div
        className={`absolute -top-16 -left-4 lg:-left-space-lg -right-4 lg:-right-space-lg h-[340px] bg-gradient-to-b ${topGradient} to-transparent pointer-events-none z-0 transition-colors duration-500`}
      />

      <div className="relative z-10 flex flex-col gap-space-lg w-full pb-space-xl">
        {/* Category Filter Chips */}
        <div className="flex items-center gap-space-sm pt-space-xs">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`px-space-md py-1.5 rounded-full text-[0.875rem] font-bold transition-all hover:scale-105 active:scale-95 whitespace-nowrap shrink-0 ${
              category === 'all'
                ? 'bg-on-surface text-surface shadow-md'
                : 'bg-surface-container-high text-on-surface hover:bg-surface-bright'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setCategory('music')}
            className={`px-space-md py-1.5 rounded-full text-[0.875rem] font-bold transition-all hover:scale-105 active:scale-95 whitespace-nowrap shrink-0 ${
              category === 'music'
                ? 'bg-on-surface text-surface shadow-md'
                : 'bg-surface-container-high text-on-surface hover:bg-surface-bright'
            }`}
          >
            Music
          </button>
          <button
            type="button"
            onClick={() => setCategory('podcasts')}
            className={`px-space-md py-1.5 rounded-full text-[0.875rem] font-bold transition-all hover:scale-105 active:scale-95 whitespace-nowrap shrink-0 ${
              category === 'podcasts'
                ? 'bg-on-surface text-surface shadow-md'
                : 'bg-surface-container-high text-on-surface hover:bg-surface-bright'
            }`}
          >
            Podcasts
          </button>
        </div>

        {/* Personalized Greeting */}
        <div className="flex items-baseline justify-between mt-space-xs">
          <h1 className="text-[2rem] leading-[2.5rem] tracking-[-0.03em] text-on-surface font-extrabold">
            Good evening
          </h1>
        </div>

        {category !== 'podcasts' ? (
          <>
            {/* Quick Shortcuts Grid (6 Recents) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
              {shortcuts.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onOpenCollection(item.id)}
                  onMouseEnter={() => setHoveredGradient(item.gradientFrom)}
                  onMouseLeave={() => setHoveredGradient(null)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenCollection(item.id);
                    }
                  }}
                  className="group relative flex items-center h-16 bg-surface-container/60 hover:bg-surface-container-high/90 rounded-lg overflow-hidden transition-all duration-200 cursor-pointer shadow-sm"
                >
                  {item.id === 'playlist-liked-songs' ? (
                    <div className="w-16 h-16 bg-gradient-to-br from-[#450af5] to-[#8e8ee5] flex items-center justify-center flex-shrink-0 shadow-md">
                      <span
                        className="material-symbols-outlined text-white text-3xl"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        favorite
                      </span>
                    </div>
                  ) : (
                    <div className="w-16 h-16 flex-shrink-0 relative overflow-hidden bg-surface-bright">
                      <CoverArt
                        src={item.coverUrl}
                        alt={item.title}
                        fallbackIcon={item.fallbackIcon || 'album'}
                      />
                    </div>
                  )}

                  <div className="flex-1 px-space-md min-w-0">
                    <p className="text-[1rem] font-bold text-on-surface truncate group-hover:text-white transition-colors">
                      {item.title}
                    </p>
                  </div>

                  <div className="mr-space-md shadow-xl flex-shrink-0">
                    {renderPlayButton(item, 'sm')}
                  </div>
                </div>
              ))}
            </div>

            {renderSection('made-for-you', 'Made For You', madeForYou, true)}
            {renderSection(
              'recently-played',
              'Recently played',
              recentlyPlayed,
              false
            )}
            {renderSection(
              'biggest-hits',
              "Today's biggest hits",
              biggestHits,
              true
            )}
          </>
        ) : (
          renderSection('podcasts', 'Podcasts & Shows', podcasts, true)
        )}
      </div>
    </div>
  );
}
