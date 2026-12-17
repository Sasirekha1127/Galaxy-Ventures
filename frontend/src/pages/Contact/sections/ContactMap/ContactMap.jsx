import MapEmbed from '../../../../components/common/MapEmbed/MapEmbed';
import './ContactMap.css';

export default function ContactMap() {
  return (
    <section className="contact-map-sec" data-aos="fade-up" data-aos-duration="1000">
      <MapEmbed data-aos="fade-up" data-aos-duration="1200" />
    </section>
  );
}
