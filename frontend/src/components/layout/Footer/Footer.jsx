import { Link } from 'react-router-dom';
import { useSite } from '../../../context/SiteContext';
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

const LinkColumn = ({ title, links, colClass = 'col-lg-3 col-md-6' }) => (
  <div className={colClass}>
    <div className="footer-widget footer-nav-widget mb-30">
      <div className="widget-content">
        <h4 className="widget-title">{title}</h4>
        <LineWrap />
        <ul className="widget-nav">
          {links.map((link) => (
            <li key={link.id ?? link.label}>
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
  const { settings, navigation, socials } = useSite();
  const footerQuickLinks = navigation?.footerQuickLinks || [];
  const footerServiceLinks = navigation?.footerServiceLinks || [];
  const companySocials = socials?.companySocials || [];

  return (
    <footer className="main-footer footer-v1">
      <div className="container">
        <div className="footer-widget-area pt-80 pb-40">
          <div className="row gy-4 justify-content-between">
            <div className="col-lg-4 col-md-6">
              <div className="footer-widget footer-about-widget mb-30 pe-lg-4">
                <div className="widget-content">
                  <div className="footer-logo mb-20">
                    <Link to={PATHS.home} onClick={scrollPageToTop}>
                      <BrandWordmark light />
                    </Link>
                  </div>
                  {settings?.footerAboutText && <p>{settings.footerAboutText}</p>}
                  <SocialLinks links={companySocials} />
                </div>
              </div>
            </div>
            <LinkColumn
              title={settings?.footerQuickTitle || 'Quick Links'}
              links={footerQuickLinks}
              colClass="col-lg-2 col-md-6"
            />
            <LinkColumn
              title={settings?.footerServicesTitle || 'Property Management'}
              links={footerServiceLinks}
              colClass="col-lg-3 col-md-6"
            />
            <div className="col-lg-3 col-md-6">
              <div className="footer-widget footer-contact-widget mb-30">
                <div className="widget-content">
                  <h4 className="widget-title">{settings?.footerContactTitle || 'Contact Details'}</h4>
                  <LineWrap />
                  <ul className="footer-contact-list">
                    {settings?.location && (
                      <li>
                        <i className="far fa-map-marker-alt" />
                        <span>{settings.location}</span>
                      </li>
                    )}
                    {settings?.email && (
                      <li>
                        <i className="far fa-envelope" />
                        <a href={`mailto:${settings.email}`}>{settings.email}</a>
                      </li>
                    )}
                    {settings?.hoursPrimary && (
                      <li>
                        <i className="far fa-clock" />
                        <span>{settings.hoursPrimary}</span>
                      </li>
                    )}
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
                <p>{settings?.copyrightText || ''}</p>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="copyright-text text-lg-end text-center">
                {settings?.developerCredit && (
                  <p>
                    {settings?.footerDevelopedPrefix || 'Developed by'}{' '}
                    <span>{settings.developerCredit}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
