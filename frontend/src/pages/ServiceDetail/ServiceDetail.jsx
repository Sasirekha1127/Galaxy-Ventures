import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { PageErrorState, PageSkeleton } from '../../components/common/PageState/PageState';
import ConsultationCta from '../../components/sections/ConsultationCta/ConsultationCta';
import PageHero from '../../components/sections/PageHero/PageHero';
import { applySeoMetadata } from '../../context/SiteContext';
import { notifyContentReady } from '../../hooks/usePageAnimations';
import { PATHS } from '../../routes/paths';
import { publicApi } from '../../services/api';
import RelatedServices from './sections/RelatedServices/RelatedServices';
import ServiceDetailOverview from './sections/ServiceDetailOverview/ServiceDetailOverview';

export default function ServiceDetail() {
  const { slug } = useParams();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    setError('');
    try {
      const detailRes = await publicApi.getServiceBySlug(slug);
      setDetail(detailRes.data);
    } catch (err) {
      if (err.status === 404) {
        setNotFound(true);
      } else {
        setError(err.message || 'Unable to load service details');
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const service = detail?.service || null;
  const category = detail?.category || null;
  const categoryServices = detail?.categoryServices || (service ? [service] : []);
  const allServices = detail?.allServices || categoryServices;
  const relatedServices = detail?.relatedServices || [];

  useEffect(() => {
    if (service) {
      applySeoMetadata({
        metaTitle: service.metaTitle || `${service.title} | Galaxy Ventures`,
        metaDescription: service.metaDescription || service.tagline || service.description,
      });
      notifyContentReady();
    }
  }, [service]);

  if (loading) return <PageSkeleton />;
  if (notFound) return <Navigate to={PATHS.services} replace />;
  if (error || !service) return <PageErrorState message={error} onRetry={loadDetail} />;

  return (
    <>
      <PageHero
        title={service.title}
        crumbs={[
          <Link key="home" to={PATHS.home}>
            Home
          </Link>,
          <Link key="services" to={PATHS.services}>
            Services
          </Link>,
          service.title,
        ]}
      />
      <ServiceDetailOverview
        category={category}
        categoryServices={categoryServices}
        allServices={allServices}
        service={service}
      />
      <RelatedServices relatedServices={relatedServices} />
      <ConsultationCta />
    </>
  );
}
