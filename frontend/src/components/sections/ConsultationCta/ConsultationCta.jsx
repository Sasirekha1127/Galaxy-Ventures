import { useOutletContext } from 'react-router-dom';
import { useSite } from '../../../context/SiteContext';
import { resolveMediaUrl } from '../../../services/api';
import { bgImage } from '../../../utils/bgImage';
import ThemeButton from '../../common/ThemeButton/ThemeButton';
import './ConsultationCta.css';

export default function ConsultationCta() {
  const { openEnquiry } = useOutletContext() ?? {};
  const { settings } = useSite();

  if (!settings || settings.showConsultationCta === false) return null;

  const bgUrl = resolveMediaUrl(settings.ctaBgImage);

  return (
    <section
      className="renvia-cta_one bg_cover"
      style={bgUrl ? bgImage(bgUrl) : undefined}
    >
      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <div className="renvia-content-box mb-4 mb-lg-0 text-white text-center text-lg-start">
              <h2 className="text-anm">{settings.ctaHeading}</h2>
              <p>{settings.ctaDescription}</p>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="renvia-button text-center text-lg-end">
              <ThemeButton onClick={() => openEnquiry?.()}>
                {settings.ctaButtonText || 'Enquire Now'}
              </ThemeButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
