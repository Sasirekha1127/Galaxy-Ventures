import { useMemo, useState } from 'react';
import PhoneInputField, {
  PHONE_COUNTRIES,
  formatPhoneWithCountry,
  isValidEmail,
  isValidPhoneDigits,
} from '../../../../components/common/PhoneInputField/PhoneInputField';
import { PropertyManagementCard } from '../../../../components/layout/PropertyManagementPopup/PropertyManagementPopup';
import { useSite } from '../../../../context/SiteContext';
import { publicApi } from '../../../../services/api';
import './ContactFormSection.css';

const OTHER_SERVICE_OPTION = 'Others';

export default function ContactFormSection() {
  const { popupServices } = useSite();
  const serviceOptions = useMemo(
    () => [
      'Complete Property Management',
      ...(popupServices || []).map((service) => service.title),
      OTHER_SERVICE_OPTION,
    ],
    [popupServices],
  );

  const [selectedService, setSelectedService] = useState('Complete Property Management');
  const [customService, setCustomService] = useState('');
  const [phoneCountry, setPhoneCountry] = useState('IN');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isOtherSelected = selectedService === OTHER_SERVICE_OPTION;

  const handleServiceChange = (event) => {
    const value = event.target.value;
    setSelectedService(value);
    if (value !== OTHER_SERVICE_OPTION) {
      setCustomService('');
    }
  };

  const onFormSubmit = async (event) => {
    event.preventDefault();
    const formEl = event.currentTarget;
    const data = new FormData(formEl);

    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    const selectedCountry = PHONE_COUNTRIES.find((c) => c.code === phoneCountry);

    setNotice('');
    setErrorMsg('');

    if (name.length < 2) {
      setErrorMsg('Please enter your full name (minimum 2 characters).');
      return;
    }
    if (!selectedCountry || !isValidPhoneDigits(phoneNumber)) {
      setErrorMsg('Please select a country code and enter a valid 6–15 digit phone number.');
      return;
    }
    if (email && !isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (isOtherSelected && customService.trim().length < 2) {
      setErrorMsg('Please specify the service you require.');
      return;
    }

    setSubmitting(true);

    try {
      await publicApi.submitContactEnquiry({
        name,
        phone: formatPhoneWithCountry(phoneCountry, phoneNumber),
        email,
        service: selectedService,
        customService: isOtherSelected ? customService.trim() : '',
        message,
      });
      setNotice('Thank you. Your enquiry has been submitted and our team will contact you shortly.');
      formEl.reset();
      setPhoneCountry('IN');
      setPhoneNumber('');
      setSelectedService(serviceOptions[0]);
      setCustomService('');
    } catch (err) {
      setErrorMsg(err.message || 'Unable to submit enquiry. Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="renvia-contact_three pt-80 pb-120">
      <div className="container">
        <div className="row gy-4 align-items-stretch">
          <div className="col-lg-5" data-aos="fade-up" data-aos-duration="900">
            <PropertyManagementCard embedded />
          </div>

          <div className="col-lg-7" data-aos="fade-up" data-aos-duration="1000">
            <div className="contact-wrapper h-100">
              <h3>Get In Touch</h3>
              <form id="contact-form" className="contact-form" onSubmit={onFormSubmit} noValidate>
                <div className="row">
                  <div className="col-lg-6">
                    <div className="form-group">
                      <label htmlFor="contact-name" className="contact-field-label">
                        Full Name*
                      </label>
                      <div className="contact-input-wrap">
                        <input
                          id="contact-name"
                          type="text"
                          className="form_control"
                          placeholder="Enter your name"
                          name="name"
                          required
                        />
                        <span className="contact-input-icon" aria-hidden="true">
                          <i className="far fa-user" />
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-6">
                    <div className="form-group">
                      <label htmlFor="contact-phone" className="contact-field-label">
                        Phone Number*
                      </label>
                      <PhoneInputField
                        id="contact-phone"
                        name="phone"
                        variant="contact"
                        countryCode={phoneCountry}
                        onCountryChange={setPhoneCountry}
                        value={phoneNumber}
                        onChange={setPhoneNumber}
                        placeholder="Enter phone number"
                        showIcon
                        required
                      />
                    </div>
                  </div>

                  <div className="col-lg-6">
                    <div className="form-group">
                      <label htmlFor="contact-email" className="contact-field-label">
                        Your Email <span className="contact-field-opt">(Optional)</span>
                      </label>
                      <div className="contact-input-wrap">
                        <input
                          id="contact-email"
                          type="email"
                          className="form_control"
                          placeholder="Enter your email"
                          name="email"
                        />
                        <span className="contact-input-icon" aria-hidden="true">
                          <i className="far fa-envelope" />
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-6">
                    <div className="form-group">
                      <label htmlFor="contact-service" className="contact-field-label">
                        Service*
                      </label>
                      <div className="contact-input-wrap">
                        <select
                          id="contact-service"
                          name="service"
                          className="form_control contact-select"
                          value={selectedService}
                          onChange={handleServiceChange}
                          required
                        >
                          {serviceOptions.map((serviceName) => (
                            <option key={serviceName} value={serviceName}>
                              {serviceName}
                            </option>
                          ))}
                        </select>
                        <span className="contact-input-icon" aria-hidden="true">
                          <i className="far fa-chevron-down" />
                        </span>
                      </div>
                    </div>
                  </div>

                  {isOtherSelected && (
                    <div className="col-lg-12">
                      <div className="form-group contact-field-reveal">
                        <label htmlFor="contact-custom-service" className="contact-field-label">
                          Other Service*
                        </label>
                        <div className="contact-input-wrap">
                          <input
                            id="contact-custom-service"
                            type="text"
                            className="form_control"
                            placeholder="Enter the service you need"
                            name="customService"
                            value={customService}
                            onChange={(event) => setCustomService(event.target.value)}
                            autoFocus
                            required
                          />
                          <span className="contact-input-icon" aria-hidden="true">
                            <i className="far fa-briefcase" />
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="col-lg-12">
                    <div className="form-group">
                      <label htmlFor="contact-message" className="contact-field-label">
                        Message <span className="contact-field-opt">(Optional)</span>
                      </label>
                      <div className="contact-input-wrap contact-input-wrap--textarea">
                        <textarea
                          id="contact-message"
                          className="form_control"
                          placeholder="Share property details or questions..."
                          name="message"
                          rows={4}
                          cols={8}
                        />
                        <span className="contact-input-icon contact-input-icon--textarea" aria-hidden="true">
                          <i className="far fa-pen" />
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-12">
                    <div className="form-group text-center mb-0">
                      <button className="theme-btn style-one" disabled={submitting}>
                        {submitting ? 'Sending...' : 'Send Message'}
                        <i className="far fa-arrow-right" />
                      </button>
                      {errorMsg && (
                        <p className="contact-form-notice" style={{ color: '#DC2626' }} role="alert">
                          {errorMsg}
                        </p>
                      )}
                      {notice && <p className="contact-form-notice" role="status">{notice}</p>}
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
