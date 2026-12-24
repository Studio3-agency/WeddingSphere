import { useMemo, useState } from 'react';
import { ChevronRight, Heart, Scale, MapPin, Calendar } from 'lucide-react';
import { ASSETS, DESTINATION_AREAS, VENUE_THEMES } from '../data/seed';
import type { Vendor, VenueTheme } from '../types/wedding';
import { filterAndSortVendors, formatCurrency } from '../utils/marketplace';
import { EditorialImage } from './EditorialImage';

interface VenuesViewProps {
  vendors: Vendor[];
  wishlistIds: string[];
  compareIds: string[];
  onToggleWishlist: (vendorId: string) => void;
  onToggleCompare: (vendorId: string) => void;
  onSelectVendor: (vendor: Vendor, initialTab?: 'overview' | 'book') => void;
}

export function VenuesView({
  vendors,
  wishlistIds,
  compareIds,
  onToggleWishlist,
  onToggleCompare,
  onSelectVendor,
}: VenuesViewProps) {
  const [browseTab, setBrowseTab] = useState<'theme' | 'location'>('theme');
  const [selectedTheme, setSelectedTheme] = useState<'all' | VenueTheme>('all');
  const [selectedArea, setSelectedArea] = useState<'all' | string>('all');

  const venueMatches = useMemo(
    () =>
      filterAndSortVendors(vendors, {
        theme: selectedTheme,
        area: selectedArea,
        sortBy: 'rating',
      }),
    [vendors, selectedTheme, selectedArea]
  );

  const handleThemePick = (theme: VenueTheme) => {
    setSelectedTheme((prev) => (prev === theme ? 'all' : theme));
    document.getElementById('filtered-venue-results')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAreaPick = (area: string) => {
    setSelectedArea((prev) => (prev === area ? 'all' : area));
    document.getElementById('filtered-venue-results')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="animate-gallery-in">
      {/* Banner Header (echoing Planitall Screen 1) */}
      <section className="relative h-[300px] w-full overflow-hidden bg-obsidian sm:h-[360px]">
        <EditorialImage
          src={ASSETS.venue}
          alt="Grand architectural glasshouse wedding venue prepared for dinner"
          containerClassName="h-full w-full"
          className="opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/35 to-black/20"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-pearl">
          <p className="text-xs font-medium tracking-[0.18em] text-champagne">
            Curated Spaces
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">
            Venues
          </h1>
          <p className="mt-3 max-w-lg text-sm text-pearl/85">
            Explore architectural glasshouses, heritage courtyards, and coastal retreats
            matched to your celebration style and guest count.
          </p>
        </div>
      </section>

      {/* Plan your dream venues + Theme / Location tabs */}
      <section className="mx-auto max-w-[1160px] px-6 py-16 lg:px-10">
        <div className="text-center">
          <h2 className="font-serif text-3xl font-medium text-obsidian sm:text-4xl">
            Plan your dream venues
          </h2>
          <div className="mt-6 inline-flex items-center gap-1 rounded-full bg-silk p-1">
            <button
              type="button"
              onClick={() => setBrowseTab('theme')}
              className={`cursor-pointer whitespace-nowrap rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
                browseTab === 'theme'
                  ? 'bg-obsidian text-alabaster'
                  : 'text-slate-muted hover:text-obsidian'
              }`}
            >
              Theme
            </button>
            <button
              type="button"
              onClick={() => setBrowseTab('location')}
              className={`cursor-pointer whitespace-nowrap rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
                browseTab === 'location'
                  ? 'bg-obsidian text-alabaster'
                  : 'text-slate-muted hover:text-obsidian'
              }`}
            >
              Location
            </button>
          </div>

          <p className="mx-auto mt-4 max-w-md text-xs text-slate-muted">
            {browseTab === 'theme'
              ? 'Define your mood first — select any theme below to filter matching venues and creative studios.'
              : 'Select a district or coastal retreat below to inspect curated venues in that destination.'}
          </p>
        </div>

        {/* 3x3 Venue Themes Grid (Planitall Screen 1 layout) */}
        {browseTab === 'theme' && (
          <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {VENUE_THEMES.map((item) => {
              const isSelected = selectedTheme === item.theme;
              return (
                <button
                  key={item.theme}
                  type="button"
                  onClick={() => handleThemePick(item.theme)}
                  className={`group cursor-pointer text-left transition-transform duration-200 hover:-translate-y-0.5 ${
                    isSelected ? 'ring-1 ring-champagne-deep ring-offset-4 ring-offset-alabaster' : ''
                  }`}
                >
                  <EditorialImage
                    src={item.image}
                    alt={`${item.theme} wedding venue theme`}
                    objectPosition={item.imagePosition}
                    containerClassName="aspect-[4/3] w-full"
                    className="group-hover:scale-105"
                  />
                  <div className="mt-3 flex items-center justify-between border-b border-stone-line pb-2.5">
                    <div>
                      <p className="text-sm font-semibold text-obsidian">{item.theme}</p>
                      <p className="text-xs text-slate-muted">{item.description}</p>
                    </div>
                    <ChevronRight
                      className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 ${
                        isSelected ? 'text-champagne-deep' : 'text-slate-muted'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* 3x2 Venues by Area Grid (when Location tab selected) */}
        {browseTab === 'location' && (
          <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {DESTINATION_AREAS.map((item) => {
              const isSelected = selectedArea === item.area;
              return (
                <button
                  key={item.area}
                  type="button"
                  onClick={() => handleAreaPick(item.area)}
                  className={`group cursor-pointer text-left transition-transform duration-200 hover:-translate-y-0.5 ${
                    isSelected ? 'ring-1 ring-champagne-deep ring-offset-4 ring-offset-alabaster' : ''
                  }`}
                >
                  <EditorialImage
                    src={item.image}
                    alt={`${item.area}, ${item.city} wedding venues`}
                    objectPosition={item.imagePosition}
                    containerClassName="aspect-[16/10] w-full"
                    className="group-hover:scale-105"
                  />
                  <div className="mt-3 flex items-center justify-between border-b border-stone-line pb-2.5">
                    <div>
                      <p className="text-sm font-semibold text-obsidian">{item.area}</p>
                      <p className="text-xs text-slate-muted">
                        {item.city} · {item.venueCountLabel}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-muted transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Find your destination split banner (Planitall Screen 1 bottom band) */}
      <section className="relative overflow-hidden bg-silk">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center px-6 py-16 lg:col-span-5 lg:px-12">
            <p className="text-xs font-medium tracking-[0.14em] text-champagne-deep">
              Regional Estates
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-obsidian sm:text-4xl">
              Find your destination
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-muted">
              From sunlit city conservatories in Chamkarmon to historic villas in Siem
              Reap and cliffside ceremonies along Kep Coast.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3">
              {DESTINATION_AREAS.map((item) => {
                const isActive = selectedArea === item.area;
                return (
                  <button
                    key={item.area}
                    type="button"
                    onClick={() => handleAreaPick(item.area)}
                    className={`flex cursor-pointer items-center justify-between border-b py-2 text-left text-xs font-medium transition-colors ${
                      isActive
                        ? 'border-champagne-deep text-obsidian'
                        : 'border-stone-line text-slate-muted hover:border-obsidian hover:text-obsidian'
                    }`}
                  >
                    <span>{item.area}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="lg:col-span-7">
            <EditorialImage
              src={ASSETS.floral}
              alt="Limestone courtyard wedding aisle overlooking sunlit destination arches"
              containerClassName="h-[320px] w-full lg:h-full"
            />
          </div>
        </div>
      </section>

      {/* Matched Listings */}
      <section
        id="filtered-venue-results"
        className="mx-auto max-w-[1320px] px-6 pt-20 pb-6 lg:px-10"
      >
        <div className="flex flex-col items-start justify-between gap-4 border-b border-stone-line pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs text-slate-muted tabular-nums">
              {venueMatches.length} matching {venueMatches.length === 1 ? 'listing' : 'listings'}
              {selectedTheme !== 'all' ? ` · Theme: ${selectedTheme}` : ''}
              {selectedArea !== 'all' ? ` · Area: ${selectedArea}` : ''}
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-obsidian">
              Curated matches
            </h2>
          </div>

          {(selectedTheme !== 'all' || selectedArea !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSelectedTheme('all');
                setSelectedArea('all');
              }}
              className="cursor-pointer whitespace-nowrap text-xs font-semibold text-champagne-deep underline underline-offset-4 hover:text-obsidian"
            >
              Clear filters
            </button>
          )}
        </div>

        {venueMatches.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl text-obsidian">No exact matches for that combination</p>
            <p className="mt-2 text-sm text-slate-muted">
              Try resetting either the theme or area filter to see nearby houses.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTheme('all');
                setSelectedArea('all');
              }}
              className="mt-6 cursor-pointer rounded-full bg-obsidian px-5 py-2.5 text-xs font-semibold text-alabaster"
            >
              Show all listings
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {venueMatches.map((vendor) => {
              const saved = wishlistIds.includes(vendor.id);
              const comparing = compareIds.includes(vendor.id);
              return (
                <article key={vendor.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => onSelectVendor(vendor)}
                    className="cursor-pointer text-left"
                  >
                    <EditorialImage
                      src={vendor.image}
                      alt={vendor.name}
                      objectPosition={vendor.imagePosition}
                      containerClassName="aspect-[4/3] w-full"
                      className="group-hover:scale-105"
                    />
                  </button>

                  <div className="mt-4 flex-1">
                    <p className="text-[12px] text-slate-muted">
                      {vendor.category}
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span className="tabular-nums">{vendor.rating.toFixed(1)} rating</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectVendor(vendor)}
                      className="mt-1 cursor-pointer text-left font-serif text-2xl font-medium text-obsidian transition-colors hover:text-champagne-deep"
                    >
                      {vendor.name}
                    </button>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-muted">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{vendor.area}, {vendor.city}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Up to {vendor.capacityMax} guests</span>
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-stone-line pt-4">
                    <span className="text-sm font-semibold text-obsidian tabular-nums">
                      From {formatCurrency(vendor.startingPrice)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(vendor.id)}
                        aria-label={saved ? `Remove ${vendor.name} from wishlist` : `Save ${vendor.name} to wishlist`}
                        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                          saved
                            ? 'border-champagne-deep bg-champagne-soft text-champagne-deep'
                            : 'border-stone-line text-obsidian hover:border-obsidian'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleCompare(vendor.id)}
                        aria-label={comparing ? `Remove ${vendor.name} from comparison` : `Add ${vendor.name} to comparison`}
                        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                          comparing
                            ? 'border-obsidian bg-obsidian text-alabaster'
                            : 'border-stone-line text-obsidian hover:border-obsidian'
                        }`}
                      >
                        <Scale className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectVendor(vendor, 'book')}
                        aria-label={`Book appointment with ${vendor.name}`}
                        className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-obsidian px-3.5 text-xs font-medium text-obsidian transition-colors hover:bg-obsidian hover:text-alabaster"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Book</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
