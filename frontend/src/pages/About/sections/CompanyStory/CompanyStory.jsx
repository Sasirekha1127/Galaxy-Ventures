import { useEffect, useRef } from 'react';
import { resolveMediaUrl } from '../../../../services/api';
import { FALLBACK_IMAGE_SRC, handleImageError } from '../../../../utils/imageFallback';
import './CompanyStory.css';

function renderStoryLabel(rawLabel) {
  const text = String(rawLabel || '');
  const brand = 'Galaxy Ventures';
  const idx = text.indexOf(brand);
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span style={{ color: '#142D4E' }}>{brand}</span>
      {text.slice(idx + brand.length)}
    </>
  );
}

export default function CompanyStory({ content }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !content) return undefined;
    const stage = root.querySelector('.cs-stage');

    // text and cards rise when they reach the screen
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 },
    );
    root.querySelectorAll('.cs-rise').forEach((el) => observer.observe(el));

    // photos follow the scroll
    const onScroll = () => {
      if (!stage) return;
      const { top } = stage.getBoundingClientRect();
      const p = (window.innerHeight - top) / (window.innerHeight * 0.85);
      stage.style.setProperty('--p', Math.min(1, Math.max(0, p)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [content]);

  if (!content) return null;

  const img1 = resolveMediaUrl(content.storyImage1);
  const img2 = resolveMediaUrl(content.storyImage2);
  const highlights = content.storyHighlights || [];

  return (
    <section className="cs pt-115 pb-115" ref={rootRef}>
      <div className="container">
        <header className="cs-head">
          <span className="cs-label cs-rise">{renderStoryLabel(content.storyLabel)}</span>
          <h2 className="cs-rise" style={{ '--d': '0.1s' }}>
            {content.storyHeading}
          </h2>
          <p className="cs-rise" style={{ '--d': '0.2s' }}>
            {content.storyDescription}
          </p>
        </header>

        <div className="cs-stage">
          <div className="cs-hero">
            <img
              src={img1 || FALLBACK_IMAGE_SRC}
              alt="Well-maintained residential property exterior"
              onError={handleImageError}
            />
          </div>
          <figure className="cs-float">
            <img
              src={img2 || FALLBACK_IMAGE_SRC}
              alt="Managed residential home and courtyard"
              onError={handleImageError}
            />
            <figcaption>{content.storyCaption}</figcaption>
          </figure>
        </div>

        <div className="cs-services">
          {highlights.map(({ title, text }, i) => (
            <article key={title || i} className="cs-card cs-rise" style={{ '--d': `${i * 0.14}s` }}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
