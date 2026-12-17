import { useEffect, useRef } from 'react';
import image from '../../../../assets/images/home/reveal/reveal-1.jpg';
import './WhyChooseUs.css';

const TITLE = 'Complete Property Management & Asset Protection';

const POINTS = [
  'One dedicated team across all 9 management services',
  'Scheduled on-site visits with clear photo updates',
  'Legal opinion, due diligence & document recovery care',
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
              <div className="wcu-build" role="img" aria-label="Galaxy Ventures managed residential property">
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
              <span className="wcu-label">Dedicated Property Care</span>

              <h2 className="wcu-title">
                {TITLE.split(' ').map((word, i) => (
                  <span key={word}>
                    <span className="wcu-word" style={{ '--i': i }}>{word}</span>{' '}
                  </span>
                ))}
              </h2>

              <p className="wcu-lead">
                Galaxy Ventures is dedicated exclusively to Property Management—protecting your
                homes, apartments, open plots, and commercial units through verified legal checks,
                regular site inspections, vetted tenants, and dependable upkeep.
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