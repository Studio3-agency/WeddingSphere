import { useRef, useState } from 'react';
import {
  X,
  Heart,
  Calendar,
  MessageSquare,
  Send,
  Trash2,
  LogOut,
  Store,
  Camera,
} from 'lucide-react';
import type {
  Account,
  Appointment,
  InspirationItem,
  MessageThread,
  UserRole,
  Vendor,
} from '../types/wedding';
import { formatCurrency, getInitials } from '../utils/marketplace';
import { EditorialImage } from './EditorialImage';

interface AccountDrawerProps {
  open: boolean;
  account: Account;
  initialTab?: 'wishlist' | 'appointments' | 'messages';
  initialThreadId?: string | null;
  vendors: Vendor[];
  inspirations: InspirationItem[];
  wishlistIds: string[];
  savedInspirationIds: string[];
  appointments: Appointment[];
  threads: MessageThread[];
  onClose: () => void;
  onSignOut: () => void;
  onUpdateAvatar: (avatarUrl: string) => void;
  onSelectVendor: (vendor: Vendor, initialTab?: 'overview' | 'book') => void;
  onToggleWishlist: (vendorId: string) => void;
  onToggleSaveInspiration: (id: string) => void;
  onUpdateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  onSendMessage: (threadId: string, sender: UserRole, body: string) => void;
  onMarkThreadRead: (threadId: string, role: UserRole) => void;
}

