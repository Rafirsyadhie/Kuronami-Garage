export type BrandId =
  | 'nissan'
  | 'toyota'
  | 'honda'
  | 'mazda'
  | 'mitsubishi'
  | 'subaru'
  | 'suzuki'
  | 'lexus';

export type CollectionId = 'golden-era' | 'rare-forms' | 'timeless-machines' | 'new-blood' | 'street-legends';

export type TransmissionType = 'Manual' | 'Automatic' | 'Dual-clutch' | 'Automated manual';
export type Drivetrain = 'RWD' | 'FWD' | 'AWD';
export type Availability = 'on-floor' | 'arriving' | 'archive';

/** Catalogue power/torque figures as published for the stated model year. */
export interface PowerFigure {
  /** Metric horsepower (PS), the unit used in Japanese catalogues. */
  ps: number;
  rpm: string;
  /** Pre-1985 Japanese catalogues quoted gross figures. */
  rating: 'net' | 'gross';
}

export interface TorqueFigure {
  nm: number;
  rpm: string;
  rating: 'net' | 'gross';
}

export interface Vehicle {
  id: string;
  archiveNo: number;
  slug: string;
  brand: BrandId;
  model: string;
  variant: string;
  fullName: string;
  year: number;
  productionYears: string;
  generation: string;
  chassisCode: string;
  engine: {
    code: string;
    layout: string;
    aspiration: string;
    displacementCc: number;
  };
  power: PowerFigure;
  torque: TorqueFigure;
  transmission: { type: TransmissionType; gears: number; name?: string };
  drivetrain: Drivetrain;
  drivetrainNote?: string;
  engineLocation: 'Front' | 'Mid';
  bodyStyle: string;
  fuel: string;
  market: string;
  description: string;
  history: string[];
  generationNotes: string;
  annotations: string[];
  specifications: { label: string; value: string }[];
  collections: CollectionId[];
  image: string;
  gallery: string[];
  feature?: 'cover' | 'month';
  availability: Availability;
}

export interface Collection {
  id: CollectionId;
  title: string;
  category: string;
  jp: string;
  jpReading: string;
  jpMeaning: string;
  intro: string;
  body: string;
  image: string;
}

export interface Brand {
  id: BrandId;
  name: string;
  jp: string;
  founded: number;
  foundedNote: string;
  headquarters: string;
  note: string;
}

export type ArticleBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'quote'; text: string; cite?: string }
  | { type: 'list'; items: string[] }
  | { type: 'figure'; image: string }
  /** An interactive chart; `chart` names one from src/components/charts. */
  | { type: 'chart'; chart: '280ps' };

export type ArticleCategory = 'History' | 'Culture' | 'Technical' | 'Motorsport' | 'Profile';

export interface Article {
  slug: string;
  title: string;
  dek: string;
  category: ArticleCategory;
  date: string;
  author: string;
  cover: string;
  featured?: boolean;
  relatedVehicles: string[];
  blocks: ArticleBlock[];
}

export interface ImageAsset {
  id: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  widths: number[];
  color: string;
  /** Tiny blurred WebP data URI shown while the photo loads (scripts/images/lqip.mjs). */
  lqip?: string;
  focus?: string;
  credit: {
    title: string;
    author: string;
    license: string;
    licenseUrl: string;
    sourceUrl: string;
  };
}

export interface SiteIssue {
  number: number;
  month: string;
  year: number;
}
