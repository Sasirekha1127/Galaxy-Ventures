import { useCallback, useEffect, useState } from 'react';
import { PageErrorState, PageSkeleton } from '../../components/common/PageState/PageState';
import ConsultationCta from '../../components/sections/ConsultationCta/ConsultationCta';
import PageHero from '../../components/sections/PageHero/PageHero';
import { notifyContentReady } from '../../hooks/usePageAnimations';
import { publicApi } from '../../services/api';
import ServicesGrid from './sections/ServicesGrid/ServicesGrid';

export default function Services() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadServices = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const res = await publicApi.getServices();
      setData((prev) => {
        if (silent && prev && JSON.stringify(prev) === JSON.stringify(res.data)) {
          return prev;
        }
        return res.data;
      });
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load services');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  useEffect(() => {
    const refreshSilently = () => {
      if (document.visibilityState === 'visible') {
        loadServices({ silent: true });
      }
    };
    window.addEventListener('focus', refreshSilently);
    document.addEventListener('visibilitychange', refreshSilently);
    return () => {
      window.removeEventListener('focus', refreshSilently);
      document.removeEventListener('visibilitychange', refreshSilently);
    };
  }, [loadServices]);

  useEffect(() => {
    if (data) {
      notifyContentReady();
    }
  }, [data]);

  if (loading) return <PageSkeleton />;
  if (error || !data) return <PageErrorState message={error} onRetry={loadServices} />;

  return (
    <>
      <PageHero title="Property Management Services" crumb="Services" />
      <ServicesGrid
        overview={data.overview}
        categories={data.categories}
        services={data.services}
      />
      <ConsultationCta />
    </>
  );
}
