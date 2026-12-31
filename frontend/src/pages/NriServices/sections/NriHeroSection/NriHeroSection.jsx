import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import { resolveMediaUrl } from '../../../../services/api';
import { FALLBACK_IMAGE_SRC, handleImageError } from '../../../../utils/imageFallback';
import './NriHeroSection.css';

export default function NriHeroSection({ sections, onEnquire }) {
  return (
    <section className="nri-hero">
      <img
        src={resolveMediaUrl(sections?.heroImage) || FALLBACK_IMAGE_SRC}
        alt="NRI Property Management in India"
        className="nri-hero__bg"
        onError={handleImageError}
      />
      <div className="nri-hero__overlay" aria-hidden="true" />
      <div className="container nri-hero__inner">
        <div className="row justify-content-center">
          <div className="col-xl-9 col-lg-10 text-center">
            <div className="nri-hero__badge">
              <i className="far fa-globe-asia" aria-hidden="true" />
              <span>For Non-Resident Indians</span>
            </div>
            <h1 className="nri-hero__title">
              {sections?.heroHeading || 'Your Property in India, Our Responsibility.'}
            </h1>
            <p className="nri-hero__desc">{sections?.heroDescription}</p>
            <div className="nri-hero__actions">
              <ThemeButton onClick={() => onEnquire('Complete Property Management')}>
                {sections?.heroPrimaryCta || 'Manage My Property'}
              </ThemeButton>
              <button
                type="button"
                className="nri-btn-outline"
                onClick={() => onEnquire('Sell My Property')}
              >
                <span>{sections?.heroSecondaryCta || 'Sell My Property'}</span>
                <i className="far fa-arrow-right" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
