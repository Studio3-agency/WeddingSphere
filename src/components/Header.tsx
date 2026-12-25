import { useState } from 'react';
import { Menu, X, User } from 'lucide-react';
import type { Account, MerchantRoute, ViewRoute } from '../types/wedding';
import { getInitials } from '../utils/marketplace';

interface HeaderProps {
  account: Account | null;
  activeRoute: ViewRoute;
  merchantRoute: MerchantRoute;
  onNavigate: (route: ViewRoute) => void;
  onMerchantNavigate: (route: MerchantRoute) => void;
  compareCount: number;
  unreadMessages: number;
  pendingOrders: number;
  onOpenAccount: () => void;
}

const CUSTOMER_NAV: { route: ViewRoute; label: string }[] = [
  { route: 'vendors', label: 'Providers' },
  { route: 'venues', label: 'Venues' },
  { route: 'inspirations', label: 'Inspirations' },
  { route: 'compare', label: 'Compare' },
];

const MERCHANT_NAV: { route: MerchantRoute; label: string }[] = [
  { route: 'dashboard', label: 'Dashboard' },
  { route: 'provider', label: 'Provider' },
  { route: 'orders', label: 'Orders' },
  { route: 'inbox', label: 'Inbox' },
];

export function Header({
  account,
  activeRoute,
  merchantRoute,
  onNavigate,
  onMerchantNavigate,
  compareCount,
  unreadMessages,
  pendingOrders,
  onOpenAccount,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isMerchant = account?.role === 'merchant';
  const displayName = account
    ? isMerchant
      ? account.businessName || account.name
      : account.name
    : '';

  const handleCustomerNav = (route: ViewRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMerchantNav = (route: MerchantRoute) => {
    onMerchantNavigate(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-line/80 bg-alabaster/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-6 px-6 lg:px-10">
        {/* Brand wordmark */}
        <button
          type="button"
          onClick={() =>
            isMerchant ? handleMerchantNav('dashboard') : handleCustomerNav('home')
          }
          className="flex shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap text-[13px] font-bold tracking-[0.2em] text-obsidian transition-opacity hover:opacity-70 sm:text-[14px] sm:tracking-[0.22em]"
        >
          <span>WEDDINGSPHERE</span>
          {isMerchant && (
            <span className="text-[10px] font-semibold tracking-[0.14em] text-champagne-deep">
              MERCHANT
            </span>
          )}
        </button>

        {/* Role-specific navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 text-[12px] font-medium tracking-[0.06em] text-slate-muted md:flex"
        >
          {isMerchant
            ? MERCHANT_NAV.map(({ route, label }) => {
                const isActive = merchantRoute === route;
                const count =
                  route === 'orders'
                    ? pendingOrders
                    : route === 'inbox'
                    ? unreadMessages
                    : 0;
                const suffix = count > 0 ? ` (${count})` : '';
                return (
                  <button
                    key={route}
                    type="button"
                    onClick={() => handleMerchantNav(route)}
                    className={`relative shrink-0 cursor-pointer whitespace-nowrap py-1 transition-colors hover:text-obsidian ${
                      isActive ? 'text-obsidian' : 'text-slate-muted'
                    }`}
                  >
                    {label}
                    <span className="tabular-nums">{suffix}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-0.5 h-px bg-champagne transition-opacity duration-200 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>
                );
              })
            : CUSTOMER_NAV.map(({ route, label }) => {
                const isActive = activeRoute === route;
                const suffix =
                  route === 'compare' && compareCount > 0 ? ` (${compareCount})` : '';
                return (
                  <button
                    key={route}
                    type="button"
                    onClick={() => handleCustomerNav(route)}
                    className={`relative shrink-0 cursor-pointer whitespace-nowrap py-1 transition-colors hover:text-obsidian ${
                      isActive ? 'text-obsidian' : 'text-slate-muted'
                    }`}
                  >
                    {label}
                    <span className="tabular-nums">{suffix}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-0.5 h-px bg-champagne transition-opacity duration-200 ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>
                );
              })}
        </nav>

        {/* Standard Profile Block */}
        <div className="flex shrink-0 items-center gap-3">
          {account ? (
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={`Open profile menu for ${displayName}`}
              className="group flex cursor-pointer items-center gap-2.5 rounded-full border border-stone-line bg-pearl py-1 pr-3.5 pl-1 transition-colors hover:border-obsidian"
            >
              <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-obsidian text-[11px] font-semibold tracking-[0.06em] text-alabaster">
                {account.avatarUrl ? (
                  <img
                    src={account.avatarUrl}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(displayName)
                )}
              </span>
              <span className="hidden max-w-[140px] truncate text-left leading-tight sm:block">
                <span className="block truncate text-[12px] font-semibold text-obsidian">
                  {displayName}
                </span>
                <span className="block text-[10px] text-slate-muted">
                  {isMerchant ? 'Merchant' : 'Customer'}
                </span>
              </span>
              {unreadMessages > 0 && (
                <span
                  aria-label={`${unreadMessages} unread`}
                  className="flex h-5 min-w-5 items-center justify-center rounded-full bg-champagne-deep px-1.5 text-[10px] font-semibold text-pearl tabular-nums"
                >
                  {unreadMessages}
                </span>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Sign in or create account"
              className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-obsidian/80 px-4 py-1.5 text-[12px] font-semibold text-obsidian transition-colors hover:bg-obsidian hover:text-alabaster"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-silk text-obsidian">
                <User className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>Sign in</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-stone-line text-obsidian transition-colors hover:border-obsidian md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-stone-line bg-alabaster px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {isMerchant
              ? MERCHANT_NAV.map(({ route, label }) => {
                  const isActive = merchantRoute === route;
                  const count =
                    route === 'orders'
                      ? pendingOrders
                      : route === 'inbox'
                      ? unreadMessages
                      : 0;
                  return (
                    <button
                      key={route}
                      type="button"
                      onClick={() => handleMerchantNav(route)}
                      className={`flex min-h-[44px] cursor-pointer items-center justify-between border-b border-stone-line/50 py-2 text-left text-sm font-medium ${
                        isActive ? 'text-obsidian' : 'text-slate-muted'
                      }`}
                    >
                      <span>{label}</span>
                      {count > 0 && (
                        <span className="text-xs text-champagne-deep tabular-nums">
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })
              : CUSTOMER_NAV.map(({ route, label }) => {
                  const isActive = activeRoute === route;
                  return (
                    <button
                      key={route}
                      type="button"
                      onClick={() => handleCustomerNav(route)}
                      className={`flex min-h-[44px] cursor-pointer items-center justify-between border-b border-stone-line/50 py-2 text-left text-sm font-medium ${
                        isActive ? 'text-obsidian' : 'text-slate-muted'
                      }`}
                    >
                      <span>{label}</span>
                      {route === 'compare' && compareCount > 0 && (
                        <span className="text-xs text-champagne-deep tabular-nums">
                          {compareCount} selected
                        </span>
                      )}
                    </button>
                  );
                })}
          </div>
        </nav>
      )}
    </header>
  );
}
