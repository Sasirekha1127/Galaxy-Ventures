import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import EnquiryModal from './EnquiryModal/EnquiryModal';
import Footer from './Footer/Footer';
import Header from './Header/Header';
import OffcanvasPanel from './OffcanvasPanel/OffcanvasPanel';
import PageEffects from './PageEffects';
import Preloader from './Preloader/Preloader';
import SmoothScroll from './SmoothScroll';

export default function Layout() {
  const { pathname, key } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const closeAll = () => {
    setMenuOpen(false);
    setPanelOpen(false);
    setOverlayOpen(false);
    setEnquiryOpen(false);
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
      <EnquiryModal open={enquiryOpen} onClose={closeAll} />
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
        onOpenEnquiry={() => {
          setMenuOpen(false);
          setPanelOpen(false);
          setOverlayOpen(false);
          setEnquiryOpen(true);
        }}
      />
      <div id="smooth-wrapper">
        <div id="smooth-content">
          {/* Order matters: smooth scroll, then the page, then page-wide effects. */}
          <SmoothScroll pathname={pathname} locationKey={key} />
          <main key={pathname}>
            <Outlet />
          </main>
          <Footer key={`footer-${pathname}`} />
          <PageEffects key={`effects-${pathname}`} />
        </div>
      </div>
    </>
  );
}
