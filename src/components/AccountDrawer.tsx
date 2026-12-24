import { useState } from 'react';
import {
  X,
  Heart,
  Calendar,
  MessageSquare,
  Send,
  Trash2,
  Check,
  Plus,
  Store,
} from 'lucide-react';
import { ASSETS } from '../data/seed';
import type {
  Appointment,
  InspirationItem,
  MessageThread,
  UserRole,
  Vendor,
  VendorCategory,
  VenueTheme,
} from '../types/wedding';
import { formatCurrency, validateNewListing } from '../utils/marketplace';
import { EditorialImage } from './EditorialImage';

interface AccountDrawerProps {
  open: boolean;
  initialRole?: UserRole;
  initialTab?: 'wishlist' | 'appointments' | 'messages' | 'studio';
  initialThreadId?: string | null;
  vendors: Vendor[];
  inspirations: InspirationItem[];
  wishlistIds: string[];
  savedInspirationIds: string[];
  appointments: Appointment[];
  threads: MessageThread[];
  onClose: () => void;
  onSelectVendor: (vendor: Vendor, initialTab?: 'overview' | 'book') => void;
  onToggleWishlist: (vendorId: string) => void;
  onToggleSaveInspiration: (id: string) => void;
  onUpdateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  onSendMessage: (threadId: string, sender: UserRole, body: string) => void;
  onMarkThreadRead: (threadId: string, role: UserRole) => void;
  onCreateVendorListing: (vendor: Vendor) => void;
  onDeleteVendorListing: (vendorId: string) => void;
}

const CATEGORIES: VendorCategory[] = [
  'Venues',
  'Catering Services',
  'Media Production',
  'Embellishment',
  'Entertainment',
  'Attire and Tailor',
  'Decoration and Lighting',
  'Cakes',
];

const THEMES: VenueTheme[] = [
  'Modern',
  'Romantic',
  'Botanical',
  'Formal',
  'Vintage',
  'Garden',
  'Waterfront',
  'Traditional',
  'Eco-Friendly',
];

