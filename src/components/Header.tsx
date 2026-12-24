import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ViewRoute } from '../types/wedding';

interface HeaderProps {
  activeRoute: ViewRoute;
  onNavigate: (route: ViewRoute) => void;
  compareCount: number;
  wishlistCount: number;
  unreadMessages: number;
  onOpenAccount: () => void;
}

const NAV_ITEMS: { route: ViewRoute; label: string }[] = [
  { route: 'vendors', label: 'Marketplace' },
  { route: 'venues', label: 'Venues' },
  { route: 'portfolios', label: 'Storefronts' },
  { route: 'inspirations', label: 'Inspirations' },
  { route: 'compare', label: 'Compare' },
];

export function Header({
  activeRoute,
  onNavigate,
  compareCount,
  wishlistCount,
  unreadMessages,
  onOpenAccount,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (route: ViewRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const accountAlerts = unreadMessages + (wishlistCount > 0 ? 0 : 0);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-line/80 bg-alabaster/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="cursor-pointer whitespace-nowrap shrink-0 text-[13px] font-bold tracking-[0.2em] text-obsidian transition-opacity hover:opacity-70 sm:text-[14px] sm:tracking-[0.22em]"
        >
          WEDDINGSPHERE
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-[12px] font-medium tracking-[0.06em] text-slate-muted"
        >
          {NAV_ITEMS.map(({ route, label }) => {
            const isActive = activeRoute === route;
            const suffix = route === 'compare' && compareCount > 0 ? ` (${compareCount})` : '';
            return (
              <button
                key={route}
                type="button"
                onClick={() => handleNavClick(route)}
                className={`relative cursor-pointer whitespace-nowrap shrink-0 py-1 transition-colors hover:text-obsidian ${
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

        {/* Zone 3: Primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={
              accountAlerts > 0
                ? `Open account menu (${accountAlerts} unread ${accountAlerts === 1 ? 'message' : 'messages'})`
                : 'Open account menu'
            }
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-full border border-obsidian/80 px-5 py-2 text-[11px] font-semibold tracking-[0.08em] text-obsidian transition-colors hover:bg-obsidian hover:text-alabaster tabular-nums"
          >
            Account{accountAlerts > 0 ? ` · ${accountAlerts}` : ''}
          </button>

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
            {NAV_ITEMS.map(({ route, label }) => {
              const isActive = activeRoute === route;
              return (
                <button
                  key={route}
                  type="button"
                  onClick={() => handleNavClick(route)}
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
