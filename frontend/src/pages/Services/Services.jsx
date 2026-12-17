import PageHero from '../../components/sections/PageHero/PageHero';
import ConsultationCta from '../../components/sections/ConsultationCta/ConsultationCta';
import ConsultationSection from './sections/ConsultationSection/ConsultationSection';
import ServicesGrid from './sections/ServicesGrid/ServicesGrid';

export default function Services() {
  return (
    <>
      <PageHero title="Property Management Services" crumb="Services" />
      <ServicesGrid />
      <ConsultationCta />
      <ConsultationSection />
    </>
  );
}
