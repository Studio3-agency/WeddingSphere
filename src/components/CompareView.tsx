import { X, Plus, Calendar, MessageSquare, Check, Scale } from 'lucide-react';
import type { Vendor } from '../types/wedding';
import {
  formatCurrency,
  getCompareHighlights,
  MAX_COMPARE_VENDORS,
} from '../utils/marketplace';
import { EditorialImage } from './EditorialImage';

interface CompareViewProps {
  vendors: Vendor[];
  compareIds: string[];
  onRemoveCompare: (vendorId: string) => void;
  onAddCompare: (vendorId: string) => void;
  onClearCompare: () => void;
  onLoadSampleTrio: () => void;
  onSelectVendor: (vendor: Vendor, initialTab?: 'overview' | 'book') => void;
  onMessageVendor: (vendor: Vendor) => void;
}

export function CompareView({
  vendors,
  compareIds,
  onRemoveCompare,
  onAddCompare,
  onClearCompare,
  onLoadSampleTrio,
  onSelectVendor,
  onMessageVendor,
}: CompareViewProps) {
  const selected = compareIds
    .map((id) => vendors.find((v) => v.id === id))
    .filter((v): v is Vendor => Boolean(v));

  const availableToAdd = vendors.filter((v) => !compareIds.includes(v.id));
  const highlights = getCompareHighlights(selected);

  return (
    <div className="animate-gallery-in mx-auto max-w-[1320px] px-6 py-16 lg:px-10">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-stone-line pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] text-champagne-deep">
            Side-by-Side Comparison
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-obsidian sm:text-5xl">
            Compare vendors
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-muted">
            Evaluate pricing, guest capacity, response times, themes, and included services
            across up to {MAX_COMPARE_VENDORS} wedding partners in one clear view.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {selected.length < MAX_COMPARE_VENDORS && (
            <button
              type="button"
              onClick={onLoadSampleTrio}
              className="cursor-pointer whitespace-nowrap rounded-full border border-obsidian px-4 py-2 text-xs font-semibold text-obsidian transition-colors hover:bg-obsidian hover:text-alabaster"
            >
              Load recommended trio
            </button>
          )}
          {selected.length > 0 && (
            <button
              type="button"
              onClick={onClearCompare}
              className="cursor-pointer whitespace-nowrap text-xs font-medium text-slate-muted underline underline-offset-4 hover:text-obsidian"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {selected.length === 0 ? (
        <div className="my-16 border border-stone-line bg-pearl px-6 py-20 text-center">
          <Scale className="mx-auto h-7 w-7 text-champagne-deep" aria-hidden="true" />
          <h2 className="mt-4 font-serif text-3xl font-medium text-obsidian">
            Your comparison table is empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-muted">
            Click the scale icon on any vendor or venue card, or load a curated trio to
            preview side-by-side comparison.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onLoadSampleTrio}
              className="cursor-pointer rounded-full bg-obsidian px-6 py-3 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
            >
              Compare top 3 caterers
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-stone-line align-top">
                <th className="w-[210px] py-6 pr-6 text-xs font-semibold tracking-[0.08em] text-slate-muted">
                  Vendor Profile
                </th>
                {selected.map((vendor) => (
                  <th key={vendor.id} className="w-[280px] px-4 py-6 font-normal">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => onSelectVendor(vendor)}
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
                        onClick={() => onRemoveCompare(vendor.id)}
                        aria-label={`Remove ${vendor.name} from comparison`}
                        className="absolute top-2 right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-pearl/95 text-obsidian shadow-xs transition-colors hover:bg-obsidian hover:text-pearl"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-3 text-xs text-slate-muted">{vendor.category}</p>
                    <button
                      type="button"
                      onClick={() => onSelectVendor(vendor)}
                      className="mt-0.5 cursor-pointer text-left font-serif text-2xl font-medium text-obsidian hover:text-champagne-deep"
                    >
                      {vendor.name}
                    </button>
                  </th>
                ))}
                {selected.length < MAX_COMPARE_VENDORS && (
                  <th className="w-[260px] px-4 py-6 align-top font-normal">
                    <div className="flex aspect-[16/10] flex-col items-center justify-center border border-dashed border-stone-line bg-pearl/70 p-4 text-center">
                      <Plus className="h-5 w-5 text-slate-muted" aria-hidden="true" />
                      <label htmlFor="add-compare-vendor" className="mt-2 text-xs font-medium text-obsidian">
                        Add another vendor
                      </label>
                      <select
                        id="add-compare-vendor"
                        value=""
                        onChange={(e) => {
                          if (e.target.value) onAddCompare(e.target.value);
                        }}
                        className="mt-3 w-full cursor-pointer rounded-sm border border-stone-line bg-pearl px-2.5 py-1.5 text-xs text-obsidian focus:border-obsidian focus:outline-none"
                      >
                        <option value="">Choose vendor...</option>
                        {availableToAdd.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name} ({v.category})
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
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Starting Price</td>
                {selected.map((v) => {
                  const isBest = selected.length > 1 && highlights.lowestPriceVendorId === v.id;
                  return (
                    <td key={v.id} className="px-4 py-4 tabular-nums">
                      <span className="font-semibold text-obsidian">
                        {formatCurrency(v.startingPrice)}
                      </span>
                      {isBest && (
                        <span className="ml-2 text-[11px] font-medium text-champagne-deep">
                          Lowest rate
                        </span>
                      )}
                    </td>
                  );
                })}
                {selected.length < MAX_COMPARE_VENDORS && <td />}
              </tr>

              <tr className="border-b border-stone-line bg-pearl/50">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Rating & Reviews</td>
                {selected.map((v) => {
                  const isBest = selected.length > 1 && highlights.highestRatingVendorId === v.id;
                  return (
                    <td key={v.id} className="px-4 py-4 tabular-nums">
                      <span className="font-semibold text-obsidian">{v.rating.toFixed(1)}</span>
                      <span className="text-xs text-slate-muted"> ({v.reviewCount} reviews)</span>
                      {isBest && (
                        <span className="ml-2 text-[11px] font-medium text-champagne-deep">
                          Top rated
                        </span>
                      )}
                    </td>
                  );
                })}
                {selected.length < MAX_COMPARE_VENDORS && <td />}
              </tr>

              <tr className="border-b border-stone-line">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Guest Capacity</td>
                {selected.map((v) => {
                  const isBest = selected.length > 1 && highlights.largestCapacityVendorId === v.id;
                  return (
                    <td key={v.id} className="px-4 py-4 tabular-nums">
                      <span className="text-obsidian">
                        {v.capacityMin}–{v.capacityMax} guests
                      </span>
                      {isBest && (
                        <span className="ml-2 text-[11px] font-medium text-champagne-deep">
                          Largest
                        </span>
                      )}
                    </td>
                  );
                })}
                {selected.length < MAX_COMPARE_VENDORS && <td />}
              </tr>

              <tr className="border-b border-stone-line bg-pearl/50">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Location</td>
                {selected.map((v) => (
                  <td key={v.id} className="px-4 py-4 text-obsidian">
                    {v.area}, {v.city}
                  </td>
                ))}
                {selected.length < MAX_COMPARE_VENDORS && <td />}
              </tr>

              <tr className="border-b border-stone-line">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Themes</td>
                {selected.map((v) => (
                  <td key={v.id} className="px-4 py-4 text-xs text-slate-muted">
                    {v.themes.join(' · ')}
                  </td>
                ))}
                {selected.length < MAX_COMPARE_VENDORS && <td />}
              </tr>

              <tr className="border-b border-stone-line bg-pearl/50">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Response Time</td>
                {selected.map((v) => (
                  <td key={v.id} className="px-4 py-4 text-obsidian">
                    {v.responseTime}
                  </td>
                ))}
                {selected.length < MAX_COMPARE_VENDORS && <td />}
              </tr>

              <tr className="border-b border-stone-line">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Special Offer</td>
                {selected.map((v) => (
                  <td key={v.id} className="px-4 py-4 text-xs">
                    {v.hasSpecialOffer && v.offerLabel ? (
                      <span className="font-medium text-champagne-deep">{v.offerLabel}</span>
                    ) : (
                      <span className="text-slate-muted">Standard rates</span>
                    )}
                  </td>
                ))}
                {selected.length < MAX_COMPARE_VENDORS && <td />}
              </tr>

              <tr className="border-b border-stone-line bg-pearl/50 align-top">
                <td className="py-4 pr-6 text-xs font-semibold text-slate-muted">Key Inclusions</td>
                {selected.map((v) => (
                  <td key={v.id} className="px-4 py-4">
                    <ul className="space-y-2 text-xs text-charcoal">
                      {v.inclusions.map((inc) => (
                        <li key={inc} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne-deep" aria-hidden="true" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
                {selected.length < MAX_COMPARE_VENDORS && <td />}
              </tr>

              <tr>
                <td className="py-6 pr-6 text-xs font-semibold text-slate-muted">Next Steps</td>
                {selected.map((v) => (
                  <td key={v.id} className="px-4 py-6">
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectVendor(v, 'book')}
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-obsidian px-4 py-2.5 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Book appointment</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onMessageVendor(v)}
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-stone-line px-4 py-2.5 text-xs font-medium text-obsidian transition-colors hover:border-obsidian"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Message vendor</span>
                      </button>
                    </div>
                  </td>
                ))}
                {selected.length < MAX_COMPARE_VENDORS && <td />}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
