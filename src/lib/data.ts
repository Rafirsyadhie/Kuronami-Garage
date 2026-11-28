import vehiclesJson from '../data/vehicles.json';
import collectionsJson from '../data/collections.json';
import brandsJson from '../data/brands.json';
import imagesJson from '../data/images.json';
import siteJson from '../data/site.json';
import type { Brand, BrandId, Collection, CollectionId, ImageAsset, Vehicle } from '../types';

/*
  Single source of truth for vehicles, collections, brands and photographs.
  Everything derived (counts, eras, rankings, unit conversions) is computed
  here so no component duplicates vehicle facts.
*/

export const vehicles = vehiclesJson as Vehicle[];
export const collections = collectionsJson as Collection[];
export const brands = brandsJson as Brand[];
export const images = imagesJson as Record<string, ImageAsset>;
export const site = siteJson;

const bySlug = new Map(vehicles.map((v) => [v.slug, v]));
const brandById = new Map(brands.map((b) => [b.id, b]));
const collectionById = new Map(collections.map((c) => [c.id, c]));

export const getVehicle = (slug: string | undefined) => (slug ? bySlug.get(slug) : undefined);
export const getBrand = (id: BrandId) => brandById.get(id)!;
export const getCollection = (id: CollectionId) => collectionById.get(id)!;
export const getImage = (id: string) => {
  const img = images[id];
  if (!img && import.meta.env.DEV) console.warn(`Unknown image id: ${id}`);
  return img;
};

export const vehiclesByBrand = (id: BrandId) => vehicles.filter((v) => v.brand === id);
export const vehiclesInCollection = (id: CollectionId) => vehicles.filter((v) => v.collections.includes(id));

/** Brands that actually have vehicles in the dataset, in directory order. */
export const activeBrands = brands.filter((b) => vehiclesByBrand(b.id).length > 0);

export const coverVehicle = vehicles.find((v) => v.feature === 'cover') ?? vehicles[0];
export const monthVehicle = vehicles.find((v) => v.feature === 'month') ?? vehicles[1];

/* ---------- Formatting ---------- */

const nf = new Intl.NumberFormat('en-GB');
export const num = (n: number) => nf.format(n);

export const archiveNo = (v: Vehicle) => `No. ${String(v.archiveNo).padStart(3, '0')}`;
export const displayName = (v: Vehicle) => (v.variant ? `${v.model} ${v.variant}` : v.model);

export const kw = (ps: number) => Math.round(ps * 0.73549875);
export const kgfm = (nm: number) => (nm / 9.80665).toFixed(1);
export const litres = (cc: number) => (cc / 1000).toFixed(1);

export const formatPower = (v: Vehicle) => `${v.power.ps} PS`;
export const formatPowerFull = (v: Vehicle) =>
  `${v.power.ps} PS (${kw(v.power.ps)} kW) at ${v.power.rpm} rpm${v.power.rating === 'gross' ? ', gross' : ''}`;
export const formatTorque = (v: Vehicle) => `${v.torque.nm} N·m`;
export const formatTorqueFull = (v: Vehicle) =>
  `${v.torque.nm} N·m (${kgfm(v.torque.nm)} kgf·m) at ${v.torque.rpm} rpm${v.torque.rating === 'gross' ? ', gross' : ''}`;
export const formatDisplacement = (v: Vehicle) => `${num(v.engine.displacementCc)} cc`;
export const formatTransmission = (v: Vehicle) => {
  const t = v.transmission;
  const label = t.type === 'Manual' ? 'manual' : t.type === 'Automatic' ? 'automatic' : t.type.toLowerCase();
  return `${t.gears}-speed ${label}`;
};
/** Lower-case only the first letter, keeping names like V6, Wankel or Boosterjet intact. */
const lowerFirst = (s: string) => (/^V\d/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
export const engineLayoutShort = (v: Vehicle) => lowerFirst(v.engine.layout.split(',')[0]);
export const aspirationShort = (v: Vehicle) => lowerFirst(v.engine.aspiration.split(',')[0]);
/** e.g. "C30A, V6 naturally aspirated" */
export const engineSummary = (v: Vehicle) => `${v.engine.code}, ${engineLayoutShort(v)} ${aspirationShort(v)}`;
export const specificOutput = (v: Vehicle) => Math.round(v.power.ps / (v.engine.displacementCc / 1000));

/* ---------- Eras ---------- */

export const eraOf = (year: number) => `${Math.floor(year / 10) * 10}s`;
export const eras = [...new Set(vehicles.map((v) => eraOf(v.year)))].sort();

/* ---------- Rankings used on detail pages ---------- */

const powerRank = [...vehicles].sort((a, b) => b.power.ps - a.power.ps);
export const powerRankOf = (v: Vehicle) => powerRank.findIndex((x) => x.slug === v.slug) + 1;
export const maxPower = powerRank[0].power.ps;
export const maxTorque = Math.max(...vehicles.map((v) => v.torque.nm));

/* ---------- Related ---------- */

export function relatedVehicles(v: Vehicle, limit = 3): Vehicle[] {
  const score = (o: Vehicle) =>
    o.collections.filter((c) => v.collections.includes(c)).length * 2 +
    (o.brand === v.brand ? 1.5 : 0) +
    (eraOf(o.year) === eraOf(v.year) ? 1 : 0);
  return vehicles
    .filter((o) => o.slug !== v.slug)
    .map((o) => ({ o, s: score(o) }))
    .sort((a, b) => b.s - a.s || a.o.archiveNo - b.o.archiveNo)
    .slice(0, limit)
    .map((x) => x.o);
}

export const availabilityLabel: Record<Vehicle['availability'], string> = {
  'on-floor': 'On the floor',
  arriving: 'Arriving soon',
  archive: 'Archive reference',
};

export const availabilityNote: Record<Vehicle['availability'], string> = {
  'on-floor': 'On display in the showroom (demo listing).',
  arriving: 'Expected in the showroom (demo listing).',
  archive: 'Documented for reference only; not offered (demo listing).',
};
