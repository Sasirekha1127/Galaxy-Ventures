import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PATHS } from '../../routes/paths';
import EnquiryModal from './EnquiryModal/EnquiryModal';
import FloatingContact from './FloatingContact/FloatingContact';
import Footer from './Footer/Footer';
import Header from './Header/Header';
import OffcanvasPanel from './OffcanvasPanel/OffcanvasPanel';
import PageEffects from './PageEffects';
import Preloader from './Preloader/Preloader';
import PropertyManagementPopup from './PropertyManagementPopup/PropertyManagementPopup';
import SmoothScroll from './SmoothScroll';

export default function Layout() {
  const { pathname, key } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryService, setEnquiryService] = useState('');

  const closeAll = () => {
    setMenuOpen(false);
    setPanelOpen(false);
    setOverlayOpen(false);
    setEnquiryOpen(false);
    setEnquiryService('');
  };

  const openEnquiry = (serviceTitle = '') => {
    setMenuOpen(false);
    setPanelOpen(false);
    setOverlayOpen(false);
    setEnquiryService(typeof serviceTitle === 'string' ? serviceTitle : '');
    setEnquiryOpen(true);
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
      {/* <OffcanvasPanel open={panelOpen} onClose={closeAll} /> */}
      <EnquiryModal
        open={enquiryOpen}
        defaultService={enquiryService}
        onClose={closeAll}
      />
      <PropertyManagementPopup
        isHome={pathname === PATHS.home}
        blockAutoOpen={enquiryOpen}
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
