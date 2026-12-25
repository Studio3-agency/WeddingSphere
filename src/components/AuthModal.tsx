import { useRef, useState } from 'react';
import { X, Users, Store, ArrowRight, Camera } from 'lucide-react';
import type { Account, UserRole } from '../types/wedding';
import { getInitials } from '../utils/marketplace';

interface AuthModalProps {
  open: boolean;
  initialRole?: UserRole;
  existingAccounts: Account[];
  onClose: () => void;
  onCreateAccount: (account: Account) => void;
  onSelectAccount: (account: Account) => void;
}

export function AuthModal({
  open,
  initialRole = 'couple',
  existingAccounts,
  onClose,
  onCreateAccount,
  onSelectAccount,
}: AuthModalProps) {
  const [role, setRole] = useState<UserRole>(initialRole);
  const [mode, setMode] = useState<'create' | 'existing'>('create');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      setError('Choose an image under 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedBusiness = businessName.trim();

    if (trimmedName.length < 2) {
      setError('Enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    if (role === 'merchant' && trimmedBusiness.length < 2) {
      setError('Enter your business name.');
      return;
    }

    const existing = existingAccounts.find(
      (a) => a.email.toLowerCase() === trimmedEmail
    );
    if (existing) {
      setError(
        `That email is already registered as a ${
          existing.role === 'couple' ? 'Customer' : 'Merchant'
        } account.`
      );
      return;
    }

    setError(null);
    onCreateAccount({
      id: `acc-${Date.now()}`,
      role,
      name: trimmedName,
      email: trimmedEmail,
      businessName: role === 'merchant' ? trimmedBusiness : undefined,
      avatarUrl,
    });
  };

  const previewLabel = role === 'merchant' ? businessName || name || 'M' : name || 'C';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-heading"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-alabaster p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium tracking-[0.14em] text-champagne-deep">
              WeddingSphere
            </p>
            <h2
              id="auth-modal-heading"
              className="mt-1 font-serif text-3xl font-medium text-obsidian"
            >
              {mode === 'create' ? 'Create account' : 'Sign in'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-stone-line text-obsidian hover:border-obsidian"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {existingAccounts.length > 0 && (
          <div className="mt-5 flex items-center gap-6 border-b border-stone-line text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode('create');
                setError(null);
              }}
              className={`relative cursor-pointer pb-2.5 transition-colors ${
                mode === 'create' ? 'text-obsidian' : 'text-slate-muted hover:text-obsidian'
              }`}
            >
              New account
              {mode === 'create' && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-champagne-deep" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('existing');
                setError(null);
              }}
              className={`relative cursor-pointer pb-2.5 transition-colors ${
                mode === 'existing' ? 'text-obsidian' : 'text-slate-muted hover:text-obsidian'
              }`}
            >
              Saved accounts ({existingAccounts.length})
              {mode === 'existing' && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-champagne-deep" />
              )}
            </button>
          </div>
        )}

        {mode === 'create' ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <p className="text-xs font-semibold text-obsidian">Account type</p>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setRole('couple');
                    setError(null);
                  }}
                  className={`flex cursor-pointer flex-col items-start border p-4 text-left transition-colors ${
                    role === 'couple'
                      ? 'border-obsidian bg-pearl'
                      : 'border-stone-line bg-alabaster hover:border-obsidian/40'
                  }`}
                >
                  <Users
                    className={`h-4 w-4 ${
                      role === 'couple' ? 'text-champagne-deep' : 'text-slate-muted'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="mt-2 text-sm font-semibold text-obsidian">Customer</span>
                  <span className="mt-0.5 text-xs text-slate-muted">
                    Browse &amp; book providers
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRole('merchant');
                    setError(null);
                  }}
                  className={`flex cursor-pointer flex-col items-start border p-4 text-left transition-colors ${
                    role === 'merchant'
                      ? 'border-obsidian bg-pearl'
                      : 'border-stone-line bg-alabaster hover:border-obsidian/40'
                  }`}
                >
                  <Store
                    className={`h-4 w-4 ${
                      role === 'merchant' ? 'text-champagne-deep' : 'text-slate-muted'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="mt-2 text-sm font-semibold text-obsidian">Merchant</span>
                  <span className="mt-0.5 text-xs text-slate-muted">
                    Manage provider &amp; bookings
                  </span>
                </button>
              </div>
            </div>

            {/* Optional Profile Photo */}
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                aria-label="Upload profile photo"
                className="group relative flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-stone-line bg-obsidian text-sm font-semibold text-alabaster transition-opacity hover:opacity-90"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  getInitials(previewLabel)
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                  <Camera className="h-4 w-4 text-pearl" />
                </span>
              </button>
              <div className="text-xs">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="cursor-pointer font-semibold text-obsidian underline underline-offset-4 hover:text-champagne-deep"
                >
                  {avatarUrl ? 'Change photo' : 'Add profile photo'}
                </button>
                <p className="mt-0.5 text-slate-muted">Optional · JPG or PNG</p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </div>

            {role === 'merchant' && (
              <div>
                <label htmlFor="auth-business" className="block text-xs font-semibold text-obsidian">
                  Business Name
                </label>
                <input
                  id="auth-business"
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Maison Blanche"
                  className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian focus:border-obsidian focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-obsidian">
                {role === 'merchant' ? 'Owner Name' : 'Full Name'}
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={role === 'merchant' ? 'e.g. Claire Moreau' : 'e.g. Sora & Liam'}
                className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian focus:border-obsidian focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-obsidian">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-sm border border-stone-line bg-pearl px-3 py-2.5 text-sm text-obsidian focus:border-obsidian focus:outline-none"
              />
            </div>

            {error && <p className="text-xs text-red-700">{error}</p>}

            <button
              type="submit"
              className="w-full cursor-pointer rounded-full bg-obsidian px-6 py-3 text-xs font-semibold tracking-[0.04em] text-alabaster transition-colors hover:bg-champagne-deep"
            >
              Continue as {role === 'merchant' ? 'Merchant' : 'Customer'}
            </button>
          </form>
        ) : (
          <div className="mt-6 space-y-3">
            {existingAccounts.map((acc) => {
              const label = acc.role === 'merchant' ? acc.businessName || acc.name : acc.name;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => onSelectAccount(acc)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-3 border border-stone-line bg-pearl p-4 text-left transition-colors hover:border-obsidian"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-obsidian text-xs font-semibold text-alabaster">
                      {acc.avatarUrl ? (
                        <img src={acc.avatarUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        getInitials(label)
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-obsidian">
                          {label}
                        </span>
                        <span className="shrink-0 text-[11px] font-medium text-champagne-deep">
                          {acc.role === 'merchant' ? 'Merchant' : 'Customer'}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-muted">{acc.email}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-muted transition-transform group-hover:translate-x-0.5 group-hover:text-obsidian" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
