import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import { PATHS } from '../../../../routes/paths';
import { resolveMediaUrl } from '../../../../services/api';
import { FALLBACK_IMAGE_SRC, handleImageError } from '../../../../utils/imageFallback';
import './NriFinalCtaSection.css';

export default function NriFinalCtaSection({ sections }) {
  return (
    <section className="nri-final-cta">
      <img
        src={resolveMediaUrl(sections?.finalCtaImage) || FALLBACK_IMAGE_SRC}
        alt="Galaxy Ventures NRI Property Care"
        className="nri-final-cta__bg"
        onError={handleImageError}
      />
      <div className="nri-final-cta__overlay" aria-hidden="true" />
      <div className="container nri-final-cta__inner">
        <div className="row align-items-center gy-4">
          <div className="col-lg-8 text-center text-lg-start">
            <h2>
              {sections?.finalCtaHeading ||
                'Your Property Deserves the Right Care, Even from Miles Away.'}
            </h2>
            <p>
              {sections?.finalCtaDescription ||
                'Stay connected to your property in India with Galaxy Ventures.'}
            </p>
          </div>
          <div className="col-lg-4 text-center text-lg-end">
            <ThemeButton to={PATHS.contact}>
              {sections?.finalCtaButton || 'Contact Our Team'}
            </ThemeButton>
          </div>
        </div>
      </div>
    </section>
  );
}
