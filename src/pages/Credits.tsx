import { Link } from 'react-router';
import { useDocumentMeta } from '../lib/meta';
import { images, vehicles } from '../lib/data';
import { articles } from '../lib/journal';
import { Photo } from '../components/ui/Photo';
import { SectionHead } from '../components/ui/SectionHead';
import type { ImageAsset } from '../types';

function CreditRow({ img, context }: { img: ImageAsset; context: string }) {
  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-line py-4 sm:grid-cols-[7rem_1fr]">
      <span className="block aspect-[4/3] overflow-hidden bg-paper-deep">
        <Photo id={img.id} sizes="112px" alt="" className="size-full" />
      </span>
      <div className="min-w-0 text-sm">
        <p className="t-label text-meta">{context}</p>
        <p className="mt-1 font-[600] text-ink">{img.caption}</p>
        <p className="mt-1 text-ink-soft">
          {img.credit.author} ·{' '}
          {img.credit.licenseUrl ? (
            <a href={img.credit.licenseUrl} target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-vermilion-deep">
              {img.credit.license}
            </a>
          ) : (
            img.credit.license
          )}{' '}
          ·{' '}
          <a href={img.credit.sourceUrl} target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-vermilion-deep">
            “{img.credit.title}” on Wikimedia Commons
          </a>
        </p>
      </div>
    </li>
  );
}

export default function Credits() {
  useDocumentMeta({
    title: 'Photo credits',
    description: 'Sources and licences for every photograph used on Kuronami Garage, all from Wikimedia Commons under Creative Commons or public-domain terms.',
  });

  const used = new Set<string>();
  const vehicleGroups = vehicles.map((v) => {
    const ids = [v.image, ...v.gallery];
    ids.forEach((i) => used.add(i));
    return { v, ids };
  });
  const editorial = Object.values(images).filter((img) => !used.has(img.id));
  const coverOf = (id: string) => articles.find((a) => a.cover === id)?.title ?? 'Journal';

  return (
    <div className="shell pt-10 md:pt-14">
      <SectionHead as="h1" jp="写真提供" jpGloss="Photo credits" title="Photographs and licences" meta={`${Object.keys(images).length} photographs`} />
      <div className="mt-5 max-w-3xl space-y-3 text-[1.0625rem] leading-relaxed text-ink-soft">
        <p>
          Every photograph on this site comes from Wikimedia Commons and is used under the licence shown, as listed on its
          Commons file page at the time of download. Images were resized and converted to WebP; no other changes were made.
          Photographs show representative examples of each model, not specific cars offered for sale.
        </p>
        <p>
          Images marked CC BY-SA remain available under the same licence. This list is generated from the same image manifest
          the site is built from, so it always matches what is shown. Vehicle photographs also appear on each{' '}
          <Link to="/inventory" viewTransition className="underline decoration-line-strong underline-offset-4 hover:text-vermilion-deep">
            vehicle page
          </Link>{' '}
          with their credit.
        </p>
      </div>

      <section aria-labelledby="vehicle-credits" className="mt-14">
        <h2 id="vehicle-credits" className="t-display border-b-2 border-ink pb-3 text-2xl">
          Vehicle photographs
        </h2>
        <div className="grid gap-x-10 lg:grid-cols-2">
          {vehicleGroups.map(({ v, ids }) => (
            <ul key={v.slug}>
              {ids.map((id) => (images[id] ? <CreditRow key={id} img={images[id]} context={`${v.fullName} (${v.chassisCode})`} /> : null))}
            </ul>
          ))}
        </div>
      </section>

      <section aria-labelledby="editorial-credits" className="mt-14">
        <h2 id="editorial-credits" className="t-display border-b-2 border-ink pb-3 text-2xl">
          Journal photographs
        </h2>
        <ul className="grid gap-x-10 lg:grid-cols-2">
          {editorial.map((img) => (
            <CreditRow key={img.id} img={img} context={`Journal: ${coverOf(img.id)}`} />
          ))}
        </ul>
      </section>
    </div>
  );
}
