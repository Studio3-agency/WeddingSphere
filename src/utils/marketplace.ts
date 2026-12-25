import type {
  Appointment,
  BookingFormInput,
  CompareByCategory,
  NewListingInput,
  ProviderService,
  Vendor,
  VendorCategory,
  VendorFilterOptions,
} from '../types/wedding';

export const MAX_COMPARE_VENDORS = 3;

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatEditorialIndex(index: number): string {
  return String(index + 1).padStart(2, '0');
}

export function getInitials(name: string): string {
  const parts = name
    .replace(/[&,+]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getProviderServices(vendor: Vendor): ProviderService[] {
  if (vendor.services && vendor.services.length > 0) {
    return vendor.services;
  }
  return [
    {
      id: `${vendor.id}-primary`,
      category: vendor.category,
      title: vendor.category,
      tagline: vendor.tagline,
      description: vendor.description,
      startingPrice: vendor.startingPrice,
      capacityMin: vendor.capacityMin,
      capacityMax: vendor.capacityMax,
      offerLabel: vendor.offerLabel,
      inclusions: vendor.inclusions,
      packages: vendor.packages,
    },
  ];
}

export function getProviderCategories(vendor: Vendor): VendorCategory[] {
  const seen = new Set<VendorCategory>();
  const cats: VendorCategory[] = [];
  for (const service of getProviderServices(vendor)) {
    if (!seen.has(service.category)) {
      seen.add(service.category);
      cats.push(service.category);
    }
  }
  return cats;
}

export function getProviderServiceForCategory(
  vendor: Vendor,
  category?: 'all' | 'trending' | 'special' | VendorCategory
): ProviderService {
  const services = getProviderServices(vendor);
  if (category && category !== 'all' && category !== 'trending' && category !== 'special') {
    const match = services.find((s) => s.category === category);
    if (match) return match;
  }
  return services[0];
}

export function getProviderLowestPrice(vendor: Vendor): number {
  const services = getProviderServices(vendor);
  return services.reduce(
    (min, s) => (s.startingPrice < min ? s.startingPrice : min),
    services[0]?.startingPrice ?? vendor.startingPrice
  );
}

export function syncVendorPrimaryService(vendor: Vendor): Vendor {
  const services = getProviderServices(vendor);
  const primary = services[0];
  if (!primary) return { ...vendor, services };
  const hasAnyOffer = services.some((s) => Boolean(s.offerLabel?.trim()));
  return {
    ...vendor,
    services,
    category: primary.category,
    tagline: vendor.tagline || primary.tagline,
    description: vendor.description || primary.description,
    startingPrice: primary.startingPrice,
    capacityMin: primary.capacityMin,
    capacityMax: primary.capacityMax,
    hasSpecialOffer: hasAnyOffer || vendor.hasSpecialOffer,
    offerLabel: primary.offerLabel ?? vendor.offerLabel,
    inclusions: primary.inclusions,
    packages: primary.packages,
  };
}

export function filterAndSortVendors(
  vendors: Vendor[],
  options: VendorFilterOptions
): Vendor[] {
  const normalizedQuery = (options.query ?? '').trim().toLowerCase();
  const category = options.category ?? 'all';
  const theme = options.theme ?? 'all';
  const area = options.area ?? 'all';
  const maxPrice = options.maxPrice ?? null;
  const sortBy = options.sortBy ?? 'featured';

  const filtered = vendors.filter((vendor) => {
    const services = getProviderServices(vendor);
    const categories = getProviderCategories(vendor);
    const activeService = getProviderServiceForCategory(vendor, category);

    if (category === 'trending' && !vendor.isTrending) {
      return false;
    }
    if (
      category === 'special' &&
      !vendor.hasSpecialOffer &&
      !services.some((s) => Boolean(s.offerLabel))
    ) {
      return false;
    }
    if (
      category !== 'all' &&
      category !== 'trending' &&
      category !== 'special' &&
      !categories.includes(category)
    ) {
      return false;
    }

    if (theme !== 'all' && !vendor.themes.includes(theme)) {
      return false;
    }

    if (area !== 'all' && vendor.area.toLowerCase() !== area.toLowerCase()) {
      return false;
    }

    if (maxPrice !== null) {
      const priceToCheck =
        category !== 'all' && category !== 'trending' && category !== 'special'
          ? activeService.startingPrice
          : getProviderLowestPrice(vendor);
      if (priceToCheck > maxPrice) {
        return false;
      }
    }

    if (normalizedQuery.length > 0) {
      const haystack = [
        vendor.name,
        vendor.ownerName,
        vendor.area,
        vendor.city,
        vendor.tagline,
        vendor.description,
        vendor.signatureDishOrWork,
        ...vendor.themes,
        ...services.flatMap((s) => [
          s.category,
          s.title,
          s.tagline,
          s.description,
          ...s.inclusions,
        ]),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  switch (sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => {
        const pa =
          category !== 'all' && category !== 'trending' && category !== 'special'
            ? getProviderServiceForCategory(a, category).startingPrice
            : getProviderLowestPrice(a);
        const pb =
          category !== 'all' && category !== 'trending' && category !== 'special'
            ? getProviderServiceForCategory(b, category).startingPrice
            : getProviderLowestPrice(b);
        return pa - pb;
      });
      break;
    case 'price-desc':
      sorted.sort((a, b) => {
        const pa =
          category !== 'all' && category !== 'trending' && category !== 'special'
            ? getProviderServiceForCategory(a, category).startingPrice
            : getProviderLowestPrice(a);
        const pb =
          category !== 'all' && category !== 'trending' && category !== 'special'
            ? getProviderServiceForCategory(b, category).startingPrice
            : getProviderLowestPrice(b);
        return pb - pa;
      });
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'capacity':
      sorted.sort((a, b) => b.capacityMax - a.capacityMax);
      break;
    case 'featured':
    default:
      sorted.sort(
        (a, b) =>
          Number(b.isTrending) - Number(a.isTrending) ||
          getProviderServices(b).length - getProviderServices(a).length ||
          b.rating - a.rating
      );
      break;
  }

  return sorted;
}

export function toggleWishlistId(current: string[], vendorId: string): string[] {
  return current.includes(vendorId)
    ? current.filter((id) => id !== vendorId)
    : [...current, vendorId];
}

export function toggleCompareId(
  current: string[],
  vendorId: string,
  maxCount: number = MAX_COMPARE_VENDORS
): { next: string[]; limitReached: boolean } {
  if (current.includes(vendorId)) {
    return {
      next: current.filter((id) => id !== vendorId),
      limitReached: false,
    };
  }

  if (current.length >= maxCount) {
    return {
      next: current,
      limitReached: true,
    };
  }

  return {
    next: [...current, vendorId],
    limitReached: false,
  };
}

export function toggleCompareByCategory(
  current: CompareByCategory,
  vendorId: string,
  category: VendorCategory,
  maxCount: number = MAX_COMPARE_VENDORS
): { next: CompareByCategory; limitReached: boolean; added: boolean } {
  const list = current[category] ?? [];
  const exists = list.includes(vendorId);
  const result = toggleCompareId(list, vendorId, maxCount);

  if (result.limitReached) {
    return { next: current, limitReached: true, added: false };
  }

  const next: CompareByCategory = { ...current };
  if (result.next.length === 0) {
    delete next[category];
  } else {
    next[category] = result.next;
  }

  return { next, limitReached: false, added: !exists };
}

export function getTotalCompareCount(compareByCategory: CompareByCategory): number {
  return Object.values(compareByCategory).reduce(
    (sum, ids) => sum + (ids?.length ?? 0),
    0
  );
}

export function isVendorInAnyCompare(
  compareByCategory: CompareByCategory,
  vendorId: string
): boolean {
  return Object.values(compareByCategory).some((ids) => ids?.includes(vendorId));
}

export function isVendorInCategoryCompare(
  compareByCategory: CompareByCategory,
  vendorId: string,
  category: VendorCategory
): boolean {
  return (compareByCategory[category] ?? []).includes(vendorId);
}

export interface CompareHighlights {
  lowestPriceVendorId: string | null;
  highestRatingVendorId: string | null;
  largestCapacityVendorId: string | null;
}

export function getCompareHighlights(
  vendors: Vendor[],
  category?: VendorCategory
): CompareHighlights {
  if (vendors.length === 0) {
    return {
      lowestPriceVendorId: null,
      highestRatingVendorId: null,
      largestCapacityVendorId: null,
    };
  }

  const getService = (v: Vendor) => getProviderServiceForCategory(v, category);

  let lowestPrice = vendors[0];
  let highestRating = vendors[0];
  let largestCapacity = vendors[0];

  for (const vendor of vendors.slice(1)) {
    if (getService(vendor).startingPrice < getService(lowestPrice).startingPrice) {
      lowestPrice = vendor;
    }
    if (vendor.rating > highestRating.rating) {
      highestRating = vendor;
    }
    if (getService(vendor).capacityMax > getService(largestCapacity).capacityMax) {
      largestCapacity = vendor;
    }
  }

  return {
    lowestPriceVendorId: lowestPrice.id,
    highestRatingVendorId: highestRating.id,
    largestCapacityVendorId: largestCapacity.id,
  };
}

export function validateBookingForm(input: BookingFormInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.date.trim()) {
    errors.date = 'Select a preferred appointment date.';
  }
  if (!input.timeSlot.trim()) {
    errors.timeSlot = 'Choose an available time slot.';
  }

  const guests = Number(input.guestCount);
  if (!input.guestCount.trim() || Number.isNaN(guests) || guests < 10 || guests > 2000) {
    errors.guestCount = 'Enter an estimated guest count between 10 and 2,000.';
  }

  if (input.coupleName.trim().length < 2) {
    errors.coupleName = 'Enter your name.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(input.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  const phoneDigits = input.phone.replace(/\D/g, '');
  if (phoneDigits.length < 7) {
    errors.phone = 'Enter a valid contact phone number.';
  }

  return errors;
}

export function validateNewListing(input: NewListingInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (input.name.trim().length < 2) {
    errors.name = 'Enter a name.';
  }
  if (input.area.trim().length < 2) {
    errors.area = 'Enter the area.';
  }
  const price = Number(input.startingPrice);
  if (!input.startingPrice.trim() || Number.isNaN(price) || price <= 0) {
    errors.startingPrice = 'Enter a valid price above $0.';
  }
  const capacity = Number(input.capacityMax);
  if (!input.capacityMax.trim() || Number.isNaN(capacity) || capacity <= 0) {
    errors.capacityMax = 'Enter maximum guest capacity.';
  }
  if (input.tagline.trim().length < 4) {
    errors.tagline = 'Add a short tagline.';
  }
  if (input.description.trim().length < 15) {
    errors.description = 'Add at least 15 characters.';
  }

  return errors;
}

export function updateAppointmentStatus(
  appointments: Appointment[],
  appointmentId: string,
  status: Appointment['status']
): Appointment[] {
  return appointments.map((apt) =>
    apt.id === appointmentId ? { ...apt, status } : apt
  );
}
