import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import { PROPERTY_TYPE_ICONS } from '../nriShared';
import './NriPropertyTypesSection.css';

const iconClass = (pt) => `far ${PROPERTY_TYPE_ICONS[pt.icon] || 'fa-building'}`;

export default function NriPropertyTypesSection({ sections }) {
  const propertyTypes = sections?.propertyTypes || [];

  return (
    <section className="nri-types-sec gray-bg pt-110 pb-100">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <SectionTitle label="Property Coverage" title="Property Types We Manage" before className="text-center mb-55" />
          </div>
        </div>

        <div className="row gy-4 justify-content-center">
          {propertyTypes.map((pt, idx) => (
            <div className="col-xl-4 col-md-6" key={pt.title || idx}>
              <article className="nri-flip" tabIndex={0} style={{ '--i': idx }}>
                <div className="nri-flip__inner">
                  <div className="nri-flip__face nri-flip__front">
                    <span className="nri-flip__icon"><i className={iconClass(pt)} aria-hidden="true" /></span>
                    <h3>{pt.title}</h3>
                  </div>
                  <div className="nri-flip__face nri-flip__back">
                    <i className={iconClass(pt)} aria-hidden="true" />
                    <h4>{pt.title}</h4>
                    <p>{pt.description}</p>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}