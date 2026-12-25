import { X, Check } from 'lucide-react';
import type { CompareByCategory, Vendor, VendorCategory } from '../types/wedding';
import {
  formatCurrency,
  getProviderServices,
  isVendorInCategoryCompare,
  MAX_COMPARE_VENDORS,
} from '../utils/marketplace';

interface CompareCategoryModalProps {
  vendor: Vendor;
  compareByCategory: CompareByCategory;
  onClose: () => void;
  onToggle: (vendorId: string, category: VendorCategory) => void;
}

export function CompareCategoryModal({
  vendor,
  compareByCategory,
  onClose,
  onToggle,
}: CompareCategoryModalProps) {
  const services = getProviderServices(vendor);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-picker-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-alabaster p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium tracking-[0.14em] text-champagne-deep">
              Compare by service
            </p>
            <h2
              id="compare-picker-title"
              className="mt-1 font-serif text-2xl font-medium text-obsidian"
            >
              {vendor.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-stone-line text-obsidian hover:border-obsidian"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-xs text-slate-muted">
          Choose which service category to compare (max {MAX_COMPARE_VENDORS} per category).
        </p>

        <div className="mt-5 space-y-2.5">
          {services.map((service) => {
            const added = isVendorInCategoryCompare(
              compareByCategory,
              vendor.id,
              service.category
            );
            const count = compareByCategory[service.category]?.length ?? 0;
            const full = !added && count >= MAX_COMPARE_VENDORS;

            return (
              <button
                key={service.id}
                type="button"
                onClick={() => onToggle(vendor.id, service.category)}
                className={`flex w-full cursor-pointer items-center justify-between border px-4 py-3 text-left transition-colors ${
                  added
                    ? 'border-obsidian bg-pearl'
                    : full
                    ? 'border-stone-line bg-silk/60 text-slate-muted'
                    : 'border-stone-line bg-alabaster hover:border-obsidian'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-obsidian">{service.category}</p>
                  <p className="text-xs text-slate-muted tabular-nums">
                    From {formatCurrency(service.startingPrice)} · {count}/{MAX_COMPARE_VENDORS} selected
                  </p>
                </div>
                {added ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-champagne-deep">
                    <Check className="h-3.5 w-3.5" />
                    Added
                  </span>
                ) : full ? (
                  <span className="text-xs font-medium text-slate-muted">Full</span>
                ) : (
                  <span className="text-xs font-semibold text-obsidian">Add</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
