import { useMemo, useState } from 'react';
import {
  Search,
  ArrowRight,
  Heart,
  Scale,
  MessageSquare,
  Calendar,
  X,
} from 'lucide-react';
import { CATEGORY_SHOWCASES, SUB_CATEGORY_STRIP, ASSETS } from '../data/seed';
import type { Vendor, VendorCategory } from '../types/wedding';
import { filterAndSortVendors, formatCurrency } from '../utils/marketplace';
import { EditorialImage } from './EditorialImage';

interface VendorsViewProps {
  vendors: Vendor[];
  initialQuery?: string;
  initialCategory?: 'all' | 'trending' | 'special' | VendorCategory;
  wishlistIds: string[];
  compareIds: string[];
  onToggleWishlist: (vendorId: string) => void;
  onToggleCompare: (vendorId: string) => void;
  onSelectVendor: (vendor: Vendor, initialTab?: 'overview' | 'book') => void;
  onMessageVendor: (vendor: Vendor) => void;
  onOpenSellerHub: () => void;
}

export function VendorsView({
  vendors,
  initialQuery = '',
  initialCategory = 'all',
  wishlistIds,
  compareIds,
  onToggleWishlist,
  onToggleCompare,
  onSelectVendor,
  onMessageVendor,
  onOpenSellerHub,
}: VendorsViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'trending' | 'special' | VendorCategory
  >(initialCategory);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<
    'featured' | 'price-asc' | 'price-desc' | 'rating' | 'capacity'
  >('featured');

  const filteredVendors = useMemo(
    () =>
      filterAndSortVendors(vendors, {
        query,
        category: selectedCategory,
        maxPrice,
        sortBy,
      }),
    [vendors, query, selectedCategory, maxPrice, sortBy]
  );

  const pickCategory = (key: 'all' | 'trending' | 'special' | VendorCategory) => {
    setSelectedCategory(key);
    document.getElementById('vendor-directory-grid')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="animate-gallery-in">
      {/* Dark Searchable Header Banner (Planitall Screen 2) */}
      <section className="relative overflow-hidden bg-obsidian py-20 text-pearl sm:py-24">
        <div className="pointer-events-none absolute inset-0">
          <EditorialImage
            src={ASSETS.entertainment}
            alt="Wedding vendors and celebration ambience"
            containerClassName="h-full w-full bg-obsidian"
            className="opacity-35"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/55 to-black/75"
        />
        <div className="relative z-10 mx-auto max-w-2xl px-6 text-center">
          <h1 className="font-serif text-4xl font-medium sm:text-5xl">Marketplace</h1>
          <p className="mt-2 text-sm text-pearl/80">
            Browse listings posted directly by independent wedding businesses — compare
            pricing, chat with sellers, and reserve dates without middlemen.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById('vendor-directory-grid')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="mt-8 flex items-center rounded-sm bg-pearl px-4 py-2 text-obsidian shadow-sm"
          >
            <label htmlFor="vendor-search" className="sr-only">
              Search wedding vendors
            </label>
            <Search className="h-4 w-4 shrink-0 text-slate-muted" aria-hidden="true" />
            <input
              id="vendor-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search catering, lobster, glasshouse, strings, Chamkarmon..."
              className="w-full bg-transparent px-3 py-2 text-sm text-obsidian placeholder:text-slate-muted focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="cursor-pointer p-1 text-slate-muted hover:text-obsidian"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>

          <div className="mt-5 flex items-center justify-center gap-4 text-xs text-pearl/85">
            <span className="tabular-nums">{vendors.length} active listings</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenSellerHub}
              className="cursor-pointer font-semibold text-champagne underline underline-offset-4 transition-colors hover:text-pearl"
            >
              List a service on WeddingSphere
            </button>
          </div>
        </div>
      </section>

      {/* Horizontal Editorial Category Rows (Planitall Screen 2) */}
      <section className="mx-auto max-w-[1160px] px-6 py-16 lg:px-10">
        <div className="space-y-4">
          {CATEGORY_SHOWCASES.map((cat) => {
            const isActive = selectedCategory === cat.filterKey;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => pickCategory(cat.filterKey)}
                className={`group flex w-full cursor-pointer flex-col items-stretch overflow-hidden border bg-pearl text-left transition-colors sm:flex-row ${
                  isActive ? 'border-champagne-deep' : 'border-stone-line hover:border-obsidian/40'
                }`}
              >
                <div className="w-full shrink-0 sm:w-[220px] md:w-[260px]">
                  <EditorialImage
                    src={cat.image}
                    alt={cat.title}
                    objectPosition={cat.imagePosition}
                    containerClassName="aspect-[16/10] w-full sm:aspect-auto sm:h-full sm:min-h-[132px]"
                    className="group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-center px-6 py-5 md:px-8">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-serif text-2xl font-medium text-obsidian">
                      {cat.title}
                    </h2>
                    {isActive && (
                      <span className="text-xs font-semibold text-champagne-deep">
                        Active filter
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 max-w-xl text-sm text-slate-muted">
                    {cat.description}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-obsidian transition-colors group-hover:text-champagne-deep">
                    <span>Discover more</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Sub-Category Quick Strip (Planitall Screen 2 footer bar) */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-b border-stone-line py-4 text-xs">
          <button
            type="button"
            onClick={() => pickCategory('all')}
            className={`cursor-pointer whitespace-nowrap py-1 font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'text-obsidian underline decoration-champagne underline-offset-4'
                : 'text-slate-muted hover:text-obsidian'
            }`}
          >
            All Categories
          </button>
          {SUB_CATEGORY_STRIP.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => pickCategory(sub)}
              className={`cursor-pointer whitespace-nowrap py-1 font-medium transition-colors ${
                selectedCategory === sub
                  ? 'text-obsidian underline decoration-champagne underline-offset-4'
                  : 'text-slate-muted hover:text-obsidian'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </section>

      {/* Filterable Vendor Grid */}
      <section
        id="vendor-directory-grid"
        className="mx-auto max-w-[1320px] px-6 pb-8 lg:px-10"
      >
        <div className="flex flex-col items-start justify-between gap-4 border-b border-stone-line pb-5 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-obsidian tabular-nums">
              {filteredVendors.length} {filteredVendors.length === 1 ? 'vendor' : 'vendors'}
            </span>
            <span aria-hidden="true" className="text-stone-line">·</span>
            <button
              type="button"
              onClick={() => setMaxPrice((prev) => (prev === 3000 ? null : 3000))}
              className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                maxPrice === 3000
                  ? 'bg-obsidian text-alabaster'
                  : 'bg-silk text-slate-muted hover:text-obsidian'
              }`}
            >
              Under $3,000
            </button>
            <button
              type="button"
              onClick={() =>
                setSelectedCategory((prev) => (prev === 'special' ? 'all' : 'special'))
              }
              className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === 'special'
                  ? 'bg-obsidian text-alabaster'
                  : 'bg-silk text-slate-muted hover:text-obsidian'
              }`}
            >
              Special Offers
            </button>
            {(selectedCategory !== 'all' || query || maxPrice !== null) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setQuery('');
                  setMaxPrice(null);
                }}
                className="cursor-pointer whitespace-nowrap text-xs font-semibold text-champagne-deep hover:text-obsidian"
              >
                Reset
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="vendor-sort" className="text-slate-muted whitespace-nowrap">
              Sort by
            </label>
            <select
              id="vendor-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="cursor-pointer rounded-sm border border-stone-line bg-pearl px-3 py-2 text-xs font-medium text-obsidian focus:border-obsidian focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="capacity">Largest Capacity</option>
            </select>
          </div>
        </div>

        {filteredVendors.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl text-obsidian">No vendors match your search</p>
            <p className="mt-2 text-sm text-slate-muted">
              Clear your filters or explore another wedding category above.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {filteredVendors.map((vendor) => {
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
                      {vendor.area}
                      {vendor.hasSpecialOffer && vendor.offerLabel ? (
                        <>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span className="font-medium text-champagne-deep">Special offer</span>
                        </>
                      ) : null}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectVendor(vendor)}
                      className="mt-1 cursor-pointer text-left font-serif text-2xl font-medium text-obsidian transition-colors hover:text-champagne-deep"
                    >
                      {vendor.name}
                    </button>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-muted">
                      {vendor.tagline}
                    </p>
                    <p className="mt-2 text-xs text-slate-muted tabular-nums">
                      Listed by <span className="font-medium text-charcoal">{vendor.ownerName}</span> · {vendor.rating.toFixed(1)} ({vendor.reviewCount}) · Up to {vendor.capacityMax} guests
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-stone-line pt-4">
                    <span className="text-sm font-semibold text-obsidian tabular-nums">
                      From {formatCurrency(vendor.startingPrice)}
                    </span>
                    <div className="flex items-center gap-1.5">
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
                        onClick={() => onMessageVendor(vendor)}
                        aria-label={`Message ${vendor.name}`}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-stone-line text-obsidian transition-colors hover:border-obsidian"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectVendor(vendor, 'book')}
                        aria-label={`Book ${vendor.name}`}
                        className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-obsidian px-3.5 text-xs font-medium text-alabaster transition-colors hover:bg-champagne-deep"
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
