export type ViewRoute =
  | 'home'
  | 'venues'
  | 'vendors'
  | 'inspirations'
  | 'compare';

export type VendorCategory =
  | 'Venues'
  | 'Catering Services'
  | 'Media Production'
  | 'Embellishment'
  | 'Entertainment'
  | 'Attire and Tailor'
  | 'Invitation'
  | 'Decoration and Lighting'
  | 'Cakes'
  | 'Favor and Gifts'
  | 'Printing House';

export type VenueTheme =
  | 'Botanical'
  | 'Romantic'
  | 'Vintage'
  | 'Modern'
  | 'Waterfront'
  | 'Garden'
  | 'Formal'
  | 'Traditional'
  | 'Eco-Friendly';

export type MerchantRoute = 'dashboard' | 'provider' | 'orders' | 'inbox';

export type UserRole = 'couple' | 'merchant';

export interface Account {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  businessName?: string;
  avatarUrl?: string;
}

export interface ProviderService {
  id: string;
  category: VendorCategory;
  title: string;
  tagline: string;
  description: string;
  startingPrice: number;
  capacityMin: number;
  capacityMax: number;
  offerLabel?: string;
  inclusions: string[];
  packages: ServicePackage[];
}

export type CompareByCategory = Partial<Record<VendorCategory, string[]>>;

export interface ServicePackage {
  id: string;
  name: string;
  price: number;
  summary: string;
  deliverables: string[];
}

export interface Vendor {
  id: string;
  name: string;
  category: VendorCategory;
  isTrending: boolean;
  hasSpecialOffer: boolean;
  offerLabel?: string;
  tagline: string;
  description: string;
  story: string;
  image: string;
  imagePosition?: string;
  gallery: string[];
  area: string;
  city: string;
  address: string;
  themes: VenueTheme[];
  startingPrice: number;
  capacityMin: number;
  capacityMax: number;
  rating: number;
  reviewCount: number;
  responseTime: string;
  availableSlots: string[];
  inclusions: string[];
  packages: ServicePackage[];
  signatureDishOrWork: string;
  ownerName: string;
  avatarUrl?: string;
  services?: ProviderService[];
}

export interface CategoryShowcase {
  id: string;
  title: string;
  filterKey: 'trending' | 'special' | VendorCategory;
  description: string;
  image: string;
  imagePosition?: string;
}

export interface ThemeCardItem {
  theme: VenueTheme;
  description: string;
  image: string;
  imagePosition?: string;
}

export interface AreaCardItem {
  area: string;
  city: string;
  venueCountLabel: string;
  image: string;
  imagePosition?: string;
}

export interface InspirationItem {
  id: string;
  title: string;
  theme: VenueTheme;
  palette: string;
  season: string;
  image: string;
  imagePosition?: string;
  monochrome?: boolean;
  vendorIds: string[];
  caption: string;
}

export interface Appointment {
  id: string;
  vendorId: string;
  vendorName: string;
  vendorCategory: VendorCategory;
  packageName: string;
  estimatedPrice: number;
  date: string;
  timeSlot: string;
  guestCount: number;
  coupleName: string;
  email: string;
  phone: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'declined' | 'cancelled';
  createdAt: string;
}

export interface Message {
  id: string;
  sender: UserRole;
  senderName: string;
  body: string;
  timestamp: string;
}

export interface MessageThread {
  id: string;
  vendorId: string;
  vendorName: string;
  vendorCategory: VendorCategory;
  coupleName: string;
  unreadForCouple: number;
  unreadForMerchant: number;
  messages: Message[];
}

export interface VendorFilterOptions {
  query?: string;
  category?: 'all' | 'trending' | 'special' | VendorCategory;
  theme?: 'all' | VenueTheme;
  area?: 'all' | string;
  maxPrice?: number | null;
  sortBy?: 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'capacity';
}

export interface BookingFormInput {
  date: string;
  timeSlot: string;
  guestCount: string;
  coupleName: string;
  email: string;
  phone: string;
}

export interface NewListingInput {
  name: string;
  category: VendorCategory;
  area: string;
  city: string;
  startingPrice: string;
  capacityMax: string;
  theme: VenueTheme;
  tagline: string;
  description: string;
}
