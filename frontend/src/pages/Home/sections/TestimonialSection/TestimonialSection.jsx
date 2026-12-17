import { useCallback, useEffect, useRef, useState } from 'react';
import { testimonials } from '../../../../data/home';
import useInView from '../../../../hooks/useInView';
import './TestimonialSection.css';

const AUTOPLAY_MS = 6500;

const Star = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9L12 2.5z" />
  </svg>
);

const Stars = () => (
  <span className="tm__stars" aria-label="Rated 5 out of 5">
    {[0, 1, 2, 3, 4].map((s) => (
      <Star key={s} />
    ))}
  </span>
);

const Arrow = ({ dir }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {dir === 'prev' ? <path d="M19 12H5m6-6l-6 6 6 6" /> : <path d="M5 12h14m-6-6l6 6-6 6" />}
  </svg>
);

export default function TestimonialSection({ className = '' }) {
  const [ref, inView] = useInView(0.2);
  const total = testimonials ? testimonials.length : 0;
  const ringSlides = total > 0 ? [...testimonials, ...testimonials, ...testimonials] : [];
  const [pos, setPos] = useState(total);
  const [snap, setSnap] = useState(false);
  const [paused, setPaused] = useState(false);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef(null);
  const startX = useRef(0);
  const moved = useRef(false);

  const active = total > 0 ? ((pos % total) + total) % total : 0;

  const stepBy = useCallback(
    (delta) => {
      if (total < 2) return;
      setSnap(false);
      setPos((curr) => curr + delta);
    },
    [total]
  );

  const goTo = useCallback(
    (targetIdx) => {
      if (total < 2) return;
      setSnap(false);
      setPos(total + (((targetIdx % total) + total) % total));
    },
    [total]
  );

  const handleTransitionEnd = (e) => {
    if (e.target !== trackRef.current || e.propertyName !== 'transform' || total < 2) return;
    if (pos < total || pos >= total * 2) {
      const normalized = total + (((pos % total) + total) % total);
      setSnap(true);
      setPos(normalized);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setSnap(false));
      });
    }
  };

  useEffect(() => {
    if (!inView || paused || dragging || total < 2) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setTimeout(() => stepBy(1), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [inView, paused, dragging, pos, total, stepBy]);

  if (total === 0) return null;

  const onPointerDown = (e) => {
    startX.current = e.clientX;
    moved.current = false;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX.current;
    if (Math.abs(dx) > 4) moved.current = true;
    setDrag(dx);
  };
  const onPointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (drag < -60) stepBy(1);
    else if (drag > 60) stepBy(-1);
    setDrag(0);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') stepBy(1);
    if (e.key === 'ArrowLeft') stepBy(-1);
  };

  return (
    <section
      ref={ref}
      className={`tm ${inView ? 'is-in' : ''} ${className}`.trim()}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
      aria-roledescription="carousel"
      aria-label="Client testimonials"
    >
      <div className="tm__head">
        <p className="tm__label tm__reveal" style={{ '--i': 0 }}>
          Client Testimonials
        </p>
        <h2 className="tm__title tm__reveal" style={{ '--i': 1 }}>
          Stories From Families Who Found Their Home With Us
        </h2>
        <p className="tm__summary tm__reveal" style={{ '--i': 2 }}>
          <b>4.9</b>
          <Stars />
          <span>rated by homeowners &amp; investors</span>
        </p>
      </div>

      <div
        className={`tm__viewport ${dragging && moved.current ? 'is-drag' : ''} ${snap ? 'is-snap' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          ref={trackRef}
          className="tm__track"
          style={{ '--tm-i': pos, '--tm-drag': `${drag}px` }}
          onTransitionEnd={handleTransitionEnd}
          aria-live="off"
        >
          {ringSlides.map((t, i) => {
            const isCenter = i === pos;
            const realIndex = ((i % total) + total) % total;
            return (
              <figure
                key={`${t.id ?? 't'}-${i}`}
                className={`tm__card ${isCenter ? 'is-active' : ''}`}
                style={{ '--n': Math.min(Math.abs(i - pos), 4) }}
                aria-hidden={!isCenter}
                role="group"
                aria-roledescription="slide"
                aria-label={`${realIndex + 1} of ${total}`}
                onClick={() => !moved.current && !isCenter && stepBy(i - pos)}
              >
                <div className="tm__card-top">
                  <Stars />
                  <svg className="tm__mark" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
                    <path d="M26 12C14 16 6 26 6 40v12h22V32H17c0-7 3-12 11-16l-2-4zm32 0C46 16 38 26 38 40v12h22V32H49c0-7 3-12 11-16l-2-4z" />
                  </svg>
                </div>
                <blockquote className="tm__quote">“{t.quote}”</blockquote>
                <figcaption className="tm__author">
                  <div>
                    <h5>{t.name}</h5>
                    <span>{t.location}</span>
                  </div>
                  <span className="tm__date">Reviewed {t.date}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      {total > 1 && (
        <div className="tm__controls tm__reveal" style={{ '--i': 4 }}>
          <button type="button" className="tm__arrow" onClick={() => stepBy(-1)} aria-label="Previous testimonial">
            <Arrow dir="prev" />
          </button>
          <div className="tm__dots">
            {testimonials.map((t, i) => (
              <button
                type="button"
                key={`${t.id ?? 't'}-${i}`}
                className={`tm__dot ${i === active ? 'is-active' : ''}`}
                onClick={() => goTo(i)}
                aria-label={`Show testimonial from ${t.name}`}
                aria-current={i === active}
              />
            ))}
          </div>
          <button type="button" className="tm__arrow" onClick={() => stepBy(1)} aria-label="Next testimonial">
            <Arrow dir="next" />
          </button>
        </div>
      )}
    </section>
  );
}