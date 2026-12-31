import { useLayoutEffect, useRef } from 'react';
import { resolveMediaUrl } from '../../../../services/api';
import { gsap, ScrollTrigger } from '../../../../utils/gsap';
import { FALLBACK_IMAGE_SRC, handleImageError } from '../../../../utils/imageFallback';
import './ExteriorRevealSection.css';

export default function ExteriorRevealSection({ slides = [] }) {
  const trackRef = useRef(null);
  const stageRef = useRef(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage || slides.length < 2) return undefined;

    const context = gsap.context(() => {
      const slideEls = gsap.utils.toArray('.reveal-slide', stage);
      if (slideEls.length < 2) return;

      gsap.set(slideEls[0], { yPercent: 0 });
      gsap.set(slideEls.slice(1), { yPercent: 100 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: 'top bottom',
          end: 'bottom top',
          pin: stage,
          pinSpacing: false,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      slideEls.slice(1).forEach((slide, idx) => {
        timeline.to(
          slide,
          { yPercent: 0, ease: 'none', duration: 0.85 },
          idx + 1.15,
        );
      });

      timeline.to({}, { duration: 1 }, slideEls.length);
    }, trackRef);

    ScrollTrigger.refresh();

    return () => context.revert();
  }, [slides]);

  if (!slides || slides.length === 0) return null;

  const totalLabel = String(slides.length).padStart(2, '0');

  return (
    <section
      className="renvia-reveal-track"
      ref={trackRef}
      style={{ height: `${slides.length * 100}vh` }}
      aria-label="Architectural Showcase"
    >
      <div className="renvia-exterior-reveal" ref={stageRef}>
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className="reveal-slide"
            style={{ zIndex: idx + 1 }}
          >
            <div className="reveal-slide-media">
              <img
                src={resolveMediaUrl(slide.image) || FALLBACK_IMAGE_SRC}
                alt={`${slide.label} — ${slide.title}`}
                onError={handleImageError}
              />
            </div>
            <div className="reveal-slide-overlay">
              <div className="container">
                <div className="reveal-slide-meta">
                  <div>
                    <span className="reveal-slide-tag">
                      <span>{slide.index}</span>
                      {slide.label}
                    </span>
                    <h2 className="reveal-slide-title">{slide.title}</h2>
                    <p className="reveal-slide-caption">{slide.caption}</p>
                  </div>
                  <div className="reveal-slide-counter" aria-hidden="true">
                    <strong>{slide.index}</strong> / {totalLabel}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
