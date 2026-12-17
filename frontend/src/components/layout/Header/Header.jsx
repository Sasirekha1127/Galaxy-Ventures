import { Fragment } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { siteContact } from '../../../data/contact';
import { mainNav } from '../../../data/navigation';
import { companySocials } from '../../../data/social';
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

export default function Header({ menuOpen, onToggleMenu }) {
  const { pathname } = useLocation();
  const isSticky = useStickyHeader(pathname);
  const isHome = pathname === PATHS.home;
  const variant = VARIANTS[isHome ? 'home' : 'inner'];
  const cta = <ThemeButton to={PATHS.contact}>{variant.cta}</ThemeButton>;

  return (
    <header className={`header-area ${variant.className}${isSticky ? ' sticky' : ''}`}>
      <div className="container-fluid">
        <div className="header-navigation">
          <div className="primary-menu">
            <Brand light={variant.lightBrand} />

            <div className={`theme-nav-menu${menuOpen ? ' menu-on' : ''}`}>
              <div className="theme-menu-top d-flex d-xl-none">
                <div className="theme-menu-top__brand">
                  <Brand light={false} onClick={scrollPageToTop} />
                  <span className="theme-menu-top__tag">Property Management</span>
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
                      <Fragment key={item.to}>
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

              <div className="theme-nav-button d-block d-md-none">{cta}</div>

              <div className="theme-menu-bottom d-block d-xl-none">
                <div className="theme-menu-info">
                  <p>
                    <i className="far fa-map-marker-alt" aria-hidden="true" />
                    <span>{siteContact.location}</span>
                  </p>
                  <p>
                    <i className="far fa-envelope" aria-hidden="true" />
                    <a href={`mailto:${siteContact.email}`}>{siteContact.email}</a>
                  </p>
                </div>
                <h5>Follow Us</h5>
                <SocialLinks links={companySocials} className="social-link" asList />
              </div>
            </div>

            <div className="nav-right-item">
              <div className="nav-button d-none d-md-block">{cta}</div>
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
