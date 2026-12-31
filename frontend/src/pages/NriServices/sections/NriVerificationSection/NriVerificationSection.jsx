import { useState } from 'react';
import { Link } from 'react-router-dom';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import './NriVerificationSection.css';

const ICONS = {
  homeShield: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.5l7.5 3.2v5.6c0 5-3.2 9.1-7.5 10.7-4.3-1.6-7.5-5.7-7.5-10.7V5.7L12 2.5z" />
      <path d="M9.2 12.2l2 2 3.8-4.2" />
    </svg>
  ),
  compassDeal: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5l4.2-4.2a2 2 0 012.8 0l2 2 2-2a2 2 0 012.8 0L21 10.5" />
      <path d="M4.5 12l4.7 4.7a2 2 0 002.8 0l1.5-1.5" />
      <path d="M19.5 12l-4.2 4.2a2 2 0 01-2.8 0" />
      <path d="M9 12.5l3 3 4.5-4.5" />
    </svg>
  ),
};

export default function NriVerificationSection({ sections, onEnquire }) {
  const raw = Array.isArray(sections?.benefitsItems) ? sections.benefitsItems : [];
  const items = raw.filter((item) => item && item.title).slice(0, 2);
  const [active, setActive] = useState(0);
  if (items.length === 0) return null;
  const item = items[active] || items[0];

  return (
    <section className="nri-verify-sec pt-110 pb-100">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xl-8 col-lg-9 text-center">
            <SectionTitle
              label={sections?.benefitsEyebrow || 'Tailored NRI Pathways'}
              title={sections?.benefitsHeading || 'Protect What You Own — Or Exit With Clarity'}
              before
              className="text-center mb-20"
            />
            {sections?.benefitsDescription && (
              <p className="nri-verify__lead">{sections.benefitsDescription}</p>
            )}
          </div>
        </div>

        <div className="nri-orbit-switch">
          {items.map((it, idx) => (
            <button
              type="button"
              key={it.key || it.title || idx}
              className={idx === active ? 'is-active' : ''}
              aria-pressed={idx === active}
              onClick={() => setActive(idx)}
            >
              {it.badge || it.title}
            </button>
          ))}
        </div>

        <div className="nri-orbit" key={active}>
          <div className="nri-orbit__intro">
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
          </div>

          <div className="nri-orbit__map">
            <div className="nri-orbit__hub" aria-hidden="true">
              <span className="nri-orbit__sweep" />
              <span className="nri-orbit__ring" />
              <span className="nri-orbit__ring" />
              <span className="nri-orbit__core">{ICONS[item.icon] || ICONS.homeShield}</span>
            </div>
            {(item.checks || []).slice(0, 4).map((text, i) => (
              <div key={text || i} className={`nri-orbit__card nri-orbit__card--${i + 1}`} style={{ '--i': i }}>
                <b>{i + 1}</b>
                <p>{text}</p>
              </div>
            ))}
          </div>

          <div className="nri-orbit__notes">
            {item.intakeNote && <span><i className="fab fa-whatsapp" aria-hidden="true" /> {item.intakeNote}</span>}
            {item.turnaround && <span><i className="far fa-clock" aria-hidden="true" /> {item.turnaround}</span>}
          </div>
          <div className="nri-orbit__actions">
            <button type="button" onClick={() => onEnquire?.(item.servicePreset || 'Complete Property Management')}>
              {item.ctaText || 'Get Started'} <i className="far fa-arrow-right" aria-hidden="true" />
            </button>
            {item.detailPath && <Link to={item.detailPath}>Explore Services</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}