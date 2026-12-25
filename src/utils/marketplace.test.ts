import test from 'node:test';
import assert from 'node:assert/strict';
import type { Appointment, Vendor } from '../types/wedding';
import {
  filterAndSortVendors,
  formatCurrency,
  formatEditorialIndex,
  getCompareHighlights,
  getProviderCategories,
  getTotalCompareCount,
  toggleCompareByCategory,
  toggleCompareId,
  toggleWishlistId,
  updateAppointmentStatus,
  validateBookingForm,
  validateNewListing,
} from './marketplace';

const sampleVendors: Vendor[] = [
  {
    id: 'v1',
    name: 'Le Charcuterie',
    category: 'Catering Services',
    isTrending: true,
    hasSpecialOffer: false,
    tagline: 'Artisanal wedding grazing',
    description: 'Handcrafted tasting menus for refined receptions.',
    story: 'Born in Phnom Penh.',
    image: '/img1.jpg',
    gallery: ['/img1.jpg'],
    area: 'Chamkarmon',
    city: 'Phnom Penh',
    address: '12 Street 306',
    themes: ['Modern', 'Romantic'],
    startingPrice: 2800,
    capacityMin: 40,
    capacityMax: 350,
    rating: 4.9,
    reviewCount: 48,
    responseTime: 'Within 2 hrs',
    availableSlots: ['10:00 AM', '2:00 PM'],
    inclusions: ['Tasting session', 'Staffing'],
    packages: [],
    signatureDishOrWork: 'Lobster Emulsion',
    ownerName: 'Chef Sokha',
  },
  {
    id: 'v2',
    name: 'The Glasshouse',
    category: 'Venues',
    isTrending: true,
    hasSpecialOffer: true,
    offerLabel: '10% off weekday bookings',
    tagline: 'Sunlit steel conservatory',
    description: 'Architectural glass pavilion surrounded by gardens.',
    story: 'Built for daylight vows.',
    image: '/img2.jpg',
    gallery: ['/img2.jpg'],
    area: 'Siem Reap',
    city: 'Siem Reap',
    address: 'Wat Bo Road',
    themes: ['Botanical', 'Modern'],
    startingPrice: 5400,
    capacityMin: 80,
    capacityMax: 420,
    rating: 4.8,
    reviewCount: 61,
    responseTime: 'Within 1 hr',
    availableSlots: ['11:00 AM', '4:00 PM'],
    inclusions: ['Bridal suite', 'Lighting rig'],
    packages: [],
    signatureDishOrWork: 'Conservatory Hall',
    ownerName: 'Claire Moreau',
  },
  {
    id: 'v3',
    name: 'Maison Lumière Strings',
    category: 'Entertainment',
    isTrending: false,
    hasSpecialOffer: true,
    tagline: 'Grand piano and quartet',
    description: 'Classical and contemporary wedding arrangements.',
    story: 'Conservatory-trained musicians.',
    image: '/img3.jpg',
    gallery: ['/img3.jpg'],
    area: 'Daun Penh',
    city: 'Phnom Penh',
    address: '44 Sisowath Quay',
    themes: ['Formal', 'Vintage'],
    startingPrice: 1450,
    capacityMin: 20,
    capacityMax: 600,
    rating: 5.0,
    reviewCount: 29,
    responseTime: 'Within 3 hrs',
    availableSlots: ['3:00 PM'],
    inclusions: ['Sound check', 'Custom song'],
    packages: [],
    signatureDishOrWork: 'Candlelight Quartet',
    ownerName: 'Henri Dara',
  },
];

test('formatCurrency and formatEditorialIndex format cleanly', () => {
  assert.equal(formatCurrency(2800), '$2,800');
  assert.equal(formatEditorialIndex(0), '01');
  assert.equal(formatEditorialIndex(4), '05');
});

test('filterAndSortVendors filters by category, theme, offer, query, and sorts', () => {
  assert.equal(filterAndSortVendors(sampleVendors, { category: 'Catering Services' }).length, 1);
  assert.equal(filterAndSortVendors(sampleVendors, { category: 'special' }).length, 2);
  assert.equal(filterAndSortVendors(sampleVendors, { theme: 'Botanical' })[0].id, 'v2');
  assert.equal(filterAndSortVendors(sampleVendors, { query: 'lobster' })[0].id, 'v1');
  assert.equal(filterAndSortVendors(sampleVendors, { maxPrice: 3000 }).length, 2);

  const byPriceAsc = filterAndSortVendors(sampleVendors, { sortBy: 'price-asc' });
  assert.deepEqual(byPriceAsc.map((v) => v.id), ['v3', 'v1', 'v2']);

  const byCapacity = filterAndSortVendors(sampleVendors, { sortBy: 'capacity' });
  assert.equal(byCapacity[0].id, 'v3');
});

