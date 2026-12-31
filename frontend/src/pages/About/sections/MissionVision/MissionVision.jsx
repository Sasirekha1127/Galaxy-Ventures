import { useState } from 'react';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import useInView from '../../../../hooks/useInView';
import './MissionVision.css';

export default function MissionVision({ content, pillars = [] }) {
  const [sectionRef, inView] = useInView(0.12);
  const [active, setActive] = useState(0);

  if (!pillars || pillars.length === 0) return null;

  const safeActive = active < pillars.length ? active : 0;
  const current = pillars[safeActive];

  return (
    <section
      ref={sectionRef}
      className={`mv-section gray-bg pt-110 pb-110${inView ? ' is-in' : ''}`}
    >
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <SectionTitle
              className="text-center mb-55"
              label={content?.visionSectionLabel || 'Vision & Values'}
              before
              animated={false}
              title={content?.visionSectionTitle || 'Built Today With Clear Principles That Last'}
            />
          </div>
        </div>

        <div className="mv-showcase">
          <div className="mv-tabs" role="tablist" aria-label="Vision and values">
            {pillars.map(({ id, tag, title }, index) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`mv-tab-${id}`}
                aria-selected={safeActive === index}
                aria-controls="mv-panel"
                className={`mv-tab${safeActive === index ? ' is-active' : ''}`}
                onClick={() => setActive(index)}
              >
                <span className="mv-tab__num">{String(index + 1).padStart(2, '0')}</span>
                <span className="mv-tab__body">
                  <span className="mv-tab__tag">{tag}</span>
                  <span className="mv-tab__title">{title}</span>
                </span>
                <i className="far fa-arrow-right mv-tab__arrow" aria-hidden="true" />
              </button>
            ))}
          </div>

          <div
            className="mv-panel"
            id="mv-panel"
            role="tabpanel"
            aria-labelledby={`mv-tab-${current.id}`}
            key={current.id}
          >
            <span className="mv-panel__ghost" aria-hidden="true">
              {String(safeActive + 1).padStart(2, '0')}
            </span>

            <div className="mv-panel__head">
              <span className="mv-panel__icon" aria-hidden="true">
                <i className={`far ${current.icon || 'fa-compass'}`} />
              </span>
              <span className="mv-panel__tag">{current.tag}</span>
            </div>

            <h3 className="mv-panel__title">{current.title}</h3>

            {current.text && <p className="mv-panel__text">{current.text}</p>}

            {current.points && current.points.length > 0 && (
              <ul className="mv-panel__list">
                {current.points.map((point) => (
                  <li key={point}>
                    <i className="far fa-check" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
