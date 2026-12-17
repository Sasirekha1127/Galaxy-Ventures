import { useEffect, useRef } from 'react';
import image from '../../../../assets/images/home/reveal/reveal-1.jpg';
import './WhyChooseUs.css';

const TITLE = 'World Of Smart Spaces & Luxury Development';

const POINTS = [
  'Access to pre-launch & off-market estates',
  'Full legal opinion, due diligence & upkeep',
  '24/7 private concierge & asset care',
];

export default function WhyChooseUs() {
  const sectionRef = useRef(null);

  useEffect(() => {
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

    sectionRef.current.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="wcu pt-115 pb-105">
      <div className="container">
        <div className="row align-items-center justify-content-center gy-5">
          <div className="col-xl-6 col-lg-8">
            <div className="wcu-visual" data-reveal>
              <div className="wcu-build" role="img" aria-label="Galaxy Ventures luxury real estate architecture">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div className="wcu-tower" style={{ '--i': i }} key={i}>
                    <img src={image} alt="" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-xl-6 col-lg-8">
            <div className="wcu-content" data-reveal>
              <span className="wcu-label">Built for Permanence</span>

              <h2 className="wcu-title">
                {TITLE.split(' ').map((word, i) => (
                  <span key={word}>
                    <span className="wcu-word" style={{ '--i': i }}>{word}</span>{' '}
                  </span>
                ))}
              </h2>

              <p className="wcu-lead">
                We are more than real estate advisors—we are long-term development, property
                management, and investment partners committed to architectural excellence and
                measurable wealth preservation.
              </p>

              <ul className="wcu-list">
                {POINTS.map((point, i) => (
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