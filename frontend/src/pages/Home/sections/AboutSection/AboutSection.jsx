import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import useInView from '../../../../hooks/useInView';
import { PATHS } from '../../../../routes/paths';
import { resolveMediaUrl } from '../../../../services/api';
import { FALLBACK_IMAGE_SRC, handleImageError } from '../../../../utils/imageFallback';
import './AboutSection.css';

export default function AboutSection({ content }) {
  const [ref, inView] = useInView(0.15);
  const [count, setCount] = useState(0);
  const tiltRef = useRef(null);

  const targetCount = Number(content?.aboutBadgeCount ?? 9);
  const titleWords = String(content?.aboutTitle || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const pillars = content?.aboutPillars || [];
  const imageUrl = resolveMediaUrl(content?.aboutImage);

  /* Count-up for the badge number */
  useEffect(() => {
    if (!inView) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setCount(targetCount);
      return undefined;
    }

    const start = performance.now();
    const duration = 1400;
    const delay = 900;
    let raf = 0;

    const tick = (now) => {
      const t = Math.min(Math.max((now - start - delay) / duration, 0), 1);
      setCount(Math.round(t * targetCount));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, targetCount]);

  /* 3D tilt on photo */
  const handleMove = (event) => {
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--ry', `${x * 9}deg`);
    el.style.setProperty('--rx', `${y * -9}deg`);
  };

  const handleLeave = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
  };

  if (!content) return null;

  return (
    <section ref={ref} className={`hm-about pt-110 pb-115${inView ? ' is-in' : ''}`}>
      {/* Animated background decor */}
      <span className="hm-about__ring" aria-hidden="true" />
      <span className="hm-about__dot hm-about__dot--1" aria-hidden="true" />
      <span className="hm-about__dot hm-about__dot--2" aria-hidden="true" />
      <span className="hm-about__dot hm-about__dot--3" aria-hidden="true" />

      <div className="container">
        <div className="row align-items-center gy-5">
          {/* Left: visual */}
          <div className="col-lg-6">
            <div
              className="hm-about__visual"
              ref={tiltRef}
              onMouseMove={handleMove}
              onMouseLeave={handleLeave}
            >
              <div className="hm-about__frame-accent" aria-hidden="true" />

              <div className="hm-about__photo">
                <div className="hm-about__photo-inner">
                  <img
                    src={imageUrl || FALLBACK_IMAGE_SRC}
                    alt={content.aboutTitle || 'Galaxy Ventures managed property'}
                    onError={handleImageError}
                  />
                  <span className="hm-about__sweep" aria-hidden="true" />
                </div>
              </div>

              <div className="hm-about__float">
                <span className="hm-about__float-icon" aria-hidden="true">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 2.5l7 3v5.5c0 4.8-3 8.8-7 10.5-4-1.7-7-5.7-7-10.5V5.5l7-3z" />
                    <path d="M9.5 12l1.8 1.8 3.5-3.8" />
                  </svg>
                </span>
                <div>
                  <strong>
                    {count} {content.aboutBadgeLabel}
                  </strong>
                  <span>{content.aboutBadgeSublabel}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: content */}
          <div className="col-lg-6">
            <div className="hm-about__content">
              <div className="hm-about__eyebrow hm-about__rise" style={{ '--i': 0 }}>
                <span className="hm-about__eyebrow-line" aria-hidden="true" />
                <span>{content.aboutEyebrow}</span>
              </div>

              <h2 className="hm-about__title" aria-label={content.aboutTitle}>
                {titleWords.map((word, idx) => {
                  const isLast = idx === titleWords.length - 1;
                  return (
                    <span className="hm-about__word" aria-hidden="true" key={`${word}-${idx}`}>
                      <span
                        className={`hm-about__word-in${isLast ? ' hm-about__word-in--accent' : ''}`}
                        style={{ '--w': idx }}
                      >
                        {word}
                      </span>
                    </span>
                  );
                })}
              </h2>

              <p className="hm-about__lead hm-about__blur" style={{ '--i': 0 }}>
                {content.aboutLead}
              </p>

              <div className="hm-about__pillars">
                {pillars.map(({ no, title, text }, idx) => (
                  <article className="hm-about__pillar" style={{ '--p': idx }} key={no || idx}>
                    <div className="hm-about__pillar-head">
                      <span className="hm-about__pillar-no">{no}</span>
                      <h3>{title}</h3>
                    </div>
                    <p>{text}</p>
                  </article>
                ))}
              </div>

              <div className="hm-about__actions hm-about__pop">
                <ThemeButton to={content.aboutCtaLink || PATHS.about} icon="far fa-arrow-right">
                  {content.aboutCtaText || 'Know More'}
                </ThemeButton>
                <Link to={content.aboutSecondaryCtaLink || PATHS.services} className="hm-about__link">
                  <span>{content.aboutSecondaryCtaText || 'View 9 Services'}</span>
                  <i className="far fa-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
