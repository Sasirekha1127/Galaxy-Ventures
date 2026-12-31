import { memo, useEffect, useRef } from 'react';
import studioBgImg from '../../../../assets/nri-why-studio-bg.jpg';
import './NriWhyChooseSection.css';

/* Subtle studio light specks behind the acrylic blocks */
const BOKEH = [
  { x: 47, y: 9, s: 1.6 },
  { x: 58, y: 18, s: 2.6 },
  { x: 70, y: 7, s: 1.2 },
  { x: 84, y: 22, s: 3.2 },
  { x: 91, y: 52, s: 1.8 },
  { x: 36, y: 33, s: 1.4 },
  { x: 78, y: 70, s: 2.2 },
  { x: 30, y: 78, s: 1.5 },
];

const BLOCK_LINE_ICONS = {
  shield: (
    <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="7" width="24" height="22" rx="3.5" />
      <path d="M6 13.5h24" />
      <circle cx="10.5" cy="10.2" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="14" cy="10.2" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="17.5" cy="10.2" r="0.9" fill="currentColor" stroke="none" />
      <path d="M13 21.5l3 3 7-7" />
    </svg>
  ),
  layers: (
    <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6l12 6.5L18 19 6 12.5 18 6z" />
      <path d="M6 18.5L18 25l12-6.5" />
      <path d="M6 24.5L18 31l12-6.5" />
    </svg>
  ),
  camera: (
    <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="14" cy="21" r="6.2" />
      <circle cx="22" cy="21" r="6.2" />
      <circle cx="18" cy="14" r="6.2" />
    </svg>
  ),
  userCheck: (
    <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 11l-7 7 7 7" />
      <path d="M22 11l7 7-7 7" />
      <path d="M20 9l-4 18" />
    </svg>
  ),
  globe: (
    <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 27v-6" />
      <path d="M14 27V17" />
      <path d="M20 27v-9" />
      <path d="M26 27V11" />
      <path d="M8 14.5l7.5-4 4.5 2.5 6.5-6" />
      <path d="M23 7h3.5v3.5" />
    </svg>
  ),
};

const BLOCK_ICONS_BY_INDEX = [
  BLOCK_LINE_ICONS.shield,
  BLOCK_LINE_ICONS.layers,
  BLOCK_LINE_ICONS.camera,
  BLOCK_LINE_ICONS.userCheck,
  BLOCK_LINE_ICONS.globe,
];

function NriWhyChooseSection({ sections, onEnquire }) {
  const stageRef = useRef(null);
  const blocks = Array.isArray(sections?.whyFeatures) ? sections.whyFeatures.slice(0, 5) : [];

  // One-time entrance trigger: runs once cleanly without ever hiding or resetting on scroll up/down
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || blocks.length === 0) return undefined;

    const triggerReveal = () => stageEl.classList.add('is-revealed');

    if (stageEl.getBoundingClientRect().top <= (window.innerHeight || 900) * 1.1) {
      triggerReveal();
      return undefined;
    }

    if (typeof IntersectionObserver === 'undefined') {
      triggerReveal();
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting || entry.boundingClientRect.top <= (window.innerHeight || 900))) {
          triggerReveal();
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '80px 0px' },
    );

    observer.observe(stageEl);
    return () => observer.disconnect();
  }, [blocks.length]);

  if (blocks.length === 0) return null;

  return (
    <section className="nri-glass-wcu">
      <div className="nri-glass-wcu__top-head">
        <div className="container">
          <div className="nri-glass-wcu__display-wrap">
            <h2 className="nri-glass-wcu__display">
              Why <span>Choose Us</span>
            </h2>
            <p className="nri-glass-wcu__subline">
              {sections?.whyHeading || 'TRUSTED CARE THAT PROTECTS YOUR ASSETS'}
            </p>
          </div>
        </div>
      </div>

      <div ref={stageRef} className="nri-glass-wcu__stage">
        <img
          src={studioBgImg}
          alt="Studio view of Galaxy Ventures NRI Property Care"
          width="1340"
          height="796"
          className="nri-glass-wcu__bg"
          loading="eager"
          decoding="sync"
        />

        <div className="nri-glass-wcu__tint" aria-hidden="true" />
        <div className="nri-glass-wcu__bg-fade" aria-hidden="true" />
        <div className="nri-glass-wcu__rays" aria-hidden="true" />
        <div className="nri-glass-wcu__glow" aria-hidden="true" />
        <div className="nri-glass-wcu__bokeh" aria-hidden="true">
          {BOKEH.map((b, i) => (
            <span
              key={i}
              style={{
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: `${b.s}%`,
                aspectRatio: '1 / 1',
              }}
            />
          ))}
        </div>

        {/* Left Introductory Copy & CTA */}
        <div className="nri-glass-wcu__intro">
          <div className="nri-glass-wcu__badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19h16" />
              <path d="M6 15l4-4 3.5 3L19 8" />
              <path d="M15.5 8H19v3.5" />
            </svg>
          </div>
          <span className="nri-glass-wcu__eyebrow">
            {sections?.whyEyebrow || 'Why Choose Us'}
          </span>
          <p className="nri-glass-wcu__lead">
            Practical, transparent property care built for overseas owners — protecting your Indian
            land and homes today and beyond.
          </p>
          <span className="nri-glass-wcu__rule" aria-hidden="true" />
          <button
            type="button"
            className="nri-glass-wcu__cta"
            onClick={() => onEnquire?.('Complete Property Management')}
          >
            <span>PROTECT YOUR PROPERTY FROM ABROAD</span>
            <i className="far fa-arrow-right" aria-hidden="true" />
          </button>
        </div>

        {/* 5 stacked 3D translucent teal-navy acrylic glass blocks */}
        <div className="nri-glass-wcu__stack" role="list">
          {blocks.map((block, idx) => (
            <article
              key={block.title || idx}
              role="listitem"
              tabIndex={0}
              className={`nri-glass-block nri-glass-block--${idx + 1}`}
              style={{ '--enter-delay': `${idx * 70}ms` }}
            >
              <div className="nri-glass-block__inner">
                <div className="nri-glass-block__copy">
                  <h3>{block.title}</h3>
                  <p>{block.description}</p>
                </div>
                <span className="nri-glass-block__divider" aria-hidden="true" />
                <div className="nri-glass-block__icon">
                  {BLOCK_ICONS_BY_INDEX[idx] || BLOCK_LINE_ICONS[block.icon] || BLOCK_LINE_ICONS.shield}
                </div>
                <span className="nri-glass-block__shine" aria-hidden="true" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default memo(NriWhyChooseSection);
