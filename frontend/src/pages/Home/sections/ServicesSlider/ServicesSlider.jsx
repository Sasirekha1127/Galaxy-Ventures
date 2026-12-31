import { Fragment, useMemo, useRef } from 'react';
import lineBefore from '../../../../assets/icons/line1.png';
import lineAfter from '../../../../assets/icons/line2.png';
import DoorServiceCard from '../../../../components/common/DoorServiceCard/DoorServiceCard';
import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import { useSite } from '../../../../context/SiteContext';
import useInView from '../../../../hooks/useInView';
import useSlick from '../../../../hooks/useSlick';
import { PATHS, getServiceDetailPath } from '../../../../routes/paths';
import { resolveMediaUrl } from '../../../../services/api';
import { bgImage } from '../../../../utils/bgImage';
import './ServicesSlider.css';

function splitTitleWithAccent(rawTitle) {
  const words = String(rawTitle || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const ampIndex = words.indexOf('&');
  const accentStart = ampIndex !== -1 ? ampIndex + 1 : Math.max(words.length - 3, 0);
  return words.map((text, idx) => ({
    text,
    accent: idx >= accentStart,
  }));
}

export default function ServicesSlider({ content, services = [] }) {
  const { settings } = useSite();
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

  const titleWords = useMemo(
    () => splitTitleWithAccent(content?.servicesTitle),
    [content?.servicesTitle],
  );

  if (!content || services.length === 0) return null;

  const bgUrl = resolveMediaUrl(content.servicesBgImage);

  return (
    <section
      ref={sectionRef}
      className={`renvia-service_one gray-bg pt-115 pb-80 ${inView ? 'is-in' : ''}`}
      style={bgUrl ? bgImage(bgUrl) : undefined}
    >
      <div className="container-fluid">
        <div className="row justify-content-center">
          <div className="col-xxl-7 col-xl-9 col-lg-10">
            <div className="section-title text-center mb-15 srv-heading">
              <span className="sub-title srv-eyebrow">
                <img src={lineBefore} alt="line" />
                {content.servicesEyebrow}
                <img src={lineAfter} alt="line" />
              </span>
              <h2 className="srv-drop-title" aria-label={content.servicesTitle}>
                {titleWords.map(({ text, accent }, idx) => (
                  <Fragment key={`${text}-${idx}`}>
                    <span
                      className={`srv-drop-word${accent ? ' is-accent' : ''}`}
                      style={{ '--w': idx }}
                    >
                      {text}
                    </span>
                    {idx < titleWords.length - 1 ? ' ' : ''}
                  </Fragment>
                ))}
              </h2>
            </div>
          </div>
        </div>
        <div className="service-top-action">
          <div className="renvia-button">
            <ThemeButton to={PATHS.services}>
              {content.servicesCtaText || 'See All Services'}
            </ThemeButton>
          </div>
        </div>
        <div
          className="service-slider"
          ref={sliderRef}
          key={services
            .map((s) => `${s.dbId ?? s.id}:${s.image}:${s.title}:${s.description}`)
            .join('|')}
        >
          {services.map((service) => (
            <DoorServiceCard
              key={service.id}
              title={service.title}
              image={resolveMediaUrl(service.image)}
              description={service.description}
              path={getServiceDetailPath(service.slug || service.id)}
              buttonText={settings?.serviceCardBtnText || 'View service'}
            />
          ))}
        </div>
        <div className="service-arrows service-arrows--bottom" ref={arrowsRef} />
      </div>
    </section>
  );
}
