import { useEffect, useRef } from 'react';
import { resolveMediaUrl } from '../../../../services/api';
import { bgImage } from '../../../../utils/bgImage';
import './HowItWorksSection.css';

const STEP_ICONS = {
  contract: (
    <>
      <path d="M14 2.5H6a2 2 0 00-2 2v15a2 2 0 002 2h9" />
      <path d="M8 8.5h6" />
      <path d="M8 12.5h5" />
      <path d="M8 16.5h3.5" />
      <path d="M15.5 19.5l5-5a1.4 1.4 0 00-2-2l-5 5v2h2z" />
    </>
  ),
  audit: (
    <>
      <rect x="4" y="3" width="13" height="18" rx="2" />
      <path d="M8 8h5" />
      <path d="M8 12h5" />
      <path d="M8 16h3" />
      <path d="M15.5 14l4.5-2.5v5L15.5 19z" />
    </>
  ),
  screening: (
    <>
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8" />
      <path d="M12 17v4" />
      <path d="M12 7.5l3 1.7v3.4l-3 1.7-3-1.7V9.2z" />
      <path d="M12 10.9l3-1.7M12 10.9v3.4M12 10.9L9 9.2" />
    </>
  ),
  marketing: (
    <>
      <rect x="7" y="4" width="13" height="9" rx="1.5" />
      <path d="M10.5 8.5h6" />
      <path d="M4 13v6a2 2 0 002 2h5a3 3 0 003-3v-5" />
      <path d="M13 13v4" />
    </>
  ),
  moveIn: (
    <>
      <path d="M4 10.5L12 4l8 6.5V20a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 20z" />
      <path d="M9.5 14.5l1.8 1.8 3.5-3.5" />
    </>
  ),
  inspection: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M8 10.5l1.7 1.7 3.3-3.3" />
      <path d="M15.5 15.5L20 20" />
    </>
  ),
  replacement: (
    <>
      <path d="M4 4.5h8l2 2V15H4z" />
      <path d="M10 9.5h8l2 2V20h-10z" />
      <path d="M16 4.5a4 4 0 013.5 3" />
      <path d="M19.5 5v2.5H17" />
    </>
  ),
  renewal: (
    <>
      <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
      <path d="M14 3v6h6" />
      <path d="M8.5 14.5l2 2 4.5-4.5" />
    </>
  ),
};

export default function HowItWorksSection({ content, steps = [] }) {
  const sectionRef = useRef(null);

  // Steps that scroll into view drop one by one; their content follows the icons
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || steps.length === 0) return undefined;

    let nextSlot = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        const now = performance.now();

        visible.forEach(({ target }) => {
          const start = Math.max(now, nextSlot);
          target.style.setProperty('--delay', `${start - now}ms`);
          nextSlot = start + 350;
        });

        visible.forEach(({ target }, i) => {
          target.style.setProperty('--content-delay', `${nextSlot - now + 700 + i * 150}ms`);
          target.classList.add('is-visible');
          observer.unobserve(target);
        });
      },
      { threshold: 0.35 },
    );

    sectionEl.querySelectorAll('.home-how-step').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [steps]);

  if (!content || steps.length === 0) return null;

  const bgUrl = resolveMediaUrl(content.howBgImage);

  return (
    <section
      ref={sectionRef}
      className="home-how-it-works bg_cover pt-105 pb-80"
      style={bgUrl ? bgImage(bgUrl) : undefined}
    >
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="home-how-header text-center mb-60">
              <span className="home-how-eyebrow" data-aos="fade-down" data-aos-duration="900">
                {content.howEyebrow}
              </span>
              <h2 className="home-how-title text-anm">{content.howTitle}</h2>
              <p className="home-how-subtitle">{content.howSubtitle}</p>
            </div>
          </div>
        </div>

        <div className="row justify-content-center">
          {steps.map(({ id, step, title, desc, icon }) => (
            <div className="col-lg-3 col-sm-6 home-how-col" key={id}>
              <div className="home-how-step">
                <div className="home-how-circle">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {STEP_ICONS[icon] || STEP_ICONS.contract}
                  </svg>
                </div>
                <div className="home-how-content">
                  <span className="home-how-num">Step {step}</span>
                  <h3 className="home-how-label">{title}</h3>
                  <p className="home-how-desc">{desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
