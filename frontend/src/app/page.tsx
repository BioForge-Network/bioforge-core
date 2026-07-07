import { Hero } from '@/components/Hero';
import { StatsBar } from '@/components/StatsBar';
import { HowItWorks } from '@/components/HowItWorks';
import { FeaturedModels } from '@/components/FeaturedModels';

export default function HomePage() {
  return (
    <>
      <Hero />
      <StatsBar />
      <HowItWorks />
      <FeaturedModels />
    </>
  );
}
