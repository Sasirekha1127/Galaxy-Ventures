import { Fragment } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSite } from '../../../context/SiteContext';
import { scrollPageToTop } from '../../../hooks/useSmoothScroll';
import useStickyHeader from '../../../hooks/useStickyHeader';
import { PATHS } from '../../../routes/paths';
import BrandWordmark from '../../common/BrandWordmark/BrandWordmark';
import SocialLinks from '../../common/SocialLinks/SocialLinks';
import ThemeButton from '../../common/ThemeButton/ThemeButton';
import './Header.css';

const VARIANTS = {
  home: { className: 'header-four', lightBrand: true, cta: 'Contact' },
  inner: { className: 'header-four', lightBrand: true, cta: 'Contact' },
};

const Brand = ({ light, onClick }) => (
  <div className="site-branding">
    <Link to={PATHS.home} className="brand-logo" onClick={onClick}>
      <BrandWordmark light={light} />
    </Link>
  </div>
);

export default function Header({ menuOpen, onToggleMenu, onOpenPartner }) {
  const { pathname } = useLocation();
  const { settings, navigation, socials } = useSite();
  const isSticky = useStickyHeader(pathname);
  const isHome = pathname === PATHS.home;
  const isLightHero = pathname === PATHS.gallery;
  const variant = VARIANTS[isHome ? 'home' : 'inner'];
  const ctaText = settings?.headerCtaText || variant.cta;
  const cta = <ThemeButton to={PATHS.contact}>{ctaText}</ThemeButton>;
  const partnerBtn = (
    <button
      type="button"
      className="gv-partner-nav-btn"
      onClick={onOpenPartner}
    >
      <i className="far fa-handshake" aria-hidden="true" />
      <span>Partner With Us</span>
    </button>
  );

  const mainNav = navigation?.mainNav || [];
  const companySocials = socials?.companySocials || [];

  return (
    <header
      className={`header-area ${variant.className}${isLightHero ? ' header-four--light' : ''}${
        isSticky ? ' sticky' : ''
      }`}
    >
      <div className="container-fluid">
        <div className="header-navigation">
          <div className="primary-menu">
            <Brand light={isSticky ? true : !isLightHero} />

            <div className={`theme-nav-menu${menuOpen ? ' menu-on' : ''}`}>
              <div className="theme-menu-top d-flex d-xl-none">
                <div className="theme-menu-top__brand">
                  <Brand light={false} onClick={scrollPageToTop} />
                  <span className="theme-menu-top__tag">
                    {settings?.tagline || 'Property Management'}
                  </span>
                </div>
                <button
                  type="button"
                  className="theme-menu-close"
                  onClick={onToggleMenu}
                  aria-label="Close navigation menu"
                >
                  <i className="far fa-times" aria-hidden="true" />
                </button>
              </div>

              <nav className="main-menu">
                <ul>
                  {mainNav.map((item) => {
                    const isActive =
                      item.to === PATHS.home
                        ? pathname === PATHS.home
                        : pathname.startsWith(item.to);

                    return (
                      <Fragment key={item.id ?? item.to}>
                        <li className="menu-item">
                          <Link
                            to={item.to}
                            aria-current={isActive ? 'page' : undefined}
                            onClick={scrollPageToTop}
                          >
                            <span>{item.label}</span>
                            <i className="far fa-angle-right d-xl-none" aria-hidden="true" />
                          </Link>
                        </li>{' '}
                      </Fragment>
                    );
                  })}
                </ul>
              </nav>

              <div className="theme-nav-button d-flex flex-column gap-2 d-md-none">
                <button
                  type="button"
                  className="gv-partner-nav-btn gv-partner-nav-btn--drawer"
                  onClick={onOpenPartner}
                >
                  <i className="far fa-handshake" aria-hidden="true" />
                  <span>Partner With Us</span>
                </button>
                {cta}
              </div>

              <div className="theme-menu-bottom d-block d-xl-none">
                <div className="theme-menu-info">
                  {settings?.location && (
                    <p>
                      <i className="far fa-map-marker-alt" aria-hidden="true" />
                      <span>{settings.location}</span>
                    </p>
                  )}
                  {settings?.email && (
                    <p>
                      <i className="far fa-envelope" aria-hidden="true" />
                      <a href={`mailto:${settings.email}`}>{settings.email}</a>
                    </p>
                  )}
                </div>
                <h5>{settings?.headerFollowLabel || 'Follow Us'}</h5>
                <SocialLinks links={companySocials} className="social-link" asList />
              </div>
            </div>

            <div className="nav-right-item">
              <div className="nav-button nav-button--actions d-none d-md-flex align-items-center">
                {partnerBtn}
                {cta}
              </div>
              <div
                className={`navbar-toggler${menuOpen ? ' active' : ''}`}
                onClick={onToggleMenu}
              >
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
