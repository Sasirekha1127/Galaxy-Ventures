import PageHero from '../../components/sections/PageHero/PageHero';
import ContactFormSection from './sections/ContactFormSection/ContactFormSection';
import ContactInfo from './sections/ContactInfo/ContactInfo';
import ContactMap from './sections/ContactMap/ContactMap';

export default function Contact() {
  return (
    <>
      <PageHero title="Contact Us" />
      <ContactInfo />
      <ContactFormSection />
      <ContactMap />
    </>
  );
}
