import { Link } from 'react-router';
import type { Vehicle } from '../../types';
import { archiveNo, availabilityLabel, displayName, formatTransmission, getBrand, litres } from '../../lib/data';
import { Photo } from '../ui/Photo';
import { Nb } from '../ui/Nb';
import { CompareToggle } from './CompareToggle';

/** Compact catalogue line for the list view. */
export function VehicleRow({ vehicle: v }: { vehicle: Vehicle }) {
  const brand = getBrand(v.brand);
  return (
    <article className="group relative grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-3 border-b border-line bg-white px-3 py-3 transition-colors duration-150 hover:bg-paper/60 sm:grid-cols-[8.5rem_1fr] lg:grid-cols-[8.5rem_minmax(0,1.7fr)_minmax(0,2.4fr)_auto] lg:items-center lg:gap-x-6 lg:px-4">
      <div className="row-span-2 aspect-[4/3] overflow-hidden bg-paper-deep lg:row-span-1">
        <Photo id={v.image} sizes="140px" className="zoom-media size-full" />
      </div>

      <div className="min-w-0">
        <p className="t-label t-num flex flex-wrap gap-x-2 text-meta">
          <span>{archiveNo(v)}</span>
          <span aria-hidden>·</span>
          <span>{brand.name}</span>
          <span aria-hidden>·</span>
          <span>{v.year}</span>
        </p>
        <h3 className="mt-1 text-[1.0625rem] font-[680] leading-tight [font-stretch:104%] sm:text-lg">
          <Link
            to={`/inventory/${v.slug}`}
            viewTransition
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-[-2px] focus-visible:after:outline-vermilion-deep"
          >
            <Nb text={displayName(v)} />
          </Link>
        </h3>
        <p className="t-code mt-1 text-base text-vermilion-deep">{v.chassisCode}</p>
      </div>

      <dl className="col-start-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[0.8125rem] sm:grid-cols-4 lg:col-start-3 lg:row-start-1">
        <div>
          <dt className="t-label text-meta">Engine</dt>
          <dd className="t-num">
            {v.engine.code} <span className="whitespace-nowrap text-meta">{litres(v.engine.displacementCc)} L</span>
          </dd>
        </div>
        <div>
          <dt className="t-label text-meta">Power</dt>
          <dd className="t-num">
            {v.power.ps} PS{v.power.rating === 'gross' ? ' (gross)' : ''}
          </dd>
        </div>
        <div>
          <dt className="t-label text-meta">Torque</dt>
          <dd className="t-num">{v.torque.nm} N·m</dd>
        </div>
        <div>
          <dt className="t-label text-meta">Drivetrain</dt>
          <dd className="t-num">
            {v.drivetrain}, {formatTransmission(v)}
          </dd>
        </div>
      </dl>

      <div className="col-span-2 flex items-center justify-between gap-4 border-t border-line pt-2 lg:col-span-1 lg:col-start-4 lg:row-start-1 lg:flex-col lg:items-end lg:border-0 lg:pt-0">
        <span className="t-label text-meta">{availabilityLabel[v.availability]}</span>
        <CompareToggle vehicle={v} />
      </div>
    </article>
  );
}
