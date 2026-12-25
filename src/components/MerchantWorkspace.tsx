import { useState } from 'react';
import {
  Plus,
  Trash2,
  Send,
  Calendar,
  MessageSquare,
  ArrowRight,
  Eye,
  Check,
} from 'lucide-react';
import type {
  Account,
  Appointment,
  MerchantRoute,
  MessageThread,
  ProviderService,
  ServicePackage,
  UserRole,
  Vendor,
  VendorCategory,
  VenueTheme,
} from '../types/wedding';
import {
  formatCurrency,
  getProviderServices,
  syncVendorPrimaryService,
} from '../utils/marketplace';

interface MerchantWorkspaceProps {
  account: Account;
  activeRoute: MerchantRoute;
  onNavigate: (route: MerchantRoute) => void;
  provider: Vendor;
  appointments: Appointment[];
  threads: MessageThread[];
  onPreviewProvider: (provider: Vendor) => void;
  onUpdateProvider: (updated: Vendor) => void;
  onUpdateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  onSendMessage: (threadId: string, sender: UserRole, body: string) => void;
  onMarkThreadRead: (threadId: string, role: UserRole) => void;
}

const CATEGORIES: VendorCategory[] = [
  'Venues',
  'Catering Services',
  'Media Production',
  'Embellishment',
  'Entertainment',
  'Attire and Tailor',
  'Invitation',
  'Decoration and Lighting',
  'Cakes',
  'Favor and Gifts',
  'Printing House',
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

const ORDER_FILTERS: ('all' | Appointment['status'])[] = [
  'all',
  'pending',
  'confirmed',
  'declined',
  'cancelled',
];

export function MerchantWorkspace({
  account,
  activeRoute,
  onNavigate,
  provider,
  appointments,
  threads,
  onPreviewProvider,
  onUpdateProvider,
  onUpdateAppointmentStatus,
  onSendMessage,
  onMarkThreadRead,
}: MerchantWorkspaceProps) {
  const [providerTab, setProviderTab] = useState<'profile' | 'services' | 'packages' | 'availability'>('profile');
  const [orderFilter, setOrderFilter] = useState<'all' | Appointment['status']>('all');
  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    threads[0]?.id ?? null
  );
  const [composerText, setComposerText] = useState('');

  // Editable provider state synced from prop
  const services = getProviderServices(provider);
  const [activeServiceId, setActiveServiceId] = useState<string>(services[0]?.id ?? '');
  const [newSlot, setNewSlot] = useState('');
  const [newInclusion, setNewInclusion] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  // Add service inline form
  const [addingService, setAddingService] = useState(false);
  const [addSvcCategory, setAddSvcCategory] = useState<VendorCategory>('Catering Services');
  const [addSvcTitle, setAddSvcTitle] = useState('');
  const [addSvcPrice, setAddSvcPrice] = useState('1500');

  // Add package inline form
  const [pkgName, setPkgName] = useState('');
  const [pkgPrice, setPkgPrice] = useState('');
  const [pkgSummary, setPkgSummary] = useState('');

  const activeService =
    services.find((s) => s.id === activeServiceId) ?? services[0];

  const pendingOrders = appointments.filter((a) => a.status === 'pending');
  const confirmedOrders = appointments.filter((a) => a.status === 'confirmed');
  const pipelineValue = [...pendingOrders, ...confirmedOrders].reduce(
    (sum, a) => sum + a.estimatedPrice,
    0
  );
  const unreadInbox = threads.reduce((sum, t) => sum + t.unreadForMerchant, 0);

  const filteredOrders =
    orderFilter === 'all'
      ? appointments
      : appointments.filter((a) => a.status === orderFilter);

  const selectedThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0] ?? null;

  const businessLabel = provider.name || account.businessName || account.name;

  const flashSaved = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const commitProvider = (patch: Partial<Vendor>) => {
    onUpdateProvider(syncVendorPrimaryService({ ...provider, ...patch }));
  };

  const updateService = (serviceId: string, patch: Partial<ProviderService>) => {
    const nextServices = services.map((s) =>
      s.id === serviceId ? { ...s, ...patch } : s
    );
    commitProvider({ services: nextServices });
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `svc-${Date.now()}`;
    const created: ProviderService = {
      id,
      category: addSvcCategory,
      title: addSvcTitle.trim() || addSvcCategory,
      tagline: '',
      description: '',
      startingPrice: Math.max(0, Number(addSvcPrice) || 0),
      capacityMin: 20,
      capacityMax: 250,
      inclusions: [],
      packages: [],
    };
    commitProvider({ services: [...services, created] });
    setActiveServiceId(id);
    setAddingService(false);
    setAddSvcTitle('');
    setAddSvcPrice('1500');
    flashSaved();
  };

  const handleRemoveService = (serviceId: string) => {
    if (services.length <= 1) return;
    const nextServices = services.filter((s) => s.id !== serviceId);
    commitProvider({ services: nextServices });
    if (activeServiceId === serviceId) {
      setActiveServiceId(nextServices[0].id);
    }
  };

  const handleAddInclusion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeService || !newInclusion.trim()) return;
    updateService(activeService.id, {
      inclusions: [...activeService.inclusions, newInclusion.trim()],
    });
    setNewInclusion('');
  };

  const handleAddPackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeService || !pkgName.trim()) return;
    const nextPkg: ServicePackage = {
      id: `pkg-${Date.now()}`,
      name: pkgName.trim(),
      price: Math.max(0, Number(pkgPrice) || activeService.startingPrice),
      summary: pkgSummary.trim() || 'Custom service package',
      deliverables: [],
    };
    updateService(activeService.id, {
      packages: [...activeService.packages, nextPkg],
    });
    setPkgName('');
    setPkgPrice('');
    setPkgSummary('');
    flashSaved();
  };

  const handleRemovePackage = (pkgId: string) => {
    if (!activeService) return;
    updateService(activeService.id, {
      packages: activeService.packages.filter((p) => p.id !== pkgId),
    });
  };

  const handleToggleTheme = (theme: VenueTheme) => {
    const exists = provider.themes.includes(theme);
    const nextThemes = exists
      ? provider.themes.filter((t) => t !== theme)
      : [...provider.themes, theme];
    if (nextThemes.length === 0) return;
    commitProvider({ themes: nextThemes });
  };

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlot.trim() || provider.availableSlots.includes(newSlot.trim())) return;
    commitProvider({ availableSlots: [...provider.availableSlots, newSlot.trim()] });
    setNewSlot('');
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || !composerText.trim()) return;
    onSendMessage(selectedThread.id, 'merchant', composerText.trim());
    setComposerText('');
  };

  return (
    <div className="animate-gallery-in mx-auto max-w-[1320px] px-6 py-12 lg:px-10 lg:py-16">
      {/* DASHBOARD */}
      {activeRoute === 'dashboard' && (
        <div>
          <div className="flex flex-col items-start justify-between gap-4 border-b border-stone-line pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-champagne-deep">
                Merchant Dashboard
              </p>
              <h1 className="mt-1 font-serif text-4xl font-medium text-obsidian sm:text-5xl">
                {businessLabel}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onPreviewProvider(provider)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-obsidian px-5 py-2.5 text-xs font-semibold text-obsidian transition-colors hover:bg-obsidian hover:text-alabaster"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Preview profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProviderTab('services');
                  onNavigate('provider');
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-obsidian px-5 py-2.5 text-xs font-semibold text-alabaster transition-colors hover:bg-champagne-deep"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Manage services</span>
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="border border-stone-line bg-pearl p-6">
              <p className="text-xs text-slate-muted">Services offered</p>
              <p className="mt-2 font-serif text-4xl font-medium text-obsidian tabular-nums">
                {services.length}
              </p>
            </div>
            <div className="border border-stone-line bg-pearl p-6">
              <p className="text-xs text-slate-muted">Pending orders</p>
              <p className="mt-2 font-serif text-4xl font-medium text-champagne-deep tabular-nums">
                {pendingOrders.length}
              </p>
            </div>
            <div className="border border-stone-line bg-pearl p-6">
              <p className="text-xs text-slate-muted">Unread messages</p>
              <p className="mt-2 font-serif text-4xl font-medium text-obsidian tabular-nums">
                {unreadInbox}
              </p>
            </div>
            <div className="border border-stone-line bg-pearl p-6">
              <p className="text-xs text-slate-muted">Pipeline value</p>
              <p className="mt-2 font-serif text-4xl font-medium text-obsidian tabular-nums">
                {formatCurrency(pipelineValue)}
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <section className="lg:col-span-7">
              <div className="flex items-center justify-between border-b border-stone-line pb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-champagne-deep" aria-hidden="true" />
                  <h2 className="font-serif text-2xl font-medium text-obsidian">
                    Booking requests
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-obsidian hover:text-champagne-deep"
                >
                  <span>View all</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-4 space-y-4">
                {appointments.slice(0, 4).map((apt) => (
                  <div
                    key={apt.id}
                    className="flex flex-col justify-between gap-4 border border-stone-line bg-pearl p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-xs text-slate-muted">
                        {apt.vendorCategory} · {apt.coupleName}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-obsidian tabular-nums">
                        {apt.date} at {apt.timeSlot} · {apt.guestCount} guests
                      </p>
                      <p className="mt-0.5 text-xs text-slate-muted tabular-nums">
                        {apt.packageName} · {formatCurrency(apt.estimatedPrice)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {apt.status === 'pending' ? (
                        <>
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
                        </>
                      ) : (
                        <span className="text-xs font-semibold capitalize text-champagne-deep">
                          {apt.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                {appointments.length === 0 && (
                  <p className="py-8 text-sm text-slate-muted">No booking requests yet.</p>
                )}
              </div>
            </section>

            <section className="lg:col-span-5">
              <div className="flex items-center justify-between border-b border-stone-line pb-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-champagne-deep" aria-hidden="true" />
                  <h2 className="font-serif text-2xl font-medium text-obsidian">
                    Customer inbox
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('inbox')}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-obsidian hover:text-champagne-deep"
                >
                  <span>Open inbox</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-4 divide-y divide-stone-line border border-stone-line bg-pearl">
                {threads.slice(0, 4).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveThreadId(t.id);
                      onMarkThreadRead(t.id, 'merchant');
                      onNavigate('inbox');
                    }}
                    className="block w-full cursor-pointer p-4 text-left transition-colors hover:bg-alabaster"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-obsidian">{t.coupleName}</p>
                      {t.unreadForMerchant > 0 && (
                        <span className="text-xs font-bold text-champagne-deep tabular-nums">
                          {t.unreadForMerchant} new
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-muted">{t.vendorName}</p>
                    <p className="mt-1.5 truncate text-xs text-charcoal">
                      {t.messages[t.messages.length - 1]?.body}
                    </p>
                  </button>
                ))}
                {threads.length === 0 && (
                  <p className="p-6 text-sm text-slate-muted">No customer messages yet.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* UNIFIED PROVIDER PROFILE & MULTI-SERVICE MANAGER */}
      {activeRoute === 'provider' && (
        <div>
          <div className="flex flex-col items-start justify-between gap-4 border-b border-stone-line pb-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-serif text-4xl font-medium text-obsidian sm:text-5xl">
                Provider
              </h1>
              <p className="mt-2 text-sm text-slate-muted">
                Manage your brand profile, all services, packages, and availability in one place.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-champagne-deep">
                  <Check className="h-3.5 w-3.5" />
                  Saved
                </span>
              )}
              <button
                type="button"
                onClick={() => onPreviewProvider(provider)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-obsidian px-5 py-2.5 text-xs font-semibold text-obsidian transition-colors hover:bg-obsidian hover:text-alabaster"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Preview as customer</span>
              </button>
            </div>
          </div>

          {/* Multi-Tab Navigation */}
          <div className="mt-6 flex flex-wrap items-center gap-6 border-b border-stone-line text-xs font-semibold">
            {(
              [
                { id: 'profile', label: 'Brand Profile' },
                { id: 'services', label: `Services (${services.length})` },
                { id: 'packages', label: 'Packages' },
                { id: 'availability', label: 'Availability & Themes' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setProviderTab(t.id)}
                className={`relative cursor-pointer whitespace-nowrap pb-3 transition-colors ${
                  providerTab === t.id ? 'text-obsidian' : 'text-slate-muted hover:text-obsidian'
                }`}
              >
                {t.label}
                {providerTab === t.id && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-champagne-deep" />
                )}
              </button>
            ))}
          </div>

          {/* TAB 1: BRAND PROFILE */}
          {providerTab === 'profile' && (
            <div className="mt-8 grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="p-name" className="block text-xs font-semibold text-obsidian">
                  Business Name
                </label>
                <input
                  id="p-name"
                  type="text"
                  value={provider.name}
                  onChange={(e) => commitProvider({ name: e.target.value })}
                  className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                />
              </div>

              <div>
                <label htmlFor="p-owner" className="block text-xs font-semibold text-obsidian">
                  Contact / Owner Name
                </label>
                <input
                  id="p-owner"
                  type="text"
                  value={provider.ownerName}
                  onChange={(e) => commitProvider({ ownerName: e.target.value })}
                  className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                />
              </div>

              <div>
                <label htmlFor="p-area" className="block text-xs font-semibold text-obsidian">
                  Area / District
                </label>
                <input
                  id="p-area"
                  type="text"
                  value={provider.area}
                  onChange={(e) => commitProvider({ area: e.target.value })}
                  className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                />
              </div>

              <div>
                <label htmlFor="p-city" className="block text-xs font-semibold text-obsidian">
                  City
                </label>
                <input
                  id="p-city"
                  type="text"
                  value={provider.city}
                  onChange={(e) => commitProvider({ city: e.target.value })}
                  className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="p-address" className="block text-xs font-semibold text-obsidian">
                  Street Address
                </label>
                <input
                  id="p-address"
                  type="text"
                  value={provider.address}
                  onChange={(e) => commitProvider({ address: e.target.value })}
                  className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                />
              </div>

              <div>
                <label htmlFor="p-response" className="block text-xs font-semibold text-obsidian">
                  Typical Response Time
                </label>
                <input
                  id="p-response"
                  type="text"
                  value={provider.responseTime}
                  onChange={(e) => commitProvider({ responseTime: e.target.value })}
                  placeholder="Within 2 hours"
                  className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                />
              </div>

              <div>
                <label htmlFor="p-sig" className="block text-xs font-semibold text-obsidian">
                  Signature Work
                </label>
                <input
                  id="p-sig"
                  type="text"
                  value={provider.signatureDishOrWork}
                  onChange={(e) => commitProvider({ signatureDishOrWork: e.target.value })}
                  className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="p-tagline" className="block text-xs font-semibold text-obsidian">
                  Headline Tagline
                </label>
                <input
                  id="p-tagline"
                  type="text"
                  value={provider.tagline}
                  onChange={(e) => commitProvider({ tagline: e.target.value })}
                  className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="p-story" className="block text-xs font-semibold text-obsidian">
                  Brand Story / About
                </label>
                <textarea
                  id="p-story"
                  rows={4}
                  value={provider.story}
                  onChange={(e) => commitProvider({ story: e.target.value, description: e.target.value })}
                  className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={flashSaved}
                  className="cursor-pointer rounded-full bg-obsidian px-6 py-2.5 text-xs font-semibold text-alabaster hover:bg-champagne-deep"
                >
                  Save profile
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: SERVICES (multi-service editor!) */}
          {providerTab === 'services' && (
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-2.5 lg:col-span-4">
                {services.map((svc) => {
                  const selected = svc.id === activeService?.id;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => setActiveServiceId(svc.id)}
                      className={`flex w-full cursor-pointer items-center justify-between border px-4 py-3.5 text-left transition-colors ${
                        selected
                          ? 'border-obsidian bg-pearl'
                          : 'border-stone-line bg-alabaster hover:border-obsidian/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-obsidian">
                          {svc.category}
                        </p>
                        <p className="truncate text-xs text-slate-muted tabular-nums">
                          {svc.title} · From {formatCurrency(svc.startingPrice)}
                        </p>
                      </div>
                      <span className="text-[11px] text-slate-muted tabular-nums">
                        {svc.packages.length} pkg
                      </span>
                    </button>
                  );
                })}

                {!addingService ? (
                  <button
                    type="button"
                    onClick={() => setAddingService(true)}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 border border-dashed border-stone-line bg-pearl/60 px-4 py-3 text-xs font-semibold text-obsidian hover:border-obsidian"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add another service</span>
                  </button>
                ) : (
                  <form
                    onSubmit={handleAddService}
                    className="space-y-3 border border-stone-line bg-pearl p-4"
                  >
                    <p className="text-xs font-semibold text-obsidian">New service</p>
                    <select
                      value={addSvcCategory}
                      onChange={(e) => setAddSvcCategory(e.target.value as VendorCategory)}
                      className="w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2 text-xs text-obsidian"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={addSvcTitle}
                      onChange={(e) => setAddSvcTitle(e.target.value)}
                      placeholder="Service title"
                      className="w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2 text-xs text-obsidian"
                    />
                    <input
                      type="number"
                      value={addSvcPrice}
                      onChange={(e) => setAddSvcPrice(e.target.value)}
                      placeholder="Starting price"
                      className="w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2 text-xs text-obsidian tabular-nums"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 cursor-pointer rounded-full bg-obsidian px-4 py-2 text-xs font-semibold text-alabaster"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddingService(false)}
                        className="cursor-pointer rounded-full border border-stone-line px-4 py-2 text-xs font-medium text-obsidian"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {activeService && (
                <div className="space-y-5 border border-stone-line bg-pearl p-6 lg:col-span-8">
                  <div className="flex items-start justify-between gap-4 border-b border-stone-line pb-4">
                    <div>
                      <p className="text-[11px] font-medium tracking-[0.12em] text-champagne-deep">
                        Editing service
                      </p>
                      <h2 className="font-serif text-3xl font-medium text-obsidian">
                        {activeService.category}
                      </h2>
                    </div>
                    {services.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveService(activeService.id)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs text-slate-muted hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-obsidian">Category</label>
                      <select
                        value={activeService.category}
                        onChange={(e) =>
                          updateService(activeService.id, {
                            category: e.target.value as VendorCategory,
                          })
                        }
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2.5 text-sm text-obsidian"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-obsidian">Service Title</label>
                      <input
                        type="text"
                        value={activeService.title}
                        onChange={(e) =>
                          updateService(activeService.id, { title: e.target.value })
                        }
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2.5 text-sm text-obsidian"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-obsidian">
                        Starting Price
                      </label>
                      <input
                        type="number"
                        value={activeService.startingPrice}
                        onChange={(e) =>
                          updateService(activeService.id, {
                            startingPrice: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2.5 text-sm text-obsidian tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-obsidian">Min Guests</label>
                      <input
                        type="number"
                        value={activeService.capacityMin}
                        onChange={(e) =>
                          updateService(activeService.id, {
                            capacityMin: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2.5 text-sm text-obsidian tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-obsidian">Max Guests</label>
                      <input
                        type="number"
                        value={activeService.capacityMax}
                        onChange={(e) =>
                          updateService(activeService.id, {
                            capacityMax: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className="mt-1.5 w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2.5 text-sm text-obsidian tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-obsidian">Tagline</label>
                    <input
                      type="text"
                      value={activeService.tagline}
                      onChange={(e) =>
                        updateService(activeService.id, { tagline: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2.5 text-sm text-obsidian"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-obsidian">Description</label>
                    <textarea
                      rows={3}
                      value={activeService.description}
                      onChange={(e) =>
                        updateService(activeService.id, { description: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2 text-sm text-obsidian"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-obsidian">
                      Special Offer (Optional)
                    </label>
                    <input
                      type="text"
                      value={activeService.offerLabel ?? ''}
                      onChange={(e) =>
                        updateService(activeService.id, {
                          offerLabel: e.target.value || undefined,
                        })
                      }
                      placeholder="e.g. Free tasting for 4"
                      className="mt-1.5 w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2.5 text-sm text-obsidian"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-obsidian">Inclusions</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {activeService.inclusions.map((inc, idx) => (
                        <span
                          key={`${inc}-${idx}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-stone-line bg-alabaster px-3 py-1 text-xs text-charcoal"
                        >
                          <span>{inc}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateService(activeService.id, {
                                inclusions: activeService.inclusions.filter((_, i) => i !== idx),
                              })
                            }
                            aria-label={`Remove ${inc}`}
                            className="cursor-pointer text-slate-muted hover:text-obsidian"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    <form onSubmit={handleAddInclusion} className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={newInclusion}
                        onChange={(e) => setNewInclusion(e.target.value)}
                        placeholder="Add inclusion..."
                        className="flex-1 rounded-sm border border-stone-line bg-alabaster px-3 py-2 text-xs text-obsidian"
                      />
                      <button
                        type="submit"
                        className="cursor-pointer rounded-full border border-obsidian px-4 py-2 text-xs font-semibold text-obsidian hover:bg-obsidian hover:text-alabaster"
                      >
                        Add
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PACKAGES */}
          {providerTab === 'packages' && (
            <div className="mt-8 space-y-6">
              <div className="flex flex-wrap gap-2">
                {services.map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => setActiveServiceId(svc.id)}
                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                      svc.id === activeService?.id
                        ? 'bg-obsidian text-alabaster'
                        : 'bg-silk text-slate-muted hover:text-obsidian'
                    }`}
                  >
                    {svc.category} ({svc.packages.length})
                  </button>
                ))}
              </div>

              {activeService && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    {activeService.packages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="flex items-start justify-between gap-4 border border-stone-line bg-pearl p-5"
                      >
                        <div>
                          <p className="font-serif text-2xl font-medium text-obsidian">
                            {pkg.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-muted">{pkg.summary}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold text-obsidian tabular-nums">
                            {formatCurrency(pkg.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemovePackage(pkg.id)}
                            aria-label={`Remove ${pkg.name}`}
                            className="cursor-pointer p-1 text-slate-muted hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {activeService.packages.length === 0 && (
                      <p className="border border-stone-line bg-pearl p-8 text-center text-sm text-slate-muted">
                        No packages for {activeService.category} yet.
                      </p>
                    )}
                  </div>

                  <form
                    onSubmit={handleAddPackage}
                    className="space-y-4 border border-stone-line bg-pearl p-6 lg:col-span-5"
                  >
                    <h2 className="font-serif text-2xl font-medium text-obsidian">
                      Add package
                    </h2>
                    <input
                      type="text"
                      value={pkgName}
                      onChange={(e) => setPkgName(e.target.value)}
                      placeholder="Package name (e.g. Signature)"
                      className="w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2.5 text-sm text-obsidian"
                    />
                    <input
                      type="number"
                      value={pkgPrice}
                      onChange={(e) => setPkgPrice(e.target.value)}
                      placeholder="Price (USD)"
                      className="w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2.5 text-sm text-obsidian tabular-nums"
                    />
                    <textarea
                      rows={3}
                      value={pkgSummary}
                      onChange={(e) => setPkgSummary(e.target.value)}
                      placeholder="Short summary of what's included..."
                      className="w-full rounded-sm border border-stone-line bg-alabaster px-3 py-2 text-sm text-obsidian"
                    />
                    <button
                      type="submit"
                      className="w-full cursor-pointer rounded-full bg-obsidian px-6 py-2.5 text-xs font-semibold text-alabaster hover:bg-champagne-deep"
                    >
                      Add to {activeService.category}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: AVAILABILITY & THEMES */}
          {providerTab === 'availability' && (
            <div className="mt-8 grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2">
              <div className="border border-stone-line bg-pearl p-6">
                <h2 className="font-serif text-2xl font-medium text-obsidian">
                  Booking time slots
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {provider.availableSlots.map((slot) => (
                    <span
                      key={slot}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-line bg-alabaster px-3 py-1.5 text-xs font-medium text-obsidian"
                    >
                      <span>{slot}</span>
                      <button
                        type="button"
                        onClick={() =>
                          commitProvider({
                            availableSlots: provider.availableSlots.filter((s) => s !== slot),
                          })
                        }
                        aria-label={`Remove ${slot}`}
                        className="cursor-pointer text-slate-muted hover:text-obsidian"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <form onSubmit={handleAddSlot} className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={newSlot}
                    onChange={(e) => setNewSlot(e.target.value)}
                    placeholder="e.g. 5:30 PM"
                    className="flex-1 rounded-sm border border-stone-line bg-alabaster px-3 py-2 text-xs text-obsidian"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer rounded-full bg-obsidian px-4 py-2 text-xs font-semibold text-alabaster"
                  >
                    Add
                  </button>
                </form>
              </div>

              <div className="border border-stone-line bg-pearl p-6">
                <h2 className="font-serif text-2xl font-medium text-obsidian">
                  Style themes
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {THEMES.map((theme) => {
                    const active = provider.themes.includes(theme);
                    return (
                      <button
                        key={theme}
                        type="button"
                        onClick={() => handleToggleTheme(theme)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-obsidian text-alabaster'
                            : 'border border-stone-line bg-alabaster text-slate-muted hover:text-obsidian'
                        }`}
                      >
                        {theme}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ORDERS */}
      {activeRoute === 'orders' && (
        <div>
          <div className="border-b border-stone-line pb-8">
            <h1 className="font-serif text-4xl font-medium text-obsidian sm:text-5xl">
              Orders
            </h1>
            <div className="mt-6 flex flex-wrap gap-2">
              {ORDER_FILTERS.map((status) => {
                const active = orderFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setOrderFilter(status)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium capitalize transition-colors ${
                      active
                        ? 'bg-obsidian text-alabaster'
                        : 'bg-silk text-slate-muted hover:text-obsidian'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 space-y-4">
            {filteredOrders.map((apt) => (
              <div
                key={apt.id}
                className="flex flex-col justify-between gap-5 border border-stone-line bg-pearl p-6 md:flex-row md:items-center"
              >
                <div className="space-y-1">
                  <p className="text-xs text-slate-muted">
                    {apt.vendorCategory} · {apt.coupleName} ({apt.email})
                  </p>
                  <p className="font-serif text-2xl font-medium text-obsidian tabular-nums">
                    {apt.date} · {apt.timeSlot}
                  </p>
                  <p className="text-xs text-charcoal tabular-nums">
                    {apt.packageName} · {formatCurrency(apt.estimatedPrice)} · {apt.guestCount} guests · {apt.phone}
                  </p>
                  {apt.notes && (
                    <p className="pt-1 text-xs italic text-slate-muted">“{apt.notes}”</p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {apt.status === 'pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateAppointmentStatus(apt.id, 'confirmed')}
                        className="cursor-pointer rounded-full bg-obsidian px-5 py-2 text-xs font-semibold text-alabaster hover:bg-champagne-deep"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateAppointmentStatus(apt.id, 'declined')}
                        className="cursor-pointer rounded-full border border-stone-line px-5 py-2 text-xs font-medium text-obsidian hover:border-obsidian"
                      >
                        Decline
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-semibold capitalize text-champagne-deep">
                      {apt.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {filteredOrders.length === 0 && (
              <p className="py-12 text-center text-sm text-slate-muted">
                No {orderFilter === 'all' ? '' : `${orderFilter} `}orders.
              </p>
            )}
          </div>
        </div>
      )}

      {/* INBOX */}
      {activeRoute === 'inbox' && (
        <div>
          <div className="border-b border-stone-line pb-6">
            <h1 className="font-serif text-4xl font-medium text-obsidian sm:text-5xl">
              Inbox
            </h1>
          </div>

          <div className="mt-8 flex h-[540px] flex-col border border-stone-line bg-pearl sm:flex-row">
            <div className="w-full shrink-0 border-b border-stone-line sm:w-[260px] sm:overflow-y-auto sm:border-r sm:border-b-0">
              {threads.map((t) => {
                const active = selectedThread?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveThreadId(t.id);
                      onMarkThreadRead(t.id, 'merchant');
                    }}
                    className={`block w-full cursor-pointer border-b border-stone-line/70 px-5 py-4 text-left transition-colors ${
                      active ? 'bg-alabaster' : 'hover:bg-silk/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-obsidian">
                        {t.coupleName}
                      </p>
                      {t.unreadForMerchant > 0 && (
                        <span className="text-xs font-bold text-champagne-deep tabular-nums">
                          {t.unreadForMerchant}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-muted">{t.vendorName}</p>
                    <p className="mt-1 truncate text-xs text-charcoal">
                      {t.messages[t.messages.length - 1]?.body}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-1 flex-col">
              {selectedThread ? (
                <>
                  <div className="border-b border-stone-line px-6 py-4">
                    <p className="text-sm font-semibold text-obsidian">
                      {selectedThread.coupleName}
                    </p>
                    <p className="text-xs text-slate-muted">{selectedThread.vendorName}</p>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto p-6">
                    {selectedThread.messages.map((msg) => {
                      const mine = msg.sender === 'merchant';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[80%] px-4 py-2.5 text-sm leading-relaxed ${
                              mine
                                ? 'bg-obsidian text-alabaster'
                                : 'border border-stone-line bg-alabaster text-obsidian'
                            }`}
                          >
                            {msg.body}
                          </div>
                          <span className="mt-1 text-[11px] text-slate-muted">
                            {msg.senderName} · {msg.timestamp}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={handleSend}
                    className="flex items-center gap-2 border-t border-stone-line p-4"
                  >
                    <label htmlFor="merchant-composer" className="sr-only">
                      Reply to customer
                    </label>
                    <input
                      id="merchant-composer"
                      type="text"
                      value={composerText}
                      onChange={(e) => setComposerText(e.target.value)}
                      placeholder={`Reply to ${selectedThread.coupleName}...`}
                      className="flex-1 bg-transparent px-2 py-2 text-sm text-obsidian placeholder:text-slate-muted focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Send reply"
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-obsidian text-alabaster transition-colors hover:bg-champagne-deep"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </>
              ) : (
                <p className="p-8 text-sm text-slate-muted">Select a conversation.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
