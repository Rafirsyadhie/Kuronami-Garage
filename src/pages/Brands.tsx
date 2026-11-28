import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useDocumentMeta } from '../lib/meta';
import { activeBrands, vehicles, vehiclesByBrand } from '../lib/data';
import { SectionHead } from '../components/ui/SectionHead';

export default function Brands() {
  useDocumentMeta({
    title: 'Makers',
    description: `A directory of the ${activeBrands.length} Japanese manufacturers in the Kuronami archive, from Nissan and Toyota to Suzuki and Lexus, with every model on file.`,
  });

  return (
    <div className="shell pt-10 md:pt-14">
      <SectionHead
        as="h1"
        jp="メーカー"
        jpGloss="Manufacturers"
        title="Maker directory"
        meta={`${activeBrands.length} makers · ${vehicles.length} vehicles`}
      />
      <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-soft">
        Every manufacturer represented in the archive, with founding details and the models we have on file. Only makers
        with vehicles in the inventory are listed.
      </p>

      <ol className="mt-12 border-t border-ink">
        {activeBrands.map((b, i) => {
          const list = vehiclesByBrand(b.id);
          return (
            <li key={b.id} className="grid gap-6 border-b border-line py-8 md:grid-cols-12 md:gap-8 md:py-10">
              <div className="flex items-start gap-5 md:col-span-4">
                <span className="t-code pt-1 text-lg text-meta">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <p lang="ja" className="font-jp text-[2.5rem] leading-none text-ink">
                    {b.jp}
                  </p>
                  <h2 className="mt-3 text-2xl font-[800] uppercase tracking-[0.02em] [font-stretch:120%]">{b.name}</h2>
                </div>
              </div>
              <div className="md:col-span-4">
                <dl className="grid grid-cols-[6.5rem_1fr] gap-y-2 text-[0.9375rem]">
                  <dt className="t-label pt-0.5 text-meta">Founded</dt>
                  <dd className="t-num">
                    {b.founded}, {b.foundedNote}
                  </dd>
                  <dt className="t-label pt-0.5 text-meta">Based in</dt>
                  <dd>{b.headquarters}</dd>
                  <dt className="t-label pt-0.5 text-meta">On file</dt>
                  <dd className="t-num">
                    {list.length} {list.length === 1 ? 'vehicle' : 'vehicles'}
                  </dd>
                </dl>
                <p className="mt-4 leading-relaxed text-ink-soft">{b.note}</p>
              </div>
              <div className="md:col-span-4">
                <ul className="border-t border-line">
                  {list.map((v) => (
                    <li key={v.slug} className="border-b border-line">
                      <Link to={`/inventory/${v.slug}`} viewTransition className="group flex items-baseline justify-between gap-3 py-2.5">
                        <span className="min-w-0 truncate group-hover:text-vermilion-deep">
                          {v.model} <span className="t-num text-sm text-meta">{v.year}</span>
                        </span>
                        <span className="t-code shrink-0 text-sm text-vermilion-deep">{v.chassisCode}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link to={`/inventory?brand=${b.id}`} viewTransition className="link-rule mt-4">
                  {b.name} in the inventory <ArrowRight aria-hidden size={15} />
                </Link>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
