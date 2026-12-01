import { Link } from 'react-router';
import { ArrowUp } from 'lucide-react';
import { navItems } from './nav';
import { Seal } from '../ui/Seal';
import { activeBrands, collections, site, vehiclesByBrand, vehiclesInCollection } from '../../lib/data';

const linkCls = 'inline-block py-1 text-[0.9375rem] text-ink-soft transition-colors hover:text-vermilion-deep';

export function Footer() {
  return (
    <footer className="mt-section border-t-2 border-ink bg-paper">
      <div className="shell grid gap-12 py-14 md:py-16 xl:grid-cols-12">
        <div className="xl:col-span-4">
          <div className="flex items-center gap-4">
            <Seal size={52} label={false} />
            <div>
              <p className="text-[1.75rem] font-[820] uppercase leading-none [font-stretch:125%]">Kuronami</p>
              <p className="t-label mt-1.5 tracking-[0.42em] text-meta">Garage</p>
            </div>
          </div>
          <p className="mt-6 max-w-sm text-lg leading-snug">{site.tagline}</p>
          <p className="mt-6 max-w-sm text-sm text-meta">
            A curated archive of Japanese performance cars, presented as a showroom and a magazine.
          </p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 xl:col-span-8">
          <div>
            <h2 className="t-label mb-3 text-meta">Explore</h2>
            <ul>
              {navItems.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} viewTransition className={linkCls}>
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/compare" viewTransition className={linkCls}>
                  Compare
                </Link>
              </li>
              <li>
                <Link to="/timeline" viewTransition className={linkCls}>
                  Timeline
                </Link>
              </li>
              <li>
                <Link to="/numbers" viewTransition className={linkCls}>
                  In numbers
                </Link>
              </li>
              <li>
                <Link to="/decoder" viewTransition className={linkCls}>
                  Code decoder
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="t-label mb-3 text-meta">Collections</h2>
            <ul>
              {collections.map((c) => (
                <li key={c.id}>
                  <Link to={`/inventory?collection=${c.id}`} viewTransition className={linkCls}>
                    {c.title} <span className="t-num text-sm text-meta">({vehiclesInCollection(c.id).length})</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="t-label mb-3 text-meta">Makers</h2>
            <ul className="grid grid-cols-1">
              {activeBrands.map((b) => (
                <li key={b.id}>
                  <Link to={`/inventory?brand=${b.id}`} viewTransition className={linkCls}>
                    {b.name} <span className="t-num text-sm text-meta">({vehiclesByBrand(b.id).length})</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1">
            <h2 className="t-label mb-3 text-meta">Contact</h2>
            <ul className="space-y-2 text-[0.9375rem] text-ink-soft">
              <li>
                <span className="block t-label text-meta">Email</span>
                {site.contact.email}
              </li>
              <li>
                <span className="block t-label text-meta">Showroom</span>
                {site.contact.address}
              </li>
              <li>
                <span className="block t-label text-meta">Hours</span>
                {site.contact.hours}
              </li>
              <li>
                <span className="block t-label text-meta">Social</span>
                {site.social.map((s) => (
                  <span key={s.network} className="block">
                    {s.network} <span className="text-meta">{s.handle}</span>
                  </span>
                ))}
              </li>
            </ul>
            <Link to="/contact" viewTransition className="link-rule mt-4">
              Send an inquiry
            </Link>
          </div>
        </nav>
      </div>

      <div className="border-t border-line">
        <div className="shell flex flex-col gap-4 py-6 text-sm text-meta md:flex-row md:items-center md:justify-between">
          <p>
            © {site.issue.year} Kuronami Garage. By rafirsyadhie.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/credits" viewTransition className="underline decoration-line-strong underline-offset-4 hover:text-ink">
              Photo credits
            </Link>
            <a href="#top" className="inline-flex items-center gap-1.5 hover:text-ink">
              Back to top <ArrowUp aria-hidden size={14} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
