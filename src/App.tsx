import { useEffect, useState } from 'react';
import { Scale, ArrowRight } from 'lucide-react';
import {
  ASSETS,
  INITIAL_APPOINTMENTS,
  INITIAL_INSPIRATIONS,
  INITIAL_THREADS,
  INITIAL_VENDORS,
} from './data/seed';
import type {
  Appointment,
  MessageThread,
  UserRole,
  Vendor,
  ViewRoute,
} from './types/wedding';
import {
  MAX_COMPARE_VENDORS,
  toggleCompareId,
  toggleWishlistId,
  updateAppointmentStatus as applyStatusUpdate,
} from './utils/marketplace';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { VenuesView } from './components/VenuesView';
import { VendorsView } from './components/VendorsView';
import { PortfoliosView } from './components/PortfoliosView';
import { InspirationsView } from './components/InspirationsView';
import { CompareView } from './components/CompareView';
import { VendorDetailModal } from './components/VendorDetailModal';
import { AccountDrawer } from './components/AccountDrawer';

const STORAGE_KEY = 'weddingsphere-state-v1';

interface PersistedState {
  vendors: Vendor[];
  wishlistIds: string[];
  savedInspirationIds: string[];
  compareIds: string[];
  appointments: Appointment[];
  threads: MessageThread[];
}

const CATEGORY_FALLBACK_IMAGE: Record<string, string> = {
  Venues: ASSETS.venue,
  'Catering Services': ASSETS.catering,
  Embellishment: ASSETS.floral,
  Entertainment: ASSETS.entertainment,
  'Media Production': ASSETS.bridal,
  'Attire and Tailor': ASSETS.bridal,
};

const SEEDED_VENDORS_BY_ID = new Map(INITIAL_VENDORS.map((v) => [v.id, v]));

function isStaleAssetUrl(url: string): boolean {
  return url.startsWith('/src/assets/images/') || url.startsWith('/assets/');
}

