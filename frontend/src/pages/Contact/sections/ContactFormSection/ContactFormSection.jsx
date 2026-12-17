import { useState } from 'react';
import { PropertyManagementCard } from '../../../../components/layout/PropertyManagementPopup/PropertyManagementPopup';
import { services } from '../../../../data/services';
import useUnconnectedForm from '../../../../hooks/useUnconnectedForm';
import './ContactFormSection.css';

const OTHER_SERVICE_OPTION = 'Others';

const SERVICE_OPTIONS = [
  'Complete Property Management',
  ...services.map((service) => service.title),
  OTHER_SERVICE_OPTION,
];

export default function ContactFormSection() {
  const { handleSubmit, notice } = useUnconnectedForm();
  const [selectedService, setSelectedService] = useState(SERVICE_OPTIONS[0]);
  const [customService, setCustomService] = useState('');

  const isOtherSelected = selectedService === OTHER_SERVICE_OPTION;

  const handleServiceChange = (event) => {
    const value = event.target.value;
    setSelectedService(value);
    if (value !== OTHER_SERVICE_OPTION) {
      setCustomService('');
    }
  };

  const onFormSubmit = (event) => {
    handleSubmit(event);
    setSelectedService(SERVICE_OPTIONS[0]);
    setCustomService('');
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
              <form id="contact-form" className="contact-form" onSubmit={onFormSubmit}>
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
                      <div className="contact-input-wrap">
                        <input
                          id="contact-phone"
                          type="tel"
                          className="form_control"
                          placeholder="Enter your phone number"
                          name="phone"
                          required
                        />
                        <span className="contact-input-icon" aria-hidden="true">
                          <i className="far fa-phone" />
                        </span>
                      </div>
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
                          {SERVICE_OPTIONS.map((serviceName) => (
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
                      <button className="theme-btn style-one">
                        Send Message
                        <i className="far fa-arrow-right" />
                      </button>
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
