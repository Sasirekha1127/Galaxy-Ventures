import { useEffect, useMemo, useRef, useState } from 'react';
import DoorServiceCard from '../../../../components/common/DoorServiceCard/DoorServiceCard';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import { useSite } from '../../../../context/SiteContext';
import { getServiceDetailPath } from '../../../../routes/paths';
import { resolveMediaUrl } from '../../../../services/api';
import { bgImage } from '../../../../utils/bgImage';
import { gsap, ScrollSmoother, ScrollTrigger } from '../../../../utils/gsap';
import './ServicesGrid.css';

function getCategoryIcon(slug = '') {
  const key = String(slug).toLowerCase();
  if (key === 'all') return 'far fa-th-large';
  if (key.includes('opinion')) return 'far fa-balance-scale';
  if (key.includes('diligence')) return 'far fa-clipboard-check';
  if (key.includes('personal')) return 'far fa-home';
  if (key.includes('rental')) return 'far fa-key';
  if (key.includes('representation')) return 'far fa-briefcase';
  if (key.includes('documentation')) return 'far fa-file-alt';
  return 'far fa-layer-group';
}

export default function ServicesGrid({ overview, categories = [], services = [] }) {
  const { settings } = useSite();

  const categoryTabs = useMemo(() => {
    const mapped = categories.map((cat) => {
      const catServices =
        Array.isArray(cat.services) && cat.services.length > 0
          ? cat.services
          : services.filter((s) => s.categoryId === cat.id || s.category === cat.name);

      return {
        key: cat.slug || String(cat.id),
        label: cat.name,
        description: cat.description || '',
        icon: getCategoryIcon(cat.slug),
        count: catServices.length,
        services: catServices,
      };
    });

    return [
      {
        key: 'all',
        label: 'All Services',
        description:
          overview?.description ||
          'Browse our complete suite of property management, rental care, due diligence and legal advisory services.',
        icon: getCategoryIcon('all'),
        count: services.length,
        services,
      },
      ...mapped,
    ];
  }, [categories, services, overview?.description]);

  const [activeKey, setActiveKey] = useState('all');
  const explorerRef = useRef(null);
  const railRef = useRef(null);
  const showcaseRef = useRef(null);

  useEffect(() => {
    if (categoryTabs.length === 0) return;
    if (!categoryTabs.some((t) => t.key === activeKey)) {
      setActiveKey('all');
    }
  }, [categoryTabs, activeKey]);

  const activeTab = useMemo(
    () => categoryTabs.find((t) => t.key === activeKey) || categoryTabs[0] || null,
    [categoryTabs, activeKey],
  );

  const visibleServices = activeTab?.services || [];

  const handleSelectCategory = (key) => {
    setActiveKey(key);
    const explorerEl = explorerRef.current;
    if (explorerEl && explorerEl.getBoundingClientRect().top < 96) {
      const smoother = ScrollSmoother.get();
      if (smoother) {
        smoother.scrollTo(explorerEl, true, 'top 104px');
      } else {
        explorerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  // Keep "Explore Categories" rail cleanly aligned with scroll inside GSAP ScrollSmoother
  // without ever overflowing past the bottom of the service cards column.
  useEffect(() => {
    const explorerEl = explorerRef.current;
    const railEl = railRef.current;
    const showcaseEl = showcaseRef.current;
    if (!explorerEl || !railEl || !showcaseEl) return undefined;

    gsap.set(railEl, { y: 0 });
    const mm = gsap.matchMedia();
    let rafId = 0;
    let resizeObserver = null;

    rafId = window.requestAnimationFrame(() => {
      mm.add('(min-width: 992px)', () => {
        const getMaxTravel = () =>
          Math.max(0, showcaseEl.offsetHeight - railEl.offsetHeight);

        const st = ScrollTrigger.create({
          trigger: explorerEl,
          start: 'top 104px',
          end: () => `+=${Math.max(1, getMaxTravel())}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const maxTravel = getMaxTravel();
            gsap.set(railEl, {
              y: maxTravel > 12 ? self.progress * maxTravel : 0,
            });
          },
          onRefresh: (self) => {
            const maxTravel = getMaxTravel();
            gsap.set(railEl, {
              y: maxTravel > 12 ? self.progress * maxTravel : 0,
            });
          },
          onLeaveBack: () => gsap.set(railEl, { y: 0 }),
        });

        return () => {
          st.kill();
          gsap.set(railEl, { y: 0 });
        };
      });

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          ScrollTrigger.refresh();
        });
        resizeObserver.observe(showcaseEl);
        resizeObserver.observe(railEl);
      }

      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      mm.revert();
      gsap.set(railEl, { y: 0 });
    };
  }, [activeKey, visibleServices.length]);

  const bgUrl = resolveMediaUrl(overview?.bgImage);
  const cardBtnText = settings?.serviceCardBtnText || 'View service';

  return (
    <section
      className="services-grid-section gray-bg pt-105 pb-100"
      style={bgUrl ? bgImage(bgUrl) : undefined}
    >
      <div className="container">
        {overview && (
          <div className="pm-umbrella-card mb-45">
            <div className="row align-items-center gy-4">
              <div className="col-lg-7">
                <SectionTitle
                  label={overview.eyebrow}
                  title={overview.title}
                  animated={false}
                  className="mb-15"
                />
                <p className="pm-umbrella-desc">{overview.description}</p>
              </div>
              <div className="col-lg-5">
                <ul className="pm-umbrella-list">
                  {(overview.highlights || []).map((item) => (
                    <li key={item}>
                      <span className="pm-check-badge">
                        <i className="far fa-check" aria-hidden="true" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        <div ref={explorerRef} className="row g-4 align-items-start pm-explorer">
          {/* Left Sticky Category Directory Rail */}
          <aside className="col-xl-4 col-lg-4">
            <div ref={railRef} className="pm-cat-rail">
              <div className="pm-cat-rail__head">
                <span className="pm-cat-rail__eyebrow">Service Directory</span>
                <h3>Explore Categories</h3>
              </div>

              <div
                className="pm-cat-rail__list"
                role="tablist"
                aria-label="Filter services by category"
              >
                {categoryTabs.map((tab) => {
                  const isActive = activeTab?.key === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`pm-rail-item${isActive ? ' is-active' : ''}`}
                      onClick={() => handleSelectCategory(tab.key)}
                    >
                      <span className="pm-rail-item__icon" aria-hidden="true">
                        <i className={tab.icon} />
                      </span>
                      <span className="pm-rail-item__label">{tab.label}</span>
                      <span className="pm-rail-item__count">{tab.count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Active Category Context + Service Cards Grid */}
          <div ref={showcaseRef} className="col-xl-8 col-lg-8">
            {activeTab && (
              <div className="pm-active-bar">
                <div className="pm-active-bar__top">
                  <h4>{activeTab.label}</h4>
                  <span className="pm-active-bar__badge">
                    {visibleServices.length}{' '}
                    {visibleServices.length === 1 ? 'Service' : 'Services'}
                  </span>
                </div>
                {activeTab.description && (
                  <p className="pm-active-bar__desc">{activeTab.description}</p>
                )}
              </div>
            )}

            <div className="row gy-4 services-door-grid">
              {visibleServices.map((service) => (
                <div
                  className="col-md-6 col-sm-12"
                  key={`${activeTab?.key}-${service.slug || service.id}`}
                >
                  <DoorServiceCard
                    title={service.title}
                    image={resolveMediaUrl(service.image)}
                    description={service.description}
                    path={getServiceDetailPath(service.slug || service.id)}
                    buttonText={cardBtnText}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
