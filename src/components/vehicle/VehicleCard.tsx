import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import type { Vehicle } from '../../types';
import { archiveNo, availabilityLabel, displayName, getBrand, getCollection, litres } from '../../lib/data';
import { Photo } from '../ui/Photo';
import { Nb } from '../ui/Nb';
import { CompareToggle } from './CompareToggle';

const shortTransmission: Record<Vehicle['transmission']['type'], string> = {
  Manual: 'manual',
  Automatic: 'auto',
  'Dual-clutch': 'DCT',
  'Automated manual': 'AMT',
};

interface VehicleCardProps {
  vehicle: Vehicle;
  sizes?: string;
  headingLevel?: 'h2' | 'h3';
  priority?: boolean;
}

/**
 * Catalogue entry for the grid view. The whole card is clickable through a
 * stretched title link; the compare toggle sits above it as its own control.
 */
export function VehicleCard({ vehicle: v, sizes = '(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 92vw', headingLevel: H = 'h3', priority }: VehicleCardProps) {
  const brand = getBrand(v.brand);
  const collection = getCollection(v.collections[0]);
  return (
    <article className="group relative flex h-full flex-col border border-line bg-white transition-colors duration-200 hover:border-ink focus-within:border-ink">
      <div className="relative aspect-[4/3] overflow-hidden bg-paper-deep">
        <Photo id={v.image} sizes={sizes} priority={priority} className="zoom-media size-full" />
        <span className="t-label t-num absolute left-0 top-0 bg-paper px-2.5 py-1.5 text-ink">{archiveNo(v)}</span>
      </div>

      <div className="flex flex-1 flex-col px-4 pb-3 pt-4 sm:px-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="t-label flex gap-2 text-meta">
              <span>{brand.name}</span>
              <span aria-hidden>·</span>
              <span className="t-num">{v.year}</span>
            </p>
            <H className="mt-1.5 text-[1.3125rem] font-[680] leading-tight tracking-[-0.01em] [font-stretch:104%]">
              <Link
                to={`/inventory/${v.slug}`}
                viewTransition
                className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-vermilion-deep"
              >
                <Nb text={displayName(v)} />
              </Link>
            </H>
          </div>
          <p className="t-code shrink-0 pt-1 text-[1.375rem] text-vermilion-deep" aria-label={`Chassis code ${v.chassisCode}`}>
            {v.chassisCode}
          </p>
        </div>

        <dl className="mt-4 grid grid-cols-3 border-y border-line text-[0.875rem]">
          <div className="py-2.5 pr-2">
            <dt className="t-label text-meta">Engine</dt>
            <dd className="t-num mt-0.5 font-[560]">
              {v.engine.code}
              <span className="block text-[0.8125rem] font-normal text-meta">{litres(v.engine.displacementCc)} L</span>
            </dd>
          </div>
          <div className="border-l border-line px-3 py-2.5">
            <dt className="t-label text-meta">Power</dt>
            <dd className="t-num mt-0.5 font-[560]">
              {v.power.ps} PS
              <span className="block text-[0.8125rem] font-normal text-meta">{v.power.rating === 'gross' ? 'gross' : `${v.torque.nm} N·m`}</span>
            </dd>
          </div>
          <div className="border-l border-line py-2.5 pl-3">
            <dt className="t-label text-meta">Drive</dt>
            <dd className="t-num mt-0.5 font-[560]">
              {v.drivetrain}
              <span className="block text-[0.8125rem] font-normal text-meta">
                {v.transmission.gears}-sp {shortTransmission[v.transmission.type]}
              </span>
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <p className="t-label truncate text-meta">
            <span className="text-ink-soft">{collection.title}</span>
            <span className="sr-only">. {availabilityLabel[v.availability]}</span>
          </p>
          <div className="flex items-center gap-3">
            <CompareToggle vehicle={v} />
            <ArrowUpRight
              aria-hidden
              size={18}
              strokeWidth={1.6}
              className="text-meta transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
            />
          </div>
        </div>
      </div>
    </article>
  );
}
