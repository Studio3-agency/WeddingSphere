import { useMemo, useState } from 'react';
import { Search, Heart, X, ArrowRight } from 'lucide-react';
import type { InspirationItem, Vendor, VenueTheme } from '../types/wedding';
import { formatCurrency } from '../utils/marketplace';
import { EditorialImage } from './EditorialImage';

interface InspirationsViewProps {
  inspirations: InspirationItem[];
  vendors: Vendor[];
  savedInspirationIds: string[];
  onToggleSaveInspiration: (id: string) => void;
  onSelectVendor: (vendor: Vendor) => void;
}

const THEME_TABS: ('all' | VenueTheme)[] = [
  'all',
  'Modern',
  'Romantic',
  'Botanical',
  'Formal',
  'Vintage',
  'Eco-Friendly',
];

export function InspirationsView({
  inspirations,
  vendors,
  savedInspirationIds,
  onToggleSaveInspiration,
  onSelectVendor,
}: InspirationsViewProps) {
  const [query, setQuery] = useState('');
  const [activeTheme, setActiveTheme] = useState<'all' | VenueTheme>('all');
  const [activeLookbook, setActiveLookbook] = useState<InspirationItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inspirations.filter((item) => {
      if (activeTheme !== 'all' && item.theme !== activeTheme) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.palette.toLowerCase().includes(q) ||
        item.caption.toLowerCase().includes(q) ||
        item.theme.toLowerCase().includes(q)
      );
    });
  }, [inspirations, query, activeTheme]);

  const linkedVendors = activeLookbook
    ? vendors.filter((v) => activeLookbook.vendorIds.includes(v.id))
    : [];

  return (
    <div className="animate-gallery-in">
      {/* Searchable Editorial Header (Planitall Screen 4) */}
      <section className="bg-charcoal py-16 text-pearl">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="text-xs font-medium tracking-[0.16em] text-champagne">
            Where Imagination Meets Craft
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">
            Inspirations
          </h1>
          <p className="mt-2 text-sm text-pearl/75">
            Save cohesive lookbooks and jump straight to the venues, florists, and
            culinary studios behind every frame.
          </p>

          <div className="mx-auto mt-8 flex max-w-xl items-center rounded-sm bg-pearl px-4 py-2 text-obsidian">
            <label htmlFor="inspiration-search" className="sr-only">
              Search wedding inspirations
            </label>
            <Search className="h-4 w-4 shrink-0 text-slate-muted" />
            <input
              id="inspiration-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search alabaster, courtyard, orchid, portrait..."
              className="w-full bg-transparent px-3 py-1.5 text-sm text-obsidian placeholder:text-slate-muted focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear inspiration search"
                className="cursor-pointer p-1 text-slate-muted hover:text-obsidian"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Theme filter bar */}
      <div className="mx-auto max-w-[1320px] px-6 pt-10 lg:px-10">
        <div className="flex flex-wrap items-center justify-center gap-2 border-b border-stone-line pb-6">
          {THEME_TABS.map((theme) => {
            const active = activeTheme === theme;
            return (
              <button
                key={theme}
                type="button"
                onClick={() => setActiveTheme(theme)}
                className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-obsidian text-alabaster'
                    : 'bg-silk text-slate-muted hover:text-obsidian'
                }`}
              >
                {theme === 'all' ? 'All Looks' : theme}
              </button>
            );
          })}
        </div>

        {/* 3-Column Gallery Grid (Planitall Screen 4) */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const saved = savedInspirationIds.includes(item.id);
            return (
              <article key={item.id} className="group flex flex-col">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setActiveLookbook(item)}
                    className="block w-full cursor-pointer text-left"
                  >
                    <EditorialImage
                      src={item.image}
                      alt={item.title}
                      objectPosition={item.imagePosition}
                      monochrome={item.monochrome}
                      hoverColorize={item.monochrome}
                      containerClassName="aspect-[4/3] w-full"
                      className="group-hover:scale-105"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSaveInspiration(item.id)}
                    aria-label={saved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
                    className={`absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                      saved
                        ? 'border-champagne-deep bg-pearl text-champagne-deep'
                        : 'border-white/50 bg-black/35 text-white hover:bg-pearl hover:text-obsidian'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveLookbook(item)}
                    className="cursor-pointer text-left font-serif text-xl font-medium text-obsidian transition-colors hover:text-champagne-deep"
                  >
                    {item.title}
                  </button>
                  <span className="shrink-0 text-xs text-slate-muted">{item.theme}</span>
                </div>
                <p className="mt-1 text-xs text-slate-muted">{item.palette}</p>
              </article>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl text-obsidian">No lookbooks found</p>
            <p className="mt-2 text-sm text-slate-muted">
              Try clearing your search term or selecting All Looks.
            </p>
          </div>
        )}
      </div>

      {/* Lookbook Modal */}
      {activeLookbook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lookbook-title"
          onClick={() => setActiveLookbook(null)}
        >
          <div
            className="grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto bg-alabaster md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-7">
              <EditorialImage
                src={activeLookbook.image}
                alt={activeLookbook.title}
                objectPosition={activeLookbook.imagePosition}
                monochrome={activeLookbook.monochrome}
                containerClassName="h-[320px] w-full md:h-full md:min-h-[480px]"
              />
            </div>

            <div className="flex flex-col justify-between p-6 md:col-span-5 md:p-8">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <p className="text-xs text-slate-muted">
                    {activeLookbook.theme} · {activeLookbook.season}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveLookbook(null)}
                    aria-label="Close lookbook"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-stone-line text-obsidian hover:border-obsidian"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h2 id="lookbook-title" className="mt-2 font-serif text-3xl font-medium text-obsidian">
                  {activeLookbook.title}
                </h2>
                <p className="mt-2 text-xs font-medium text-champagne-deep">
                  Palette: {activeLookbook.palette}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-slate-muted">
                  {activeLookbook.caption}
                </p>

                <div className="mt-8 border-t border-stone-line pt-6">
                  <p className="text-xs font-semibold tracking-[0.08em] text-obsidian">
                    Featured Vendors
                  </p>
                  <div className="mt-4 space-y-3">
                    {linkedVendors.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setActiveLookbook(null);
                          onSelectVendor(v);
                        }}
                        className="group flex w-full cursor-pointer items-center justify-between border-b border-stone-line/70 pb-3 text-left transition-colors hover:border-obsidian"
                      >
                        <div>
                          <p className="text-sm font-semibold text-obsidian">{v.name}</p>
                          <p className="text-xs text-slate-muted tabular-nums">
                            {v.category} · From {formatCurrency(v.startingPrice)}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-muted transition-transform group-hover:translate-x-0.5 group-hover:text-obsidian" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleSaveInspiration(activeLookbook.id)}
                className="mt-8 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-obsidian px-5 py-3 text-xs font-semibold text-obsidian transition-colors hover:bg-obsidian hover:text-alabaster"
              >
                <Heart
                  className={`h-4 w-4 ${
                    savedInspirationIds.includes(activeLookbook.id) ? 'fill-current' : ''
                  }`}
                />
                <span>
                  {savedInspirationIds.includes(activeLookbook.id)
                    ? 'Saved in Wishlist'
                    : 'Save Lookbook to Wishlist'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
