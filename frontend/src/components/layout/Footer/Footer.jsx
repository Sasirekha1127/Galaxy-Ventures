import { Link } from 'react-router-dom';
import { footerQuickLinks, footerServiceLinks } from '../../../data/navigation';
import { companySocials } from '../../../data/social';
import { scrollPageToTop } from '../../../hooks/useSmoothScroll';
import { PATHS } from '../../../routes/paths';
import BrandWordmark from '../../common/BrandWordmark/BrandWordmark';
import SocialLinks from '../../common/SocialLinks/SocialLinks';
import './Footer.css';

const LineWrap = () => (
  <div className="line-wrap">
    <span />
    <span />
    <span />
  </div>
);

const LinkColumn = ({ title, links, colClass = 'col-lg-3 col-md-6', duration }) => (
  <div className={colClass}>
    <div
      className="footer-widget footer-nav-widget mb-30"
      data-aos="fade-up"
      data-aos-duration={duration}
    >
      <div className="widget-content">
        <h4 className="widget-title">{title}</h4>
        <LineWrap />
        <ul className="widget-nav">
          {links.map((link) => (
            <li key={link.label}>
              <Link to={link.to} onClick={scrollPageToTop}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
);

export default function Footer() {
  return (
    <footer className="main-footer footer-v1">
      <div className="container">
        <div className="footer-widget-area pt-80 pb-40">
          <div className="row gy-4 justify-content-between">
            <div className="col-lg-4 col-md-6">
              <div
                className="footer-widget footer-about-widget mb-30 pe-lg-4"
                data-aos="fade-up"
                data-aos-duration="800"
              >
                <div className="widget-content">
                  <div className="footer-logo mb-20">
                    <Link to={PATHS.home} onClick={scrollPageToTop}>
                      <BrandWordmark light />
                    </Link>
                  </div>
                  <p>
                    Galaxy Ventures is a premier real estate group specializing in luxury
                    residential estates, architectural developments, and strategic property
                    investments.
                  </p>
                  <SocialLinks links={companySocials} />
                </div>
              </div>
            </div>
            <LinkColumn
              title="Quick Links"
              links={footerQuickLinks}
              colClass="col-lg-2 col-md-6"
              duration="1000"
            />
            <LinkColumn
              title="Our Services"
              links={footerServiceLinks}
              colClass="col-lg-3 col-md-6"
              duration="1200"
            />
            <div className="col-lg-3 col-md-6">
              <div
                className="footer-widget footer-contact-widget mb-30"
                data-aos="fade-up"
                data-aos-duration="1400"
              >
                <div className="widget-content">
                  <h4 className="widget-title">Contact Details</h4>
                  <LineWrap />
                  <ul className="footer-contact-list">
                    <li>
                      <i className="far fa-map-marker-alt" />
                      <span>450 Brickell Bay Drive, Suite 1800, Miami, FL 33131</span>
                    </li>
                    <li>
                      <i className="far fa-phone-alt" />
                      <a href="tel:+13058904420">+1 (305) 890-4420</a>
                    </li>
                    <li>
                      <i className="far fa-envelope" />
                      <a href="mailto:concierge@galaxyventures.com">concierge@galaxyventures.com</a>
                    </li>
                    <li>
                      <i className="far fa-clock" />
                      <span>Mon - Sat: 9:00 AM - 6:00 PM</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="copyright-area">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <div className="copyright-text text-lg-start text-center">
                <p>© All Copyright 2026 by Galaxy Ventures</p>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="copyright-text text-lg-end text-center">
                <p>
                  Developed by <span>Sai Techno Solutions Pvt Ltd</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
