import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { applySeoMetadata, useSite } from '../../context/SiteContext';
import { PATHS } from '../../routes/paths';
import EnquiryModal from './EnquiryModal/EnquiryModal';
import FloatingContact from './FloatingContact/FloatingContact';
import Footer from './Footer/Footer';
import Header from './Header/Header';
import PageEffects from './PageEffects';
import PartnerModal from './PartnerModal/PartnerModal';
import Preloader from './Preloader/Preloader';
import PropertyManagementPopup from './PropertyManagementPopup/PropertyManagementPopup';
import SmoothScroll from './SmoothScroll';

function resolveSeoRouteKey(pathname) {
  if (pathname === PATHS.home) return 'home';
  if (pathname === PATHS.about) return 'about';
  if (pathname === PATHS.services) return 'services';
  if (pathname === PATHS.nriServices) return 'nri';
  if (pathname === PATHS.gallery) return 'gallery';
  if (pathname === PATHS.testimonials) return 'testimonials';
  if (pathname === PATHS.blogs) return 'blogs';
  if (pathname === PATHS.contact) return 'contact';
  return null;
}

export default function Layout() {
  const { pathname, key } = useLocation();
  const { seoMap } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [partnerOpen, setPartnerOpen] = useState(false);
  const [enquiryService, setEnquiryService] = useState('');

  useEffect(() => {
    const routeKey = resolveSeoRouteKey(pathname);
    if (routeKey && seoMap[routeKey]) {
      applySeoMetadata(seoMap[routeKey]);
    }
  }, [pathname, seoMap]);

  const closeAll = () => {
    setMenuOpen(false);
    setPanelOpen(false);
    setOverlayOpen(false);
    setEnquiryOpen(false);
    setPartnerOpen(false);
    setEnquiryService('');
  };

  const openEnquiry = (serviceTitle = '') => {
    setMenuOpen(false);
    setPanelOpen(false);
    setOverlayOpen(false);
    setPartnerOpen(false);
    setEnquiryService(typeof serviceTitle === 'string' ? serviceTitle : '');
    setEnquiryOpen(true);
  };

  const openPartner = () => {
    setMenuOpen(false);
    setPanelOpen(false);
    setOverlayOpen(false);
    setEnquiryOpen(false);
    setPartnerOpen(true);
  };

  // Close drawers after navigating, and when the window grows to desktop size.
  useEffect(closeAll, [key]);
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 991) {
        setMenuOpen(false);
        setOverlayOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <>
      <Preloader key={`preloader-${pathname}`} />
      <EnquiryModal
        open={enquiryOpen}
        defaultService={enquiryService}
        onClose={closeAll}
      />
      <PartnerModal open={partnerOpen} onClose={closeAll} />
      <PropertyManagementPopup
        isHome={pathname === PATHS.home}
        blockAutoOpen={enquiryOpen || partnerOpen}
        onEnquire={() => openEnquiry()}
      />
      <FloatingContact onOpenEnquiry={() => openEnquiry()} />
      <div
        className={`offcanvas__overlay${overlayOpen ? ' overlay-open' : ''}`}
        onClick={closeAll}
      />
      <Header
        menuOpen={menuOpen}
        onToggleMenu={() => {
          setMenuOpen(!menuOpen);
          setOverlayOpen(!menuOpen);
        }}
        onOpenPanel={() => {
          setPanelOpen(true);
          setOverlayOpen(true);
        }}
        onOpenEnquiry={() => openEnquiry()}
        onOpenPartner={openPartner}
      />
      <div id="smooth-wrapper">
        <div id="smooth-content">
          {/* Order matters: smooth scroll, then the page, then page-wide effects. */}
          <SmoothScroll pathname={pathname} locationKey={key} />
          <main key={pathname}>
            <Outlet context={{ openEnquiry }} />
          </main>
          <Footer key={`footer-${pathname}`} />
          <PageEffects key={`effects-${pathname}`} />
        </div>
      </div>
    </>
  );
}
