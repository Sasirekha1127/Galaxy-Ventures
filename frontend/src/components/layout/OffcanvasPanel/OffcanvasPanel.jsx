import { Link } from 'react-router-dom';
import { services } from '../../../data/services';
import { PATHS, getServiceDetailPath } from '../../../routes/paths';
import BrandWordmark from '../../common/BrandWordmark/BrandWordmark';
import './OffcanvasPanel.css';

export default function OffcanvasPanel({ open, onClose }) {
  return (
    <div className={`renvia-offcanvas-panel${open ? ' panel-on' : ''}`}>
      <div className="offcanvas-panel-inner">
        <div className="panel-header d-flex justify-content-between align-items-center">
          <Link to={PATHS.home} className="brand-logo" onClick={onClose}>
            <BrandWordmark />
          </Link>
          <div className="panel-close-btn" onClick={onClose}>
            <i className="far fa-times" />
          </div>
        </div>
        <div className="offcanvas-body">
          <div className="panel-box mb-40">
            <h4 className="panel-widget-title mb-10">Galaxy Ventures</h4>
            <p>
              Dedicated Property Management covering legal verification, site photo inspections,
              tenancy management, maintenance, and plot security.
            </p>
          </div>
          <div className="panel-box mb-40">
            <h4 className="panel-widget-title mb-20">Property Management Services</h4>
            <ul className="list-unstyled">
              {services.map((service) => (
                <li key={service.id} className="mb-10">
                  <Link to={getServiceDetailPath(service.id)} onClick={onClose}>
                    {service.number}. {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
