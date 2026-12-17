import { useEffect, useMemo, useState } from 'react';
import DoorServiceCard from '../../../../components/common/DoorServiceCard/DoorServiceCard';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import background from '../../../../assets/images/home/bg/service-bg.jpg';
import {
  propertyManagementOverview,
  serviceCategories,
  services,
} from '../../../../data/services';
import { getServiceDetailPath } from '../../../../routes/paths';
import { bgImage } from '../../../../utils/bgImage';
import { ScrollTrigger } from '../../../../utils/gsap';
import './ServicesGrid.css';

export default function ServicesGrid() {
  const [activeCategory, setActiveCategory] = useState('All Services');

  const filteredServices = useMemo(() => {
    if (activeCategory === 'All Services') return services;
    return services.filter((service) => service.category === activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeCategory]);

  return (
    <section className="services-grid-section gray-bg pt-110 pb-100" style={bgImage(background)}>
      <div className="container">
        <div className="pm-umbrella-card mb-55">
          <div className="row align-items-center gy-4">
            <div className="col-lg-7">
              <SectionTitle
                label={propertyManagementOverview.eyebrow}
                title={propertyManagementOverview.title}
                animated={false}
                className="mb-15"
              />
              <p className="pm-umbrella-desc">{propertyManagementOverview.description}</p>
            </div>
            <div className="col-lg-5">
              <ul className="pm-umbrella-list">
                {propertyManagementOverview.highlights.map((item) => (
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

          <div className="pm-filter-tabs" role="tablist" aria-label="Filter property management services">
            {serviceCategories.map((category) => {
              const count =
                category === 'All Services'
                  ? services.length
                  : services.filter((s) => s.category === category).length;

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === category}
                  className={`pm-tab-btn${activeCategory === category ? ' is-active' : ''}`}
                  onClick={() => setActiveCategory(category)}
                >
                  <span>{category}</span>
                  <span className="pm-tab-count">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="row gy-5 services-door-grid">
          {filteredServices.map((service) => (
            <div className="col-xl-4 col-md-6 col-sm-12" key={service.id}>
              <DoorServiceCard
                title={service.title}
                image={service.image}
                description={service.description}
                path={getServiceDetailPath(service.id)}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
