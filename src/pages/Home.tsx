import { useDocumentMeta } from '../lib/meta';
import { CoverHero } from '../components/home/CoverHero';
import { CoverStory } from '../components/home/CoverStory';
import { CollectionsIndex } from '../components/home/CollectionsIndex';
import { BrandDirectory } from '../components/home/BrandDirectory';
import { CuratedInventory } from '../components/home/CuratedInventory';
import { JournalPreview } from '../components/home/JournalPreview';
import { CarOfTheMonth } from '../components/home/CarOfTheMonth';
import { InquiryCta } from '../components/home/InquiryCta';

export default function Home() {
  useDocumentMeta({
    description:
      'Kuronami Garage is a curated archive of Japanese performance cars, from the Hakosuka GT-R to the GR Yaris, presented as a showroom and a 1990s-style automotive magazine.',
  });
  return (
    <>
      <CoverHero />
      <CoverStory />
      <CollectionsIndex />
      <BrandDirectory />
      <CuratedInventory />
      <JournalPreview />
      <CarOfTheMonth />
      <InquiryCta />
    </>
  );
}
