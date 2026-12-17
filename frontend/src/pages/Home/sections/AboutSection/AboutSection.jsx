import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import checkIcon from '../../../../assets/icons/check.png';
import image1 from '../../../../assets/images/home/about/about-img1.jpg';
import shape from '../../../../assets/images/home/about/shape.png';
import { highlights } from '../../../../data/home';
import useInView from '../../../../hooks/useInView';
import { PATHS } from '../../../../routes/paths';
import './AboutSection.css';

const checklist = [
  'Villas, apartments, plots & commercial spaces under one roof.',
  'Verified titles, transparent pricing and complete legal support.',
];

/* Titles shown on the highlight tiles (icons still come from data/home) */
const highlightTitles = [
  'Verified Properties',
  'Dedicated Advisors',
];

export default function AboutSection() {
  const [ref, inView] = useInView();

  return (
    <section ref={ref} className={`ab-section pt-100 pb-120 ${inView ? 'is-in' : ''}`}>
      <img className="ab-shape" src={shape} alt="" aria-hidden="true" />

      <div className="container">
        <div className="row align-items-center justify-content-center">
          <div className="col-xl-6 col-lg-8 col-md-11">
            <div className="ab-visual">
              <div className="ab-photo ab-photo--main">
                <img src={image1} alt="Modern residential property exterior" />
              </div>
            </div>
          </div>

          <div className="col-xl-6 col-lg-8 col-md-11">
            <div className="ab-content mt-5 mt-xl-0">
              <div className="ab-step" style={{ '--i': 0 }}>
                <SectionTitle label="About Us" title="Find Your Dream Property With a Partner You Can Trust" />
              </div>

              <p className="ab-step ab-lead" style={{ '--i': 1 }}>
                Buying or managing a property is one of life&apos;s biggest decisions, so we make it
                transparent, modern, and stress-free. Galaxy Ventures partners with families,
                owners, and investors across homes, plots, and commercial spaces—combining verified
                due diligence, honest advice, and dedicated end-to-end stewardship from site visit
                to handover.
              </p>

              <div className="ab-highlights">
                {highlights.map(({ title: dataTitle, icon }, idx) => {
                  const title = highlightTitles[idx] || dataTitle;
                  return (
                    <div className="ab-highlight ab-step" style={{ '--i': 2 + idx * 0.5 }} key={title}>
                      <span className="ab-highlight__icon">
                        <img src={icon} alt="" aria-hidden="true" />
                      </span>
                      <h5>{title}</h5>
                    </div>
                  );
                })}
              </div>

              <ul className="ab-checklist">
                {checklist.map((item, idx) => (
                  <li className="ab-step" style={{ '--i': 4 + idx * 0.6 }} key={item}>
                    <img src={checkIcon} alt="" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>

              <h6 className="ab-step ab-tagline" style={{ '--i': 5.4 }}>
                From site visit to key handover, we stay with you at every step.
              </h6>

              <div className="ab-step" style={{ '--i': 6 }}>
                <ThemeButton to={PATHS.about} icon="fas fa-arrow-right">
                  Know More
                </ThemeButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
