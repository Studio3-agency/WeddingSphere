import type {
  Appointment,
  BookingFormInput,
  NewListingInput,
  Vendor,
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
    if (category === 'trending' && !vendor.isTrending) {
      return false;
    }
    if (category === 'special' && !vendor.hasSpecialOffer) {
      return false;
    }
    if (
      category !== 'all' &&
      category !== 'trending' &&
      category !== 'special' &&
      vendor.category !== category
    ) {
      return false;
    }

    if (theme !== 'all' && !vendor.themes.includes(theme)) {
      return false;
    }

    if (area !== 'all' && vendor.area.toLowerCase() !== area.toLowerCase()) {
      return false;
    }

    if (maxPrice !== null && vendor.startingPrice > maxPrice) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const haystack = [
        vendor.name,
        vendor.category,
        vendor.area,
        vendor.city,
        vendor.tagline,
        vendor.description,
        vendor.signatureDishOrWork,
        ...vendor.themes,
        ...vendor.inclusions,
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
      sorted.sort((a, b) => a.startingPrice - b.startingPrice);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.startingPrice - a.startingPrice);
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'capacity':
      sorted.sort((a, b) => b.capacityMax - a.capacityMax);
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => Number(b.isTrending) - Number(a.isTrending) || b.rating - a.rating);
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

export interface CompareHighlights {
  lowestPriceVendorId: string | null;
  highestRatingVendorId: string | null;
  largestCapacityVendorId: string | null;
}

export function getCompareHighlights(vendors: Vendor[]): CompareHighlights {
  if (vendors.length === 0) {
    return {
      lowestPriceVendorId: null,
      highestRatingVendorId: null,
      largestCapacityVendorId: null,
    };
  }

  let lowestPrice = vendors[0];
  let highestRating = vendors[0];
  let largestCapacity = vendors[0];

  for (const vendor of vendors.slice(1)) {
    if (vendor.startingPrice < lowestPrice.startingPrice) {
      lowestPrice = vendor;
    }
    if (vendor.rating > highestRating.rating) {
      highestRating = vendor;
    }
    if (vendor.capacityMax > largestCapacity.capacityMax) {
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
    errors.coupleName = 'Enter your name or couple names.';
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
    errors.name = 'Enter a business or service name.';
  }
  if (input.area.trim().length < 2) {
    errors.area = 'Enter the district or neighborhood.';
  }
  const price = Number(input.startingPrice);
  if (!input.startingPrice.trim() || Number.isNaN(price) || price <= 0) {
    errors.startingPrice = 'Enter a valid starting price above $0.';
  }
  const capacity = Number(input.capacityMax);
  if (!input.capacityMax.trim() || Number.isNaN(capacity) || capacity <= 0) {
    errors.capacityMax = 'Enter maximum guest capacity.';
  }
  if (input.tagline.trim().length < 4) {
    errors.tagline = 'Add a short editorial tagline.';
  }
  if (input.description.trim().length < 15) {
    errors.description = 'Add a brief description of at least 15 characters.';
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