export function AccountDrawer({
  open,
  initialRole = 'couple',
  initialTab = 'wishlist',
  initialThreadId = null,
  vendors,
  inspirations,
  wishlistIds,
  savedInspirationIds,
  appointments,
  threads,
  onClose,
  onSelectVendor,
  onToggleWishlist,
  onToggleSaveInspiration,
  onUpdateAppointmentStatus,
  onSendMessage,
  onMarkThreadRead,
  onCreateVendorListing,
  onDeleteVendorListing,
}: AccountDrawerProps) {
  const [role, setRole] = useState<UserRole>(initialRole);
  const [coupleTab, setCoupleTab] = useState<'wishlist' | 'appointments' | 'messages'>(
    initialTab === 'studio' ? 'wishlist' : initialTab
  );
  const [merchantTab, setMerchantTab] = useState<'requests' | 'listings' | 'create' | 'inbox'>('requests');
  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    initialThreadId ?? threads[0]?.id ?? null
  );
  const [composerText, setComposerText] = useState('');

  // Merchant new listing form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<VendorCategory>('Catering Services');
  const [newArea, setNewArea] = useState('');
  const [newCity, setNewCity] = useState('Phnom Penh');
  const [newPrice, setNewPrice] = useState('');
  const [newCapacity, setNewCapacity] = useState('');
  const [newTheme, setNewTheme] = useState<VenueTheme>('Modern');
  const [newTagline, setNewTagline] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [listingErrors, setListingErrors] = useState<Record<string, string>>({});
  const [listingSuccess, setListingSuccess] = useState(false);

  if (!open) return null;

  const wishlistedVendors = vendors.filter((v) => wishlistIds.includes(v.id));
  const savedLooks = inspirations.filter((i) => savedInspirationIds.includes(i.id));
  const selectedThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0] ?? null;

  const pendingCount = appointments.filter((a) => a.status === 'pending').length;
  const bookingPipeline = appointments
    .filter((a) => a.status === 'pending' || a.status === 'confirmed')
    .reduce((sum, a) => sum + a.estimatedPrice, 0);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || !composerText.trim()) return;
    onSendMessage(selectedThread.id, role, composerText.trim());
    setComposerText('');
  };

  const handleAddListing = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateNewListing({
      name: newName,
      category: newCategory,
      area: newArea,
      city: newCity,
      startingPrice: newPrice,
      capacityMax: newCapacity,
      theme: newTheme,
      tagline: newTagline,
      description: newDescription,
    });
    setListingErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const categoryImageMap: Record<string, string> = {
      Venues: ASSETS.venue,
      'Catering Services': ASSETS.catering,
      Embellishment: ASSETS.floral,
      Entertainment: ASSETS.entertainment,
      'Media Production': ASSETS.bridal,
      'Attire and Tailor': ASSETS.bridal,
    };

    const priceNum = Number(newPrice);
    const created: Vendor = {
      id: `merchant-${Date.now()}`,
      name: newName.trim(),
      category: newCategory,
      isTrending: true,
      hasSpecialOffer: false,
      tagline: newTagline.trim(),
      description: newDescription.trim(),
      story: newDescription.trim(),
      image: categoryImageMap[newCategory] ?? ASSETS.hero,
      gallery: [categoryImageMap[newCategory] ?? ASSETS.hero, ASSETS.hero],
      area: newArea.trim(),
      city: newCity.trim(),
      address: `${newArea.trim()}, ${newCity.trim()}`,
      themes: [newTheme],
      startingPrice: priceNum,
      capacityMin: 20,
      capacityMax: Number(newCapacity),
      rating: 5.0,
      reviewCount: 1,
      responseTime: 'Within 2 hours',
      availableSlots: ['10:00 AM', '2:00 PM', '4:30 PM'],
      inclusions: [
        'Personal consultation',
        'Custom styling proposal',
        'Dedicated event lead',
      ],
      packages: [
        {
          id: `pkg-${Date.now()}-1`,
          name: 'Signature Package',
          price: priceNum,
          summary: `Up to ${newCapacity} guests · Full tailored service`,
          deliverables: ['Full planning session', 'On-site execution crew'],
        },
      ],
      signatureDishOrWork: newTagline.trim(),
      ownerName: 'Merchant Partner',
    };

    onCreateVendorListing(created);
    setListingSuccess(true);
    setNewName('');
    setNewArea('');
    setNewPrice('');
    setNewCapacity('');
    setNewTagline('');
    setNewDescription('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Account and Merchant Studio"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-[680px] flex-col bg-alabaster shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-line px-6 py-5">
          <div>
            <p className="text-[11px] font-medium tracking-[0.14em] text-champagne-deep">
              {role === 'couple' ? 'Buyer Account' : 'Seller Hub'}
            </p>
            <h2 className="font-serif text-2xl font-medium text-obsidian">
              {role === 'couple' ? 'Sora & Liam' : 'Manage Listings & Orders'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-full bg-silk p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setRole('couple')}
                className={`cursor-pointer rounded-full px-3 py-1.5 transition-colors ${
                  role === 'couple' ? 'bg-obsidian text-alabaster' : 'text-slate-muted hover:text-obsidian'
                }`}
              >
                Buyer
              </button>
              <button
                type="button"
                onClick={() => setRole('merchant')}
                className={`cursor-pointer rounded-full px-3 py-1.5 transition-colors ${
                  role === 'merchant' ? 'bg-obsidian text-alabaster' : 'text-slate-muted hover:text-obsidian'
                }`}
              >
                Seller
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close account panel"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-stone-line text-obsidian hover:border-obsidian"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sub-navigation */}
        {role === 'couple' ? (
          <div className="flex items-center gap-6 border-b border-stone-line px-6 text-xs font-semibold">
            {(
              [
                { id: 'wishlist', label: `Wishlist (${wishlistedVendors.length + savedLooks.length})`, icon: Heart },
                { id: 'appointments', label: `Appointments (${appointments.length})`, icon: Calendar },
                { id: 'messages', label: `Messages (${threads.length})`, icon: MessageSquare },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setCoupleTab(id)}
                className={`relative flex cursor-pointer items-center gap-1.5 whitespace-nowrap py-3.5 transition-colors ${
                  coupleTab === id ? 'text-obsidian' : 'text-slate-muted hover:text-obsidian'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="tabular-nums">{label}</span>
                {coupleTab === id && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-champagne-deep" />
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-5 overflow-x-auto border-b border-stone-line px-6 text-xs font-semibold">
            {(
              [
                { id: 'requests', label: `Orders (${pendingCount})`, icon: Calendar },
                { id: 'listings', label: `Listings (${vendors.length})`, icon: Store },
                { id: 'create', label: 'New Listing', icon: Plus },
                { id: 'inbox', label: `Inbox (${threads.length})`, icon: MessageSquare },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMerchantTab(id);
                  setListingSuccess(false);
                }}
                className={`relative flex cursor-pointer items-center gap-1.5 whitespace-nowrap py-3.5 transition-colors ${
                  merchantTab === id ? 'text-obsidian' : 'text-slate-muted hover:text-obsidian'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="tabular-nums">{label}</span>
                {merchantTab === id && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-champagne-deep" />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* COUPLE: WISHLIST */}
          {role === 'couple' && coupleTab === 'wishlist' && (
            <div className="space-y-8">
              <div>
                <p className="text-xs font-semibold tracking-[0.08em] text-slate-muted">
                  Saved Vendors ({wishlistedVendors.length})
                </p>
                {wishlistedVendors.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-muted">
                    Tap the heart icon on any venue or vendor to collect favorites here.
                  </p>
                ) : (
                  <div className="mt-4 space-y-4">
                    {wishlistedVendors.map((v) => (
                      <div
                        key={v.id}
                        className="flex items-center gap-4 border-b border-stone-line pb-4"
                      >
                        <EditorialImage
                          src={v.image}
                          alt={v.name}
                          containerClassName="h-16 w-20 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectVendor(v);
                            }}
                            className="cursor-pointer truncate text-left font-serif text-xl font-medium text-obsidian hover:text-champagne-deep"
                          >
                            {v.name}
                          </button>
                          <p className="text-xs text-slate-muted tabular-nums">
                            {v.category} · From {formatCurrency(v.startingPrice)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectVendor(v, 'book');
                            }}
                            className="cursor-pointer rounded-full bg-obsidian px-3.5 py-1.5 text-xs font-medium text-alabaster"
                          >
                            Book
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(v.id)}
                            aria-label={`Remove ${v.name} from wishlist`}
                            className="cursor-pointer p-1.5 text-slate-muted hover:text-obsidian"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold tracking-[0.08em] text-slate-muted">
                  Saved Lookbooks ({savedLooks.length})
                </p>
                {savedLooks.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-muted">
                    Save photos in Inspirations to build your mood board.
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    {savedLooks.map((look) => (
                      <div key={look.id} className="group relative">
                        <EditorialImage
                          src={look.image}
                          alt={look.title}
                          monochrome={look.monochrome}
                          containerClassName="aspect-[4/3] w-full"
                        />
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-medium text-obsidian">{look.title}</p>
                          <button
                            type="button"
                            onClick={() => onToggleSaveInspiration(look.id)}
                            aria-label={`Remove ${look.title}`}
                            className="cursor-pointer text-slate-muted hover:text-obsidian"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* COUPLE: APPOINTMENTS */}
          {role === 'couple' && coupleTab === 'appointments' && (
            <div className="space-y-4">
              {appointments.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-muted">
                  No appointments scheduled yet.
                </p>
              ) : (
                appointments.map((apt) => (
                  <div key={apt.id} className="border border-stone-line bg-pearl p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-muted">{apt.vendorCategory}</p>
                        <h3 className="font-serif text-2xl font-medium text-obsidian">
                          {apt.vendorName}
                        </h3>
                      </div>
                      <span
                        className={`text-xs font-semibold capitalize ${
                          apt.status === 'confirmed'
                            ? 'text-champagne-deep'
                            : apt.status === 'cancelled' || apt.status === 'declined'
                            ? 'text-slate-muted line-through'
                            : 'text-obsidian'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-charcoal tabular-nums">
                      <p>Date: {apt.date} · {apt.timeSlot}</p>
                      <p>Guests: {apt.guestCount}</p>
                      <p>Package: {apt.packageName}</p>
                      <p>Estimate: {formatCurrency(apt.estimatedPrice)}</p>
                    </div>

                    {apt.notes && (
                      <p className="mt-3 text-xs italic text-slate-muted">“{apt.notes}”</p>
                    )}

                    {apt.status !== 'cancelled' && apt.status !== 'declined' && (
                      <div className="mt-4 flex justify-end border-t border-stone-line pt-3">
                        <button
                          type="button"
                          onClick={() => onUpdateAppointmentStatus(apt.id, 'cancelled')}
                          className="cursor-pointer text-xs font-medium text-slate-muted underline underline-offset-4 hover:text-obsidian"
                        >
                          Cancel appointment
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* COUPLE & MERCHANT: DIRECT MESSAGING INBOX */}
          {((role === 'couple' && coupleTab === 'messages') ||
            (role === 'merchant' && merchantTab === 'inbox')) && (
            <div className="flex h-[calc(100vh-220px)] min-h-[380px] flex-col border border-stone-line bg-pearl sm:flex-row">
              <div className="w-full shrink-0 border-b border-stone-line sm:w-[210px] sm:overflow-y-auto sm:border-r sm:border-b-0">
                {threads.map((t) => {
                  const active = selectedThread?.id === t.id;
                  const unread = role === 'couple' ? t.unreadForCouple : t.unreadForMerchant;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setActiveThreadId(t.id);
                        onMarkThreadRead(t.id, role);
                      }}
                      className={`block w-full cursor-pointer border-b border-stone-line/70 px-4 py-3 text-left transition-colors ${
                        active ? 'bg-alabaster' : 'hover:bg-silk/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-obsidian">
                          {role === 'couple' ? t.vendorName : t.coupleName}
                        </p>
                        {unread > 0 && (
                          <span className="text-[11px] font-bold text-champagne-deep tabular-nums">
                            {unread}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-muted">
                        {t.messages[t.messages.length - 1]?.body}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-1 flex-col">
                {selectedThread ? (
                  <>
                    <div className="border-b border-stone-line px-4 py-3">
                      <p className="text-xs font-semibold text-obsidian">
                        {role === 'couple' ? selectedThread.vendorName : selectedThread.coupleName}
                      </p>
                      <p className="text-[11px] text-slate-muted">
                        {role === 'couple'
                          ? selectedThread.vendorCategory
                          : `Inquiry for ${selectedThread.vendorName}`}
                      </p>
                    </div>

                    <div className="flex-1 space-y-3 overflow-y-auto p-4">
                      {selectedThread.messages.map((msg) => {
                        const mine = msg.sender === role;
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                          >
                            <div
                              className={`max-w-[85%] px-3.5 py-2.5 text-xs leading-relaxed ${
                                mine
                                  ? 'bg-obsidian text-alabaster'
                                  : 'border border-stone-line bg-alabaster text-obsidian'
                              }`}
                            >
                              {msg.body}
                            </div>
                            <span className="mt-1 text-[10px] text-slate-muted">
                              {msg.senderName} · {msg.timestamp}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-stone-line p-3">
                      <label htmlFor="chat-composer" className="sr-only">
                        Write a message
                      </label>
                      <input
                        id="chat-composer"
                        type="text"
                        value={composerText}
                        onChange={(e) => setComposerText(e.target.value)}
                        placeholder={
                          role === 'couple'
                            ? `Message ${selectedThread.vendorName}...`
                            : `Reply to ${selectedThread.coupleName}...`
                        }
                        className="flex-1 bg-transparent px-2 py-2 text-xs text-obsidian placeholder:text-slate-muted focus:outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Send message"
                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-obsidian text-alabaster transition-colors hover:bg-champagne-deep"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </>
                ) : (
                  <p className="p-6 text-xs text-slate-muted">Select a conversation to start messaging.</p>
                )}
              </div>
            </div>
          )}

          {/* SELLER: APPOINTMENT ORDERS & PIPELINE */}
          {role === 'merchant' && merchantTab === 'requests' && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4 border-b border-stone-line pb-6 text-center">
                <div>
                  <p className="text-2xl font-bold text-obsidian tabular-nums">{vendors.length}</p>
                  <p className="text-xs text-slate-muted">Live Listings</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-champagne-deep tabular-nums">{pendingCount}</p>
                  <p className="text-xs text-slate-muted">Pending Orders</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-obsidian tabular-nums">
                    {formatCurrency(bookingPipeline)}
                  </p>
                  <p className="text-xs text-slate-muted">Order Pipeline</p>
                </div>
              </div>

              <div className="space-y-4">
                {appointments.map((apt) => (
                  <div key={apt.id} className="border border-stone-line bg-pearl p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-muted">
                          {apt.coupleName} · {apt.vendorName}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-obsidian tabular-nums">
                          {apt.date} at {apt.timeSlot} · {apt.guestCount} guests
                        </p>
                      </div>
                      <span className="text-xs font-semibold capitalize text-champagne-deep">
                        {apt.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-muted tabular-nums">
                      Package: {apt.packageName} ({formatCurrency(apt.estimatedPrice)})
                    </p>
                    {apt.status === 'pending' && (
                      <div className="mt-4 flex items-center gap-2 border-t border-stone-line pt-3">
                        <button
                          type="button"
                          onClick={() => onUpdateAppointmentStatus(apt.id, 'confirmed')}
                          className="cursor-pointer rounded-full bg-obsidian px-4 py-1.5 text-xs font-semibold text-alabaster hover:bg-champagne-deep"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateAppointmentStatus(apt.id, 'declined')}
                          className="cursor-pointer rounded-full border border-stone-line px-4 py-1.5 text-xs font-medium text-obsidian hover:border-obsidian"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SELLER: MANAGE LIVE MARKETPLACE LISTINGS */}
          {role === 'merchant' && merchantTab === 'listings' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-stone-line pb-3">
                <p className="text-xs text-slate-muted tabular-nums">
                  {vendors.length} storefronts live on marketplace
                </p>
                <button
                  type="button"
                  onClick={() => setMerchantTab('create')}
                  className="cursor-pointer rounded-full bg-obsidian px-3.5 py-1.5 text-xs font-semibold text-alabaster hover:bg-champagne-deep"
                >
                  + Add listing
                </button>
              </div>

              {vendors.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center gap-4 border-b border-stone-line pb-4"
                >
                  <EditorialImage
                    src={v.image}
                    alt={v.name}
                    objectPosition={v.imagePosition}
                    containerClassName="h-14 w-20 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectVendor(v);
                      }}
                      className="cursor-pointer truncate text-left font-serif text-lg font-medium text-obsidian hover:text-champagne-deep"
                    >
                      {v.name}
                    </button>
                    <p className="text-xs text-slate-muted tabular-nums">
                      {v.category} · {v.ownerName} · From {formatCurrency(v.startingPrice)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteVendorListing(v.id)}
                    aria-label={`Remove listing ${v.name}`}
                    className="cursor-pointer p-2 text-slate-muted transition-colors hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* MERCHANT: PUBLISH NEW LISTING */}
          {role === 'merchant' && merchantTab === 'create' && (
            <div>
              {listingSuccess ? (
                <div className="border border-stone-line bg-pearl p-8 text-center">
                  <Check className="mx-auto h-7 w-7 text-champagne-deep" />
                  <h3 className="mt-3 font-serif text-3xl font-medium text-obsidian">
                    Listing Published
                  </h3>
                  <p className="mt-2 text-sm text-slate-muted">
                    Your service is now live in the Vendors directory and comparison table.
                  </p>
                  <button
                    type="button"
                    onClick={() => setListingSuccess(false)}
                    className="mt-6 cursor-pointer rounded-full bg-obsidian px-6 py-2.5 text-xs font-semibold text-alabaster"
                  >
                    Add another listing
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAddListing} className="space-y-4" noValidate>
                  <div className="flex items-center gap-2 text-xs text-slate-muted">
                    <Store className="h-4 w-4 text-champagne-deep" />
                    <span>Publish a new wedding service directly to the frontend directory.</span>
                  </div>

                  <div>
                    <label htmlFor="m-name" className="block text-xs font-semibold text-obsidian">
                      Business / Service Name
                    </label>
                    <input
                      id="m-name"
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Maison Blanche Patisserie"
                      className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian focus:border-obsidian focus:outline-none"
                    />
                    {listingErrors.name && <p className="mt-1 text-xs text-red-700">{listingErrors.name}</p>}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="m-category" className="block text-xs font-semibold text-obsidian">
                        Category
                      </label>
                      <select
                        id="m-category"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as VendorCategory)}
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="m-theme" className="block text-xs font-semibold text-obsidian">
                        Primary Theme
                      </label>
                      <select
                        id="m-theme"
                        value={newTheme}
                        onChange={(e) => setNewTheme(e.target.value as VenueTheme)}
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                      >
                        {THEMES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="m-area" className="block text-xs font-semibold text-obsidian">
                        Area / District
                      </label>
                      <input
                        id="m-area"
                        type="text"
                        value={newArea}
                        onChange={(e) => setNewArea(e.target.value)}
                        placeholder="Chamkarmon"
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                      />
                      {listingErrors.area && <p className="mt-1 text-xs text-red-700">{listingErrors.area}</p>}
                    </div>
                    <div>
                      <label htmlFor="m-city" className="block text-xs font-semibold text-obsidian">
                        City
                      </label>
                      <input
                        id="m-city"
                        type="text"
                        value={newCity}
                        onChange={(e) => setNewCity(e.target.value)}
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="m-price" className="block text-xs font-semibold text-obsidian">
                        Starting Price (USD)
                      </label>
                      <input
                        id="m-price"
                        type="number"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        placeholder="2400"
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian tabular-nums"
                      />
                      {listingErrors.startingPrice && <p className="mt-1 text-xs text-red-700">{listingErrors.startingPrice}</p>}
                    </div>
                    <div>
                      <label htmlFor="m-capacity" className="block text-xs font-semibold text-obsidian">
                        Max Guests
                      </label>
                      <input
                        id="m-capacity"
                        type="number"
                        value={newCapacity}
                        onChange={(e) => setNewCapacity(e.target.value)}
                        placeholder="200"
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian tabular-nums"
                      />
                      {listingErrors.capacityMax && <p className="mt-1 text-xs text-red-700">{listingErrors.capacityMax}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="m-tagline" className="block text-xs font-semibold text-obsidian">
                      Editorial Tagline
                    </label>
                    <input
                      id="m-tagline"
                      type="text"
                      value={newTagline}
                      onChange={(e) => setNewTagline(e.target.value)}
                      placeholder="Architectural tiered cakes & seasonal patisserie"
                      className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                    />
                    {listingErrors.tagline && <p className="mt-1 text-xs text-red-700">{listingErrors.tagline}</p>}
                  </div>

                  <div>
                    <label htmlFor="m-desc" className="block text-xs font-semibold text-obsidian">
                      Service Description
                    </label>
                    <textarea
                      id="m-desc"
                      rows={3}
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder="Describe your craft, materials, and experience for couples..."
                      className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2 text-sm text-obsidian"
                    />
                    {listingErrors.description && <p className="mt-1 text-xs text-red-700">{listingErrors.description}</p>}
                  </div>

                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-full bg-obsidian px-6 py-3 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
                  >
                    Publish Service Listing
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
