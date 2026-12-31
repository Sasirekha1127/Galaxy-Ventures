import { useEffect, useMemo, useState } from 'react';
import { useSite } from '../../../context/SiteContext';
import { publicApi, resolveMediaUrl } from '../../../services/api';
import { ScrollSmoother } from '../../../utils/gsap';
import { handleImageError } from '../../../utils/imageFallback';
import BrandWordmark from '../../common/BrandWordmark/BrandWordmark';
import PhoneInputField, {
  PHONE_COUNTRIES,
  formatPhoneWithCountry,
  isValidEmail,
  isValidPhoneDigits,
} from '../../common/PhoneInputField/PhoneInputField';
import './EnquiryModal.css';

const OTHER_SERVICE_OPTION = 'Others';

export default function EnquiryModal({ open, defaultService = '', onClose }) {
  const { settings, popupServices } = useSite();

  const serviceOptions = useMemo(
    () => ['Complete Property Management', ...(popupServices || []).map((s) => s.title)],
    [popupServices],
  );

  const defaultDistrict = settings?.defaultDistrict || 'sulur';
  const enquiryCities = settings?.enquiryCities || [];

  const createInitialForm = (svcDefault = '') => ({
    name: '',
    countryCode: 'IN',
    phone: '',
    email: '',
    district: defaultDistrict,
    city: '',
    service: serviceOptions.includes(svcDefault) ? svcDefault : serviceOptions[0],
    customService: '',
    message: '',
  });

  const [form, setForm] = useState(() => createInitialForm(defaultService));
  const [submittedInfo, setSubmittedInfo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    setSubmittedInfo(null);
    setSubmitError('');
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, defaultService, defaultDistrict, serviceOptions.length, onClose]);

  if (!open) return null;

  const dropdownServices = [...serviceOptions, OTHER_SERVICE_OPTION];
  const isOtherSelected = form.service === OTHER_SERVICE_OPTION;

  const activeServiceTitle = isOtherSelected ? defaultService : form.service;
  const activeService = (popupServices || []).find((item) => item.title === activeServiceTitle);
  const asideImage = resolveMediaUrl(activeService?.image || settings?.enquiryDefaultImage);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'service' && value !== OTHER_SERVICE_OPTION ? { customService: '' } : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedDistrict = form.district.trim();
    const trimmedCity = form.city.trim();
    const trimmedCustomService = form.customService.trim();
    const selectedCountry = PHONE_COUNTRIES.find((c) => c.code === form.countryCode);

    if (trimmedName.length < 2) {
      setSubmitError('Please enter your full name (minimum 2 characters).');
      return;
    }
    if (!selectedCountry || !isValidPhoneDigits(form.phone)) {
      setSubmitError('Please select a country code and enter a valid 6–15 digit phone number.');
      return;
    }
    if (trimmedEmail && !isValidEmail(trimmedEmail)) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    if (isOtherSelected && trimmedCustomService.length < 2) {
      setSubmitError('Please specify the custom service you require.');
      return;
    }
    if (trimmedDistrict.length < 2) {
      setSubmitError('Please enter your district.');
      return;
    }
    if (trimmedCity.length < 2) {
      setSubmitError('Please enter your city.');
      return;
    }

    setSubmitting(true);

    const resolvedService = isOtherSelected
      ? trimmedCustomService || OTHER_SERVICE_OPTION
      : form.service;

    const fullPhone = formatPhoneWithCountry(form.countryCode, form.phone);

    try {
      await publicApi.submitQuoteEnquiry({
        name: trimmedName,
        phone: fullPhone,
        email: trimmedEmail,
        service: form.service,
        customService: isOtherSelected ? trimmedCustomService : '',
        district: trimmedDistrict,
        city: trimmedCity,
        message: form.message.trim(),
      });
      setSubmittedInfo({ ...form, phone: fullPhone, service: resolvedService });
      setForm(createInitialForm(defaultService));
    } catch (err) {
      setSubmitError(err.message || 'Could not submit your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmittedInfo(null);
    setSubmitError('');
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
          {asideImage && (
            <img
              key={asideImage}
              src={asideImage}
              alt=""
              className="enq-media__img"
              onError={handleImageError}
            />
          )}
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
            <form onSubmit={handleSubmit} className="enq-form" noValidate>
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
                  <PhoneInputField
                    id="enquiry-phone"
                    name="phone"
                    variant="modal"
                    countryCode={form.countryCode}
                    onCountryChange={(countryCode) =>
                      setForm((prev) => ({ ...prev, countryCode }))
                    }
                    value={form.phone}
                    onChange={(phone) => setForm((prev) => ({ ...prev, phone }))}
                    placeholder="Enter phone number"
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
                    placeholder={defaultDistrict}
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

              {submitError && (
                <p role="alert" style={{ color: '#DC2626', fontSize: '0.85rem', margin: '8px 0' }}>
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                className="enq-btn enq-btn--block"
                style={{ '--i': 7 }}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Enquiry'}
                <i className="far fa-arrow-right" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
