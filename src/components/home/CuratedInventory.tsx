import { activeBrands, coverVehicle, monthVehicle, vehicles } from '../../lib/data';
import type { Vehicle } from '../../types';
import { SectionHead } from '../ui/SectionHead';
import { VehicleCard } from '../vehicle/VehicleCard';

/** One car per maker that is currently on the floor, skipping the featured cars. */
function pickFloor(limit = 6): Vehicle[] {
  const skip = new Set([coverVehicle.slug, monthVehicle.slug]);
  const out: Vehicle[] = [];
  for (const b of activeBrands) {
    const v = vehicles.find((x) => x.brand === b.id && x.availability === 'on-floor' && !skip.has(x.slug));
    if (v) out.push(v);
    if (out.length === limit) break;
  }
  return out;
}

export function CuratedInventory() {
  const picks = pickFloor();
  return (
    <section aria-labelledby="floor-title" className="shell mt-24 md:mt-32">
      <SectionHead
        id="floor-title"
        jp="在庫"
        jpGloss="Inventory"
        title="On the floor this month"
        meta={`${picks.length} of ${vehicles.length} vehicles`}
        action={{ to: '/inventory', label: 'Full inventory' }}
      />
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {picks.map((v) => (
          <li key={v.slug} className="reveal">
            <VehicleCard vehicle={v} />
          </li>
        ))}
      </ul>
    </section>
  );
}
