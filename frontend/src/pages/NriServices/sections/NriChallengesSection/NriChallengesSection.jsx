import { useState } from 'react';
import SectionTitle from '../../../../components/common/SectionTitle/SectionTitle';
import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import { resolveMediaUrl } from '../../../../services/api';
import { FALLBACK_IMAGE_SRC, handleImageError } from '../../../../utils/imageFallback';
import { NRI_ICONS } from '../nriShared';
import './NriChallengesSection.css';

export default function NriChallengesSection({ sections, onEnquire }) {
  const [hoveredBgKey, setHoveredBgKey] = useState('default');
  const cards = Array.isArray(sections?.introCards) ? sections.introCards : [];

  if (cards.length < 3 && !sections?.introHeading) return null;

  const leftCard = cards[0] || {};
  const centerCard = cards[1] || {};
  const rightCard = cards[2] || {};

  const bgLayers = [
    sections?.introImage && {
      key: 'default',
      src: resolveMediaUrl(sections.introImage) || FALLBACK_IMAGE_SRC,
    },
    leftCard.image && {
      key: 'left',
      src: resolveMediaUrl(leftCard.image) || FALLBACK_IMAGE_SRC,
    },
    centerCard.image && {
      key: 'center',
      src: resolveMediaUrl(centerCard.image) || FALLBACK_IMAGE_SRC,
    },
    rightCard.image && {
      key: 'right',
      src: resolveMediaUrl(rightCard.image) || FALLBACK_IMAGE_SRC,
    },
  ].filter(Boolean);

  const resetBg = () => setHoveredBgKey('default');

  return (
    <section className="sc">
      {/* Preloaded stacked background layers for zero-flicker smooth opacity crossfade */}
      <div className="sc__bg-stack" aria-hidden="true">
        {bgLayers.map((layer) => (
          <img
            key={layer.key}
            src={layer.src}
            alt=""
            className={`sc__bg-layer${hoveredBgKey === layer.key ? ' is-active' : ''}`}
            loading="eager"
            decoding="async"
            onError={handleImageError}
          />
        ))}
      </div>
      <div className="sc__backdrop" aria-hidden="true" />

      <div className="sc__inner">
        <div className="sc__head">
          <span className="sc__eyebrow">
            {sections?.introEyebrow || 'PROPERTY CARE, WITHOUT DISTANCE'}
          </span>
          <SectionTitle
            className="text-center mb-0"
            before
            animated={false}
            title={
              sections?.introHeading ||
              'Your Property. Our Presence. Complete Peace of Mind.'
            }
          />
          {sections?.introDescription && (
            <p className="sc__lead">{sections.introDescription}</p>
          )}
        </div>

        <div className="sc__stage">
          <div className="sc__scene" onMouseLeave={resetBg}>
            {/* Left card */}
            <article
              className="sc-card sc-card--left"
              onMouseEnter={() => setHoveredBgKey('left')}
              onMouseLeave={resetBg}
              onFocus={() => setHoveredBgKey('left')}
              onBlur={resetBg}
            >
              <div className="sc-card__body">
                <span className="sc-card__icon">
                  {NRI_ICONS[leftCard.icon] || NRI_ICONS.camera}
                </span>
                <h3 className="sc-card__title">{leftCard.title}</h3>
                <p className="sc-card__text">{leftCard.description}</p>
                <div className="sc-card__extra sc-media-box">
                  <img
                    src={resolveMediaUrl(leftCard.image) || FALLBACK_IMAGE_SRC}
                    alt={leftCard.title}
                    loading="eager"
                    onError={handleImageError}
                  />
                  <span className="sc-media-box__tag">Personal Field Coordinators</span>
                </div>
              </div>
            </article>

            {/* Right card */}
            <article
              className="sc-card sc-card--right"
              onMouseEnter={() => setHoveredBgKey('right')}
              onMouseLeave={resetBg}
              onFocus={() => setHoveredBgKey('right')}
              onBlur={resetBg}
            >
              <div className="sc-card__body">
                <span className="sc-card__icon">
                  {NRI_ICONS[rightCard.icon] || NRI_ICONS.handshake}
                </span>
                <h3 className="sc-card__title">{rightCard.title}</h3>
                <p className="sc-card__text">{rightCard.description}</p>
                <div className="sc-card__extra sc-media-box">
                  <img
                    src={resolveMediaUrl(rightCard.image) || FALLBACK_IMAGE_SRC}
                    alt={rightCard.title}
                    loading="eager"
                    onError={handleImageError}
                  />
                  <span className="sc-media-box__tag">Before &amp; After Proof</span>
                </div>
              </div>
            </article>

            {/* Centre hero card */}
            <article
              className="sc-card sc-card--center"
              onMouseEnter={() => setHoveredBgKey('center')}
              onMouseLeave={resetBg}
              onFocus={() => setHoveredBgKey('center')}
              onBlur={resetBg}
            >
              <div className="sc-card__body">
                <span className="sc-card__icon">
                  {NRI_ICONS[centerCard.icon] || NRI_ICONS.shield}
                </span>
                <h3 className="sc-card__title">{centerCard.title}</h3>
                <p className="sc-card__text">{centerCard.description}</p>
                <div className="sc-card__extra sc-center-media">
                  <div className="sc-center-media__img">
                    <img
                      src={resolveMediaUrl(centerCard.image) || FALLBACK_IMAGE_SRC}
                      alt={centerCard.title}
                      loading="eager"
                      onError={handleImageError}
                    />
                  </div>
                  <div className="sc-center-media__meta">
                    <span>Records &amp; Compliance</span>
                    <strong className="is-done">Up to Date</strong>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>

        <div className="sc__bottom-cta">
          <ThemeButton onClick={() => onEnquire?.('Complete Property Management')}>
            Speak With NRI Desk
          </ThemeButton>
        </div>
      </div>
    </section>
  );
}
