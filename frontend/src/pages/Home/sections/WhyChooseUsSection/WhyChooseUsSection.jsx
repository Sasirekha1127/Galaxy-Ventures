import { useEffect, useRef } from 'react';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import './WhyChooseUsSection.css';

const ICONS = {
  rocket: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 2.2c-2.6.9-5.1 2.7-6.9 5.1L3.3 8.4c-.5.2-.9.6-1 1.1l-.7 3.1c-.1.5.2 1 .7 1.1l2.8.7.9.9.7 2.8c.1.5.6.8 1.1.7l3.1-.7c.5-.1.9-.5 1.1-1l1.1-3.3c2.4-1.8 4.2-4.3 5.1-6.9.5-1.5.7-3.1.6-4.5 0-.5-.4-.9-.9-.9-1.4-.1-3 .1-4.5.6zM15 9a2 2 0 110-4 2 2 0 010 4zM4.2 16.8c-.9.9-1.3 2.5-1.4 3.4 0 .4.4.8.8.8.9-.1 2.5-.5 3.4-1.4.8-.8.8-2 0-2.8-.8-.8-2-.8-2.8 0z" />
    </svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  ),
  growth: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 4v15h18" />
      <path d="M7 15l4-4 3 3 6-6" />
      <path d="M16 8h4v4" />
    </svg>
  ),
  search: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L20.5 20.5" />
    </svg>
  ),
  document: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2.5H6a2 2 0 00-2 2v15a2 2 0 002 2h12a2 2 0 002-2V8.5z" />
      <path d="M14 2.5v6h6" />
      <path d="M8 13h8" />
      <path d="M8 17h6" />
      <path d="M8 9h3" />
    </svg>
  ),
  payment: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
      <circle cx="12" cy="12" r="3" />
      <path d="M6 9.5v5" />
      <path d="M18 9.5v5" />
    </svg>
  ),
};

export default function WhyChooseUsSection({
  label = 'Why Choose Us',
  title = 'Why Property Owners Choose Galaxy Ventures',
  items = [],
}) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || items.length === 0) return undefined;

    let nextSlot = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        const now = performance.now();
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach(({ target }) => {
            const start = Math.max(now, nextSlot);
            target.style.setProperty('--delay', `${start - now}ms`);
            target.classList.add('is-visible');
            nextSlot = start + 250;
            observer.unobserve(target);
          });
      },
      { threshold: 0.35 },
    );

    sectionEl.querySelectorAll('.home-why-item').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  if (!items || items.length === 0) return null;

  return (
    <section ref={sectionRef} className="home-why-choose pt-115 pb-80">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <SectionTitle
              label={label}
              title={title}
              className="text-center mb-60"
              before
            />
          </div>
        </div>

        <div className="row justify-content-center">
          {items.map(({ id, icon, title: itemTitle, description }) => (
            <div className="col-lg-4 col-md-6" key={id}>
              <div className="home-why-item mb-50">
                <div className={`home-why-icon home-why-icon--${icon}`}>
                  {ICONS[icon] || ICONS.document}
                </div>
                <h5 className="home-why-title">{itemTitle}</h5>
                <p className="home-why-desc">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
