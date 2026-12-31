import { useEffect, useRef, useState } from 'react';
import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import useSlick from '../../../../hooks/useSlick';
import { PATHS } from '../../../../routes/paths';
import { resolveMediaUrl } from '../../../../services/api';
import { bgImage } from '../../../../utils/bgImage';
import { FALLBACK_IMAGE_SRC } from '../../../../utils/imageFallback';
import './HeroSection.css';

const WORD_CYCLE_MS = 2600;

const ShieldCheckIcon = () => (
  <svg
    className="hero-glass-badge__icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
);

const StarRow = () => (
  <div className="hero-review-stars" aria-label="5 out of 5 stars">
    {[0, 1, 2, 3, 4].map((i) => (
      <i className="fas fa-star" key={i} aria-hidden="true" />
    ))}
  </div>
);

function RotatingAccentWord({ words }) {
  const [index, setIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);

  useEffect(() => {
    if (!words || words.length < 2) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => {
      setIndex((curr) => {
        setPrevIndex(curr);
        return (curr + 1) % words.length;
      });
    }, WORD_CYCLE_MS);
    return () => clearInterval(timer);
  }, [words]);

  if (!words || words.length === 0) return null;

  const current = words[index];
  const previous = prevIndex !== null ? words[prevIndex] : null;

  return (
    <span className="hero-accent hero-accent-rotator" aria-live="polite">
      <span className="hero-accent-sizer" aria-hidden="true">
        {current}
      </span>
      {previous && previous !== current && (
        <span key={`out-${prevIndex}-${index}`} className="hero-accent-word is-leaving" aria-hidden="true">
          {previous}
        </span>
      )}
      <span key={`in-${index}`} className={`hero-accent-word${previous !== null ? ' is-entering' : ''}`}>
        {current}
      </span>
    </span>
  );
}

function HeroSlide({ slide }) {
  const { background, tagLine, titleLine1, titleLine2, titleAccents, description, ctaText, ctaLink } = slide;
  const bgUrl = resolveMediaUrl(background);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [bgUrl]);

  const activeBg = imgFailed || !bgUrl ? FALLBACK_IMAGE_SRC : bgUrl;

  return (
    <div className="single-slider">
      <div className="image-layer bg_cover" style={bgImage(activeBg)} />
      {bgUrl && !imgFailed && (
        <img
          src={bgUrl}
          alt=""
          style={{ display: 'none' }}
          onError={() => setImgFailed(true)}
        />
      )}
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xl-10 col-12">
            <div className="hero-content">
              <div className="hero-glass-badge">
                <ShieldCheckIcon />
                <span>{tagLine}</span>
              </div>
              <h1>
                <span className="hero-title-line text-anm">{titleLine1}</span>
                <span className="hero-title-line hero-title-line--bottom">
                  <span className="text-anm">{titleLine2}</span>{' '}
                  <RotatingAccentWord words={titleAccents} />
                </span>
              </h1>
              <p>{description}</p>
              <div className="renvia-button">
                <ThemeButton to={ctaLink || PATHS.services}>
                  {ctaText || 'Explore Services'}
                </ThemeButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroReviewMarquee({ reviews }) {
  if (!reviews || reviews.length === 0) return null;
  const loopReviews = [...reviews, ...reviews];

  return (
    <div className="hero-marquee-wrap" aria-label="Verified client reviews">
      <div className="hero-marquee-track">
        {loopReviews.map((review, idx) => (
          <article
            className="hero-review-card"
            key={`${review.id}-${idx}`}
            aria-hidden={idx >= reviews.length}
          >
            <div className="hero-review-head">
              <div className="hero-review-author">
                <h5>{review.name}</h5>
                <StarRow />
              </div>
            </div>

            <div className="hero-review-quote-icon" aria-hidden="true">
              <i className="fas fa-quote-left" />
            </div>
            <p className="hero-review-quote">{review.quote}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function HeroSection({ slides = [], reviews = [] }) {
  const dotsRef = useRef(null);
  const sliderRef = useSlick(() => ({
    dots: true,
    fade: true,
    appendDots: dotsRef.current,
    cssEase: 'cubic-bezier(0.7, 0, 0.3, 1)',
  }));

  if (!slides || slides.length === 0) return null;
  const hasReviews = reviews && reviews.length > 0;

  return (
    <section className={`renvia-hero_one${hasReviews ? '' : ' renvia-hero_one--no-marquee'}`}>
      <div className="hero-stage">
        <div className="hero-dots" ref={dotsRef} />
        <div
          className="hero-slider"
          ref={sliderRef}
          key={slides
            .map(
              (s) =>
                `${s.dbId ?? s.id}:${s.background}:${s.tagLine}:${s.titleLine1}:${s.titleLine2}:${(s.titleAccents || []).join(',')}:${s.ctaText}:${s.ctaLink}`,
            )
            .join('|')}
        >
          {slides.map((slide) => (
            <HeroSlide key={slide.id} slide={slide} />
          ))}
        </div>
      </div>
      <HeroReviewMarquee reviews={reviews} />
    </section>
  );
}
