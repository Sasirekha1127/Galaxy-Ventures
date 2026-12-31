import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { scrollPageToTop } from '../../../hooks/useSmoothScroll';
import { handleImageError } from '../../../utils/imageFallback';
import './DoorServiceCard.css';

function CardActionLink({ to, className, children }) {
  if (to?.startsWith('#')) {
    return (
      <a
        href={to}
        className={className}
        onClick={(e) => {
          const target = document.querySelector(to);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
      >
        {children}
      </a>
    );
  }

  return (
    <Link to={to} className={className} onClick={scrollPageToTop}>
      {children}
    </Link>
  );
}

export default function DoorServiceCard({
  title,
  image,
  description,
  path,
  buttonText = 'View service',
}) {
  const navigate = useNavigate();
  const pointerDownPos = useRef({ x: 0, y: 0 });

  const handlePointerDown = (e) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleCardClick = (e) => {
    if (!path || e.target.closest('a, button')) return;
    const distance = Math.hypot(
      e.clientX - pointerDownPos.current.x,
      e.clientY - pointerDownPos.current.y
    );
    if (distance > 8) return;

    if (path.startsWith('#')) {
      const target = document.querySelector(path);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    scrollPageToTop();
    navigate(path);
  };

  return (
    <article
      className="door-card"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onClick={handleCardClick}
    >
      <div className="door-arch">
        <div className="door-reveal">
          <p className="door-reveal__desc">{description}</p>
          <CardActionLink to={path} className="door-reveal__btn">
            {buttonText} <i className="far fa-arrow-right" aria-hidden="true" />
          </CardActionLink>
        </div>

        <div className="door-stage" aria-hidden="true">
          <div className="door-half door-half--left">
            <img
              src={image}
              alt=""
              className="door-img door-img--left"
              onError={handleImageError}
            />
            <span className="door-handle door-handle--left" />
          </div>
          <div className="door-half door-half--right">
            <img
              src={image}
              alt=""
              className="door-img door-img--right"
              onError={handleImageError}
            />
            <span className="door-handle door-handle--right" />
          </div>
        </div>

        <div className="door-touch-overlay">
          <p className="door-touch-overlay__desc">{description}</p>
          <CardActionLink to={path} className="door-reveal__btn">
            {buttonText} <i className="far fa-arrow-right" aria-hidden="true" />
          </CardActionLink>
        </div>
      </div>

      <div className="door-nameplate">
        <h4 className="door-nameplate__title">
          <CardActionLink to={path}>{title}</CardActionLink>
        </h4>
      </div>
    </article>
  );
}
