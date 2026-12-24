import { useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import type { Vendor } from '../types/wedding';
import { formatCurrency, formatEditorialIndex } from '../utils/marketplace';
import { EditorialImage } from './EditorialImage';

interface SignatureCarouselProps {
  title?: string;
  subtitle?: string;
  vendors: Vendor[];
  onSelectVendor: (vendor: Vendor) => void;
  onExploreAll?: () => void;
}

export function SignatureCarousel({
  title = 'PLANITALL COLLECTION',
  subtitle = 'Our Signatures',
  vendors,
  onSelectVendor,
  onExploreAll,
}: SignatureCarouselProps) {
  const items = vendors.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;

  const prevIndex = (activeIndex - 1 + items.length) % items.length;
  const nextIndex = (activeIndex + 1) % items.length;
  const activeVendor = items[activeIndex];
  const prevVendor = items[prevIndex];
  const nextVendor = items[nextIndex];

  const handlePrev = () => setActiveIndex(prevIndex);
  const handleNext = () => setActiveIndex(nextIndex);

  return (
    <section className="mx-auto max-w-[1320px] px-6 py-24 lg:px-10">
      <div className="mb-12 text-center">
        <p className="text-[12px] font-medium tracking-[0.14em] text-champagne-deep">
          {subtitle}
        </p>
      </div>

      {/* Centered Stage with Soft Silk Rounded Flanking Previews */}
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Left Flanking Preview */}
        <div className="hidden lg:col-span-3 lg:flex items-center">
          <button
            type="button"
            onClick={handlePrev}
            aria-label={`Previous signature: ${prevVendor.name}`}
            className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-r-full bg-silk px-4 py-4 pr-6 text-left transition-colors hover:bg-stone-line/70"
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-muted group-hover:text-obsidian">
              <span>Left</span>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </div>
            <EditorialImage
              src={prevVendor.image}
              alt={prevVendor.name}
              objectPosition={prevVendor.imagePosition}
              containerClassName="h-24 w-24 shrink-0 rounded-full bg-pearl"
              className="group-hover:scale-105"
            />
          </button>
        </div>

        {/* Centerpiece Active Vendor */}
        <div className="lg:col-span-6">
          <button
            type="button"
            onClick={() => onSelectVendor(activeVendor)}
            className="group block w-full cursor-pointer text-center"
          >
            <div className="mx-auto aspect-[4/3] max-w-[520px] overflow-hidden rounded-sm bg-pearl p-4 shadow-[0_24px_60px_-32px_rgba(20,20,20,0.22)]">
              <EditorialImage
                src={activeVendor.image}
                alt={`${activeVendor.name} — ${activeVendor.signatureDishOrWork}`}
                objectPosition={activeVendor.imagePosition}
                containerClassName="h-full w-full"
                className="group-hover:scale-[1.03]"
              />
            </div>
            <div className="mt-8">
              <p className="text-xs text-slate-muted">
                {activeVendor.category}
                <span aria-hidden="true" className="mx-2">·</span>
                {activeVendor.area}
                <span aria-hidden="true" className="mx-2">·</span>
                <span className="tabular-nums">From {formatCurrency(activeVendor.startingPrice)}</span>
              </p>
              <h3 className="mt-2 font-serif text-3xl font-medium text-obsidian transition-colors group-hover:text-champagne-deep">
                {activeVendor.name}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-muted">
                {activeVendor.signatureDishOrWork}
              </p>
            </div>
          </button>

          {/* Mobile prev/next controls */}
          <div className="mt-6 flex items-center justify-center gap-4 lg:hidden">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={`Previous signature: ${prevVendor.name}`}
              className="flex h-11 cursor-pointer items-center gap-1 rounded-full border border-stone-line px-4 text-xs font-medium text-obsidian"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={`Next signature: ${nextVendor.name}`}
              className="flex h-11 cursor-pointer items-center gap-1 rounded-full border border-stone-line px-4 text-xs font-medium text-obsidian"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right Flanking Preview */}
        <div className="hidden lg:col-span-3 lg:flex items-center">
          <button
            type="button"
            onClick={handleNext}
            aria-label={`Next signature: ${nextVendor.name}`}
            className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-l-full bg-silk px-4 py-4 pl-6 text-right transition-colors hover:bg-stone-line/70"
          >
            <EditorialImage
              src={nextVendor.image}
              alt={nextVendor.name}
              objectPosition={nextVendor.imagePosition}
              containerClassName="h-24 w-24 shrink-0 rounded-full bg-pearl"
              className="group-hover:scale-105"
            />
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-muted group-hover:text-obsidian">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
              <span>Right</span>
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Collection Index Bar (Devialet 01 ————— 02 03 04 05) */}
      <div className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-stone-line pt-8 md:flex-row md:items-center">
        <div>
          <p className="text-xl font-bold tracking-[0.06em] text-obsidian">
            {title}
          </p>
          <p className="mt-1 text-xs text-slate-muted">
            Independent wedding businesses transacting directly on WeddingSphere
          </p>
        </div>

        <div
          className="flex items-center gap-3 text-xs font-semibold tabular-nums"
          role="tablist"
          aria-label="Featured storefront slides"
        >
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show storefront ${idx + 1}: ${item.name}`}
                onClick={() => setActiveIndex(idx)}
                className={`flex cursor-pointer items-center gap-3 transition-colors ${
                  isActive ? 'text-obsidian' : 'text-slate-muted/70 hover:text-obsidian'
                }`}
              >
                <span>{formatEditorialIndex(idx)}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="inline-block h-px w-16 bg-obsidian sm:w-24"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onSelectVendor(activeVendor)}
            className="cursor-pointer whitespace-nowrap rounded-full bg-obsidian px-5 py-2.5 text-xs font-semibold tracking-[0.04em] text-alabaster transition-colors hover:bg-champagne-deep"
          >
            Visit storefront
          </button>
          {onExploreAll && (
            <button
              type="button"
              onClick={onExploreAll}
              className="group flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-medium text-obsidian transition-colors hover:text-champagne-deep"
            >
              <span>All storefronts</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
