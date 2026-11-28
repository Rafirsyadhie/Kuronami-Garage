import { useRef } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowRight, Expand } from 'lucide-react';
import { useDocumentMeta } from '../lib/meta';
import {
  archiveNo,
  aspirationShort,
  engineLayoutShort,
  availabilityLabel,
  availabilityNote,
  displayName,
  formatDisplacement,
  formatTransmission,
  getBrand,
  getCollection,
  getImage,
  getVehicle,
  relatedVehicles,
  vehiclesInCollection,
} from '../lib/data';
import { articlesForVehicle, formatDate } from '../lib/journal';
import { Credit, Photo } from '../components/ui/Photo';
import { JpLabel, SectionHead } from '../components/ui/SectionHead';
import { Nb } from '../components/ui/Nb';
import { SpecTable } from '../components/vehicle/SpecTable';
import { CompareToggle } from '../components/vehicle/CompareToggle';
import { VehicleCard } from '../components/vehicle/VehicleCard';
import { PerformanceMeters } from '../components/vehicle/PerformanceMeters';
import { Lightbox, type LightboxHandle } from '../components/vehicle/Lightbox';
import { InquiryCta } from '../components/home/InquiryCta';
import NotFound from './NotFound';

export default function VehicleDetail() {
  const { slug } = useParams();
  const v = getVehicle(slug);
  const lightbox = useRef<LightboxHandle>(null);

  useDocumentMeta({
    title: v ? `${v.fullName} (${v.chassisCode}), ${v.year}` : 'Vehicle not found',
    description: v ? `${v.description} ${v.engine.code}, ${v.power.ps} PS, ${formatTransmission(v)}, ${v.drivetrain}.` : 'This vehicle is not in the Kuronami archive.',
    image: v?.image,
  });

  if (!v) return <NotFound />;

  const brand = getBrand(v.brand);
  const photos = [v.image, ...v.gallery];
  const related = relatedVehicles(v);
  const stories = articlesForVehicle(v.slug);
  const quick = [
    { jp: 'エンジン', en: 'Engine', value: v.engine.code, sub: `${formatDisplacement(v)}, ${aspirationShort(v)}` },
    { jp: '最高出力', en: 'Power', value: `${v.power.ps} PS`, sub: `at ${v.power.rpm} rpm${v.power.rating === 'gross' ? ' (gross)' : ''}` },
    { jp: '最大トルク', en: 'Torque', value: `${v.torque.nm} N·m`, sub: `at ${v.torque.rpm} rpm` },
    { jp: '変速機', en: 'Gearbox', value: formatTransmission(v), sub: v.transmission.name ?? engineLayoutShort(v) },
    { jp: '駆動方式', en: 'Drive', value: v.drivetrain, sub: v.drivetrainNote ?? `${v.engineLocation}-engine` },
  ];

  return (
    <article>
      <header className="shell pt-6 md:pt-10">
        <nav aria-label="Breadcrumb">
          <ol className="t-label flex flex-wrap items-center gap-2 text-meta">
            <li>
              <Link to="/inventory" viewTransition className="hover:text-ink">
                Inventory
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link to={`/inventory?brand=${brand.id}`} viewTransition className="hover:text-ink">
                {brand.name}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-ink-soft">
              {displayName(v)}
            </li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-6 border-t-2 border-ink pt-5 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <p className="t-label t-num flex flex-wrap items-center gap-x-3 gap-y-1 text-meta">
              <span className="text-ink">{archiveNo(v)}</span>
              <span aria-hidden>·</span>
              <span className="inline-flex items-center gap-2">
                <span aria-hidden className={`size-2 ${v.availability === 'archive' ? 'border border-ink-soft' : 'bg-vermilion'}`} />
                {availabilityLabel[v.availability]}
              </span>
            </p>
            <p className="mt-4 flex items-baseline gap-3">
              <span lang="ja" className="font-jp text-lg text-vermilion-deep">
                {brand.jp}
              </span>
              <span className="t-label text-ink-soft">{brand.name}</span>
            </p>
            <h1 className="t-display mt-2 text-[clamp(2.25rem,5vw,4.5rem)] leading-[0.98]">
              <Nb text={v.model} />
              {v.variant && <span className="block text-[0.5em] font-[640] leading-tight text-ink-soft [font-stretch:104%]"><Nb text={v.variant} /></span>}
            </h1>
            <p className="mt-4 text-lg text-ink-soft">
              <span className="t-num">{v.year}</span> <span aria-hidden className="text-line-strong">/</span> {v.generation}
            </p>
          </div>
          <div className="flex items-end lg:col-span-4 lg:justify-end">
            <div className="lg:text-right">
              <JpLabel jp="型式" en="Chassis code" />
              <p className="t-code mt-2 text-[clamp(3rem,7vw,5.5rem)] text-ink">{v.chassisCode}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Lead photograph */}
      <figure className="shell mt-8">
        <button
          type="button"
          onClick={() => lightbox.current?.open(0)}
          className="group relative block aspect-[4/3] w-full overflow-hidden bg-paper-deep sm:aspect-[16/9] xl:aspect-[2/1]"
          aria-label={`Enlarge photograph: ${getImage(v.image)?.alt ?? v.fullName}`}
        >
          <Photo id={v.image} priority sizes="(min-width: 1440px) 1344px, 100vw" className="zoom-media size-full" />
          <span className="t-label absolute bottom-3 right-3 inline-flex items-center gap-2 bg-paper px-3 py-2 text-ink">
            <Expand aria-hidden size={14} /> {photos.length} photographs
          </span>
        </button>
        <figcaption className="mt-3 flex flex-col gap-1 text-sm text-meta sm:flex-row sm:justify-between sm:gap-6">
          <span className="text-ink-soft">{getImage(v.image)?.caption}</span>
          <Credit id={v.image} className="shrink-0" />
        </figcaption>
      </figure>

      {/* Quick facts */}
      <div className="shell mt-10">
        <dl className="grid grid-cols-2 gap-px border-y border-ink bg-line sm:grid-cols-6 lg:grid-cols-5">
          {quick.map((q, i) => (
            <div
              key={q.en}
              className={`bg-paper px-4 py-4 ${
                i < 3 ? 'sm:col-span-2 lg:col-span-1' : i === 3 ? 'sm:col-span-3 lg:col-span-1' : 'col-span-2 sm:col-span-3 lg:col-span-1'
              }`}
            >
              <dt className="flex items-baseline gap-2">
                <span lang="ja" className="font-jp text-xs text-vermilion-deep">
                  {q.jp}
                </span>
                <span className="t-label text-meta">{q.en}</span>
              </dt>
              <dd className="mt-1.5">
                <span className="t-num block text-lg font-[680] leading-tight [font-stretch:104%]">{q.value}</span>
                <span className="mt-0.5 block text-sm text-meta">{q.sub}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Editorial + spec panel */}
      <div className="shell mt-14 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <p className="dropcap text-[1.1875rem] leading-relaxed md:text-xl">{v.description}</p>

          <section aria-labelledby="notes-title" className="mt-10">
            <h2 id="notes-title" className="flex items-baseline gap-3 border-b border-ink pb-2">
              <span lang="ja" className="font-jp text-sm text-vermilion-deep">
                注記
              </span>
              <span className="t-label">Editor's notes</span>
            </h2>
            <ol className="divide-y divide-line">
              {v.annotations.map((a, i) => (
                <li key={a} className="grid grid-cols-[2.5rem_1fr] py-3 text-[0.9375rem] leading-snug">
                  <span className="t-code text-sm text-vermilion-deep">{String(i + 1).padStart(2, '0')}</span>
                  <span>{a}</span>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="history-title" className="mt-12">
            <h2 id="history-title" className="t-display text-[clamp(1.6rem,2.6vw,2.25rem)]">
              History <span lang="ja" className="ml-2 font-jp text-base font-normal text-meta">歴史</span>
            </h2>
            <div className="mt-5 space-y-5 text-[1.0625rem] leading-[1.7] text-ink-soft">
              {v.history.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </section>

          <section aria-labelledby="generation-title" className="mt-12 border border-line bg-white p-5 sm:p-6">
            <h2 id="generation-title" className="flex items-baseline justify-between gap-4">
              <span className="t-label">Generation</span>
              <span lang="ja" className="font-jp text-sm text-meta">
                世代
              </span>
            </h2>
            <p className="t-display mt-3 text-xl">{v.generation}</p>
            <p className="mt-1 t-num text-sm text-meta">Built {v.productionYears}</p>
            <p className="mt-4 leading-relaxed text-ink-soft">{v.generationNotes}</p>
          </section>
        </div>

        <aside className="lg:col-span-5" aria-label="Specification and actions">
          <div className="border border-ink bg-white p-5 sm:p-6 lg:sticky lg:top-24">
            <div className="flex items-baseline justify-between">
              <JpLabel jp="諸元" en="Specification" />
              <span className="t-code text-lg text-vermilion-deep">{v.chassisCode}</span>
            </div>
            <SpecTable vehicle={v} className="mt-3" />
            <p className="mt-4 text-sm text-meta">{availabilityNote[v.availability]}</p>
            <div className="mt-5 grid gap-3">
              <Link to={`/contact?vehicle=${v.slug}`} viewTransition className="btn btn-primary w-full">
                Inquire about this {v.model}
                <ArrowRight aria-hidden size={16} className="arrow" />
              </Link>
              <CompareToggle vehicle={v} variant="full" />
            </div>
          </div>
        </aside>
      </div>

      {/* Performance + full specification */}
      <section aria-labelledby="spec-title" className="shell mt-24">
        <SectionHead id="spec-title" jp="主要諸元" jpGloss="Technical data" title="Specification and performance" meta="Catalogue figures" />
        <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:gap-10">
          <SpecTable vehicle={v} mode="full" className="lg:col-span-8" />
          <div className="lg:col-span-4">
            <h3 className="t-label mb-4 text-meta">Against the archive</h3>
            <PerformanceMeters vehicle={v} />
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section aria-labelledby="gallery-title" className="shell mt-24">
        <SectionHead id="gallery-title" jp="写真" jpGloss="Gallery" title="Photographs" meta={`${photos.length} images`} />
        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {v.gallery.map((id, i) => (
            <li key={id}>
              <figure>
                <button
                  type="button"
                  onClick={() => lightbox.current?.open(i + 1)}
                  className="group relative block aspect-[3/2] w-full overflow-hidden bg-paper-deep"
                  aria-label={`Enlarge photograph: ${getImage(id)?.alt ?? ''}`}
                >
                  <Photo id={id} sizes="(min-width: 768px) 45vw, 100vw" className="zoom-media size-full" />
                </button>
                <figcaption className="mt-3 text-sm">
                  <span className="text-ink-soft">{getImage(id)?.caption}</span>
                  <Credit id={id} className="mt-1 block text-xs text-meta" />
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-sm text-meta">
          Photographs show representative examples of this model from Wikimedia Commons, not a specific car offered for
          sale. See <Link to="/credits" viewTransition className="underline decoration-line-strong underline-offset-4 hover:text-ink">photo credits</Link> for licences.
        </p>
      </section>

      {/* Collections + journal */}
      <section aria-label="Collections and stories" className="shell mt-24 grid gap-12 lg:grid-cols-2">
        <div>
          <h2 className="flex items-baseline gap-3 border-b-2 border-ink pb-3">
            <span lang="ja" className="font-jp text-sm text-vermilion-deep">
              収録
            </span>
            <span className="t-display text-2xl">In these collections</span>
          </h2>
          <ul>
            {v.collections.map((id) => {
              const c = getCollection(id);
              return (
                <li key={id} className="border-b border-line">
                  <Link to={`/inventory?collection=${id}`} viewTransition className="group flex items-center justify-between gap-4 py-4">
                    <span>
                      <span className="flex items-baseline gap-3">
                        <span className="text-lg font-[680] [font-stretch:104%] group-hover:text-vermilion-deep">{c.title}</span>
                        <span lang="ja" className="font-jp text-sm text-meta">
                          {c.jp}
                        </span>
                      </span>
                      <span className="t-label mt-1 block text-meta">{c.category}</span>
                    </span>
                    <span className="t-label t-num flex items-center gap-2 text-meta">
                      {vehiclesInCollection(id).length} cars <ArrowRight aria-hidden size={15} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <h2 className="flex items-baseline gap-3 border-b-2 border-ink pb-3">
            <span lang="ja" className="font-jp text-sm text-vermilion-deep">
              読み物
            </span>
            <span className="t-display text-2xl">In the journal</span>
          </h2>
          {stories.length ? (
            <ul>
              {stories.map((a) => (
                <li key={a.slug} className="border-b border-line">
                  <Link to={`/journal/${a.slug}`} viewTransition className="group block py-4">
                    <span className="t-label flex gap-3 text-meta">
                      <span className="text-vermilion-deep">{a.category}</span>
                      <time dateTime={a.date}>{formatDate(a.date)}</time>
                    </span>
                    <span className="mt-1 block text-lg font-[640] leading-snug group-hover:text-vermilion-deep">{a.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-ink-soft">
              No journal story features this car yet.{' '}
              <Link to="/journal" viewTransition className="underline decoration-line-strong underline-offset-4 hover:text-vermilion-deep">
                Browse the journal
              </Link>
              .
            </p>
          )}
        </div>
      </section>

      {/* Related */}
      <section aria-labelledby="related-title" className="shell mt-24">
        <SectionHead id="related-title" jp="関連" jpGloss="Related" title="You may also look at" action={{ to: '/inventory', label: 'Full inventory' }} />
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {related.map((r) => (
            <li key={r.slug}>
              <VehicleCard vehicle={r} />
            </li>
          ))}
        </ul>
      </section>

      <InquiryCta
        title={`Interested in the ${v.model}?`}
        body={`Open an inquiry with the ${v.fullName} already selected. The form is a working demo: it validates your details and prepares a summary, but nothing is sent from this portfolio site.`}
        vehicleSlug={v.slug}
      />

      <Lightbox ref={lightbox} ids={photos} title={v.fullName} />
    </article>
  );
}
