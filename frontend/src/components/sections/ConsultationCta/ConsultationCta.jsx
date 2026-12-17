import ThemeButton from '../../common/ThemeButton/ThemeButton';
import background from '../../../assets/images/services/cta-bg1.jpg';
import { PATHS } from '../../../routes/paths';
import { bgImage } from '../../../utils/bgImage';
import './ConsultationCta.css';

export default function ConsultationCta() {
  return (
    <section className="renvia-cta_one bg_cover pt-105 pb-115" style={bgImage(background)}>
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <div className="renvia-content-box mb-4 mb-xl-0 text-white text-center text-lg-start">
              <h2 className="text-anm">Schedule a Private Real Estate Consultation</h2>
              <p data-aos="fade-up" data-aos-duration="1000">
                Connect with our senior property advisors for bespoke portfolio guidance, private
                villa viewings, and development partnerships.
              </p>
            </div>
          </div>
          <div className="col-lg-4">
            <div
              className="renvia-button text-center text-lg-end"
              data-aos="fade-up"
              data-aos-duration="1000"
            >
              <ThemeButton to={PATHS.contact}>Book Consultation</ThemeButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
