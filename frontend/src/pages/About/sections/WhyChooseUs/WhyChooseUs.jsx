import { useEffect, useRef } from 'react';
import { resolveMediaUrl } from '../../../../services/api';
import { FALLBACK_IMAGE_SRC, handleImageError } from '../../../../utils/imageFallback';
import './WhyChooseUs.css';

export default function WhyChooseUs({ content }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const elRoot = sectionRef.current;
    if (!elRoot || !content) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 },
    );

    elRoot.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [content]);

  if (!content) return null;

  const titleWords = String(content.dedicatedTitle || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const points = content.dedicatedPoints || [];
  const imageUrl = resolveMediaUrl(content.dedicatedImage);

  return (
    <section ref={sectionRef} className="wcu pt-115 pb-105">
      <div className="container">
        <div className="row align-items-center justify-content-center gy-5">
          <div className="col-xl-6 col-lg-8">
            <div className="wcu-visual" data-reveal>
              <div className="wcu-build" role="img" aria-label="Galaxy Ventures managed residential property">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div className="wcu-tower" style={{ '--i': i }} key={i}>
                    <img
                      src={imageUrl || FALLBACK_IMAGE_SRC}
                      alt=""
                      onError={handleImageError}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-xl-6 col-lg-8">
            <div className="wcu-content" data-reveal>
              <span className="wcu-label">{content.dedicatedLabel}</span>

              <h2 className="wcu-title">
                {titleWords.map((word, i) => (
                  <span key={`${word}-${i}`}>
                    <span className="wcu-word" style={{ '--i': i }}>
                      {word}
                    </span>{' '}
                  </span>
                ))}
              </h2>

              <p className="wcu-lead">{content.dedicatedLead}</p>

              <ul className="wcu-list">
                {points.map((point, i) => (
                  <li style={{ '--i': i }} key={point}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
