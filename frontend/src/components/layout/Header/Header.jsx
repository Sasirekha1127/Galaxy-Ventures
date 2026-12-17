import { Fragment } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { mainNav } from '../../../data/navigation';
import { companySocials } from '../../../data/social';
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

const Brand = ({ light }) => (
  <div className="site-branding">
    <Link to={PATHS.home} className="brand-logo">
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
              <div className="theme-menu-top d-block d-xl-none">
                <Brand light={false} />
              </div>
              <nav className="main-menu">
                <ul>
                  {mainNav.map((item) => (
                    <Fragment key={item.to}>
                      <li className="menu-item">
                        <Link to={item.to} aria-current={item.to === pathname ? 'page' : undefined}>
                          {item.label}
                        </Link>
                      </li>{' '}
                    </Fragment>
                  ))}
                </ul>
              </nav>
              <div className="theme-nav-button mt-20 d-block d-md-none">{cta}</div>
              <div className="theme-menu-bottom mt-50 d-block d-xl-none">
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
