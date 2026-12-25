import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Search,
  Heart,
  Scale,
  MessageSquare,
  Calendar,
  Store,
  Users,
} from 'lucide-react';
import { ASSETS } from '../data/seed';
import type {
  CompareByCategory,
  Vendor,
  VendorCategory,
  ViewRoute,
} from '../types/wedding';
import {
  filterAndSortVendors,
  formatCurrency,
  getProviderCategories,
  getProviderLowestPrice,
  getProviderServiceForCategory,
  isVendorInAnyCompare,
} from '../utils/marketplace';
import { EditorialImage } from './EditorialImage';

interface HomeViewProps {
  isCustomer: boolean;
  vendors: Vendor[];
  wishlistIds: string[];
  compareByCategory: CompareByCategory;
  onNavigate: (route: ViewRoute) => void;
  onSearchMarketplace: (query: string, category: 'all' | VendorCategory) => void;
  onSelectVendor: (vendor: Vendor, initialTab?: 'overview' | 'book', category?: VendorCategory) => void;
  onToggleWishlist: (vendorId: string) => void;
  onCompareClick: (vendor: Vendor, activeCategory?: VendorCategory) => void;
  onMessageVendor: (vendor: Vendor) => void;
  onJoinCustomer: () => void;
  onJoinMerchant: () => void;
}

const FEED_TABS: { label: string; value: 'all' | VendorCategory }[] = [
  { label: 'All Providers', value: 'all' },
  { label: 'Venues', value: 'Venues' },
  { label: 'Catering', value: 'Catering Services' },
  { label: 'Embellishment', value: 'Embellishment' },
  { label: 'Entertainment', value: 'Entertainment' },
  { label: 'Media', value: 'Media Production' },
];

