import { useLayoutEffect, useRef } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import { scrollPageToTop } from '../../../../hooks/useSmoothScroll';
import { getServiceDetailPath } from '../../../../routes/paths';
import { resolveMediaUrl } from '../../../../services/api';
import { gsap, ScrollTrigger } from '../../../../utils/gsap';
import { FALLBACK_IMAGE_SRC, handleImageError } from '../../../../utils/imageFallback';
import './ServiceDetailOverview.css';

export default function ServiceDetailOverview({
  category,
  categoryServices = [],
  allServices = [],
  service,
}) {
  const { openEnquiry } = useOutletContext() ?? {};
  const rowRef = useRef(null);
  const sidebarRef = useRef(null);

  useLayoutEffect(() => {
    const row = rowRef.current;
    const sidebar = sidebarRef.current;
    if (!row || !sidebar) return undefined;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 992px)', () => {
      const getPinSpan = () => Math.max(0, row.offsetHeight - sidebar.offsetHeight);
      if (getPinSpan() < 40) return undefined;

      const trigger = ScrollTrigger.create({
        trigger: row,
        start: 'top 100px',
        end: () => `+=${getPinSpan()}`,
        pin: sidebar,
        pinSpacing: false,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      });

      return () => trigger.kill();
    });

    ScrollTrigger.refresh();

    return () => mm.revert();
  }, [service?.id, service?.slug]);

  if (!service) return null;

  const sidebarServices = allServices.length > 0 ? allServices : categoryServices;

  return (
    <section className="sd-overview pt-110 pb-100">
      <div className="container">
        <div className="row gy-5 align-items-start" ref={rowRef}>
          <div className="col-lg-8">
            <div className="sd-hero-media mb-35">
              <img
                src={resolveMediaUrl(service.image) || FALLBACK_IMAGE_SRC}
                alt={service.title}
                onError={handleImageError}
              />
              <div className="sd-media-badge">
                <span className="sd-media-badge__num">{service.number}</span>
                <span className="sd-media-badge__cat">{category?.name || service.category}</span>
              </div>
              <div className="sd-mobile-enquiry d-lg-none">
                <ThemeButton onClick={() => openEnquiry?.(service.title)}>
                  Enquire Now
                </ThemeButton>
              </div>
            </div>

            <div className="sd-intro mb-40">
              <p className="sd-tagline">{service.tagline}</p>
              <h2 className="sd-heading">What This Service Covers</h2>
              <p className="sd-copy">{service.overview}</p>
            </div>

            <div className="sd-block sd-deliverables mb-40">
              <h3 className="sd-subheading">Key Deliverables &amp; Scope</h3>
              <ul className="sd-checklist">
                {(service.deliverables || []).map((item) => (
                  <li key={item}>
                    <span className="sd-check-icon" aria-hidden="true">
                      <i className="far fa-check" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sd-block mb-40">
              <h3 className="sd-subheading">How We Execute</h3>
              <div className="row gy-4">
                {(service.processSteps || []).map((step) => (
                  <div className="col-md-4" key={step.step}>
                    <div className="sd-step-card">
                      <span className="sd-step-card__num">{step.step}</span>
                      <h4 className="sd-step-card__title">{step.title}</h4>
                      <p className="sd-step-card__text">{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="sd-ideal">
              <h3 className="sd-subheading">Ideal For</h3>
              <div className="sd-ideal-tags">
                {(service.idealFor || []).map((audience) => (
                  <span key={audience} className="sd-ideal-tag">
                    <i className="far fa-building" aria-hidden="true" />
                    {audience}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <aside className="col-lg-4">
            <div className="sd-sticky-sidebar" ref={sidebarRef}>
              <div className="sd-summary-card d-none d-lg-block mb-20">
                <div className="sd-summary-actions">
                  <ThemeButton onClick={() => openEnquiry?.(service.title)}>
                    Enquire Now
                  </ThemeButton>
                </div>
              </div>

              {categoryServices.length > 1 && (
                <div className="sd-nav-card mb-20">
                  <h4 className="sd-nav-card__title">Services in {category?.name}</h4>
                  <ul className="sd-nav-list">
                    {categoryServices.map((item, idx) => {
                      const isCurrent = item.slug === service.slug || item.id === service.id;
                      return (
                        <li key={item.slug || item.id}>
                          <Link
                            to={getServiceDetailPath(item.slug || item.id)}
                            className={`sd-nav-link${isCurrent ? ' is-current' : ''}`}
                            aria-current={isCurrent ? 'page' : undefined}
                            onClick={scrollPageToTop}
                          >
                            <span className="sd-nav-link__num">{String(idx + 1).padStart(2, '0')}</span>
                            <span className="sd-nav-link__label">{item.title}</span>
                            <i className="far fa-arrow-right" aria-hidden="true" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="sd-nav-card">
                <h4 className="sd-nav-card__title">Explore Property Services</h4>
                <ul className="sd-nav-list">
                  {sidebarServices.map((item) => {
                    const isCurrent = item.slug === service.slug || item.id === service.id;
                    return (
                      <li key={item.slug || item.id}>
                        <Link
                          to={getServiceDetailPath(item.slug || item.id)}
                          className={`sd-nav-link${isCurrent ? ' is-current' : ''}`}
                          aria-current={isCurrent ? 'page' : undefined}
                          onClick={scrollPageToTop}
                        >
                          <span className="sd-nav-link__num">{item.number}</span>
                          <span className="sd-nav-link__label">{item.title}</span>
                          <i className="far fa-arrow-right" aria-hidden="true" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
