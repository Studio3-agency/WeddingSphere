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
import type { Vendor, VendorCategory, ViewRoute } from '../types/wedding';
import { filterAndSortVendors, formatCurrency } from '../utils/marketplace';
import { EditorialImage } from './EditorialImage';
import { SignatureCarousel } from './SignatureCarousel';

interface HomeViewProps {
  vendors: Vendor[];
  wishlistIds: string[];
  compareIds: string[];
  onNavigate: (route: ViewRoute) => void;
  onSearchMarketplace: (query: string, category: 'all' | VendorCategory) => void;
  onSelectVendor: (vendor: Vendor, initialTab?: 'overview' | 'book') => void;
  onToggleWishlist: (vendorId: string) => void;
  onToggleCompare: (vendorId: string) => void;
  onMessageVendor: (vendor: Vendor) => void;
  onOpenMerchant: () => void;
}

const FEED_TABS: { label: string; value: 'all' | VendorCategory }[] = [
  { label: 'All Listings', value: 'all' },
  { label: 'Venues', value: 'Venues' },
  { label: 'Catering', value: 'Catering Services' },
  { label: 'Embellishment', value: 'Embellishment' },
  { label: 'Entertainment', value: 'Entertainment' },
  { label: 'Media', value: 'Media Production' },
];