function hydrateVendorMedia(vendor: Vendor): Vendor {
  const seeded = SEEDED_VENDORS_BY_ID.get(vendor.id);
  if (seeded) {
    return {
      ...vendor,
      image: seeded.image,
      gallery: seeded.gallery,
    };
  }

  const fallback = CATEGORY_FALLBACK_IMAGE[vendor.category] ?? ASSETS.hero;
  const image = isStaleAssetUrl(vendor.image) ? fallback : vendor.image;
  const gallery = vendor.gallery.map((url) =>
    isStaleAssetUrl(url) ? fallback : url
  );

  return { ...vendor, image, gallery };
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const validInspirationIds = new Set(INITIAL_INSPIRATIONS.map((i) => i.id));
      return {
        vendors:
          Array.isArray(parsed.vendors) && parsed.vendors.length > 0
            ? parsed.vendors.map(hydrateVendorMedia)
            : INITIAL_VENDORS,
        wishlistIds: Array.isArray(parsed.wishlistIds)
          ? parsed.wishlistIds
          : ['glasshouse-pavilion', 'le-charcuterie'],
        savedInspirationIds: Array.isArray(parsed.savedInspirationIds)
          ? parsed.savedInspirationIds.filter((id) => validInspirationIds.has(id))
          : ['insp-2'],
        compareIds: Array.isArray(parsed.compareIds) ? parsed.compareIds : [],
        appointments: Array.isArray(parsed.appointments)
          ? parsed.appointments
          : INITIAL_APPOINTMENTS,
        threads: Array.isArray(parsed.threads) ? parsed.threads : INITIAL_THREADS,
      };
    }
  } catch {
    // Fallback to clean seed state if storage is unavailable
  }
  return {
    vendors: INITIAL_VENDORS,
    wishlistIds: ['glasshouse-pavilion', 'le-charcuterie'],
    savedInspirationIds: ['insp-2'],
    compareIds: [],
    appointments: INITIAL_APPOINTMENTS,
    threads: INITIAL_THREADS,
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeRoute, setActiveRoute] = useState<ViewRoute>('home');
  const [marketplacePreset, setMarketplacePreset] = useState<{
    query: string;
    category: 'all' | 'trending' | 'special' | Vendor['category'];
    nonce: number;
  }>({ query: '', category: 'all', nonce: 0 });

  const [selectedVendor, setSelectedVendor] = useState<{
    vendor: Vendor;
    tab: 'overview' | 'book';
  } | null>(null);

  const [accountState, setAccountState] = useState<{
    open: boolean;
    role: UserRole;
    tab: 'wishlist' | 'appointments' | 'messages' | 'studio';
    threadId: string | null;
  }>({
    open: false,
    role: 'couple',
    tab: 'wishlist',
    threadId: null,
  });

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => setToast(message);

  const unreadMessages = state.threads.reduce((acc, t) => acc + t.unreadForCouple, 0);

  const handleToggleWishlist = (vendorId: string) => {
    const vendor = state.vendors.find((v) => v.id === vendorId);
    const exists = state.wishlistIds.includes(vendorId);
    setState((prev) => ({
      ...prev,
      wishlistIds: toggleWishlistId(prev.wishlistIds, vendorId),
    }));
    if (vendor) {
      showToast(exists ? `Removed ${vendor.name} from wishlist` : `Saved ${vendor.name} to wishlist`);
    }
  };

  const handleToggleSaveInspiration = (id: string) => {
    const exists = state.savedInspirationIds.includes(id);
    setState((prev) => ({
      ...prev,
      savedInspirationIds: toggleWishlistId(prev.savedInspirationIds, id),
    }));
    showToast(exists ? 'Removed lookbook from wishlist' : 'Saved lookbook to wishlist');
  };

  const handleToggleCompare = (vendorId: string) => {
    const vendor = state.vendors.find((v) => v.id === vendorId);
    const result = toggleCompareId(state.compareIds, vendorId, MAX_COMPARE_VENDORS);
    if (result.limitReached) {
      showToast(`Compare up to ${MAX_COMPARE_VENDORS} vendors at once.`);
      return;
    }
    const added = result.next.length > state.compareIds.length;
    setState((prev) => ({ ...prev, compareIds: result.next }));
    if (vendor) {
      showToast(
        added ? `Added ${vendor.name} to compare` : `Removed ${vendor.name} from compare`
      );
    }
  };

  const handleOpenVendor = (vendor: Vendor, tab: 'overview' | 'book' = 'overview') => {
    setSelectedVendor({ vendor, tab });
  };

  const handleMessageVendor = (vendor: Vendor) => {
    const existing = state.threads.find((t) => t.vendorId === vendor.id);
    if (existing) {
      setAccountState({
        open: true,
        role: 'couple',
        tab: 'messages',
        threadId: existing.id,
      });
      return;
    }

    const created: MessageThread = {
      id: `thread-${Date.now()}`,
      vendorId: vendor.id,
      vendorName: vendor.name,
      vendorCategory: vendor.category,
      coupleName: 'Sora & Liam',
      unreadForCouple: 0,
      unreadForMerchant: 0,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'merchant',
          senderName: vendor.ownerName,
          body: `Welcome! How can ${vendor.name} help plan your celebration?`,
          timestamp: 'Just now',
        },
      ],
    };

    setState((prev) => ({ ...prev, threads: [created, ...prev.threads] }));
    setAccountState({
      open: true,
      role: 'couple',
      tab: 'messages',
      threadId: created.id,
    });
  };

  const handleCreateAppointment = (appointment: Appointment) => {
    setState((prev) => ({
      ...prev,
      appointments: [appointment, ...prev.appointments],
    }));
    showToast(`Appointment requested with ${appointment.vendorName}`);
  };

  const handleUpdateAppointmentStatus = (id: string, status: Appointment['status']) => {
    setState((prev) => ({
      ...prev,
      appointments: applyStatusUpdate(prev.appointments, id, status),
    }));
    showToast(`Appointment marked as ${status}`);
  };

  const handleSendMessage = (threadId: string, sender: UserRole, body: string) => {
    const timestamp = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) => {
        if (t.id !== threadId) return t;
        const senderName =
          sender === 'couple'
            ? t.coupleName
            : prev.vendors.find((v) => v.id === t.vendorId)?.ownerName ?? t.vendorName;
        return {
          ...t,
          unreadForCouple: sender === 'merchant' ? t.unreadForCouple + 1 : 0,
          unreadForMerchant: sender === 'couple' ? t.unreadForMerchant + 1 : 0,
          messages: [
            ...t.messages,
            {
              id: `msg-${Date.now()}`,
              sender,
              senderName,
              body,
              timestamp: `Today, ${timestamp}`,
            },
          ],
        };
      }),
    }));
  };

  const handleMarkThreadRead = (threadId: string, role: UserRole) => {
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) => {
        if (t.id !== threadId) return t;
        return role === 'couple'
          ? { ...t, unreadForCouple: 0 }
          : { ...t, unreadForMerchant: 0 };
      }),
    }));
  };

  const handleCreateVendorListing = (vendor: Vendor) => {
    setState((prev) => ({
      ...prev,
      vendors: [vendor, ...prev.vendors],
    }));
    showToast(`Published ${vendor.name} to the marketplace`);
  };

  const handleDeleteVendorListing = (vendorId: string) => {
    const target = state.vendors.find((v) => v.id === vendorId);
    setState((prev) => ({
      ...prev,
      vendors: prev.vendors.filter((v) => v.id !== vendorId),
      wishlistIds: prev.wishlistIds.filter((id) => id !== vendorId),
      compareIds: prev.compareIds.filter((id) => id !== vendorId),
    }));
    if (target) {
      showToast(`Removed ${target.name} from marketplace`);
    }
  };

  const handleSearchMarketplace = (query: string, category: 'all' | Vendor['category']) => {
    setMarketplacePreset((prev) => ({ query, category, nonce: prev.nonce + 1 }));
    setActiveRoute('vendors');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-alabaster text-obsidian">
      <Header
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
        compareCount={state.compareIds.length}
        wishlistCount={state.wishlistIds.length}
        unreadMessages={unreadMessages}
        onOpenAccount={() =>
          setAccountState({
            open: true,
            role: 'couple',
            tab: 'wishlist',
            threadId: null,
          })
        }
      />

      <main className="flex-1">
        {activeRoute === 'home' && (
          <HomeView
            vendors={state.vendors}
            wishlistIds={state.wishlistIds}
            compareIds={state.compareIds}
            onNavigate={setActiveRoute}
            onSearchMarketplace={handleSearchMarketplace}
            onSelectVendor={handleOpenVendor}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onMessageVendor={handleMessageVendor}
            onOpenMerchant={() =>
              setAccountState({
                open: true,
                role: 'merchant',
                tab: 'studio',
                threadId: null,
              })
            }
          />
        )}

        {activeRoute === 'venues' && (
          <VenuesView
            vendors={state.vendors}
            wishlistIds={state.wishlistIds}
            compareIds={state.compareIds}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onSelectVendor={handleOpenVendor}
          />
        )}

        {activeRoute === 'vendors' && (
          <VendorsView
            key={marketplacePreset.nonce}
            vendors={state.vendors}
            initialQuery={marketplacePreset.query}
            initialCategory={marketplacePreset.category}
            wishlistIds={state.wishlistIds}
            compareIds={state.compareIds}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onSelectVendor={handleOpenVendor}
            onMessageVendor={handleMessageVendor}
            onOpenSellerHub={() =>
              setAccountState({
                open: true,
                role: 'merchant',
                tab: 'studio',
                threadId: null,
              })
            }
          />
        )}

        {activeRoute === 'portfolios' && (
          <PortfoliosView
            vendors={state.vendors}
            wishlistIds={state.wishlistIds}
            compareIds={state.compareIds}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onSelectVendor={handleOpenVendor}
            onMessageVendor={handleMessageVendor}
          />
        )}

        {activeRoute === 'inspirations' && (
          <InspirationsView
            inspirations={INITIAL_INSPIRATIONS}
            vendors={state.vendors}
            savedInspirationIds={state.savedInspirationIds}
            onToggleSaveInspiration={handleToggleSaveInspiration}
            onSelectVendor={(vendor) => handleOpenVendor(vendor)}
          />
        )}

        {activeRoute === 'compare' && (
          <CompareView
            vendors={state.vendors}
            compareIds={state.compareIds}
            onRemoveCompare={(id) =>
              setState((prev) => ({
                ...prev,
                compareIds: prev.compareIds.filter((x) => x !== id),
              }))
            }
            onAddCompare={handleToggleCompare}
            onClearCompare={() => setState((prev) => ({ ...prev, compareIds: [] }))}
            onLoadSampleTrio={() => {
              setState((prev) => ({
                ...prev,
                compareIds: ['le-charcuterie', 'the-ov-club', 'la-ferme-de-mekong'],
              }));
              showToast('Loaded top 3 catering houses to compare');
            }}
            onSelectVendor={handleOpenVendor}
            onMessageVendor={handleMessageVendor}
          />
        )}
      </main>

      <Footer
        onNavigate={setActiveRoute}
        onOpenMerchant={() =>
          setAccountState({
            open: true,
            role: 'merchant',
            tab: 'studio',
            threadId: null,
          })
        }
      />

      {/* Slim Floating Compare Dock when items queued outside Compare page */}
      {state.compareIds.length > 0 && activeRoute !== 'compare' && (
        <div className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-4 rounded-full border border-obsidian/20 bg-obsidian px-5 py-2.5 text-xs text-alabaster shadow-lg">
          <Scale className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
          <span className="whitespace-nowrap tabular-nums">
            {state.compareIds.length} of {MAX_COMPARE_VENDORS} selected to compare
          </span>
          <button
            type="button"
            onClick={() => {
              setActiveRoute('compare');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap font-semibold text-champagne hover:text-pearl"
          >
            <span>Compare</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-6 bottom-6 z-50 rounded-sm border border-stone-line bg-pearl px-4 py-3 text-xs font-medium text-obsidian shadow-lg"
        >
          {toast}
        </div>
      )}

      {/* Vendor Detail & Booking Modal */}
      {selectedVendor && (
        <VendorDetailModal
          vendor={selectedVendor.vendor}
          initialTab={selectedVendor.tab}
          isWishlisted={state.wishlistIds.includes(selectedVendor.vendor.id)}
          isComparing={state.compareIds.includes(selectedVendor.vendor.id)}
          onClose={() => setSelectedVendor(null)}
          onToggleWishlist={handleToggleWishlist}
          onToggleCompare={handleToggleCompare}
          onMessageVendor={handleMessageVendor}
          onCreateAppointment={handleCreateAppointment}
        />
      )}

      {/* Unified Buyer Account & Seller Hub Drawer */}
      <AccountDrawer
        key={`${accountState.open}-${accountState.role}-${accountState.tab}-${accountState.threadId ?? ''}`}
        open={accountState.open}
        initialRole={accountState.role}
        initialTab={accountState.tab}
        initialThreadId={accountState.threadId}
        vendors={state.vendors}
        inspirations={INITIAL_INSPIRATIONS}
        wishlistIds={state.wishlistIds}
        savedInspirationIds={state.savedInspirationIds}
        appointments={state.appointments}
        threads={state.threads}
        onClose={() => setAccountState((prev) => ({ ...prev, open: false }))}
        onSelectVendor={handleOpenVendor}
        onToggleWishlist={handleToggleWishlist}
        onToggleSaveInspiration={handleToggleSaveInspiration}
        onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
        onSendMessage={handleSendMessage}
        onMarkThreadRead={handleMarkThreadRead}
        onCreateVendorListing={handleCreateVendorListing}
        onDeleteVendorListing={handleDeleteVendorListing}
      />
    </div>
  );
}
