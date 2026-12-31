import { useEffect, useRef } from 'react';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import './NriHowItWorksSection.css';

// Matches reference screenshot cycle: Peach -> Light Blue -> Lavender -> Peach -> Light Blue -> Soft Purple
const NOTE_THEMES = ['peach', 'blue', 'lavender', 'peach', 'blue', 'purple'];

export default function NriHowItWorksSection({ sections, howSteps = [] }) {
  const sectionRef = useRef(null);
  const steps = Array.isArray(howSteps) ? howSteps.slice(0, 6) : [];

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return undefined;

    const cards = Array.from(root.querySelectorAll('.nri-pin-note'));
    if (cards.length === 0) return undefined;

    const revealVisible = () => {
      const vh = window.innerHeight || 900;
      cards.forEach((card) => {
        if (!card.classList.contains('is-visible')) {
          const rect = card.getBoundingClientRect();
          if (rect.top <= vh * 1.15 && rect.bottom >= -120) {
            card.classList.add('is-visible');
          }
        }
      });
    };

    revealVisible();
    window.addEventListener('scroll', revealVisible, { passive: true });
    window.addEventListener('resize', revealVisible, { passive: true });

    let observer;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting || entry.boundingClientRect.top <= (window.innerHeight || 900)) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: '140px 0px' },
      );
      cards.forEach((card) => {
        if (!card.classList.contains('is-visible')) {
          observer.observe(card);
        }
      });
    }

    if (steps.length === 0) return null;

  return () => {
      window.removeEventListener('scroll', revealVisible);
      window.removeEventListener('resize', revealVisible);
      observer?.disconnect();
    };
  }, [steps.length]);

  if (steps.length === 0) return null;

  return (
    <section ref={sectionRef} className="nri-pin-sec pt-110 pb-100">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <SectionTitle
              label={sections?.howEyebrow || 'Step-by-Step Process'}
              title={sections?.howHeading || 'How It Works'}
              before
              className="text-center mb-60"
            />
          </div>
        </div>

        <div className="nri-pin-board">
          {/* Desktop / Tablet sweeping dotted Bezier path connecting notes 01 -> 06 */}
          <svg
            className="nri-pin-board__path"
            viewBox="0 0 900 1320"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="
                M 285 110 C 480 85, 580 120, 645 190
                M 605 265 C 470 305, 385 330, 320 420
                M 355 495 C 495 520, 565 555, 625 635
                M 595 725 C 475 760, 385 785, 320 875
                M 360 950 C 495 975, 565 1010, 635 1085
                M 605 1190 C 520 1245, 435 1270, 395 1315
              "
              stroke="#cbd5e1"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="6 7"
            />
          </svg>

          {/* Mobile S-curve dotted connector behind staggered vertical notes */}
          <svg
            className="nri-pin-board__mobile-path"
            viewBox="0 0 360 1200"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="
                M 115 110 C 230 155, 265 210, 245 280
                C 220 355, 100 385, 115 470
                C 130 555, 260 580, 245 670
                C 230 755, 100 790, 115 880
                C 130 965, 255 995, 240 1085
              "
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="5 6"
            />
          </svg>

          <div className="nri-pin-list">
            {steps.map((item, idx) => {
              const side = idx % 2 === 0 ? 'left' : 'right';
              const theme = NOTE_THEMES[idx % NOTE_THEMES.length];
              const stepNum = String(item.step || idx + 1).padStart(2, '0');

              if (steps.length === 0) return null;

  return (
                <div
                  key={item.id || stepNum}
                  className={`nri-pin-row nri-pin-row--${side} nri-pin-row--step-${idx + 1}`}
                >
                  <article
                    className={`nri-pin-note nri-pin-note--${theme} nri-pin-note--${side}`}
                    style={{ '--reveal-delay': `${idx * 70}ms` }}
                  >
                    {/* Physical 3D Push Pin */}
                    <span className="nri-pushpin" aria-hidden="true">
                      <span className="nri-pushpin__shadow" />
                      <span className="nri-pushpin__base" />
                      <span className="nri-pushpin__neck" />
                      <span className="nri-pushpin__head" />
                    </span>

                    <div className="nri-pin-note__pad">
                      <span className="nri-pin-note__num">{stepNum}</span>
                      <h3 className="nri-pin-note__title">{item.title}</h3>
                      <p className="nri-pin-note__desc">{item.description}</p>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
