import { useState } from 'react';
import { X, Plus, Calendar, MessageSquare, Check, Scale, AlertCircle } from 'lucide-react';
import type { CompareByCategory, Vendor, VendorCategory } from '../types/wedding';
import {
  formatCurrency,
  getCompareHighlights,
  getProviderCategories,
  getProviderServiceForCategory,
  MAX_COMPARE_VENDORS,
} from '../utils/marketplace';
import { EditorialImage } from './EditorialImage';

interface CompareViewProps {
  vendors: Vendor[];
  compareByCategory: CompareByCategory;
  initialCategory?: VendorCategory;
  onRemoveCompare: (vendorId: string, category: VendorCategory) => void;
  onAddCompare: (vendorId: string, category: VendorCategory) => void;
  onClearCategory: (category: VendorCategory) => void;
  onLoadSampleCategory: (category: VendorCategory) => void;
  onSelectVendor: (vendor: Vendor, initialTab?: 'overview' | 'book', category?: VendorCategory) => void;
  onMessageVendor: (vendor: Vendor) => void;
}

export function CompareView({
  vendors,
  compareByCategory,
  initialCategory,
  onRemoveCompare,
  onAddCompare,
  onClearCategory,
  onLoadSampleCategory,
  onSelectVendor,
  onMessageVendor,
}: CompareViewProps) {
  // Derive all categories actually offered by providers
  const allCategories: VendorCategory[] = [];
  const seen = new Set<VendorCategory>();
  for (const v of vendors) {
    for (const cat of getProviderCategories(v)) {
      if (!seen.has(cat)) {
        seen.add(cat);
        allCategories.push(cat);
      }
    }
  }

  const firstPopulated = allCategories.find((c) => (compareByCategory[c]?.length ?? 0) > 0);
  const [activeCategory, setActiveCategory] = useState<VendorCategory>(
    initialCategory && seen.has(initialCategory)
      ? initialCategory
      : firstPopulated ?? allCategories[0] ?? 'Venues'
  );

  const currentIds = compareByCategory[activeCategory] ?? [];
  const selected = currentIds
    .map((id) => vendors.find((v) => v.id === id))
    .filter((v): v is Vendor => Boolean(v));

  const eligibleForCategory = vendors.filter((v) =>
    getProviderCategories(v).includes(activeCategory)
  );
  const availableToAdd = eligibleForCategory.filter((v) => !currentIds.includes(v.id));
  const isFull = selected.length >= MAX_COMPARE_VENDORS;
  const highlights = getCompareHighlights(selected, activeCategory);

  return (
    <div className="animate-gallery-in mx-auto max-w-[1320px] px-6 py-16 lg:px-10">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-stone-line pb-8 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-4xl font-medium text-obsidian sm:text-5xl">
            Compare
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-muted">
            Compare up to {MAX_COMPARE_VENDORS} providers per service category.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {!isFull && eligibleForCategory.length > selected.length && (
            <button
              type="button"
              onClick={() => onLoadSampleCategory(activeCategory)}
              className="cursor-pointer whitespace-nowrap rounded-full border border-obsidian px-4 py-2 text-xs font-semibold text-obsidian transition-colors hover:bg-obsidian hover:text-alabaster"
            >
              Load sample
            </button>
          )}
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => onClearCategory(activeCategory)}
              className="cursor-pointer whitespace-nowrap text-xs font-medium text-slate-muted underline underline-offset-4 hover:text-obsidian"
            >
              Clear {activeCategory}
            </button>
          )}
        </div>
      </div>

      {/* Category Pill Switcher */}
      <div
        role="tablist"
        aria-label="Service category comparison switcher"
        className="mt-6 flex flex-wrap items-center gap-2 border-b border-stone-line pb-6"
      >
        {allCategories.map((cat) => {
          const count = compareByCategory[cat]?.length ?? 0;
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(cat)}
              className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-colors tabular-nums ${
                active
                  ? 'bg-obsidian text-alabaster'
                  : 'bg-silk text-slate-muted hover:text-obsidian'
              }`}
            >
              {cat}
              {count > 0 ? ` (${count}/${MAX_COMPARE_VENDORS})` : ''}
            </button>
          );
        })}
      </div>

      {/* Clear Full Prompt */}
      {isFull && (
        <div
          role="status"
          className="mt-6 flex items-center gap-2.5 border border-champagne/60 bg-champagne-soft/60 px-4 py-3 text-xs text-charcoal"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-champagne-deep" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-obsidian">
              {activeCategory} comparison is full ({MAX_COMPARE_VENDORS}/{MAX_COMPARE_VENDORS}).
            </strong>{' '}
            Remove a provider to add another in this category.
          </span>
        </div>
      )}

      {selected.length === 0 ? (
        <div className="my-12 border border-stone-line bg-pearl px-6 py-20 text-center">
          <Scale className="mx-auto h-7 w-7 text-champagne-deep" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-3xl font-medium text-obsidian">
            No {activeCategory} providers selected
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-muted">
            Add up to {MAX_COMPARE_VENDORS} providers offering {activeCategory} to compare them side by side.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {eligibleForCategory.length > 0 && (
              <button
                type="button"
                onClick={() => onLoadSampleCategory(activeCategory)}
                className="cursor-pointer rounded-full bg-obsidian px-6 py-3 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
              >
                Load sample
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-stone-line align-top">
                <th className="w-[210px] py-6 pr-6 text-xs font-semibold tracking-[0.08em] text-slate-muted">
                  Provider
                </th>
                {selected.map((vendor) => {
                  const otherCount = getProviderCategories(vendor).length - 1;
                  return (
                    <th key={vendor.id} className="w-[280px] px-4 py-6 font-normal">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => onSelectVendor(vendor, 'overview', activeCategory)}
                          className="block w-full cursor-pointer text-left"
                        >
                          <EditorialImage
                            src={vendor.image}
                            alt={vendor.name}
                            objectPosition={vendor.imagePosition}
                            containerClassName="aspect-[16/10] w-full"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveCompare(vendor.id, activeCategory)}
                          aria-label={`Remove ${vendor.name} from ${activeCategory} comparison`}
                          className="absolute top-2 right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-pearl/95 text-obsidian shadow-xs transition-colors hover:bg-obsidian hover:text-pearl"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-3 text-xs text-slate-muted">
                        {activeCategory}
                        {otherCount > 0 && (
                          <span className="ml-1.5 text-champagne-deep">
                            · +{otherCount} more {otherCount === 1 ? 'service' : 'services'}
                          </span>
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectVendor(vendor, 'overview', activeCategory)}
                        className="mt-0.5 cursor-pointer text-left font-serif text-2xl font-medium text-obsidian hover:text-champagne-deep"
                      >
                        {vendor.name}
                      </button>
                    </th>
                  );
                })}
                {!isFull && availableToAdd.length > 0 && (
                  <th className="w-[260px] px-4 py-6 align-top font-normal">
                    <div className="flex aspect-[16/10] flex-col items-center justify-center border border-dashed border-stone-line bg-pearl/70 p-4 text-center">
                      <Plus className="h-5 w-5 text-slate-muted" aria-hidden="true" />
                      <label htmlFor="add-compare-vendor" className="mt-2 text-xs font-medium text-obsidian">
                        Add {activeCategory}
                      </label>
                      <select
                        id="add-compare-vendor"
                        value=""
                        onChange={(e) => {
                          if (e.target.value) onAddCompare(e.target.value, activeCategory);
                        }}
                        className="mt-3 w-full cursor-pointer rounded-sm border border-stone-line bg-pearl px-2.5 py-1.5 text-xs text-obsidian focus:border-obsidian focus:outline-none"
                      >
                        <option value="">Choose provider...</option>
                        {availableToAdd.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="text-sm">
              <tr className="border-b border-stone-line">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Service Price</td>
                {selected.map((v) => {
                  const service = getProviderServiceForCategory(v, activeCategory);
                  const isBest = selected.length > 1 && highlights.lowestPriceVendorId === v.id;
                  return (
                    <td key={v.id} className="px-4 py-4 tabular-nums">
                      <span className="font-semibold text-obsidian">
                        {formatCurrency(service.startingPrice)}
                      </span>
                      {isBest && (
                        <span className="ml-2 text-[11px] font-medium text-champagne-deep">
                          Lowest rate
                        </span>
                      )}
                    </td>
                  );
                })}
                {!isFull && availableToAdd.length > 0 && <td />}
              </tr>

              <tr className="border-b border-stone-line bg-pearl/50">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Rating</td>
                {selected.map((v) => {
                  const isBest = selected.length > 1 && highlights.highestRatingVendorId === v.id;
                  return (
                    <td key={v.id} className="px-4 py-4 tabular-nums">
                      <span className="font-semibold text-obsidian">{v.rating.toFixed(1)}</span>
                      <span className="text-xs text-slate-muted"> ({v.reviewCount})</span>
                      {isBest && (
                        <span className="ml-2 text-[11px] font-medium text-champagne-deep">
                          Top rated
                        </span>
                      )}
                    </td>
                  );
                })}
                {!isFull && availableToAdd.length > 0 && <td />}
              </tr>

              <tr className="border-b border-stone-line">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Capacity</td>
                {selected.map((v) => {
                  const service = getProviderServiceForCategory(v, activeCategory);
                  const isBest = selected.length > 1 && highlights.largestCapacityVendorId === v.id;
                  return (
                    <td key={v.id} className="px-4 py-4 tabular-nums">
                      <span className="text-obsidian">
                        {service.capacityMin}–{service.capacityMax} guests
                      </span>
                      {isBest && (
                        <span className="ml-2 text-[11px] font-medium text-champagne-deep">
                          Largest
                        </span>
                      )}
                    </td>
                  );
                })}
                {!isFull && availableToAdd.length > 0 && <td />}
              </tr>

              <tr className="border-b border-stone-line bg-pearl/50">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Location</td>
                {selected.map((v) => (
                  <td key={v.id} className="px-4 py-4 text-obsidian">
                    {v.area}, {v.city}
                  </td>
                ))}
                {!isFull && availableToAdd.length > 0 && <td />}
              </tr>

              <tr className="border-b border-stone-line">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">All Services</td>
                {selected.map((v) => (
                  <td key={v.id} className="px-4 py-4 text-xs text-slate-muted">
                    {getProviderCategories(v).join(' · ')}
                  </td>
                ))}
                {!isFull && availableToAdd.length > 0 && <td />}
              </tr>

              <tr className="border-b border-stone-line bg-pearl/50">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Response Time</td>
                {selected.map((v) => (
                  <td key={v.id} className="px-4 py-4 text-obsidian">
                    {v.responseTime}
                  </td>
                ))}
                {!isFull && availableToAdd.length > 0 && <td />}
              </tr>

              <tr className="border-b border-stone-line">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Offer</td>
                {selected.map((v) => {
                  const service = getProviderServiceForCategory(v, activeCategory);
                  const offer = service.offerLabel;
                  return (
                    <td key={v.id} className="px-4 py-4 text-xs">
                      {offer ? (
                        <span className="font-medium text-champagne-deep">{offer}</span>
                      ) : (
                        <span className="text-slate-muted">Standard rates</span>
                      )}
                    </td>
                  );
                })}
                {!isFull && availableToAdd.length > 0 && <td />}
              </tr>

              <tr className="border-b border-stone-line bg-pearl/50 align-top">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Included</td>
                {selected.map((v) => {
                  const service = getProviderServiceForCategory(v, activeCategory);
                  return (
                    <td key={v.id} className="px-4 py-4">
                      <ul className="space-y-2 text-xs text-charcoal">
                        {service.inclusions.map((inc) => (
                          <li key={inc} className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne-deep"
                              aria-hidden="true"
                            />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  );
                })}
                {!isFull && availableToAdd.length > 0 && <td />}
              </tr>

              <tr>
                <td className="py-6 pr-6 text-xs font-semibold text-slate-muted">Actions</td>
                {selected.map((v) => (
                  <td key={v.id} className="px-4 py-6">
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectVendor(v, 'book', activeCategory)}
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-obsidian px-4 py-2.5 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Book {activeCategory}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onMessageVendor(v)}
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-stone-line px-4 py-2.5 text-xs font-medium text-obsidian transition-colors hover:border-obsidian"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Message provider</span>
                      </button>
                    </div>
                  </td>
                ))}
                {!isFull && availableToAdd.length > 0 && <td />}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
