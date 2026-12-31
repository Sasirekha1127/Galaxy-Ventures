import { useLayoutEffect, useRef } from 'react';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import { resolveMediaUrl } from '../../../../services/api';
import { gsap, ScrollTrigger } from '../../../../utils/gsap';
import { FALLBACK_IMAGE_SRC, handleImageError } from '../../../../utils/imageFallback';
import './NriServicesSection.css';

export default function NriServicesSection({ sections, services = [], onEnquire }) {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const root = sectionRef.current;
    if (!root || services.length === 0) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.nri-stagger-card', {
        y: 22,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.nri-services-grid',
          start: 'top 90%',
          once: true,
        },
      });
    }, root);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [services.length]);

  return (
    <section ref={sectionRef} className="nri-services-sec gray-bg pt-110 pb-100">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-xl-8 col-lg-9">
            <SectionTitle
              label={sections?.servicesEyebrow || 'Our NRI services'}
              title={sections?.servicesHeading || 'Complete NRI Property Solutions in India'}
              before
              className="text-center mb-20"
            />
            {sections?.servicesSubtitle && (
              <p className="nri-sec-subtitle text-center mb-55">{sections.servicesSubtitle}</p>
            )}
          </div>
        </div>

        <div className="row gy-4 nri-services-grid">
          {services.map((svc, idx) => (
            <div className="col-xl-4 col-md-6" key={svc.id || svc.slug}>
              <article className="nri-service-card nri-stagger-card">
                <div className="nri-service-card__media">
                  <img
                    src={resolveMediaUrl(svc.image) || FALLBACK_IMAGE_SRC}
                    alt={svc.title}
                    loading="lazy"
                    onError={handleImageError}
                  />
                  <span className="nri-service-card__num">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="nri-service-card__body">
                  <h3 className="nri-service-card__title">{svc.title}</h3>
                  <p className="nri-service-card__desc">{svc.shortDescription}</p>
                  <ul className="nri-service-card__list">
                    {(svc.highlights || []).map((point) => (
                      <li key={point}>
                        <i className="far fa-check" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="nri-card-btn"
                    onClick={() => onEnquire(svc.enquiryCategory || svc.title)}
                  >
                    <span>{svc.ctaText || 'Enquire Now'}</span>
                    <i className="far fa-arrow-right" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
