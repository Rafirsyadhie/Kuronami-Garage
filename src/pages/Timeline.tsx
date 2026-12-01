import { Link } from 'react-router';
import { useDocumentMeta } from '../lib/meta';
import { displayName, getBrand, vehicles } from '../lib/data';
import { SectionHead } from '../components/ui/SectionHead';
import { TimelineChart } from '../components/charts/TimelineChart';

const byDecade = Object.entries(
  [...vehicles]
    .sort((a, b) => a.year - b.year || a.archiveNo - b.archiveNo)
    .reduce<Record<string, typeof vehicles>>((acc, v) => {
      const d = `${Math.floor(v.year / 10) * 10}s`;
      (acc[d] ??= []).push(v);
      return acc;
    }, {}),
);

export default function Timeline() {
  const first = Math.min(...vehicles.map((v) => v.year));
  useDocumentMeta({
    title: 'Timeline',
    description: `Every car in the Kuronami archive on one time axis, from ${first} to today, one lane per maker, with the years of the 280 PS agreement marked.`,
  });

  return (
    <div className="shell pt-10 md:pt-14">
      <SectionHead as="h1" kicker="Timeline" title="Six decades on one line" meta={`${first} to today`} />
      <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-soft">
        Each row is a maker. The dot is the model year of the car in our archive; the thin track behind it is how long that
        generation was built. Point at a car, or tab through them, to see it below.
      </p>

      <div className="mt-8">
        <TimelineChart />
      </div>

      <section aria-labelledby="by-decade" className="mt-section">
        <h2 id="by-decade" className="t-display border-b-2 border-ink pb-3 text-2xl">
          By decade
        </h2>
        <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {byDecade.map(([decade, list]) => (
            <div key={decade} className="mt-6 min-w-0">
              <h3 className="t-code text-xl text-vermilion-deep">{decade}</h3>
              <ul className="mt-2 border-t border-line">
                {list.map((v) => (
                  <li key={v.slug} className="border-b border-line">
                    <Link to={`/inventory/${v.slug}`} viewTransition className="group flex items-baseline justify-between gap-3 py-2.5">
                      <span className="min-w-0 truncate group-hover:text-vermilion-deep">
                        <span className="t-num text-meta">{v.year}</span> {getBrand(v.brand).name} {displayName(v)}
                      </span>
                      <span className="t-code shrink-0 text-sm text-vermilion-deep">{v.chassisCode}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