export function AccountDrawer({
  open,
  account,
  initialTab = 'wishlist',
  initialThreadId = null,
  vendors,
  inspirations,
  wishlistIds,
  savedInspirationIds,
  appointments,
  threads,
  onClose,
  onSignOut,
  onUpdateAvatar,
  onSelectVendor,
  onToggleWishlist,
  onToggleSaveInspiration,
  onUpdateAppointmentStatus,
  onSendMessage,
  onMarkThreadRead,
}: AccountDrawerProps) {
  const [tab, setTab] = useState<'wishlist' | 'appointments' | 'messages'>(initialTab);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    initialThreadId ?? threads[0]?.id ?? null
  );
  const [composerText, setComposerText] = useState('');
  const avatarInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const isMerchant = account.role === 'merchant';
  const displayName = isMerchant ? account.businessName || account.name : account.name;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 1_500_000) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };
  const wishlistedVendors = vendors.filter((v) => wishlistIds.includes(v.id));
  const savedLooks = inspirations.filter((i) => savedInspirationIds.includes(i.id));
  const selectedThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0] ?? null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || !composerText.trim()) return;
    onSendMessage(selectedThread.id, 'couple', composerText.trim());
    setComposerText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isMerchant ? 'Merchant account' : 'Customer account'}
      onClick={onClose}
    >
      <div
        className={`flex h-full w-full flex-col bg-alabaster shadow-2xl ${
          isMerchant ? 'max-w-[420px]' : 'max-w-[680px]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-stone-line px-6 py-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              aria-label="Change profile photo"
              className="group relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-obsidian text-xs font-semibold text-alabaster"
            >
              {account.avatarUrl ? (
                <img src={account.avatarUrl} alt={displayName} className="h-full w-full object-cover" />
              ) : (
                getInitials(displayName)
              )}
              <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                <Camera className="h-4 w-4 text-pearl" />
              </span>
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-medium tracking-[0.14em] text-champagne-deep">
                {isMerchant ? 'Merchant' : 'Customer'}
              </p>
              <h2 className="truncate font-serif text-2xl font-medium text-obsidian">
                {displayName}
              </h2>
              <p className="truncate text-xs text-slate-muted">{account.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close account panel"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-stone-line text-obsidian hover:border-obsidian"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isMerchant ? (
          <div className="flex flex-1 flex-col justify-between p-6">
            <div className="border border-stone-line bg-pearl p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-champagne-deep">
                <Store className="h-4 w-4" aria-hidden="true" />
                <span>Merchant profile</span>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-muted">Business</dt>
                  <dd className="font-medium text-obsidian">
                    {account.businessName || account.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-muted">Owner</dt>
                  <dd className="font-medium text-obsidian">{account.name}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-muted">Email</dt>
                  <dd className="font-medium text-obsidian">{account.email}</dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-obsidian px-5 py-3 text-xs font-semibold text-obsidian transition-colors hover:bg-obsidian hover:text-alabaster"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        ) : (
          <>
            {/* Customer Sub-navigation */}
            <div className="flex items-center gap-6 border-b border-stone-line px-6 text-xs font-semibold">
              {(
                [
                  {
                    id: 'wishlist',
                    label: `Wishlist (${wishlistedVendors.length + savedLooks.length})`,
                    icon: Heart,
                  },
                  {
                    id: 'appointments',
                    label: `Appointments (${appointments.length})`,
                    icon: Calendar,
                  },
                  {
                    id: 'messages',
                    label: `Messages (${threads.length})`,
                    icon: MessageSquare,
                  },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`relative flex cursor-pointer items-center gap-1.5 whitespace-nowrap py-3.5 transition-colors ${
                    tab === id ? 'text-obsidian' : 'text-slate-muted hover:text-obsidian'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{label}</span>
                  {tab === id && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-champagne-deep" />
                  )}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {tab === 'wishlist' && (
                <div className="space-y-8">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.08em] text-slate-muted">
                      Saved Vendors ({wishlistedVendors.length})
                    </p>
                    {wishlistedVendors.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-muted">
                        No saved vendors yet.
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
                            <div className="flex shrink-0 items-center gap-2">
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
                        No saved lookbooks yet.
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
                              <p className="truncate text-xs font-medium text-obsidian">
                                {look.title}
                              </p>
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

              {tab === 'appointments' && (
                <div className="space-y-4">
                  {appointments.length === 0 ? (
                    <p className="py-12 text-center text-sm text-slate-muted">
                      No appointments yet.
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
                          <p>
                            Date: {apt.date} · {apt.timeSlot}
                          </p>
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

              {tab === 'messages' && (
                <div className="flex h-[calc(100vh-280px)] min-h-[360px] flex-col border border-stone-line bg-pearl sm:flex-row">
                  <div className="w-full shrink-0 border-b border-stone-line sm:w-[210px] sm:overflow-y-auto sm:border-r sm:border-b-0">
                    {threads.map((t) => {
                      const active = selectedThread?.id === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setActiveThreadId(t.id);
                            onMarkThreadRead(t.id, 'couple');
                          }}
                          className={`block w-full cursor-pointer border-b border-stone-line/70 px-4 py-3 text-left transition-colors ${
                            active ? 'bg-alabaster' : 'hover:bg-silk/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-obsidian">
                              {t.vendorName}
                            </p>
                            {t.unreadForCouple > 0 && (
                              <span className="text-[11px] font-bold text-champagne-deep tabular-nums">
                                {t.unreadForCouple}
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
                            {selectedThread.vendorName}
                          </p>
                          <p className="text-[11px] text-slate-muted">
                            {selectedThread.vendorCategory}
                          </p>
                        </div>

                        <div className="flex-1 space-y-3 overflow-y-auto p-4">
                          {selectedThread.messages.map((msg) => {
                            const mine = msg.sender === 'couple';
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

                        <form
                          onSubmit={handleSend}
                          className="flex items-center gap-2 border-t border-stone-line p-3"
                        >
                          <label htmlFor="chat-composer" className="sr-only">
                            Write a message
                          </label>
                          <input
                            id="chat-composer"
                            type="text"
                            value={composerText}
                            onChange={(e) => setComposerText(e.target.value)}
                            placeholder={`Message ${selectedThread.vendorName}...`}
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
                      <p className="p-6 text-xs text-slate-muted">
                        Select a conversation.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer with Sign out */}
            <div className="border-t border-stone-line px-6 py-4">
              <button
                type="button"
                onClick={onSignOut}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-stone-line px-5 py-2.5 text-xs font-semibold text-obsidian transition-colors hover:border-obsidian"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
