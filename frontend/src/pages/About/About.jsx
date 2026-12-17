import ConsultationCta from '../../components/sections/ConsultationCta/ConsultationCta';
import PageHero from '../../components/sections/PageHero/PageHero';
import CompanyStory from './sections/CompanyStory/CompanyStory';
import MissionVision from './sections/MissionVision/MissionVision';
import WhyChooseUs from './sections/WhyChooseUs/WhyChooseUs';
import WorkProcess from './sections/WorkProcess/WorkProcess';
import WhyChooseUsSection from '../Home/sections/WhyChooseUsSection/WhyChooseUsSection';

export default function About() {
  return (
    <>
      <PageHero title="Know Us" crumb="About Us" />
      <CompanyStory />
      <MissionVision />
      <WorkProcess />
      <WhyChooseUs />
      <WhyChooseUsSection />
      <ConsultationCta />
    </>
  );
}
