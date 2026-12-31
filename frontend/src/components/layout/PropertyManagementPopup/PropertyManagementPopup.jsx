import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../../../context/SiteContext';
import { scrollPageToTop } from '../../../hooks/useSmoothScroll';
import { PATHS, getServiceDetailPath } from '../../../routes/paths';
import { resolveMediaUrl } from '../../../services/api';
import { ScrollSmoother } from '../../../utils/gsap';
import { handleImageError } from '../../../utils/imageFallback';
import './PropertyManagementPopup.css';

const SUB_SERVICE_ICONS = {
  'legal-opinion': (
    <>
      <path d="M12 3v18" />
      <path d="M5 7h14" />
      <path d="M5 7l-2.5 6h5L5 7z" />
      <path d="M19 7l-2.5 6h5L19 7z" />
      <path d="M8 21h8" />
    </>
  ),
  'due-diligence': (
    <>
      <path d="M14 2.5H6a2 2 0 00-2 2v15a2 2 0 002 2h7" />
      <path d="M14 2.5v5.5h5.5" />
      <circle cx="16.5" cy="16.5" r="3.5" />
      <path d="M19 19l2.5 2.5" />
    </>
  ),
  'property-maintenance': (
    <>
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.1-3.1a5.5 5.5 0 01-7.4 7.4l-6.5 6.5a1.5 1.5 0 01-2.1-2.1l6.5-6.5a5.5 5.5 0 017.4-7.4l-4 4.2z" />
    </>
  ),
  'periodic-visits': (
    <>
      <path d="M4 8.5A2 2 0 016 6.5h2l1.5-2h5l1.5 2h2a2 2 0 012 2V18a2 2 0 01-2 2H6a2 2 0 01-2-2V8.5z" />
      <circle cx="12" cy="13" r="3.2" />
    </>
  ),
  'legal-representation': (
    <>
      <path d="M12 2.5l7 3v5.5c0 4.8-3 8.8-7 10.5-4-1.7-7-5.7-7-10.5V5.5l7-3z" />
      <path d="M9.5 12l1.8 1.8 3.5-3.8" />
    </>
  ),
  'rental-collection': (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M16 12h5" />
      <circle cx="17" cy="12" r="1" fill="currentColor" />
      <path d="M7 9.5h5" />
    </>
  ),
  'tenant-screening': (
    <>
      <circle cx="9.5" cy="8" r="3.5" />
      <path d="M3.5 19.5a6 6 0 0112 0" />
      <path d="M16.5 11.5l1.8 1.8 3.2-3.3" />
    </>
  ),
  'compound-walls': (
    <>
      <rect x="3" y="6" width="18" height="13" rx="1.5" />
      <path d="M3 12.5h18" />
      <path d="M9 6v6.5" />
      <path d="M15 6v6.5" />
      <path d="M12 12.5V19" />
    </>
  ),
  'document-recovery': (
    <>
      <path d="M3.5 7.5a2 2 0 012-2H10l2 2h6.5a2 2 0 012 2v8a2 2 0 01-2 2h-13a2 2 0 01-2-2v-10z" />
      <path d="M12 11v5" />
      <path d="M9.5 13.5L12 11l2.5 2.5" />
    </>
  ),
};

