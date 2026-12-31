import { useCallback, useEffect, useState } from 'react';
import { PageErrorState, PageSkeleton } from '../../components/common/PageState/PageState';
import ConsultationCta from '../../components/sections/ConsultationCta/ConsultationCta';
import PageHero from '../../components/sections/PageHero/PageHero';
import { notifyContentReady } from '../../hooks/usePageAnimations';
import { publicApi } from '../../services/api';
import TestimonialsShowcase from './sections/TestimonialsShowcase/TestimonialsShowcase';

export default function Testimonials() {
  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTestimonials = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const res = await publicApi.getTestimonials();
      const rows = Array.isArray(res.data) ? res.data : [];
      setItems((prev) => {
        if (silent && prev && JSON.stringify(prev) === JSON.stringify(rows)) {
          return prev;
        }
        return rows;
      });
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load testimonials');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTestimonials();
  }, [loadTestimonials]);

  useEffect(() => {
    const refreshSilently = () => {
      if (document.visibilityState === 'visible') {
        loadTestimonials({ silent: true });
      }
    };
    window.addEventListener('focus', refreshSilently);
    document.addEventListener('visibilitychange', refreshSilently);
    return () => {
      window.removeEventListener('focus', refreshSilently);
      document.removeEventListener('visibilitychange', refreshSilently);
    };
  }, [loadTestimonials]);

  useEffect(() => {
    if (items) {
      notifyContentReady();
    }
  }, [items]);

  if (loading) return <PageSkeleton />;
  if (error || !items) return <PageErrorState message={error} onRetry={loadTestimonials} />;

  return (
    <>
      <PageHero title="Client Testimonials" crumb="Testimonials" />
      <TestimonialsShowcase items={items} />
      <ConsultationCta />
    </>
  );
}
