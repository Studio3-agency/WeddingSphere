import { Instagram, Facebook, Globe, Mail } from 'lucide-react';
import type { Account, MerchantRoute, ViewRoute } from '../types/wedding';

interface FooterProps {
  account: Account | null;
  onNavigate: (route: ViewRoute) => void;
  onMerchantNavigate: (route: MerchantRoute) => void;
  onOpenMerchantSignup: () => void;
  onSignOut: () => void;
}

export function Footer({
  account,
  onNavigate,
  onMerchantNavigate,
  onOpenMerchantSignup,
  onSignOut,
}: FooterProps) {
  const isMerchant = account?.role === 'merchant';
  const isCustomer = account?.role === 'couple';

  const jump = (route: ViewRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpMerchant = (route: MerchantRoute) => {
    onMerchantNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-20 border-t border-stone-line bg-silk/60">
      <div className="mx-auto max-w-[1320px] px-6 py-16 lg:px-10">
        {isMerchant ? (
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
            <div>
              <p className="text-sm font-bold tracking-[0.22em] text-obsidian">
                WEDDINGSPHERE
              </p>
              <p className="mt-2 text-xs text-champagne-deep">Merchant Portal</p>
              <p className="mt-3 text-xs text-slate-muted">support@weddingsphere.com</p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-muted">
              <button
                type="button"
                onClick={() => jumpMerchant('dashboard')}
                className="cursor-pointer transition-colors hover:text-obsidian"
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => jumpMerchant('provider')}
                className="cursor-pointer transition-colors hover:text-obsidian"
              >
                Provider
              </button>
              <button
                type="button"
                onClick={() => jumpMerchant('orders')}
                className="cursor-pointer transition-colors hover:text-obsidian"
              >
                Orders
              </button>
              <button
                type="button"
                onClick={() => jumpMerchant('inbox')}
                className="cursor-pointer transition-colors hover:text-obsidian"
              >
                Inbox
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="cursor-pointer text-obsidian underline underline-offset-4 hover:text-champagne-deep"
              >
                Sign out
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <p className="text-sm font-bold tracking-[0.22em] text-obsidian">
                WEDDINGSPHERE
              </p>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-muted">
                All-in-one wedding providers and specialists, booked directly.
              </p>
              <p className="mt-3 text-xs text-slate-muted">support@weddingsphere.com</p>
            </div>

            <div>
              <p className="text-xs font-semibold tracking-[0.1em] text-obsidian">
                Explore
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-muted">
                <li>
                  <button
                    type="button"
                    onClick={() => jump('vendors')}
                    className="cursor-pointer transition-colors hover:text-obsidian"
                  >
                    Providers
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => jump('venues')}
                    className="cursor-pointer transition-colors hover:text-obsidian"
                  >
                    Venues
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => jump('compare')}
                    className="cursor-pointer transition-colors hover:text-obsidian"
                  >
                    Compare
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => jump('inspirations')}
                    className="cursor-pointer transition-colors hover:text-obsidian"
                  >
                    Inspirations
                  </button>
                </li>
              </ul>
            </div>

            <div>
              {!isCustomer && (
                <>
                  <p className="text-xs font-semibold tracking-[0.1em] text-obsidian">
                    Merchants
                  </p>
                  <ul className="mt-4 space-y-2.5 text-sm text-slate-muted">
                    <li>
                      <button
                        type="button"
                        onClick={onOpenMerchantSignup}
                        className="cursor-pointer transition-colors hover:text-obsidian"
                      >
                        Join as Merchant
                      </button>
                    </li>
                  </ul>
                </>
              )}

              <div className={`${isCustomer ? '' : 'mt-6 '}flex items-center gap-4 text-slate-muted`}>
                <a
                  href="#instagram"
                  onClick={(e) => {
                    e.preventDefault();
                    jump('inspirations');
                  }}
                  aria-label="Inspirations"
                  className="transition-colors hover:text-obsidian"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href="#facebook"
                  onClick={(e) => {
                    e.preventDefault();
                    jump('vendors');
                  }}
                  aria-label="Providers"
                  className="transition-colors hover:text-obsidian"
                >
                  <Facebook className="h-4 w-4" />
                </a>
                <a
                  href="#web"
                  onClick={(e) => {
                    e.preventDefault();
                    jump('venues');
                  }}
                  aria-label="Venues"
                  className="transition-colors hover:text-obsidian"
                >
                  <Globe className="h-4 w-4" />
                </a>
                <a
                  href="mailto:support@weddingsphere.com"
                  aria-label="Contact support"
                  className="transition-colors hover:text-obsidian"
                >
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        )}

        <div className="mt-12 border-t border-stone-line pt-6 text-xs text-slate-muted">
          <p>© {new Date().getFullYear()} WeddingSphere</p>
        </div>
      </div>
    </footer>
  );
}
