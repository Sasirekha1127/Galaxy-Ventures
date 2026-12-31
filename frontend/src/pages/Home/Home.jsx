import { useCallback, useEffect, useState } from 'react';
import { PageErrorState, PageSkeleton } from '../../components/common/PageState/PageState';
import ConsultationCta from '../../components/sections/ConsultationCta/ConsultationCta';
import { notifyContentReady } from '../../hooks/usePageAnimations';
import { publicApi } from '../../services/api';
import AboutSection from './sections/AboutSection/AboutSection';
import ExteriorRevealSection from './sections/ExteriorRevealSection/ExteriorRevealSection';
import HeroSection from './sections/HeroSection/HeroSection';
import HowItWorksSection from './sections/HowItWorksSection/HowItWorksSection';
import ServicesSlider from './sections/ServicesSlider/ServicesSlider';
import TestimonialSection from './sections/TestimonialSection/TestimonialSection';
import WhyChooseUsSection from './sections/WhyChooseUsSection/WhyChooseUsSection';

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHome = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const res = await publicApi.getHome();
      setData(res.data);
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load home page content');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  useEffect(() => {
    const refreshSilently = () => {
      if (document.visibilityState === 'visible') {
        loadHome({ silent: true });
      }
    };
    window.addEventListener('focus', refreshSilently);
    document.addEventListener('visibilitychange', refreshSilently);
    return () => {
      window.removeEventListener('focus', refreshSilently);
      document.removeEventListener('visibilitychange', refreshSilently);
    };
  }, [loadHome]);

  useEffect(() => {
    if (data) {
      notifyContentReady();
    }
  }, [data]);

  if (loading) return <PageSkeleton />;
  if (error || !data) return <PageErrorState message={error} onRetry={loadHome} />;

  return (
    <>
      <HeroSection slides={data.heroSlides} reviews={data.heroReviews} />
      <AboutSection content={data.content} />
      <HowItWorksSection content={data.content} steps={data.howItWorksSteps} />
      <ServicesSlider content={data.content} services={data.sliderServices} />
      <ExteriorRevealSection slides={data.revealSlides} />
      <WhyChooseUsSection
        label={data.content?.whyLabel}
        title={data.content?.whyTitle}
        items={data.whyChooseUs}
      />
      <TestimonialSection
        className="pt-120 pb-120"
        label={data.content?.testimonialLabel}
        title={data.content?.testimonialTitle}
        summary={data.content?.testimonialSummary}
        items={data.testimonials}
      />
      <ConsultationCta />
    </>
  );
}
