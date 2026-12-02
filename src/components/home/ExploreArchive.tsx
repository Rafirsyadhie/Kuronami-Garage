import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { vehicles } from '../../lib/data';
import { SectionHead } from '../ui/SectionHead';

const first = Math.min(...vehicles.map((v) => v.year));
const at280 = vehicles.filter((v) => v.power.ps === 280).length;

/** Code BNR32 split into its decoded parts, as a miniature of the decoder. */
function CodeMark() {
  return (
    <span aria-hidden className="flex items-end gap-1.5">
      {['B', 'N', 'R', '32'].map((part, i) => (
        <span key={part} className={`t-code border-b-[3px] px-0.5 text-[2.75rem] leading-none ${i === 0 ? 'border-vermilion text-vermilion-deep' : 'border-ink'}`}>
          {part}
        </span>
      ))}
    </span>
  );
}

/** A few lanes of dots, as a miniature of the timeline. */
function TimelineMark() {
  const lanes = [
    [8, 46, 62, 66, 88],
    [6, 30, 52, 94],
    [44, 56, 64, 92],
  ];
  return (
    <svg aria-hidden viewBox="0 0 100 36" className="h-11 w-full max-w-[13rem]" preserveAspectRatio="none">
      <rect x="40" y="0" width="26" height="36" fill="#e6e0d3" />
      {lanes.map((dots, row) => (
        <g key={row}>
          <line x1="0" x2="100" y1={6 + row * 12} y2={6 + row * 12} stroke="#c4bfb4" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
          {dots.map((x, i) => (
            <circle key={i} cx={x} cy={6 + row * 12} r="2.2" fill={row === 1 && i === 2 ? '#c83b32' : '#252525'} />
          ))}
        </g>
      ))}
    </svg>
  );
}

const cards = [
  {
    to: '/timeline',
    kicker: 'Timeline',
    title: 'Six decades on one line',
    body: `Every car from ${first} to today, one lane per maker, with the 280 PS years marked.`,
    mark: <TimelineMark />,
  },
  {
    to: '/numbers',
    kicker: 'Data',
    title: 'The archive in numbers',
    body: 'Power against year, torque and PS per litre: see where the 280 PS agreement shows up.',
    mark: (
      <span aria-hidden className="flex items-baseline gap-2">
        <span className="text-[2.75rem] font-[780] leading-none [font-stretch:112%]">{at280}</span>
        <span className="t-label text-meta">cars at exactly 280 PS</span>
      </span>
    ),
  },
  {
    to: '/decoder',
    kicker: 'Decoder',
    title: 'What does BNR32 mean?',
    body: 'Type any chassis code from the archive and see what every letter and number stands for.',
    mark: <CodeMark />,
  },
];

/** Homepage entry points to the timeline, the charts and the decoder. */
export function ExploreArchive() {
  return (
    <section aria-labelledby="explore-title" className="shell mt-section">
      <SectionHead id="explore-title" kicker="Explore" title="Other ways into the archive" />
      <ul className="mt-8 grid gap-px border border-line bg-line md:grid-cols-3">
        {cards.map((c) => (
          <li key={c.to} className="bg-paper">
            <Link to={c.to} viewTransition className="group flex h-full flex-col p-5 transition-colors duration-200 hover:bg-white sm:p-6">
              <span className="flex h-14 items-end">{c.mark}</span>
              <span className="t-label mt-6 text-meta">{c.kicker}</span>
              <span className="mt-1.5 text-[1.375rem] font-[700] leading-tight [font-stretch:104%] group-hover:text-vermilion-deep">{c.title}</span>
              <span className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{c.body}</span>
              <span className="link-rule mt-auto self-start pt-5">
                Open <ArrowRight aria-hidden size={15} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
