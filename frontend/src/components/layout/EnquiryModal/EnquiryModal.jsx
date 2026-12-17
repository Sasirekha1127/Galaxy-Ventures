import { useEffect, useState } from 'react';
import defaultEnquiryImage from '../../../assets/images/about/about-img1.jpg';
import { enquiryCities } from '../../../data/contact';
import { services } from '../../../data/services';
import { ScrollSmoother } from '../../../utils/gsap';
import BrandWordmark from '../../common/BrandWordmark/BrandWordmark';
import './EnquiryModal.css';

const OTHER_SERVICE_OPTION = 'Others';

const SERVICE_OPTIONS = [
  'Complete Property Management',
  ...services.map((service) => service.title),
];

const createInitialForm = (defaultService = '') => ({
  name: '',
  phone: '',
  email: '',
  district: 'Coimbatore',
  city: '',
  service: SERVICE_OPTIONS.includes(defaultService) ? defaultService : SERVICE_OPTIONS[0],
  customService: '',
  message: '',
});

export default function EnquiryModal({ open, defaultService = '', onClose }) {
  const [form, setForm] = useState(() => createInitialForm(defaultService));
  const [submittedInfo, setSubmittedInfo] = useState(null);

  useEffect(() => {
    if (!open) return undefined;
    setSubmittedInfo(null);
    setForm(createInitialForm(defaultService));

    const smoother = ScrollSmoother.get();
    smoother?.paused(true);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      smoother?.paused(false);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, defaultService, onClose]);

  if (!open) return null;

  const dropdownServices = [...SERVICE_OPTIONS, OTHER_SERVICE_OPTION];
  const isOtherSelected = form.service === OTHER_SERVICE_OPTION;

  const activeServiceTitle = isOtherSelected ? defaultService : form.service;
  const activeService = services.find((item) => item.title === activeServiceTitle);
  const asideImage = activeService?.image || defaultEnquiryImage;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'service' && value !== OTHER_SERVICE_OPTION ? { customService: '' } : {}),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const resolvedService = isOtherSelected
      ? form.customService.trim() || OTHER_SERVICE_OPTION
      : form.service;
    setSubmittedInfo({ ...form, service: resolvedService });
    setForm(createInitialForm(defaultService));
  };

  const handleClose = () => {
    setSubmittedInfo(null);
    onClose();
  };

  return (
    <div
      className="enq-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
      onClick={handleClose}
    >
      <div className="enq-modal" onClick={(event) => event.stopPropagation()}>
        {/* Left image panel */}
        <div className="enq-media" aria-hidden="true">
          <img
            key={asideImage}
            src={asideImage}
            alt=""
            className="enq-media__img"
          />
          <span className="enq-media__sheen" />
        </div>

        {/* Right form panel */}
        <div className="enq-main">
          <div className="enq-top">
            <div>
              <BrandWordmark />
              <p id="enquiry-modal-title" className="enq-top__subtitle">
                Property Management Enquiry
              </p>
            </div>
            <button
              type="button"
              className="enq-close"
              onClick={handleClose}
              aria-label="Close enquiry form"
            >
              <i className="far fa-times" />
            </button>
          </div>

          {submittedInfo ? (
            <div className="enq-success" role="status">
              <span className="enq-success__icon">
                <i className="far fa-check" />
              </span>
              <h4>Enquiry Received</h4>
              <p>
                Thank you, {submittedInfo.name}. Your enquiry for{' '}
                <strong>{submittedInfo.service}</strong> ({submittedInfo.district},{' '}
                {submittedInfo.city}) has been recorded.
              </p>
              <button type="button" className="enq-btn" onClick={handleClose}>
                Done
                <i className="far fa-arrow-right" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="enq-form">
              <div className="enq-grid">
                <div className="enq-field" style={{ '--i': 0 }}>
                  <label htmlFor="enquiry-name">Full Name*</label>
                  <input
                    id="enquiry-name"
                    name="name"
                    type="text"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="enq-field" style={{ '--i': 1 }}>
                  <label htmlFor="enquiry-phone">Phone Number*</label>
                  <input
                    id="enquiry-phone"
                    name="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="enq-field" style={{ '--i': 2 }}>
                  <label htmlFor="enquiry-email">
                    Email <span className="enq-opt">(Optional)</span>
                  </label>
                  <input
                    id="enquiry-email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="enq-field" style={{ '--i': 3 }}>
                  <label htmlFor="enquiry-service">Service*</label>
                  <select
                    id="enquiry-service"
                    name="service"
                    value={form.service}
                    onChange={handleChange}
                    required
                  >
                    {dropdownServices.map((serviceName) => (
                      <option key={serviceName} value={serviceName}>
                        {serviceName}
                      </option>
                    ))}
                  </select>
                </div>

                {isOtherSelected && (
                  <div className="enq-field enq-field--full enq-field--reveal">
                    <label htmlFor="enquiry-custom-service">Other Service*</label>
                    <input
                      id="enquiry-custom-service"
                      name="customService"
                      type="text"
                      placeholder="Enter the service you need"
                      value={form.customService}
                      onChange={handleChange}
                      autoFocus
                      required
                    />
                  </div>
                )}

                <div className="enq-field" style={{ '--i': 4 }}>
                  <label htmlFor="enquiry-district">District*</label>
                  <input
                    id="enquiry-district"
                    name="district"
                    type="text"
                    placeholder="Coimbatore"
                    value={form.district}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="enq-field" style={{ '--i': 5 }}>
                  <label htmlFor="enquiry-city">City*</label>
                  <input
                    id="enquiry-city"
                    name="city"
                    type="text"
                    list="enquiry-cities-list"
                    placeholder="Select or enter city"
                    value={form.city}
                    onChange={handleChange}
                    required
                  />
                  <datalist id="enquiry-cities-list">
                    {enquiryCities.map((city) => (
                      <option key={city} value={city} />
                    ))}
                  </datalist>
                </div>

                <div className="enq-field enq-field--full" style={{ '--i': 6 }}>
                  <label htmlFor="enquiry-message">
                    Message <span className="enq-opt">(Optional)</span>
                  </label>
                  <textarea
                    id="enquiry-message"
                    name="message"
                    rows={2}
                    placeholder="Share property details or questions..."
                    value={form.message}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <button type="submit" className="enq-btn enq-btn--block" style={{ '--i': 7 }}>
                Submit Enquiry
                <i className="far fa-arrow-right" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
