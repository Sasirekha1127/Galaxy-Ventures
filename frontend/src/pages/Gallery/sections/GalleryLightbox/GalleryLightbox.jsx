import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { resolveMediaUrl } from '../../../../services/api';
import { ScrollSmoother } from '../../../../utils/gsap';
import { FALLBACK_IMAGE_SRC, handleImageError } from '../../../../utils/imageFallback';
import './GalleryLightbox.css';

/**
 * Accessible fullscreen lightbox supporting keyboard navigation and touch swipe.
 */
export default function GalleryLightbox({ items = [], activeIndex = -1, onChangeIndex, onClose }) {
  const touchStartX = useRef(null);
  const isOpen = activeIndex >= 0 && activeIndex < items.length;
  const current = isOpen ? items[activeIndex] : null;

  const goPrev = useCallback(() => {
    if (!items.length) return;
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  }, [activeIndex, items.length, onChangeIndex]);

  const goNext = useCallback(() => {
    if (!items.length) return;
    onChangeIndex((activeIndex + 1) % items.length);
  }, [activeIndex, items.length, onChangeIndex]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const smoother = ScrollSmoother.get();
    smoother?.paused(true);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') goPrev();
      if (event.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      smoother?.paused(false);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, goPrev, goNext]);

  if (!isOpen || !current) return null;

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) >= 45) {
      if (deltaX > 0) goPrev();
      else goNext();
    }
  };

  const imgSrc = resolveMediaUrl(current.imagePath) || FALLBACK_IMAGE_SRC;

  const lightboxNode = (
    <div
      className="gv-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={current.title || 'Gallery image preview'}
      onClick={onClose}
    >
      <div
        className="gv-lightbox__stage"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="gv-lightbox__topbar">
          <div className="gv-lightbox__counter">
            {activeIndex + 1} / {items.length}
          </div>
          <button
            type="button"
            className="gv-lightbox__close"
            onClick={onClose}
            aria-label="Close lightbox"
          >
            <i className="far fa-times" />
          </button>
        </div>

        <div className="gv-lightbox__media-wrap">
          {items.length > 1 && (
            <button
              type="button"
              className="gv-lightbox__nav gv-lightbox__nav--prev"
              onClick={goPrev}
              aria-label="Previous image"
            >
              <i className="far fa-chevron-left" />
            </button>
          )}

          <figure className="gv-lightbox__figure">
            <img
              key={imgSrc}
              src={imgSrc}
              alt={current.title || 'Galaxy Ventures Gallery'}
              onError={handleImageError}
            />
          </figure>

          {items.length > 1 && (
            <button
              type="button"
              className="gv-lightbox__nav gv-lightbox__nav--next"
              onClick={goNext}
              aria-label="Next image"
            >
              <i className="far fa-chevron-right" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return lightboxNode;
  return createPortal(lightboxNode, document.body);
}
