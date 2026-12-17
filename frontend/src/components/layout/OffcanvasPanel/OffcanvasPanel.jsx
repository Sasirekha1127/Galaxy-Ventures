import { Link } from 'react-router-dom';
import rent1 from '../../../assets/images/offcanvas/project-img1.jpg';
import rent2 from '../../../assets/images/offcanvas/project-img2.jpg';
import { PATHS } from '../../../routes/paths';
import { preventSubmit } from '../../../utils/preventSubmit';
import BrandWordmark from '../../common/BrandWordmark/BrandWordmark';
import './OffcanvasPanel.css';

const popularRentals = [
  { title: 'Azure Palm Villa', location: 'Palm Jumeirah, Dubai', image: rent1, className: 'mb-20' },
  { title: 'Aurelia Sky Penthouse', location: 'Miami Beach, FL', image: rent2 },
];

export default function OffcanvasPanel({ open, onClose }) {
  return (
    <div className={`renvia-offcanvas-panel${open ? ' panel-on' : ''}`}>
      <div className="offcanvas-panel-inner">
        <div className="panel-header d-flex justify-content-between align-items-center">
          <Link to={PATHS.home} className="brand-logo">
            <BrandWordmark />
          </Link>
          <div className="panel-close-btn" onClick={onClose}>
            <i className="far fa-times" />
          </div>
        </div>
        <div className="offcanvas-body">
          <div className="panel-box mb-40">
            <h4 className="panel-widget-title mb-10">About Galaxy Ventures</h4>
        
          </div>
          <div className="panel-box mb-40">
            <h4 className="panel-widget-title mb-20">Featured Residences</h4>
            {popularRentals.map((rental) => (
              <div
                key={rental.title}
                className={`renvia-project-item ${rental.className ?? ''}`.trim()}
              >
                <div className="project-thumbnail">
                  <img src={rental.image} alt={rental.title} />
                  <div className="hover-content">
                    <div className="project-content">
                      <span className="location">
                        <i className="far fa-map-marker-alt" />
                        {rental.location}
                      </span>
                      <h4 className="title">
                        <Link to={PATHS.contact}>{rental.title}</Link>
                      </h4>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
       
      </div>
    </div>
  );
}
