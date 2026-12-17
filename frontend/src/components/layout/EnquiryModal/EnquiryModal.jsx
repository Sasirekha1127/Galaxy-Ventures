import { useEffect, useState } from 'react';
import BrandWordmark from '../../common/BrandWordmark/BrandWordmark';
import './EnquiryModal.css';

const PROPERTY_TYPES = [
  'Luxury Villa',
  'Penthouse / Apartment',
  'Commercial Property',
  'Real Estate Investment',
  'Architectural Consultation',
];

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  interest: PROPERTY_TYPES[0],
  message: '',
};

export default function EnquiryModal({ open, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
    setForm(INITIAL_FORM);
  };

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div
      className="renvia-enquiry-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
      onClick={handleClose}
    >
      <div className="renvia-enquiry-modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header-bar">
          <BrandWordmark />
          <button
            type="button"
            className="modal-close-btn"
            onClick={handleClose}
            aria-label="Close enquiry form"
          >
            <i className="far fa-times" />
          </button>
        </div>

        <div className="modal-heading">
          <span className="sub-title">Private Consultation</span>
          <h3 id="enquiry-modal-title">Get Started With Galaxy Ventures</h3>
          <p>Share your property preferences and our senior advisor will get in touch.</p>
        </div>

        {submitted ? (
          <div className="modal-success" role="status">
            <div className="success-icon">
              <i className="far fa-check" />
            </div>
            <h4>Enquiry Received</h4>
            <p>
              Thank you for reaching out to Galaxy Ventures. Our private client advisor will
              contact you shortly.
            </p>
            <button type="button" className="theme-btn style-one" onClick={handleClose}>
              Done
              <i className="far fa-arrow-right" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="modal-form">
            <div className="row">
              <div className="col-md-6">
                <div className="form-group">
                  <label htmlFor="enquiry-name">Full Name*</label>
                  <input
                    id="enquiry-name"
                    name="name"
                    type="text"
                    className="form_control"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="col-md-6">
                <div className="form-group">
                  <label htmlFor="enquiry-email">Email Address*</label>
                  <input
                    id="enquiry-email"
                    name="email"
                    type="email"
                    className="form_control"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="col-md-6">
                <div className="form-group">
                  <label htmlFor="enquiry-phone">Phone Number*</label>
                  <input
                    id="enquiry-phone"
                    name="phone"
                    type="tel"
                    className="form_control"
                    placeholder="+1 (305) 000-0000"
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="col-md-6">
                <div className="form-group">
                  <label htmlFor="enquiry-interest">Property Interest</label>
                  <select
                    id="enquiry-interest"
                    name="interest"
                    className="form_control"
                    value={form.interest}
                    onChange={handleChange}
                  >
                    {PROPERTY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="col-12">
                <div className="form-group">
                  <label htmlFor="enquiry-message">Message</label>
                  <textarea
                    id="enquiry-message"
                    name="message"
                    rows={3}
                    className="form_control"
                    placeholder="Preferred location, budget, or viewing details..."
                    value={form.message}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="col-12">
                <button type="submit" className="theme-btn style-one w-100">
                  Submit Enquiry
                  <i className="far fa-arrow-right" />
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
