import { useEffect, useState } from 'react';
import { Scale, ArrowRight, AlertCircle } from 'lucide-react';
import {
  ASSETS,
  INITIAL_APPOINTMENTS,
  INITIAL_INSPIRATIONS,
  INITIAL_THREADS,
  INITIAL_VENDORS,
} from './data/seed';
import type {
  Account,
  Appointment,
  CompareByCategory,
  MerchantRoute,
  MessageThread,
  UserRole,
  Vendor,
  VendorCategory,
  ViewRoute,
} from './types/wedding';
import {
  getProviderCategories,
  getProviderServices,
  getTotalCompareCount,
  MAX_COMPARE_VENDORS,
  toggleCompareByCategory,
  toggleWishlistId,
  updateAppointmentStatus as applyStatusUpdate,
} from './utils/marketplace';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { VenuesView } from './components/VenuesView';
import { VendorsView } from './components/VendorsView';
import { InspirationsView } from './components/InspirationsView';
import { CompareView } from './components/CompareView';
import { VendorDetailModal } from './components/VendorDetailModal';
import { AccountDrawer } from './components/AccountDrawer';
import { AuthModal } from './components/AuthModal';
import { MerchantWorkspace } from './components/MerchantWorkspace';
import { CompareCategoryModal } from './components/CompareCategoryModal';

const STORAGE_KEY = 'weddingsphere-state-v1';

interface PersistedState {
  account: Account | null;
  accounts: Account[];
  vendors: Vendor[];
  wishlistIds: string[];
  savedInspirationIds: string[];
  compareByCategory: CompareByCategory;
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
  const services =
    Array.isArray(vendor.services) && vendor.services.length > 0
      ? vendor.services
      : seeded?.services ?? getProviderServices(vendor);

  if (seeded) {
    return {
      ...vendor,
      image: seeded.image,
      gallery: seeded.gallery,
      services,
    };
  }

  const fallback = CATEGORY_FALLBACK_IMAGE[vendor.category] ?? ASSETS.hero;
  const image = isStaleAssetUrl(vendor.image) ? fallback : vendor.image;
  const gallery = vendor.gallery.map((url) =>
    isStaleAssetUrl(url) ? fallback : url
  );

  return { ...vendor, image, gallery, services };
}

function buildCompareMapFromLegacy(
  legacyIds: unknown,
  vendors: Vendor[]
): CompareByCategory {
  if (!Array.isArray(legacyIds)) return {};
  const map: CompareByCategory = {};
  for (const rawId of legacyIds) {
    if (typeof rawId !== 'string') continue;
    const vendor = vendors.find((v) => v.id === rawId);
    if (!vendor) continue;
    const list = map[vendor.category] ?? [];
    if (list.length < MAX_COMPARE_VENDORS && !list.includes(vendor.id)) {
      map[vendor.category] = [...list, vendor.id];
    }
  }
  return map;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState> & {
        compareIds?: string[];
      };
      const validInspirationIds = new Set(INITIAL_INSPIRATIONS.map((i) => i.id));
      const vendors =
        Array.isArray(parsed.vendors) && parsed.vendors.length > 0
          ? parsed.vendors.map(hydrateVendorMedia)
          : INITIAL_VENDORS;

      const compareByCategory =
        parsed.compareByCategory && typeof parsed.compareByCategory === 'object'
          ? parsed.compareByCategory
          : buildCompareMapFromLegacy(parsed.compareIds, vendors);

      return {
        account: parsed.account ?? null,
        accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
        vendors,
        wishlistIds: Array.isArray(parsed.wishlistIds)
          ? parsed.wishlistIds
          : ['glasshouse-pavilion', 'le-charcuterie'],
        savedInspirationIds: Array.isArray(parsed.savedInspirationIds)
          ? parsed.savedInspirationIds.filter((id) => validInspirationIds.has(id))
          : ['insp-2'],
        compareByCategory,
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
    account: null,
    accounts: [],
    vendors: INITIAL_VENDORS,
    wishlistIds: ['glasshouse-pavilion', 'le-charcuterie'],
    savedInspirationIds: ['insp-2'],
    compareByCategory: {},
    appointments: INITIAL_APPOINTMENTS,
    threads: INITIAL_THREADS,
  };
}

