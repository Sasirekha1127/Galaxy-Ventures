import { Fragment, useRef } from 'react';
import DoorServiceCard from '../../../../components/common/DoorServiceCard/DoorServiceCard';
import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import lineBefore from '../../../../assets/icons/line1.png';
import lineAfter from '../../../../assets/icons/line2.png';
import background from '../../../../assets/images/home/bg/service-bg.jpg';
import { services } from '../../../../data/services';
import useInView from '../../../../hooks/useInView';
import useSlick from '../../../../hooks/useSlick';
import { PATHS, getServiceDetailPath } from '../../../../routes/paths';
import { bgImage } from '../../../../utils/bgImage';
import './ServicesSlider.css';

const TITLE_WORDS = [
  { text: 'Complete', accent: false },
  { text: 'Property', accent: false },
  { text: 'Management', accent: false },
  { text: '&', accent: false },
  { text: 'Legal', accent: true },
  { text: 'Care', accent: true },
  { text: 'Services', accent: true },
];

export default function ServicesSlider() {
  const [sectionRef, inView] = useInView(0.05);
  const arrowsRef = useRef(null);
  const sliderRef = useSlick(() => ({
    slidesToShow: 4,
    slidesToScroll: 1,
    arrows: true,
    appendArrows: arrowsRef.current,
    responsive: [
      { breakpoint: 1450, settings: { slidesToShow: 3 } },
      { breakpoint: 1200, settings: { slidesToShow: 2 } },
      { breakpoint: 767, settings: { slidesToShow: 1 } },
    ],
  }));

  return (
    <section
      ref={sectionRef}
      className={`renvia-service_one gray-bg pt-115 pb-80 ${inView ? 'is-in' : ''}`}
      style={bgImage(background)}
    >
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-xxl-7 col-xl-9 col-lg-10">
            <div className="section-title text-center mb-15 srv-heading">
              <span className="sub-title srv-eyebrow">
                <img src={lineBefore} alt="line" />
                Property Management
                <img src={lineAfter} alt="line" />
              </span>
              <h2 className="srv-drop-title" aria-label="Complete Property Management & Legal Care Services">
                {TITLE_WORDS.map(({ text, accent }, idx) => (
                  <Fragment key={`${text}-${idx}`}>
                    <span
                      className={`srv-drop-word${accent ? ' is-accent' : ''}`}
                      style={{ '--w': idx }}
                    >
                      {text}
                    </span>
                    {idx < TITLE_WORDS.length - 1 ? ' ' : ''}
                  </Fragment>
                ))}
              </h2>
            </div>
          </div>
        </div>
        <div className="service-top-action">
          <div className="renvia-button">
            <ThemeButton to={PATHS.services}>See All Services</ThemeButton>
          </div>
        </div>
        <div className="service-slider" ref={sliderRef}>
          {services.map((service) => (
            <DoorServiceCard
              key={service.id}
              title={service.title}
              image={service.image}
              description={service.description}
              path={getServiceDetailPath(service.id)}
            />
          ))}
        </div>
        <div className="service-arrows service-arrows--bottom" ref={arrowsRef} />
      </div>
    </section>
  );
}
