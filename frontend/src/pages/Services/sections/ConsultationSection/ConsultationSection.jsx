import MapEmbed from '../../../../components/common/MapEmbed/MapEmbed';
import SocialLinks from '../../../../components/common/SocialLinks/SocialLinks';
import lineAfter from '../../../../assets/icons/line2.png';
import mapImage from '../../../../assets/images/common/map.png';
import { siteContact } from '../../../../data/contact';
import { contactSocials } from '../../../../data/social';
import ConsultationForm from '../ConsultationForm/ConsultationForm';
import './ConsultationSection.css';

const InfoItem = ({ icon, title, duration, children }) => (
  <div className="col-md-6">
    <div
      className="renvia-info-item style-one mb-40"
      data-aos="fade-up"
      data-aos-duration={duration}
    >
      <div className="icon">
        <i className={`far ${icon}`} />
      </div>
      <div className="content">
        <h5>{title}</h5>
        {children}
      </div>
    </div>
  </div>
);

export default function ConsultationSection() {
  return (
    <section id="consultation-form" className="renvia-contact_two pt-120 pb-120 p-r z-1">
      <div className="contact-map">
        <img src={mapImage} alt="map" />
      </div>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xl-7 col-lg-10">
            <div className="renvia-content-box mb-5 mb-xl-0">
              <div className="section-title">
                <span className="sub-title" data-aos="fade-down" data-aos-duration="800">
                  <span className="line" />
                  Property Management
                  <img src={lineAfter} alt="line" />
                </span>
                <h2 className="text-anm">Request A Property Management Consultation</h2>
              </div>
              <p data-aos="fade-up" data-aos-duration="800">
                Whether you own an independent residence, apartment, commercial unit, or open plot,
                our Property Management team handles legal verification, periodic site visits,
                tenant screening, rental collection, and maintenance on your behalf.
              </p>
              <div className="row">
                <InfoItem icon="fa-map-marker-alt" title="Location" duration="1000">
                  <p>{siteContact.location}</p>
                </InfoItem>
                <InfoItem icon="fa-clock" title="Office Hours" duration="1200">
                  <p>{siteContact.hoursPrimary}</p>
                  <p>{siteContact.hoursSecondary}</p>
                </InfoItem>
                <InfoItem icon="fa-envelope" title="Email" duration="1400">
                  <p>
                    <a href={`mailto:${siteContact.email}`}>{siteContact.email}</a>
                  </p>
                </InfoItem>
                <InfoItem icon="fa-share-alt" title="Social" duration="1600">
                  <SocialLinks links={contactSocials} />
                </InfoItem>
              </div>
              <MapEmbed data-aos="fade-up" data-aos-duration="1800" />
            </div>
          </div>
          <div className="col-xl-5 col-lg-10">
            <ConsultationForm />
          </div>
        </div>
      </div>
    </section>
  );
}