function createMerchantProvider(account: Account): Vendor {
  const id = `provider-${account.id}`;
  const name = account.businessName || account.name;
  const primaryService = {
    id: `${id}-svc-1`,
    category: 'Venues' as VendorCategory,
    title: 'Signature Wedding Service',
    tagline: 'Tailored full-service wedding experience',
    description: 'Describe your flagship service, inclusions, and guest capacity here.',
    startingPrice: 2500,
    capacityMin: 20,
    capacityMax: 250,
    inclusions: ['Consultation', 'Custom proposal', 'Dedicated lead'],
    packages: [
      {
        id: `${id}-pkg-1`,
        name: 'Signature',
        price: 2500,
        summary: 'Up to 150 guests',
        deliverables: ['Planning session', 'Full event coordination'],
      },
    ],
  };

  return {
    id,
    name,
    category: primaryService.category,
    isTrending: false,
    hasSpecialOffer: false,
    tagline: primaryService.tagline,
    description: primaryService.description,
    story: 'Tell customers what makes your wedding house unique.',
    image: ASSETS.venue,
    gallery: [ASSETS.venue, ASSETS.hero],
    area: 'Chamkarmon',
    city: 'Phnom Penh',
    address: 'Phnom Penh',
    themes: ['Modern', 'Romantic'],
    startingPrice: primaryService.startingPrice,
    capacityMin: primaryService.capacityMin,
    capacityMax: primaryService.capacityMax,
    rating: 5.0,
    reviewCount: 0,
    responseTime: 'Within 2 hours',
    availableSlots: ['10:00 AM', '2:00 PM', '4:30 PM'],
    inclusions: primaryService.inclusions,
    packages: primaryService.packages,
    signatureDishOrWork: name,
    ownerName: account.name,
    avatarUrl: account.avatarUrl,
    services: [primaryService],
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeRoute, setActiveRoute] = useState<ViewRoute>('home');
  const [merchantRoute, setMerchantRoute] = useState<MerchantRoute>('dashboard');
  const [compareFocusCategory, setCompareFocusCategory] = useState<VendorCategory | undefined>(
    undefined
  );
  const [marketplacePreset, setMarketplacePreset] = useState<{
    query: string;
    category: 'all' | 'trending' | 'special' | Vendor['category'];
    nonce: number;
  }>({ query: '', category: 'all', nonce: 0 });

  const [selectedVendor, setSelectedVendor] = useState<{
    vendor: Vendor;
    tab: 'overview' | 'book';
    category?: VendorCategory;
    readOnly?: boolean;
  } | null>(null);

  const [comparePickerVendor, setComparePickerVendor] = useState<Vendor | null>(null);

  const [authModal, setAuthModal] = useState<{
    open: boolean;
    role: UserRole;
  }>({ open: false, role: 'couple' });

  const [accountDrawer, setAccountDrawer] = useState<{
    open: boolean;
    tab: 'wishlist' | 'appointments' | 'messages';
    threadId: string | null;
  }>({
    open: false,
    tab: 'wishlist',
    threadId: null,
  });

  const [toast, setToast] = useState<{
    message: string;
    tone: 'default' | 'warning';
  } | null>(null);

  const isMerchant = state.account?.role === 'merchant';
  const isCustomer = state.account?.role === 'couple';
  const totalCompareCount = getTotalCompareCount(state.compareByCategory);

  const merchantProvider =
    isMerchant && state.account
      ? state.vendors.find((v) => v.id === `provider-${state.account!.id}`) ??
        state.vendors[0]
      : null;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(
      () => setToast(null),
      toast.tone === 'warning' ? 3800 : 2800
    );
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, tone: 'default' | 'warning' = 'default') =>
    setToast({ message, tone });

  const unreadForCustomer = state.threads.reduce((acc, t) => acc + t.unreadForCouple, 0);
  const unreadForMerchant = state.threads.reduce((acc, t) => acc + t.unreadForMerchant, 0);
  const pendingOrders = state.appointments.filter((a) => a.status === 'pending').length;

  const openAuthModal = (role: UserRole = 'couple') => {
    setAuthModal({ open: true, role });
  };

  const handleCreateAccount = (account: Account) => {
    setState((prev) => {
      const nextVendors =
        account.role === 'merchant'
          ? [createMerchantProvider(account), ...prev.vendors]
          : prev.vendors;
      return {
        ...prev,
        account,
        accounts: [account, ...prev.accounts],
        vendors: nextVendors,
      };
    });
    setAuthModal({ open: false, role: account.role });
    setAccountDrawer({ open: false, tab: 'wishlist', threadId: null });
    if (account.role === 'merchant') {
      setMerchantRoute('dashboard');
      showToast(`Signed in to ${account.businessName || account.name}`);
    } else {
      setActiveRoute('home');
      showToast(`Welcome, ${account.name}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAccount = (account: Account) => {
    setState((prev) => {
      const needsProvider =
        account.role === 'merchant' &&
        !prev.vendors.some((v) => v.id === `provider-${account.id}`);
      return {
        ...prev,
        account,
        vendors: needsProvider
          ? [createMerchantProvider(account), ...prev.vendors]
          : prev.vendors,
      };
    });
    setAuthModal({ open: false, role: account.role });
    setAccountDrawer({ open: false, tab: 'wishlist', threadId: null });
    if (account.role === 'merchant') {
      setMerchantRoute('dashboard');
      showToast(`Signed in as ${account.businessName || account.name}`);
    } else {
      setActiveRoute('home');
      showToast(`Welcome back, ${account.name}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = () => {
    setState((prev) => ({ ...prev, account: null }));
    setAccountDrawer({ open: false, tab: 'wishlist', threadId: null });
    setSelectedVendor(null);
    setActiveRoute('home');
    setMerchantRoute('dashboard');
    showToast('Signed out');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateAvatar = (avatarUrl: string) => {
    setState((prev) => {
      if (!prev.account) return prev;
      const updatedAccount: Account = { ...prev.account, avatarUrl };
      const providerId = `provider-${prev.account.id}`;
      return {
        ...prev,
        account: updatedAccount,
        accounts: prev.accounts.map((a) =>
          a.id === updatedAccount.id ? updatedAccount : a
        ),
        vendors: prev.vendors.map((v) =>
          v.id === providerId ? { ...v, avatarUrl } : v
        ),
      };
    });
    showToast('Profile photo updated');
  };

  const handleOpenAccount = () => {
    if (!state.account) {
      openAuthModal('couple');
      return;
    }
    setAccountDrawer({ open: true, tab: 'wishlist', threadId: null });
  };

  const handleToggleWishlist = (vendorId: string) => {
    const vendor = state.vendors.find((v) => v.id === vendorId);
    const exists = state.wishlistIds.includes(vendorId);
    setState((prev) => ({
      ...prev,
      wishlistIds: toggleWishlistId(prev.wishlistIds, vendorId),
    }));
    if (vendor) {
      showToast(
        exists ? `Removed ${vendor.name} from wishlist` : `Saved ${vendor.name} to wishlist`
      );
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

  const handleToggleCompare = (vendorId: string, category: VendorCategory) => {
    const vendor = state.vendors.find((v) => v.id === vendorId);
    const result = toggleCompareByCategory(
      state.compareByCategory,
      vendorId,
      category,
      MAX_COMPARE_VENDORS
    );
    if (result.limitReached) {
      showToast(
        `${category} comparison is full (${MAX_COMPARE_VENDORS}/${MAX_COMPARE_VENDORS}). Remove one to add another.`,
        'warning'
      );
      return;
    }
    setState((prev) => ({ ...prev, compareByCategory: result.next }));
    setCompareFocusCategory(category);
    if (vendor) {
      showToast(
        result.added
          ? `Added ${vendor.name} to ${category} comparison`
          : `Removed ${vendor.name} from ${category} comparison`
      );
    }
  };

  const handleCompareClick = (vendor: Vendor, activeCategory?: VendorCategory) => {
    const categories = getProviderCategories(vendor);
    if (activeCategory && categories.includes(activeCategory)) {
      handleToggleCompare(vendor.id, activeCategory);
      return;
    }
    if (categories.length === 1) {
      handleToggleCompare(vendor.id, categories[0]);
      return;
    }
    setComparePickerVendor(vendor);
  };

  const handleOpenVendor = (
    vendor: Vendor,
    tab: 'overview' | 'book' = 'overview',
    category?: VendorCategory
  ) => {
    setSelectedVendor({ vendor, tab, category, readOnly: false });
  };

  const handlePreviewProvider = (vendor: Vendor) => {
    setSelectedVendor({ vendor, tab: 'overview', readOnly: true });
  };

  const handleUpdateProvider = (updated: Vendor) => {
    setState((prev) => ({
      ...prev,
      vendors: prev.vendors.map((v) => (v.id === updated.id ? updated : v)),
      account:
        prev.account && prev.account.role === 'merchant'
          ? { ...prev.account, businessName: updated.name || prev.account.businessName }
          : prev.account,
    }));
  };

  const handleMessageVendor = (vendor: Vendor) => {
    if (!state.account) {
      openAuthModal('couple');
      showToast('Create a Customer account to message providers.');
      return;
    }

    const existing = state.threads.find((t) => t.vendorId === vendor.id);
    if (existing) {
      setAccountDrawer({
        open: true,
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
      coupleName: state.account.name,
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
    setAccountDrawer({
      open: true,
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
            ? prev.account?.role === 'couple'
              ? prev.account.name
              : t.coupleName
            : prev.account?.role === 'merchant'
            ? prev.account.businessName || prev.account.name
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

  const handleSearchMarketplace = (query: string, category: 'all' | Vendor['category']) => {
    setMarketplacePreset((prev) => ({ query, category, nonce: prev.nonce + 1 }));
    setActiveRoute('vendors');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-alabaster text-obsidian">
      <Header
        account={state.account}
        activeRoute={activeRoute}
        merchantRoute={merchantRoute}
        onNavigate={setActiveRoute}
        onMerchantNavigate={setMerchantRoute}
        compareCount={totalCompareCount}
        unreadMessages={isMerchant ? unreadForMerchant : unreadForCustomer}
        pendingOrders={pendingOrders}
        onOpenAccount={handleOpenAccount}
      />

      <main className="flex-1">
        {isMerchant && state.account && merchantProvider ? (
          <MerchantWorkspace
            account={state.account}
            activeRoute={merchantRoute}
            onNavigate={setMerchantRoute}
            provider={merchantProvider}
            appointments={state.appointments}
            threads={state.threads}
            onPreviewProvider={handlePreviewProvider}
            onUpdateProvider={handleUpdateProvider}
            onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
            onSendMessage={handleSendMessage}
            onMarkThreadRead={handleMarkThreadRead}
          />
        ) : (
          <>
            {activeRoute === 'home' && (
              <HomeView
                isCustomer={isCustomer}
                vendors={state.vendors}
                wishlistIds={state.wishlistIds}
                compareByCategory={state.compareByCategory}
                onNavigate={setActiveRoute}
                onSearchMarketplace={handleSearchMarketplace}
                onSelectVendor={handleOpenVendor}
                onToggleWishlist={handleToggleWishlist}
                onCompareClick={handleCompareClick}
                onMessageVendor={handleMessageVendor}
                onJoinCustomer={() => openAuthModal('couple')}
                onJoinMerchant={() => openAuthModal('merchant')}
              />
            )}

            {activeRoute === 'venues' && (
              <VenuesView
                vendors={state.vendors}
                wishlistIds={state.wishlistIds}
                compareByCategory={state.compareByCategory}
                onToggleWishlist={handleToggleWishlist}
                onCompareClick={handleCompareClick}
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
                compareByCategory={state.compareByCategory}
                onToggleWishlist={handleToggleWishlist}
                onCompareClick={handleCompareClick}
                onSelectVendor={handleOpenVendor}
                onMessageVendor={handleMessageVendor}
                showMerchantCta={!isCustomer}
                onJoinMerchant={() => openAuthModal('merchant')}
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
                compareByCategory={state.compareByCategory}
                initialCategory={compareFocusCategory}
                onRemoveCompare={(vendorId, category) => {
                  const res = toggleCompareByCategory(
                    state.compareByCategory,
                    vendorId,
                    category,
                    MAX_COMPARE_VENDORS
                  );
                  setState((prev) => ({ ...prev, compareByCategory: res.next }));
                }}
                onAddCompare={handleToggleCompare}
                onClearCategory={(category) => {
                  setState((prev) => {
                    const next = { ...prev.compareByCategory };
                    delete next[category];
                    return { ...prev, compareByCategory: next };
                  });
                }}
                onLoadSampleCategory={(category) => {
                  const ids = state.vendors
                    .filter((v) => getProviderCategories(v).includes(category))
                    .slice(0, MAX_COMPARE_VENDORS)
                    .map((v) => v.id);
                  setState((prev) => ({
                    ...prev,
                    compareByCategory: {
                      ...prev.compareByCategory,
                      [category]: ids,
                    },
                  }));
                  showToast(`Loaded ${ids.length} ${category} providers`);
                }}
                onSelectVendor={handleOpenVendor}
                onMessageVendor={handleMessageVendor}
              />
            )}
          </>
        )}
      </main>

      <Footer
        account={state.account}
        onNavigate={setActiveRoute}
        onMerchantNavigate={setMerchantRoute}
        onOpenMerchantSignup={() => openAuthModal('merchant')}
        onSignOut={handleSignOut}
      />

      {/* Floating Compare Dock (customer/guest only) */}
      {!isMerchant && totalCompareCount > 0 && activeRoute !== 'compare' && (
        <div className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-4 rounded-full border border-obsidian/20 bg-obsidian px-5 py-2.5 text-xs text-alabaster shadow-lg">
          <Scale className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
          <span className="whitespace-nowrap tabular-nums">
            {totalCompareCount} selected to compare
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

      {/* Prominent Toast / Full-Compare Alert */}
      {toast && (
        <div
          role={toast.tone === 'warning' ? 'alert' : 'status'}
          aria-live="assertive"
          className={`fixed bottom-16 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-sm border px-5 py-3 text-xs font-medium shadow-xl sm:right-6 sm:bottom-6 sm:left-auto sm:translate-x-0 ${
            toast.tone === 'warning'
              ? 'border-champagne-deep bg-obsidian text-pearl'
              : 'border-stone-line bg-pearl text-obsidian'
          }`}
        >
          {toast.tone === 'warning' && (
            <AlertCircle className="h-4 w-4 shrink-0 text-champagne" aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Category picker when clicking Compare on a multi-service provider from an unfiltered view */}
      {comparePickerVendor && (
        <CompareCategoryModal
          vendor={comparePickerVendor}
          compareByCategory={state.compareByCategory}
          onClose={() => setComparePickerVendor(null)}
          onToggle={(vendorId, category) => handleToggleCompare(vendorId, category)}
        />
      )}

      {/* Provider Detail / Merchant Preview Modal */}
      {selectedVendor && (
        <VendorDetailModal
          vendor={selectedVendor.vendor}
          initialTab={selectedVendor.tab}
          initialCategory={selectedVendor.category}
          readOnly={selectedVendor.readOnly}
          defaultName={state.account?.role === 'couple' ? state.account.name : ''}
          defaultEmail={state.account?.role === 'couple' ? state.account.email : ''}
          isWishlisted={state.wishlistIds.includes(selectedVendor.vendor.id)}
          compareByCategory={state.compareByCategory}
          onClose={() => setSelectedVendor(null)}
          onToggleWishlist={handleToggleWishlist}
          onToggleCompare={handleToggleCompare}
          onMessageVendor={handleMessageVendor}
          onCreateAppointment={handleCreateAppointment}
        />
      )}

      {/* Separate Account Creation / Role Selection Modal */}
      <AuthModal
        key={`${authModal.open}-${authModal.role}`}
        open={authModal.open}
        initialRole={authModal.role}
        existingAccounts={state.accounts}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onCreateAccount={handleCreateAccount}
        onSelectAccount={handleSelectAccount}
      />

      {/* Role-Specific Account Drawer */}
      {state.account && (
        <AccountDrawer
          key={`${accountDrawer.open}-${state.account.id}-${accountDrawer.tab}-${accountDrawer.threadId ?? ''}`}
          open={accountDrawer.open}
          account={state.account}
          initialTab={accountDrawer.tab}
          initialThreadId={accountDrawer.threadId}
          vendors={state.vendors}
          inspirations={INITIAL_INSPIRATIONS}
          wishlistIds={state.wishlistIds}
          savedInspirationIds={state.savedInspirationIds}
          appointments={state.appointments}
          threads={state.threads}
          onClose={() => setAccountDrawer((prev) => ({ ...prev, open: false }))}
          onSignOut={handleSignOut}
          onUpdateAvatar={handleUpdateAvatar}
          onSelectVendor={handleOpenVendor}
          onToggleWishlist={handleToggleWishlist}
          onToggleSaveInspiration={handleToggleSaveInspiration}
          onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
          onSendMessage={handleSendMessage}
          onMarkThreadRead={handleMarkThreadRead}
        />
      )}
    </div>
  );
}
