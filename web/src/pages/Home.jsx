import { useRef } from 'react';
import Seo from '../components/Seo.jsx';
import HomeHero from '../components/home/HomeHero.jsx';
import SearchBlock from '../components/home/SearchBlock.jsx';
import {
  BrandMarquee, ContactCta, FeaturedRail, HallRail, OffersStrip, Teasers, WhySection
} from '../components/home/HomeSections.jsx';
import { useBrands, useCars, useStats } from '../api/hooks.js';
import { useReveal } from '../lib/useReveal.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/** Home (PART 9): sections a–i in order. */
export default function Home() {
  const { t } = useI18n();
  const ref = useRef(null);
  const carsQ = useCars();
  const soldQ = useCars({ status: 'sold' });
  const { data: brands } = useBrands();
  const { data: stats } = useStats();

  useReveal(ref, [Boolean(carsQ.data), Boolean(soldQ.data), Boolean(brands)]);

  return (
    <div ref={ref}>
      <Seo title={t('meta.home.title')} description={t('meta.home.description')} raw path="/" />
      <HomeHero />
      <div className="relative z-content bg-bg">
        <SearchBlock cars={carsQ.data} brands={brands} />
        <OffersStrip cars={carsQ.data} />
        <FeaturedRail cars={carsQ.data} isLoading={carsQ.isLoading} isError={carsQ.isError} refetch={carsQ.refetch} />
        <BrandMarquee brands={brands} />
        <HallRail sold={soldQ.data} />
        <Teasers />
        <WhySection stats={stats} />
        <ContactCta />
      </div>
    </div>
  );
}