export function HomeView({
  vendors,
  wishlistIds,
  compareIds,
  onNavigate,
  onSearchMarketplace,
  onSelectVendor,
  onToggleWishlist,
  onToggleCompare,
  onMessageVendor,
  onOpenMerchant,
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
      {/* HERO: Full-bleed Alabaster Platform Search Stage */}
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

        {/* Title Lockup */}
        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-6 pt-10 text-center lg:px-10 lg:pt-12">
          <h1 className="select-none whitespace-nowrap font-sans text-[clamp(1.95rem,7.6vw,6.8rem)] leading-[0.9] font-extrabold tracking-[0.06em] text-obsidian">
            WEDDINGSPHERE
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-xs font-medium tracking-[0.1em] text-champagne-deep sm:text-[13px]">
            The Open Wedding Marketplace for Couples &amp; Independent Merchants
          </p>
        </div>

        {/* Bottom Platform Search & Dual-Sided Entry Controls */}
        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-6 pb-8 lg:px-10 lg:pb-10">
          <form
            onSubmit={handleHeroSearch}
            className="mx-auto flex max-w-3xl flex-col gap-2 rounded-sm border border-stone-line bg-pearl/95 p-2 shadow-[0_20px_50px_-28px_rgba(20,20,20,0.28)] backdrop-blur-sm sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center px-2">
              <Search className="h-4 w-4 shrink-0 text-slate-muted" aria-hidden="true" />
              <label htmlFor="hero-marketplace-search" className="sr-only">
                Search wedding marketplace listings
              </label>
              <input
                id="hero-marketplace-search"
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search venues, caterers, photographers, areas..."
                className="w-full bg-transparent px-3 py-2 text-sm text-obsidian placeholder:text-slate-muted focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 border-t border-stone-line pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-3">
              <label htmlFor="hero-category-select" className="sr-only">
                Category
              </label>
              <select
                id="hero-category-select"
                value={heroCategory}
                onChange={(e) => setHeroCategory(e.target.value as 'all' | VendorCategory)}
                className="cursor-pointer bg-transparent px-2 py-2 text-xs font-medium text-obsidian focus:outline-none"
              >
                <option value="all">All categories</option>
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
              <span>{vendors.length} live seller listings</span>
              <span aria-hidden="true">·</span>
              <span>{uniqueAreasCount} districts &amp; destinations</span>
              <span aria-hidden="true">·</span>
              <span>Direct buyer-to-seller chat</span>
            </div>

            <button
              type="button"
              onClick={scrollToMarketplace}
              aria-label="Scroll to live marketplace feed"
              className="hidden h-8 w-12 cursor-pointer items-center justify-center rounded-full border border-obsidian/25 bg-pearl/85 text-obsidian transition-colors hover:border-obsidian md:flex"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>

            <div className="flex items-center gap-4 text-xs font-semibold">
              <button
                type="button"
                onClick={onOpenMerchant}
                className="cursor-pointer whitespace-nowrap text-obsidian underline decoration-champagne-deep underline-offset-4 transition-colors hover:text-champagne-deep"
              >
                List your business
              </button>
              <span aria-hidden="true" className="text-stone-line">|</span>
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

      {/* TWO-SIDED PLATFORM SPLIT (replaces boutique agency About Us) */}
      <section className="mx-auto max-w-[1160px] px-6 py-24 lg:px-10">
        <div className="text-center">
          <p className="text-xs font-medium tracking-[0.16em] text-champagne-deep">
            Built for Both Sides
          </p>
          <h2 className="mt-2 font-sans text-2xl font-bold tracking-[0.04em] text-obsidian sm:text-3xl">
            One Platform. Two Communities.
          </h2>
          <p className="mx-auto mt-2 max-w-xl font-serif text-lg italic text-slate-muted">
            WeddingSphere isn’t a single wedding agency — it’s an open marketplace where
            independent vendors run storefronts and couples transact directly.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-0">
          <div className="flex flex-col justify-between md:border-r md:border-obsidian/30 md:pr-12 md:text-right">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-champagne-deep">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>For Couples &amp; Families</span>
              </div>
              <h3 className="mt-3 font-serif text-3xl font-medium text-obsidian">
                Discover, compare, and book direct
              </h3>
              <p className="mt-3 text-sm leading-[1.8] text-slate-muted">
                Search independent venues, caterers, florists, and musicians in one place.
                Compare prices and capacities side by side, save moodboards, message sellers
                directly, and reserve appointment slots with live status tracking.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 md:justify-end">
              <button
                type="button"
                onClick={() => onNavigate('vendors')}
                className="cursor-pointer rounded-full bg-obsidian px-5 py-2.5 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
              >
                Explore marketplace
              </button>
              <button
                type="button"
                onClick={() => onNavigate('venues')}
                className="cursor-pointer rounded-full border border-stone-line px-5 py-2.5 text-xs font-medium text-obsidian transition-colors hover:border-obsidian"
              >
                Browse venues
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between md:pl-12">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-champagne-deep">
                <Store className="h-3.5 w-3.5" aria-hidden="true" />
                <span>For Independent Merchants</span>
              </div>
              <h3 className="mt-3 font-serif text-3xl font-medium text-obsidian">
                Open your storefront and sell directly
              </h3>
              <p className="mt-3 text-sm leading-[1.8] text-slate-muted">
                Any wedding business can join the marketplace. Create your public storefront,
                publish packages with transparent pricing, receive incoming booking requests,
                confirm appointments, and chat directly with prospective couples.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenMerchant}
                className="cursor-pointer rounded-full bg-obsidian px-5 py-2.5 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
              >
                Open seller hub
              </button>
              <button
                type="button"
                onClick={() => onNavigate('portfolios')}
                className="cursor-pointer rounded-full border border-stone-line px-5 py-2.5 text-xs font-medium text-obsidian transition-colors hover:border-obsidian"
              >
                View storefronts
              </button>
            </div>
          </div>
        </div>

        {/* 3-Up Monochrome Platform Pillars */}
        <div className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigate('vendors')}
            className="group cursor-pointer text-left"
          >
            <EditorialImage
              src={ASSETS.catering}
              alt="Independent catering listings in monochrome"
              monochrome
              hoverColorize
              containerClassName="aspect-[16/10] w-full rounded-xs"
            />
            <p className="mt-3 text-xs font-semibold text-obsidian transition-colors group-hover:text-champagne-deep">
              Live Service Marketplace
            </p>
            <p className="text-xs text-slate-muted">Browse &amp; compare seller listings</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('portfolios')}
            className="group cursor-pointer text-left"
          >
            <EditorialImage
              src={ASSETS.entertainment}
              alt="Merchant storefront pages in monochrome"
              monochrome
              hoverColorize
              containerClassName="aspect-[16/10] w-full rounded-xs"
            />
            <p className="mt-3 text-xs font-semibold text-obsidian transition-colors group-hover:text-champagne-deep">
              Merchant Storefronts
            </p>
            <p className="text-xs text-slate-muted">Dedicated pages run by each vendor</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('inspirations')}
            className="group cursor-pointer text-left"
          >
            <EditorialImage
              src={ASSETS.floral}
              alt="Community wedding inspiration boards in monochrome"
              monochrome
              hoverColorize
              containerClassName="aspect-[16/10] w-full rounded-xs"
            />
            <p className="mt-3 text-xs font-semibold text-obsidian transition-colors group-hover:text-champagne-deep">
              Community Inspirations
            </p>
            <p className="text-xs text-slate-muted">Tagged lookbooks linked to sellers</p>
          </button>
        </div>
      </section>

      {/* LIVE MARKETPLACE FEED (Facebook Marketplace rhythm in alabaster luxury) */}
      <section
        id="live-marketplace-feed"
        className="border-t border-stone-line bg-pearl/70 py-24"
      >
        <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-stone-line pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-champagne-deep">
                Live Listings
              </p>
              <h2 className="mt-1 font-serif text-3xl font-medium text-obsidian sm:text-4xl">
                Trending on the marketplace
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('vendors')}
              className="group inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-obsidian transition-colors hover:text-champagne-deep"
            >
              <span>See all {vendors.length} listings</span>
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
                      {vendor.hasSpecialOffer ? (
                        <>
                          <span aria-hidden="true" className="mx-1.5">·</span>
                          <span className="font-medium text-champagne-deep">Offer</span>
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
                    <p className="mt-1 text-xs text-slate-muted">
                      Listed by <span className="font-medium text-charcoal">{vendor.ownerName}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span className="tabular-nums">{vendor.rating.toFixed(1)} rating</span>
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-stone-line pt-4">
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
                        aria-label={`Book appointment with ${vendor.name}`}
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

      {/* FEATURED INDEPENDENT STOREFRONTS CAROUSEL */}
      <SignatureCarousel
        title="TOP MARKETPLACE SELLERS"
        subtitle="Featured Independent Storefronts"
        vendors={vendors}
        onSelectVendor={(vendor) => onSelectVendor(vendor)}
        onExploreAll={() => onNavigate('portfolios')}
      />
    </div>
  );
}
