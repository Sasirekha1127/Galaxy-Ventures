import { useCallback, useEffect, useState } from 'react';
import { PageErrorState, PageSkeleton } from '../../components/common/PageState/PageState';
import ConsultationCta from '../../components/sections/ConsultationCta/ConsultationCta';
import PageHero from '../../components/sections/PageHero/PageHero';
import { notifyContentReady } from '../../hooks/usePageAnimations';
import { publicApi } from '../../services/api';
import WhyChooseUsSection from '../Home/sections/WhyChooseUsSection/WhyChooseUsSection';
import CompanyStory from './sections/CompanyStory/CompanyStory';
import MissionVision from './sections/MissionVision/MissionVision';
import WhyChooseUs from './sections/WhyChooseUs/WhyChooseUs';
import WorkProcess from './sections/WorkProcess/WorkProcess';

export default function About() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAbout = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const res = await publicApi.getAbout();
      setData(res.data);
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load about page content');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAbout();
  }, [loadAbout]);

  useEffect(() => {
    const refreshSilently = () => {
      if (document.visibilityState === 'visible') {
        loadAbout({ silent: true });
      }
    };
    window.addEventListener('focus', refreshSilently);
    document.addEventListener('visibilitychange', refreshSilently);
    return () => {
      window.removeEventListener('focus', refreshSilently);
      document.removeEventListener('visibilitychange', refreshSilently);
    };
  }, [loadAbout]);

  useEffect(() => {
    if (data) {
      notifyContentReady();
    }
  }, [data]);

  if (loading) return <PageSkeleton />;
  if (error || !data) return <PageErrorState message={error} onRetry={loadAbout} />;

  return (
    <>
      <PageHero
        title={data.content?.heroTitle || 'Know Us'}
        crumb={data.content?.heroCrumb || 'About Us'}
        backgroundImage={data.content?.heroBgImage || undefined}
      />
      <CompanyStory content={data.content} />
      <MissionVision content={data.content} pillars={data.missionPillars} />
      <WorkProcess content={data.content} steps={data.workSteps} />
      <WhyChooseUs content={data.content} />
      <WhyChooseUsSection
        label={data.whySection?.label || 'Why Choose Us'}
        title={data.whySection?.title || 'Why Property Owners Choose Galaxy Ventures'}
        items={data.whyChooseUs}
      />
      <ConsultationCta />
    </>
  );
}