test('toggleWishlistId and toggleCompareId enforce expected state and 3-item cap', () => {
  assert.deepEqual(toggleWishlistId(['v1'], 'v2'), ['v1', 'v2']);
  assert.deepEqual(toggleWishlistId(['v1', 'v2'], 'v1'), ['v2']);

  const added = toggleCompareId(['v1', 'v2'], 'v3');
  assert.equal(added.limitReached, false);
  assert.deepEqual(added.next, ['v1', 'v2', 'v3']);

  const capped = toggleCompareId(['v1', 'v2', 'v3'], 'v4');
  assert.equal(capped.limitReached, true);
  assert.deepEqual(capped.next, ['v1', 'v2', 'v3']);

  const removed = toggleCompareId(['v1', 'v2', 'v3'], 'v2');
  assert.equal(removed.limitReached, false);
  assert.deepEqual(removed.next, ['v1', 'v3']);
});

test('getCompareHighlights identifies lowest price, highest rating, and largest capacity', () => {
  const highlights = getCompareHighlights(sampleVendors);
  assert.equal(highlights.lowestPriceVendorId, 'v3');
  assert.equal(highlights.highestRatingVendorId, 'v3');
  assert.equal(highlights.largestCapacityVendorId, 'v3');
});

test('validateBookingForm rejects invalid inputs and accepts valid data', () => {
  const invalid = validateBookingForm({
    date: '',
    timeSlot: '',
    guestCount: '5',
    coupleName: 'A',
    email: 'not-an-email',
    phone: '123',
  });
  assert.equal(Object.keys(invalid).length, 6);

  const valid = validateBookingForm({
    date: '2027-02-14',
    timeSlot: '10:00 AM',
    guestCount: '180',
    coupleName: 'Sora & Liam',
    email: 'sora.liam@example.com',
    phone: '+855 12 345 678',
  });
  assert.equal(Object.keys(valid).length, 0);
});

test('validateNewListing and updateAppointmentStatus work deterministically', () => {
  assert.ok(Object.keys(validateNewListing({
    name: '',
    category: 'Venues',
    area: '',
    city: 'Phnom Penh',
    startingPrice: '0',
    capacityMax: '',
    theme: 'Modern',
    tagline: 'Hi',
    description: 'Short',
  })).length >= 5);

  const apts: Appointment[] = [
    {
      id: 'a1',
      vendorId: 'v1',
      vendorName: 'Le Charcuterie',
      vendorCategory: 'Catering Services',
      packageName: 'Signature',
      estimatedPrice: 4200,
      date: '2027-02-14',
      timeSlot: '2:00 PM',
      guestCount: 150,
      coupleName: 'Sora & Liam',
      email: 'sora@example.com',
      phone: '012345678',
      notes: '',
      status: 'pending',
      createdAt: '2026-12-23',
    },
  ];
  assert.equal(updateAppointmentStatus(apts, 'a1', 'confirmed')[0].status, 'confirmed');
});

test('toggleCompareByCategory caps each category independently at 3', () => {
  let map = {};
  for (const id of ['a', 'b', 'c']) {
    const r = toggleCompareByCategory(map, id, 'Catering Services');
    assert.equal(r.limitReached, false);
    map = r.next;
  }

  const overflow = toggleCompareByCategory(map, 'd', 'Catering Services');
  assert.equal(overflow.limitReached, true);
  assert.equal(getTotalCompareCount(overflow.next), 3);

  const otherCat = toggleCompareByCategory(overflow.next, 'v1', 'Venues');
  assert.equal(otherCat.limitReached, false);
  assert.equal(getTotalCompareCount(otherCat.next), 4);

  const removed = toggleCompareByCategory(otherCat.next, 'b', 'Catering Services');
  assert.equal(removed.limitReached, false);
  assert.equal(getTotalCompareCount(removed.next), 3);
});

test('filterAndSortVendors matches multi-service providers once per query', () => {
  const multi: Vendor = {
    ...sampleVendors[0],
    id: 'all-in-one',
    name: 'All-In-One House',
    services: [
      {
        id: 's1',
        category: 'Venues',
        title: 'Main Conservatory',
        tagline: 'Glass venue',
        description: 'Daylight venue',
        startingPrice: 5000,
        capacityMin: 50,
        capacityMax: 300,
        inclusions: ['Suite'],
        packages: [],
      },
      {
        id: 's2',
        category: 'Catering Services',
        title: 'Banquet Dining',
        tagline: 'French dining',
        description: 'Plated dinner',
        startingPrice: 2200,
        capacityMin: 40,
        capacityMax: 300,
        inclusions: ['Tasting'],
        packages: [],
      },
    ],
  };

  assert.deepEqual(getProviderCategories(multi), ['Venues', 'Catering Services']);
  const cateringMatches = filterAndSortVendors([multi, sampleVendors[1]], {
    category: 'Catering Services',
  });
  assert.deepEqual(cateringMatches.map((v) => v.id), ['all-in-one']);

  const allMatches = filterAndSortVendors([multi], { category: 'all' });
  assert.equal(allMatches.length, 1);
});
