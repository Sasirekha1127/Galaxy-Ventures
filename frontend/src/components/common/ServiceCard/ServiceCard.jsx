import { Link } from 'react-router-dom';
import { PATHS } from '../../../routes/paths';
import './ServiceCard.css';

export default function ServiceCard({
  number,
  category,
  title,
  description,
  deliverables,
  image,
  showDeliverables = false,
  ...rest
}) {
  return (
    <div className="renvia-service-card style-one mb-40" {...rest}>
      <div className="content">
        {(number || category) && (
          <div className="service-card-meta">
            {category && <span className="service-cat-pill">{category}</span>}
            {number && <span className="service-num-badge">{number}</span>}
          </div>
        )}

        <div className="title-wrap">
          <h4>
            <Link to={PATHS.services}>{title}</Link>
          </h4>
          <Link to={PATHS.services} className="icon-btn" aria-label={title}>
            <i className="far fa-arrow-right" />
          </Link>
        </div>

        <p>{description}</p>

        {showDeliverables && deliverables && deliverables.length > 0 && (
          <ul className="service-deliverables">
            {deliverables.map((item) => (
              <li key={item}>
                <i className="far fa-check" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        <img src={image} alt={title} />
      </div>
    </div>
  );
}
