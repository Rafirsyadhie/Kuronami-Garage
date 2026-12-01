import { Link } from 'react-router';
import { useDocumentMeta } from '../lib/meta';
import { displayName, getBrand, maxPower, specificOutput, vehicles } from '../lib/data';
import { SectionHead } from '../components/ui/SectionHead';
import { AgreementChart, AGREEMENT } from '../components/charts/AgreementChart';
import { PowerScatter } from '../components/charts/PowerScatter';

const most = (score: (v: (typeof vehicles)[number]) => number) => [...vehicles].sort((a, b) => score(b) - score(a))[0];
const name = (v: (typeof vehicles)[number]) => `${getBrand(v.brand).name} ${displayName(v)}`;

export default function Numbers() {
  useDocumentMeta({
    title: 'The archive in numbers',
    description: 'Catalogue power, torque and specific output for every car in the Kuronami archive, and how the 280 PS agreement shows up in the data.',
  });

  const strongest = most((v) => v.power.ps);
  const hardest = most(specificOutput);
  const ceiling = vehicles.filter((v) => v.power.ps === AGREEMENT.ceiling).length;
  const stats = [
    { label: 'Cars rated exactly 280 PS', value: String(ceiling), note: `of ${vehicles.length} in the archive` },
    { label: 'Most powerful', value: `${maxPower} PS`, note: name(strongest), to: `/inventory/${strongest.slug}` },
    { label: 'Most PS per litre', value: `${specificOutput(hardest)}`, note: name(hardest), to: `/inventory/${hardest.slug}` },
  ];

  return (
    <div className="shell pt-10 md:pt-14">
      <SectionHead as="h1" kicker="Data" title="The archive in numbers" meta="Catalogue figures" />
      <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-soft">
        Every figure here comes from the same catalogue specifications as the inventory. Point at a dot for the car, follow it
        to the car&rsquo;s page, or open the table under each chart.
      </p>

      <dl className="mt-8 grid gap-px border-y border-ink bg-line sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="bg-paper px-4 py-5">
            <dt className="t-label text-meta">{s.label}</dt>
            <dd className="mt-2">
              <span className="block text-[2.5rem] font-[760] leading-none [font-stretch:110%]">{s.value}</span>
              {s.to ? (
                <Link to={s.to} viewTransition className="mt-1.5 block text-sm text-ink-soft underline decoration-line-strong underline-offset-4 hover:text-vermilion-deep">
                  {s.note}
                </Link>
              ) : (
                <span className="mt-1.5 block text-sm text-meta">{s.note}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="agreement-title" className="mt-section">
        <SectionHead
          id="agreement-title"
          kicker="1989 to 2004"
          title="The 280 PS line"
          action={{ to: '/journal/the-280-ps-gentlemens-agreement', label: 'Read the story' }}
        />
        <div className="mt-8">
          <AgreementChart />
        </div>
      </section>

      <section aria-labelledby="power-title" className="mt-section">
        <SectionHead id="power-title" kicker="Power" title="Power, torque and efficiency" />
        <div className="mt-8">
          <PowerScatter />
        </div>
      </section>
    </div>
  );
}
