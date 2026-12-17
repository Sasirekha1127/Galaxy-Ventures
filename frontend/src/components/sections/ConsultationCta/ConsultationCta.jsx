import { useOutletContext } from 'react-router-dom';
import ThemeButton from '../../common/ThemeButton/ThemeButton';
import background from '../../../assets/images/services/cta-bg1.jpg';
import { bgImage } from '../../../utils/bgImage';
import './ConsultationCta.css';

export default function ConsultationCta() {
  const { openEnquiry } = useOutletContext() ?? {};

  return (
    <section className="renvia-cta_one bg_cover" style={bgImage(background)}>
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <div className="renvia-content-box mb-4 mb-lg-0 text-white text-center text-lg-start">
              <h2 className="text-anm">Need Reliable Management for Your Property?</h2>
              <p data-aos="fade-up" data-aos-duration="1000">
                Connect with Galaxy Ventures for legal verification, periodic site photo updates,
                tenant screening, maintenance, rental collection, and open plot protection.
              </p>
            </div>
          </div>
          <div className="col-lg-4">
            <div
              className="renvia-button text-center text-lg-end"
              data-aos="fade-up"
              data-aos-duration="1000"
            >
              <ThemeButton onClick={() => openEnquiry?.()}>Enquire Now</ThemeButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
