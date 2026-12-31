import { useSite } from '../../../../context/SiteContext';
import './ContactInfo.css';

const InfoBox = ({ icon, title, duration, children }) => (
  <div className="col-xl-4 col-md-6 col-sm-12">
    <div className="renvia-info-left-box mb-40" data-aos="fade-up" data-aos-duration={duration}>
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

export default function ContactInfo() {
  const { settings } = useSite();
  if (!settings) return null;

  return (
    <section className="renvia-contact-info-sec pt-105">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div
              className="section-title text-center mb-50"
              data-aos="fade-up"
              data-aos-duration="1000"
            >
              <h2>Our Contact Information</h2>
            </div>
          </div>
        </div>
        <div className="row justify-content-center">
          <InfoBox icon="fa-map-marker-alt" title="Our Location" duration="1000">
            <p>{settings.location || '—'}</p>
          </InfoBox>
          <InfoBox icon="fa-envelope" title="Email Enquiry" duration="1200">
            <p>
              {settings.email ? (
                <span>
                  Email: <a href={`mailto:${settings.email}`}>{settings.email}</a>
                </span>
              ) : (
                '—'
              )}
            </p>
          </InfoBox>
          <InfoBox icon="fa-clock" title="Opening Hours" duration="1400">
            {settings.hoursPrimary && <p>{settings.hoursPrimary}</p>}
            {settings.hoursSecondary && <p>{settings.hoursSecondary}</p>}
          </InfoBox>
        </div>
      </div>
    </section>
  );
}
