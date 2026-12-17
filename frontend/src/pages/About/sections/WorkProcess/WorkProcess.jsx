import { useLayoutEffect, useRef } from 'react';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import { workSteps } from '../../../../data/about';
import { gsap, ScrollTrigger } from '../../../../utils/gsap';
import './WorkProcess.css';

export default function WorkProcess() {
  const stackRef = useRef(null);

  useLayoutEffect(() => {
    const stack = stackRef.current;
    if (!stack) return undefined;

    const mm = gsap.matchMedia();

    const setupPinnedDeck = (startOffset, scrollPerCard, tailHold) => {
      stack.classList.add('is-pinned-deck');

      const cards = gsap.utils.toArray('.wp-card', stack);
      if (cards.length < 2) return undefined;

      cards.forEach((card, idx) => {
        gsap.set(card, {
          zIndex: idx + 1,
          yPercent: idx === 0 ? 0 : 112,
          force3D: true,
        });
      });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: stack,
          start: startOffset,
          end: () => `+=${(cards.length - 1) * scrollPerCard + tailHold}`,
          pin: stack,
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      timeline.to({}, { duration: 0.18 });

      cards.slice(1).forEach((card, idx) => {
        const prevBody = cards[idx].querySelector('.wp-body');
        const stepStart = timeline.duration();

        timeline.to(
          card,
          { yPercent: 0, ease: 'none', duration: 0.85, force3D: true },
          stepStart
        );

        if (prevBody) {
          timeline.to(
            prevBody,
            { opacity: 0.25, ease: 'none', duration: 0.85 },
            stepStart
          );
        }

        timeline.to({}, { duration: 0.3 });
      });

      return () => {
        stack.classList.remove('is-pinned-deck');
      };
    };

    mm.add(
      '(min-width: 768px) and (min-height: 651px) and (prefers-reduced-motion: no-preference)',
      () => setupPinnedDeck('top 125px', 520, 240)
    );

    mm.add(
      '(max-width: 767.98px) and (min-height: 540px) and (prefers-reduced-motion: no-preference)',
      () => setupPinnedDeck('top 88px', 380, 160)
    );

    ScrollTrigger.refresh();

    return () => {
      mm.revert();
      stack.classList.remove('is-pinned-deck');
    };
  }, []);

  return (
    <section className="renvia-work-sec pt-115 pb-85">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <SectionTitle
              className="text-center mb-55"
              label="Our Approach"
              before
              title="A Disciplined Path From Discovery to Handover"
            />
          </div>
        </div>

        <div className="wp-stack" ref={stackRef} style={{ '--n': workSteps.length }}>
          <div className="wp-viewport">
            {workSteps.map(({ step, eyebrow, title, text, image }, i) => (
              <article key={step} className="wp-card" style={{ '--i': i }}>
                <div className="wp-inner">
                  <div className="wp-tab">
                    <b>{step}</b>
                    <span>{eyebrow}</span>
                  </div>
                  <div className="wp-body">
                    <div className="wp-content">
                      <span className="wp-eyebrow">{eyebrow}</span>
                      <h3 className="wp-title">{title}</h3>
                      <p className="wp-text">{text}</p>
                    </div>
                    <div className="wp-media">
                      <div className="wp-frame">
                        <img src={image} alt={title} />
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
