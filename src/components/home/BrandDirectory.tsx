import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { activeBrands, vehicles, vehiclesByBrand } from '../../lib/data';
import { SectionHead } from '../ui/SectionHead';

/** Manufacturer directory: a ruled catalogue grid connected to the dataset. */
export function BrandDirectory() {
  return (
    <section aria-labelledby="brands-title" className="shell mt-24 md:mt-32">
      <SectionHead
        id="brands-title"
        jp="メーカー"
        jpGloss="Manufacturers"
        title="Browse by maker"
        meta={`${activeBrands.length} makers · ${vehicles.length} vehicles`}
        action={{ to: '/brands', label: 'Full directory' }}
      />
      <ul className="mt-8 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
        {activeBrands.map((b) => {
          const list = vehiclesByBrand(b.id);
          return (
            <li key={b.id} className="bg-paper">
              <Link
                to={`/inventory?brand=${b.id}`}
                viewTransition
                className="group flex h-full min-h-[11.5rem] flex-col justify-between p-4 transition-colors duration-200 hover:bg-white sm:p-5 md:min-h-[13rem]"
              >
                <span
                  lang="ja"
                  className="whitespace-nowrap font-jp text-[1.75rem] leading-none transition-colors duration-200 group-hover:text-vermilion-deep md:text-[2.125rem]"
                >
                  {b.jp}
                </span>
                <span>
                  <span className="block text-[1.0625rem] font-[780] uppercase tracking-[0.02em] [font-stretch:118%] md:text-xl">
                    {b.name}
                  </span>
                  <span className="t-label t-num mt-1 block text-meta">Est. {b.founded}</span>
                  <span className="mt-2 flex items-center justify-between border-t border-line pt-2">
                    <span className="t-label t-num text-ink-soft">
                      {list.length} {list.length === 1 ? 'vehicle' : 'vehicles'}
                    </span>
                    <ArrowRight aria-hidden size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
