import { useLayoutEffect, useRef } from 'react';
import { revealSlides } from '../../../../data/home';
import { gsap, ScrollTrigger } from '../../../../utils/gsap';
import './ExteriorRevealSection.css';

export default function ExteriorRevealSection() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return undefined;

    const context = gsap.context(() => {
      const slides = gsap.utils.toArray('.reveal-slide', stage);
      if (slides.length < 2) return;

      // Slide 1 starts visible; subsequent slides sit offscreen below the stage.
      gsap.set(slides[0], { yPercent: 0 });
      gsap.set(slides.slice(1), { yPercent: 100 });

      // Total scroll span from Services bottom entering viewport ('top bottom')
      // until Testimonial covers the stage ('bottom top') is (slides.length + 1) * 100vh:
      //  - 0..1: Services (z-index 5) scrolls off the top, uncovering pinned Slide 1
      //  - 1..slides.length: Slides 2..N slide up from bottom to top over the previous slide
      //  - slides.length..slides.length+1: Testimonial (z-index 5) slides up over the final slide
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

      slides.slice(1).forEach((slide, idx) => {
        timeline.to(
          slide,
          { yPercent: 0, ease: 'none', duration: 0.85 },
          idx + 1.15
        );
      });

      timeline.to({}, { duration: 1 }, slides.length);
    }, trackRef);

    ScrollTrigger.refresh();

    return () => context.revert();
  }, []);

  const totalLabel = String(revealSlides.length).padStart(2, '0');

  return (
    <section
      className="renvia-reveal-track"
      ref={trackRef}
      style={{ height: `${revealSlides.length * 100}vh` }}
      aria-label="Architectural Showcase"
    >
      <div className="renvia-exterior-reveal" ref={stageRef}>
        {revealSlides.map((slide, idx) => (
          <div
            key={slide.id}
            className="reveal-slide"
            style={{ zIndex: idx + 1 }}
          >
            <div className="reveal-slide-media">
              <img src={slide.image} alt={`${slide.label} — ${slide.title}`} />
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
