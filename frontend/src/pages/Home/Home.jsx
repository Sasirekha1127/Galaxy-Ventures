import ConsultationCta from '../../components/sections/ConsultationCta/ConsultationCta';
import AboutSection from './sections/AboutSection/AboutSection';
import ExteriorRevealSection from './sections/ExteriorRevealSection/ExteriorRevealSection';
import HeroSection from './sections/HeroSection/HeroSection';
import HowItWorksSection from './sections/HowItWorksSection/HowItWorksSection';
import ServicesSlider from './sections/ServicesSlider/ServicesSlider';
import TestimonialSection from './sections/TestimonialSection/TestimonialSection';
import WhyChooseUsSection from './sections/WhyChooseUsSection/WhyChooseUsSection';

export default function Home() {
  return (
    <>
      <HeroSection />
      <AboutSection />
       <HowItWorksSection />
      <ServicesSlider />
      <ExteriorRevealSection />
      <WhyChooseUsSection />
      <TestimonialSection className="pt-120 pb-120" />
      <ConsultationCta />
    </>
  );
}
