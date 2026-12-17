import { Link, Navigate, useParams } from 'react-router-dom';
import ConsultationCta from '../../components/sections/ConsultationCta/ConsultationCta';
import PageHero from '../../components/sections/PageHero/PageHero';
import { getServiceById } from '../../data/services';
import { PATHS } from '../../routes/paths';
import RelatedServices from './sections/RelatedServices/RelatedServices';
import ServiceDetailOverview from './sections/ServiceDetailOverview/ServiceDetailOverview';

export default function ServiceDetail() {
  const { slug } = useParams();
  const service = getServiceById(slug);

  if (!service) {
    return <Navigate to={PATHS.services} replace />;
  }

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
      <ServiceDetailOverview service={service} />
      <RelatedServices currentId={service.id} category={service.category} />
      <ConsultationCta />
    </>
  );
}
