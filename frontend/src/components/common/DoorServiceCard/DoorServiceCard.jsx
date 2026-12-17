import { Link } from 'react-router-dom';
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
    <Link to={to} className={className}>
      {children}
    </Link>
  );
}

export default function DoorServiceCard({ title, image, description, path }) {
  return (
    <article className="door-card" tabIndex={0}>
      <div className="door-arch">
        <div className="door-reveal">
          <p className="door-reveal__desc">{description}</p>
          <CardActionLink to={path} className="door-reveal__btn">
            View service <i className="far fa-arrow-right" aria-hidden="true" />
          </CardActionLink>
        </div>

        <div className="door-stage" aria-hidden="true">
          <div className="door-half door-half--left">
            <img src={image} alt="" className="door-img door-img--left" />
            <span className="door-handle door-handle--left" />
          </div>
          <div className="door-half door-half--right">
            <img src={image} alt="" className="door-img door-img--right" />
            <span className="door-handle door-handle--right" />
          </div>
        </div>

        <div className="door-touch-overlay">
          <p className="door-touch-overlay__desc">{description}</p>
          <CardActionLink to={path} className="door-reveal__btn">
            View service <i className="far fa-arrow-right" aria-hidden="true" />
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