export function HomeView({
  isCustomer,
  vendors,
  wishlistIds,
  compareByCategory,
  onNavigate,
  onSearchMarketplace,
  onSelectVendor,
  onToggleWishlist,
  onCompareClick,
  onMessageVendor,
  onJoinCustomer,
  onJoinMerchant,
}: HomeViewProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const [heroCategory, setHeroCategory] = useState<'all' | VendorCategory>('all');
  const [feedTab, setFeedTab] = useState<'all' | VendorCategory>('all');

  const liveFeed = useMemo(
    () =>
      filterAndSortVendors(vendors, {
        category: feedTab,
        sortBy: 'featured',
      }).slice(0, 6),
    [vendors, feedTab]
  );

  const uniqueAreasCount = useMemo(
    () => new Set(vendors.map((v) => v.area)).size,
    [vendors]
  );

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchMarketplace(heroQuery, heroCategory);
  };

  const scrollToMarketplace = () => {
    document.getElementById('live-marketplace-feed')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="animate-gallery-in">
      {/* HERO */}
      <section className="relative flex min-h-[calc(100vh-4rem)] max-h-[820px] flex-col justify-between overflow-hidden bg-[#f2f2ef]">
        <div className="pointer-events-none absolute inset-0">
          <EditorialImage
            src={ASSETS.hero}
            alt="Sculptural white orchid and champagne gold decanter on a white pedestal against draped alabaster silk"
            containerClassName="h-full w-full bg-[#f2f2ef]"
            objectPosition="center 52%"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-60 bg-gradient-to-b from-[#f6f6f4]/92 via-[#f6f6f4]/55 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#f6f6f4]/95 via-[#f6f6f4]/70 to-transparent"
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-6 pt-10 text-center lg:px-10 lg:pt-12">
          <h1 className="select-none whitespace-nowrap font-sans text-[clamp(1.95rem,7.6vw,6.8rem)] leading-[0.9] font-extrabold tracking-[0.06em] text-obsidian">
            WEDDINGSPHERE
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-xs font-medium tracking-[0.1em] text-champagne-deep sm:text-[13px]">
            All-In-One Wedding Providers
          </p>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-6 pb-8 lg:px-10 lg:pb-10">
          <form
            onSubmit={handleHeroSearch}
            className="mx-auto flex max-w-3xl flex-col gap-2 rounded-sm border border-stone-line bg-pearl/95 p-2 shadow-[0_20px_50px_-28px_rgba(20,20,20,0.28)] backdrop-blur-sm sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center px-2">
              <Search className="h-4 w-4 shrink-0 text-slate-muted" aria-hidden="true" />
              <label htmlFor="hero-marketplace-search" className="sr-only">
                Search wedding providers
              </label>
              <input
                id="hero-marketplace-search"
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search providers, services, areas..."
                className="w-full bg-transparent px-3 py-2 text-sm text-obsidian placeholder:text-slate-muted focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 border-t border-stone-line pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-3">
              <label htmlFor="hero-category-select" className="sr-only">
                Service category
              </label>
              <select
                id="hero-category-select"
                value={heroCategory}
                onChange={(e) => setHeroCategory(e.target.value as 'all' | VendorCategory)}
                className="cursor-pointer bg-transparent px-2 py-2 text-xs font-medium text-obsidian focus:outline-none"
              >
                <option value="all">All services</option>
                <option value="Venues">Venues</option>
                <option value="Catering Services">Catering</option>
                <option value="Embellishment">Embellishment</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Media Production">Media</option>
                <option value="Attire and Tailor">Attire</option>
              </select>

              <button
                type="submit"
                className="cursor-pointer whitespace-nowrap rounded-full bg-obsidian px-6 py-2.5 text-xs font-semibold tracking-[0.04em] text-alabaster transition-colors hover:bg-champagne-deep"
              >
                Search
              </button>
            </div>
          </form>

          <div className="mt-5 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-4 text-xs text-obsidian/85 tabular-nums">
              <span>{vendors.length} providers</span>
              <span aria-hidden="true">·</span>
              <span>{uniqueAreasCount} areas</span>
            </div>

            <button
              type="button"
              onClick={scrollToMarketplace}
              aria-label="Scroll to trending providers"
              className="hidden h-8 w-12 cursor-pointer items-center justify-center rounded-full border border-obsidian/25 bg-pearl/85 text-obsidian transition-colors hover:border-obsidian md:flex"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>

            <div className="flex items-center gap-4 text-xs font-semibold">
              {!isCustomer && (
                <>
                  <button
                    type="button"
                    onClick={onJoinMerchant}
                    className="cursor-pointer whitespace-nowrap text-obsidian underline decoration-champagne-deep underline-offset-4 transition-colors hover:text-champagne-deep"
                  >
                    Join as Merchant
                  </button>
                  <span aria-hidden="true" className="text-stone-line">|</span>
                </>
              )}
              <button
                type="button"
                onClick={() => onNavigate('compare')}
                className="cursor-pointer whitespace-nowrap text-slate-muted transition-colors hover:text-obsidian"
              >
                Compare quotes
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* GUEST ROLE CHOICE */}
      {!isCustomer && (
        <section className="mx-auto max-w-[1160px] px-6 py-24 lg:px-10">
          <div className="text-center">
            <h2 className="font-sans text-2xl font-bold tracking-[0.04em] text-obsidian sm:text-3xl">
              Choose how you use WeddingSphere
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-0">
            <div className="flex flex-col justify-between md:border-r md:border-obsidian/30 md:pr-12 md:text-right">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-champagne-deep">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Customers</span>
                </div>
                <h3 className="mt-3 font-serif text-3xl font-medium text-obsidian">
                  Book all services in one place
                </h3>
                <p className="mt-3 text-sm leading-[1.8] text-slate-muted">
                  Choose an all-in-one provider, or mix specialists by service.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3 md:justify-end">
                <button
                  type="button"
                  onClick={onJoinCustomer}
                  className="cursor-pointer rounded-full bg-obsidian px-5 py-2.5 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
                >
                  Join as Customer
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('vendors')}
                  className="cursor-pointer rounded-full border border-stone-line px-5 py-2.5 text-xs font-medium text-obsidian transition-colors hover:border-obsidian"
                >
                  Browse providers
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between md:pl-12">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-champagne-deep">
                  <Store className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Merchants</span>
                </div>
                <h3 className="mt-3 font-serif text-3xl font-medium text-obsidian">
                  Offer every service from one profile
                </h3>
                <p className="mt-3 text-sm leading-[1.8] text-slate-muted">
                  List multiple services, packages, and availability under one brand.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onJoinMerchant}
                  className="cursor-pointer rounded-full bg-obsidian px-5 py-2.5 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
                >
                  Join as Merchant
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TRENDING PROVIDERS FEED */}
      <section
        id="live-marketplace-feed"
        className="border-t border-stone-line bg-pearl/70 py-24"
      >
        <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-stone-line pb-6 lg:flex-row lg:items-end">
            <h2 className="font-serif text-3xl font-medium text-obsidian sm:text-4xl">
              Featured Providers
            </h2>

            <button
              type="button"
              onClick={() => onNavigate('vendors')}
              className="group inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-obsidian transition-colors hover:text-champagne-deep"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {FEED_TABS.map((tab) => {
              const active = feedTab === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setFeedTab(tab.value)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-obsidian text-alabaster'
                      : 'bg-silk text-slate-muted hover:text-obsidian'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {liveFeed.map((vendor) => {
              const saved = wishlistIds.includes(vendor.id);
              const comparing = isVendorInAnyCompare(compareByCategory, vendor.id);
              const categories = getProviderCategories(vendor);
              const activeCat = feedTab === 'all' ? undefined : feedTab;
              const price = activeCat
                ? getProviderServiceForCategory(vendor, activeCat).startingPrice
                : getProviderLowestPrice(vendor);

              return (
                <article key={vendor.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => onSelectVendor(vendor, 'overview', activeCat)}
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
                      {vendor.area}
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span className="tabular-nums">
                        {categories.length}{' '}
                        {categories.length === 1 ? 'service' : 'services'}
                      </span>
                      {vendor.hasSpecialOffer && (
                        <>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span className="font-medium text-champagne-deep">Offer</span>
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectVendor(vendor, 'overview', activeCat)}
                      className="mt-1 cursor-pointer text-left font-serif text-2xl font-medium text-obsidian transition-colors hover:text-champagne-deep"
                    >
                      {vendor.name}
                    </button>
                    <p className="mt-1 text-xs text-slate-muted">
                      {categories.slice(0, 3).join(' · ')}
                      {categories.length > 3 ? ` · +${categories.length - 3}` : ''}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-stone-line pt-4">
                    <span className="text-sm font-semibold text-obsidian tabular-nums">
                      From {formatCurrency(price)}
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
                        onClick={() => onCompareClick(vendor, activeCat)}
                        aria-label={comparing ? `Manage comparison for ${vendor.name}` : `Compare ${vendor.name}`}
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
                        onClick={() => onSelectVendor(vendor, 'book', activeCat)}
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
        </div>
      </section>
    </div>
  );
}
