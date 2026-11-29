import type { Article, Vehicle } from '../types';
import { formatTransmission, getBrand, site } from './data';
import { ogImagePath, siteUrl } from './meta';

/*
  schema.org structured data. Vehicles are described as Car without an Offer:
  the listings are illustrative, so no price or availability is claimed.
*/

const organization = () => ({
  '@type': 'Organization',
  '@id': `${siteUrl}/#organization`,
  name: site.name,
  url: `${siteUrl}/`,
  logo: `${siteUrl}/favicon.svg`,
});

const breadcrumbs = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${siteUrl}${path}` })),
});

export const homeJsonLd = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    organization(),
    { '@type': 'WebSite', '@id': `${siteUrl}/#website`, name: site.name, url: `${siteUrl}/`, publisher: { '@id': `${siteUrl}/#organization` } },
  ],
});

export const vehicleJsonLd = (v: Vehicle, inventoryLabel: string) => {
  const brand = getBrand(v.brand);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Car',
        name: `${v.fullName} (${v.chassisCode})`,
        description: v.description,
        url: `${siteUrl}/inventory/${v.slug}`,
        image: `${siteUrl}${ogImagePath(v.image)}`,
        brand: { '@type': 'Brand', name: brand.name },
        manufacturer: { '@type': 'Organization', name: brand.name },
        model: v.model,
        vehicleModelDate: String(v.year),
        bodyType: v.bodyStyle,
        vehicleTransmission: formatTransmission(v),
        driveWheelConfiguration: v.drivetrain,
        fuelType: v.fuel,
        vehicleEngine: {
          '@type': 'EngineSpecification',
          name: v.engine.code,
          engineDisplacement: { '@type': 'QuantitativeValue', value: v.engine.displacementCc, unitCode: 'CMQ' },
          enginePower: { '@type': 'QuantitativeValue', value: v.power.ps, unitText: 'PS' },
          torque: { '@type': 'QuantitativeValue', value: v.torque.nm, unitCode: 'NU' },
        },
      },
      breadcrumbs([
        [inventoryLabel, '/inventory'],
        [brand.name, `/inventory?brand=${brand.id}`],
        [v.fullName, `/inventory/${v.slug}`],
      ]),
    ],
  };
};

export const articleJsonLd = (a: Article, journalLabel: string) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      headline: a.title,
      description: a.dek,
      datePublished: a.date,
      image: `${siteUrl}${ogImagePath(a.cover)}`,
      url: `${siteUrl}/journal/${a.slug}`,
      author: { '@type': 'Organization', name: a.author },
      publisher: organization(),
      mainEntityOfPage: `${siteUrl}/journal/${a.slug}`,
    },
    breadcrumbs([
      [journalLabel, '/journal'],
      [a.title, `/journal/${a.slug}`],
    ]),
  ],
});
