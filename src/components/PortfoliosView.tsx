import { useState } from 'react';
import { ArrowRight, Heart, Scale, MessageSquare } from 'lucide-react';
import type { Vendor, VendorCategory } from '../types/wedding';
import { formatCurrency } from '../utils/marketplace';
import { EditorialImage } from './EditorialImage';
import { SignatureCarousel } from './SignatureCarousel';

interface PortfoliosViewProps {
  vendors: Vendor[];
  wishlistIds: string[];
  compareIds: string[];
  onToggleWishlist: (vendorId: string) => void;
  onToggleCompare: (vendorId: string) => void;
  onSelectVendor: (vendor: Vendor, initialTab?: 'overview' | 'book') => void;
  onMessageVendor: (vendor: Vendor) => void;
}

const PORTFOLIO_FILTERS: { label: string; value: 'all' | VendorCategory }[] = [
  { label: 'All Storefronts', value: 'all' },
  { label: 'Catering Services', value: 'Catering Services' },
  { label: 'Venues', value: 'Venues' },
  { label: 'Embellishment', value: 'Embellishment' },
  { label: 'Entertainment', value: 'Entertainment' },
];

export function PortfoliosView({
  vendors,
  wishlistIds,
  compareIds,
  onToggleWishlist,
  onToggleCompare,
  onSelectVendor,
  onMessageVendor,
}: PortfoliosViewProps) {
  const [filter, setFilter] = useState<'all' | VendorCategory>('all');

  const showcased =
    filter === 'all' ? vendors.slice(0, 6) : vendors.filter((v) => v.category === filter);

  return (
    <div className="animate-gallery-in">
      {/* Editorial Intro (Planitall Screen 3) */}
      <section className="border-b border-stone-line bg-pearl py-16">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="text-xs font-medium tracking-[0.16em] text-champagne-deep">
            Independent Sellers on WeddingSphere
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-obsidian sm:text-5xl">
            Merchant Storefronts
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-muted">
            Every business on WeddingSphere runs its own storefront — sharing menus, pricing
            packages, photos, and live availability directly with couples.
          </p>

          <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-1 rounded-full bg-silk p-1">
            {PORTFOLIO_FILTERS.map((item) => {
              const active = filter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-obsidian text-alabaster'
                      : 'text-slate-muted hover:text-obsidian'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Alternating Left / Right Editorial Portfolio Stories (Planitall Screen 3) */}
      <section className="mx-auto max-w-[1160px] space-y-20 px-6 py-20 lg:px-10">
        {showcased.map((vendor, index) => {
          const reversed = index % 2 === 1;
          const saved = wishlistIds.includes(vendor.id);
          const comparing = compareIds.includes(vendor.id);

          return (
            <article
              key={vendor.id}
              className="grid grid-cols-1 items-center gap-10 border-b border-stone-line pb-20 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:gap-14"
            >
              <div className={`lg:col-span-6 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}>
                <button
                  type="button"
                  onClick={() => onSelectVendor(vendor)}
                  className="group block w-full cursor-pointer text-left"
                >
                  <EditorialImage
                    src={vendor.image}
                    alt={`${vendor.name} portfolio showcase`}
                    objectPosition={vendor.imagePosition}
                    containerClassName="aspect-[4/3] w-full bg-pearl"
                    className="group-hover:scale-105"
                  />
                </button>
              </div>

              <div className={`lg:col-span-6 ${reversed ? 'lg:order-1 lg:text-right' : 'lg:order-2'}`}>
                <p className="text-xs text-slate-muted">
                  {vendor.category}
                  <span aria-hidden="true" className="mx-2">·</span>
                  {vendor.area}, {vendor.city}
                </p>
                <h2 className="mt-2 font-serif text-3xl font-medium text-obsidian sm:text-4xl">
                  {vendor.name}
                </h2>
                <p className="mt-4 text-sm leading-[1.8] text-slate-muted">
                  {vendor.story}
                </p>
                <p className="mt-4 text-xs font-medium text-charcoal">
                  Signature: <span className="text-slate-muted">{vendor.signatureDishOrWork}</span>
                </p>
                <p className="mt-2 text-sm font-semibold text-obsidian tabular-nums">
                  From {formatCurrency(vendor.startingPrice)} · Up to {vendor.capacityMax} guests
                </p>

                <div
                  className={`mt-7 flex flex-wrap items-center gap-3 ${
                    reversed ? 'lg:justify-end' : 'lg:justify-start'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectVendor(vendor)}
                    className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-obsidian px-5 py-2.5 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
                  >
                    <span>Discover more</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(vendor.id)}
                    aria-label={saved ? `Remove ${vendor.name} from wishlist` : `Save ${vendor.name} to wishlist`}
                    className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                      saved
                        ? 'border-champagne-deep bg-champagne-soft text-champagne-deep'
                        : 'border-stone-line text-obsidian hover:border-obsidian'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleCompare(vendor.id)}
                    aria-label={comparing ? `Remove ${vendor.name} from comparison` : `Add ${vendor.name} to comparison`}
                    className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                      comparing
                        ? 'border-obsidian bg-obsidian text-alabaster'
                        : 'border-stone-line text-obsidian hover:border-obsidian'
                    }`}
                  >
                    <Scale className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMessageVendor(vendor)}
                    aria-label={`Message ${vendor.name}`}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-stone-line text-obsidian transition-colors hover:border-obsidian"
                  >
                    <MessageSquare className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Bottom Signature Showcase Band */}
      <div className="border-t border-stone-line bg-pearl/70">
        <SignatureCarousel
          title="TOP MARKETPLACE SELLERS"
          subtitle="Featured Storefronts"
          vendors={vendors}
          onSelectVendor={(vendor) => onSelectVendor(vendor)}
        />
      </div>
    </div>
  );
}
