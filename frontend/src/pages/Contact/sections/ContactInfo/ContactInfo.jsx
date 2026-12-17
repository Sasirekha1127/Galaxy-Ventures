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
          <InfoBox icon="fa-map-marker-alt" title="Our Address" duration="1000">
            <p>450 Brickell Bay Drive, Suite 1800, Miami, FL 33131</p>
          </InfoBox>
          <InfoBox icon="fa-phone-alt" title="Contact Number" duration="1200">
            <p>
              <span>
                Phone: <a href="tel:+13058904420">+1 (305) 890-4420</a>
              </span>
            </p>
            <p>
              <span>
                Email: <a href="mailto:concierge@galaxyventures.com">concierge@galaxyventures.com</a>
              </span>
            </p>
          </InfoBox>
          <InfoBox icon="fa-clock" title="Opening Hours" duration="1400">
            <p>Mon - Sat: 9:00 AM - 6:00 PM</p>
            <p>Sunday: By Private Appointment</p>
          </InfoBox>
        </div>
      </div>
    </section>
  );
}
