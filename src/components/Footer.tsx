import { Instagram, Facebook, Globe, Mail } from 'lucide-react';
import type { ViewRoute } from '../types/wedding';

interface FooterProps {
  onNavigate: (route: ViewRoute) => void;
  onOpenMerchant: () => void;
}

export function Footer({ onNavigate, onOpenMerchant }: FooterProps) {
  const jump = (route: ViewRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-20 border-t border-stone-line bg-silk/60">
      <div className="mx-auto max-w-[1320px] px-6 py-16 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="text-sm font-bold tracking-[0.22em] text-obsidian">WEDDINGSPHERE</p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-muted">
              An open wedding marketplace built to connect couples directly with
              independent venues, caterers, designers, and performers. Compare offers,
              message sellers, and book appointments with zero agency middlemen.
            </p>
            <p className="mt-4 text-xs text-slate-muted">
              Two-sided platform · Independent merchant storefronts · support@weddingsphere.com
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.1em] text-obsidian">For Couples</p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-muted">
              <li>
                <button type="button" onClick={() => jump('vendors')} className="cursor-pointer transition-colors hover:text-obsidian">
                  Browse Marketplace
                </button>
              </li>
              <li>
                <button type="button" onClick={() => jump('venues')} className="cursor-pointer transition-colors hover:text-obsidian">
                  Find Venues by Area
                </button>
              </li>
              <li>
                <button type="button" onClick={() => jump('compare')} className="cursor-pointer transition-colors hover:text-obsidian">
                  Compare Listings
                </button>
              </li>
              <li>
                <button type="button" onClick={() => jump('inspirations')} className="cursor-pointer transition-colors hover:text-obsidian">
                  Community Lookbooks
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.1em] text-obsidian">For Sellers</p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-muted">
              <li>
                <button type="button" onClick={onOpenMerchant} className="cursor-pointer transition-colors hover:text-obsidian">
                  Open Seller Hub
                </button>
              </li>
              <li>
                <button type="button" onClick={() => jump('portfolios')} className="cursor-pointer transition-colors hover:text-obsidian">
                  Merchant Storefronts
                </button>
              </li>
            </ul>

            <div className="mt-6 flex items-center gap-4 text-slate-muted">
              <a href="#instagram" onClick={(e) => { e.preventDefault(); jump('inspirations'); }} aria-label="Community lookbooks" className="transition-colors hover:text-obsidian">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#facebook" onClick={(e) => { e.preventDefault(); jump('portfolios'); }} aria-label="Merchant storefronts" className="transition-colors hover:text-obsidian">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="#web" onClick={(e) => { e.preventDefault(); jump('venues'); }} aria-label="Marketplace destinations" className="transition-colors hover:text-obsidian">
                <Globe className="h-4 w-4" />
              </a>
              <a href="mailto:support@weddingsphere.com" aria-label="Contact platform support" className="transition-colors hover:text-obsidian">
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-stone-line pt-6 text-xs text-slate-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} WeddingSphere. Open Wedding Marketplace Platform.</p>
          <p>Connecting couples & independent wedding merchants</p>
        </div>
      </div>
    </footer>
  );
}
