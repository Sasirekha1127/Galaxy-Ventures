import { useEffect, useMemo, useRef } from 'react';
import { resolveMediaUrl } from '../../../../services/api';
import { FALLBACK_IMAGE_SRC, handleImageError } from '../../../../utils/imageFallback';
import './GalleryHeroSection.css';

const SHAPE_CYCLE = ['portrait', 'landscape', 'square', 'landscape'];

export default function GalleryHeroSection({ heroItems = [], onSelectItem }) {
  const canvasRef = useRef(null);
  const cardRefs = useRef([]);
  const pausedRef = useRef(false);

  const orbitItems = useMemo(() => {
    const base = heroItems.slice(0, 12);
    return base.map((item, idx) => {
      const isInner = idx >= 8;
      const ringCount = isInner ? Math.max(1, base.length - 8) : Math.min(8, base.length);
      const indexInRing = isInner ? idx - 8 : idx;
      const baseAngle =
        (indexInRing / ringCount) * Math.PI * 2 + (isInner ? Math.PI / 4 : -Math.PI / 10);

      return {
        item,
        isInner,
        baseAngle,
        shape: item.aspectRatio || SHAPE_CYCLE[idx % SHAPE_CYCLE.length],
        tiltSeed: (idx % 2 === 0 ? 1 : -1) * (1.2 + (idx % 3) * 0.6),
      };
    });
  }, [heroItems]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || orbitItems.length === 0) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();
    let angleOffset = 0;
    let speedFactor = 1;
    let canvasWidth = canvas.clientWidth || 1100;
    let canvasHeight = canvas.clientHeight || 640;

    const updateDimensions = () => {
      canvasWidth = canvas.clientWidth || 1100;
      canvasHeight = canvas.clientHeight || 640;
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateDimensions)
        : null;
    resizeObserver?.observe(canvas);

    const positionCards = (elapsedSec) => {
      const width = canvasWidth;
      const height = canvasHeight;
      const isMobile = width < 700;

      const outerRx = isMobile ? Math.max(115, width * 0.34) : Math.min(width * 0.37, 450);
      const outerRy = isMobile ? Math.max(155, height * 0.34) : Math.min(height * 0.35, 228);
      const innerRx = outerRx * 0.72;
      const innerRy = outerRy * 0.72;

      orbitItems.forEach((cfg, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;

        const dir = cfg.isInner ? -0.78 : 1;
        const theta = cfg.baseAngle + angleOffset * dir;
        const rx = cfg.isInner ? innerRx : outerRx;
        const ry = cfg.isInner ? innerRy : outerRy;

        const x = Math.cos(theta) * rx;
        const y = Math.sin(theta) * ry;
        const bob = prefersReducedMotion ? 0 : Math.sin(elapsedSec * 0.7 + idx) * 3.5;
        const rot = cfg.tiltSeed + (prefersReducedMotion ? 0 : Math.sin(theta) * 1.8);

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${(
          y + bob
        ).toFixed(2)}px), 0) rotate(${rot.toFixed(2)}deg)`;
      });
    };

    positionCards(0);

    if (prefersReducedMotion) {
      const onResize = () => {
        updateDimensions();
        positionCards(0);
      };
      window.addEventListener('resize', onResize);
      return () => {
        resizeObserver?.disconnect();
        window.removeEventListener('resize', onResize);
      };
    }

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const targetSpeed = pausedRef.current ? 0 : 1;
      speedFactor += (targetSpeed - speedFactor) * 0.05;
      angleOffset += dt * 0.065 * speedFactor;

      positionCards(now / 1000);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      resizeObserver?.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [orbitItems]);

  return (
    <section className="gv-gal-hero">
      <div ref={canvasRef} className="gv-gal-hero__canvas">
        {/* Continuous orbital rounded photo cards rotating smoothly around central text */}
        <div className="gv-collage-orbit">
          {orbitItems.map((cfg, idx) => {
            const { item, isInner, shape } = cfg;
            const src = resolveMediaUrl(item.imagePath) || FALLBACK_IMAGE_SRC;
            return (
              <button
                key={item.id ?? idx}
                ref={(node) => {
                  cardRefs.current[idx] = node;
                }}
                type="button"
                className={`gv-collage-card gv-collage-card--${shape}${
                  isInner ? ' is-inner' : ''
                }`}
                onClick={() => onSelectItem?.(item)}
                onMouseEnter={() => {
                  pausedRef.current = true;
                }}
                onMouseLeave={() => {
                  pausedRef.current = false;
                }}
                onFocus={() => {
                  pausedRef.current = true;
                }}
                onBlur={() => {
                  pausedRef.current = false;
                }}
                aria-label={`View ${item.title}`}
              >
                <img
                  src={src}
                  alt={item.title || 'Galaxy Ventures showcase'}
                  loading="eager"
                  onError={handleImageError}
                />
              </button>
            );
          })}
        </div>

        {/* Center editorial typography always elevated clearly above orbiting images */}
        <div className="gv-gal-hero__center">
          <div className="gv-gal-hero__backdrop-glow" aria-hidden="true" />
          <h1 className="gv-gal-hero__title">
            Beyond
            <span>
              the <em>Ordinary</em>
            </span>
          </h1>
          <p className="gv-gal-hero__subtitle">
            Real properties, regular inspections, and on-ground craftsmanship across India.
          </p>
        </div>
      </div>
    </section>
  );
}