export function PropertyManagementCard({
  embedded = false,
  onClose,
  onEnquire,
  onNavigate,
}) {
  const { settings, popupServices } = useSite();
  const bannerUrl = resolveMediaUrl(settings?.popupBannerImage);
  const subServices = popupServices || [];

  const handleServiceClick = () => {
    onNavigate?.();
    scrollPageToTop();
  };

  return (
    <div
      className={`pm-pop-modal${embedded ? ' pm-pop-modal--embedded' : ''}`}
      onClick={embedded ? undefined : (event) => event.stopPropagation()}
    >
      {!embedded && (
        <button
          type="button"
          className="pm-pop__close"
          onClick={onClose}
          aria-label="Close popup"
        >
          <i className="far fa-times" aria-hidden="true" />
        </button>
      )}

      {/* Curved Brand + Villa Banner */}
      <header className="pm-pop__banner">
        {bannerUrl && (
          <img
            src={bannerUrl}
            alt="Managed residential property"
            className="pm-pop__banner-img"
            onError={handleImageError}
          />
        )}
        <svg
          className="pm-pop__banner-curve"
          viewBox="0 0 560 205"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={embedded ? 'pmCardNavyGrad' : 'pmPopNavyGrad'}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#0D2847" />
              <stop offset="100%" stopColor="#142D4E" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L265,0 C205,72 190,152 290,192 L560,198 L560,205 L0,205 Z"
            fill="#22BEB8"
          />
          <path
            d="M0,0 L255,0 C192,70 176,148 272,188 L560,196 L560,205 L0,205 Z"
            fill={`url(#${embedded ? 'pmCardNavyGrad' : 'pmPopNavyGrad'})`}
          />
        </svg>

        <div className="pm-pop__brand">
          <svg
            className="pm-pop__roof-icon"
            viewBox="0 0 48 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 20L24 5l20 15" />
            <path d="M12 18v-5h24v5" />
            <rect x="21" y="13" width="6" height="7" rx="0.5" />
          </svg>
          <h2 id={embedded ? undefined : 'pm-pop-title'} className="pm-pop__brand-name">
            <span>{settings?.popupBrandLine1 || 'Galaxy'}</span>
            <span className="is-accent">{settings?.popupBrandLine2 || 'Ventures'}</span>
          </h2>
          <span className="pm-pop__brand-tag">{settings?.popupQuickTag || 'Quick Snap'}</span>
        </div>
      </header>

      {/* 9-Service Pill Grid */}
      <div className="pm-pop__body">
        <div className="pm-pop__grid">
          {subServices.map((item, idx) => (
            <Link
              key={item.id}
              to={getServiceDetailPath(item.id)}
              className="pm-pop__card"
              style={{ '--i': idx }}
              onClick={handleServiceClick}
            >
              <span className="pm-pop__icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {SUB_SERVICE_ICONS[item.id] || SUB_SERVICE_ICONS['legal-opinion']}
                </svg>
              </span>
              <span className="pm-pop__card-title">{item.title}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Footer CTA (modal shows both; embedded shows Explore Services link) */}
      {!embedded ? (
        <footer className="pm-pop__footer">
          <button type="button" className="pm-pop__btn-primary" onClick={onEnquire}>
            <span>{settings?.popupEnquireBtnText || 'Enquire Now'}</span>
            <i className="far fa-arrow-right" aria-hidden="true" />
          </button>
          <Link
            to={PATHS.services}
            className="pm-pop__btn-secondary"
            onClick={handleServiceClick}
          >
            <span>{settings?.popupExploreBtnText || 'Explore Services'}</span>
            <i className="far fa-arrow-right" aria-hidden="true" />
          </Link>
        </footer>
      ) : (
        <footer className="pm-pop__footer pm-pop__footer--single">
          <Link
            to={PATHS.services}
            className="pm-pop__btn-secondary"
            onClick={handleServiceClick}
          >
            <span>{settings?.popupExploreBtnText || 'Explore Services'}</span>
            <i className="far fa-arrow-right" aria-hidden="true" />
          </Link>
        </footer>
      )}
    </div>
  );
}

export default function PropertyManagementPopup({
  isHome = false,
  blockAutoOpen = false,
  onEnquire,
}) {
  const { settings, popupServices } = useSite();
  const [open, setOpen] = useState(false);
  const hasShownRef = useRef(false);
  const blockRef = useRef(blockAutoOpen);
  blockRef.current = blockAutoOpen;

  const popupDelayMs = Number(settings?.popupDelayMs ?? 10000);
  const popupEnabled = settings?.popupEnabled !== false;
  const readyToSchedule = Boolean(settings) && popupEnabled && popupServices.length > 0;

  useEffect(() => {
    try {
      window.sessionStorage.removeItem('gv_pm_popup_shown');
    } catch {
      // Ignore storage access errors.
    }
  }, []);

  useEffect(() => {
    if (!isHome || !readyToSchedule) {
      setOpen(false);
      return undefined;
    }

    if (hasShownRef.current) {
      return undefined;
    }

    let timerId = 0;

    const startTimer = () => {
      if (timerId) return;
      timerId = window.setTimeout(() => {
        if (blockRef.current || hasShownRef.current) return;
        hasShownRef.current = true;
        setOpen(true);
      }, popupDelayMs);
    };

    if (document.readyState !== 'loading') {
      startTimer();
    } else {
      window.addEventListener('DOMContentLoaded', startTimer, { once: true });
    }

    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('DOMContentLoaded', startTimer);
    };
  }, [isHome, readyToSchedule, popupDelayMs]);

  const markClosed = () => {
    hasShownRef.current = true;
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const smoother = ScrollSmoother.get();
    smoother?.paused(true);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        markClosed();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      smoother?.paused(false);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!open) return null;

  const handleEnquire = () => {
    markClosed();
    onEnquire?.();
  };

  return (
    <div
      className="pm-pop-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pm-pop-title"
      onClick={markClosed}
    >
      <PropertyManagementCard
        onClose={markClosed}
        onEnquire={handleEnquire}
        onNavigate={markClosed}
      />
    </div>
  );
}
