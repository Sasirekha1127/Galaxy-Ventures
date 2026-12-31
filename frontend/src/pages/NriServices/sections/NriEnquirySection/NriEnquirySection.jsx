import { Link } from 'react-router-dom';
import PhoneInputField, {
  PHONE_COUNTRIES,
} from '../../../../components/common/PhoneInputField/PhoneInputField';
import ThemeButton from '../../../../components/common/ThemeButton/ThemeButton';
import { PATHS } from '../../../../routes/paths';
import './NriEnquirySection.css';

export default function NriEnquirySection({
  sections,
  settings,
  propertyTypeOptions = [],
  requiredServiceOptions = [],
  form,
  setForm,
  onResidenceChange,
  onSubmit,
  submitting,
  submitSuccess,
  onResetSuccess,
  submitError,
}) {
  return (
    <section id="nri-enquiry" className="nri-enquiry-sec gray-bg pt-110 pb-100">
      <div className="container">
        <div className="row gy-5 align-items-stretch">
          <div className="col-lg-5">
            <aside className="nri-enquiry-aside h-100">
              <span className="nri-aside-pill">
                {sections?.enquiryEyebrow || 'NRI Property Desk'}
              </span>
              <h2>
                {sections?.enquiryHeading || "Let's Take Care of Your Property in India"}
              </h2>
              <p>
                {sections?.enquirySubtitle ||
                  'Tell us about your property and requirements. Our team will get in touch with you.'}
              </p>

              <ul className="nri-aside-points">
                <li>
                  <i className="far fa-check-circle" aria-hidden="true" />
                  <span>Dedicated WhatsApp &amp; email updates across time zones</span>
                </li>
                <li>
                  <i className="far fa-check-circle" aria-hidden="true" />
                  <span>On-ground site visits with timestamped photos &amp; videos</span>
                </li>
                <li>
                  <i className="far fa-check-circle" aria-hidden="true" />
                  <span>Transparent estimates &amp; legal documentation support</span>
                </li>
              </ul>

              <div className="nri-aside-meta">
                {settings?.email && (
                  <div>
                    <i className="far fa-envelope" aria-hidden="true" />
                    <a href={`mailto:${settings.email}`}>{settings.email}</a>
                  </div>
                )}
                {settings?.location && (
                  <div>
                    <i className="far fa-map-marker-alt" aria-hidden="true" />
                    <span>{settings.location}</span>
                  </div>
                )}
              </div>

              <div className="nri-aside-links">
                <Link to={PATHS.services}>View All Services</Link>
                <span>·</span>
                <Link to={PATHS.contact}>General Contact</Link>
              </div>
            </aside>
          </div>

          <div className="col-lg-7">
            <div className="nri-form-card h-100">
              {submitSuccess ? (
                <div className="nri-form-success" role="status">
                  <span className="nri-form-success__icon">
                    <i className="far fa-check" aria-hidden="true" />
                  </span>
                  <h3>Enquiry Received</h3>
                  <p>{submitSuccess}</p>
                  <ThemeButton onClick={onResetSuccess}>
                    Submit Another Enquiry
                  </ThemeButton>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="nri-form" noValidate>
                  <div className="row gy-3">
                    <div className="col-md-6">
                      <label htmlFor="nri-name" className="nri-label">
                        Full Name*
                      </label>
                      <input
                        id="nri-name"
                        type="text"
                        className="nri-input"
                        placeholder="Enter your full name"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="nri-email" className="nri-label">
                        Email Address*
                      </label>
                      <input
                        id="nri-email"
                        type="email"
                        className="nri-input"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="nri-country" className="nri-label">
                        Country of Residence*
                      </label>
                      <input
                        id="nri-country"
                        type="text"
                        list="nri-countries-list"
                        className="nri-input"
                        placeholder="e.g. United Arab Emirates, USA"
                        value={form.countryOfResidence}
                        onChange={(e) => onResidenceChange(e.target.value)}
                        required
                      />
                      <datalist id="nri-countries-list">
                        {PHONE_COUNTRIES.map((c) => (
                          <option key={c.code} value={c.name} />
                        ))}
                      </datalist>
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="nri-whatsapp" className="nri-label">
                        WhatsApp Number
                      </label>
                      <PhoneInputField
                        id="nri-whatsapp"
                        name="whatsappNumber"
                        variant="contact"
                        countryCode={form.whatsappCountryCode}
                        onCountryChange={(code) =>
                          setForm((prev) => ({ ...prev, whatsappCountryCode: code }))
                        }
                        value={form.whatsappNumber}
                        onChange={(val) =>
                          setForm((prev) => ({ ...prev, whatsappNumber: val }))
                        }
                        placeholder="WhatsApp number"
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="nri-location" className="nri-label">
                        Property Location in India*
                      </label>
                      <input
                        id="nri-location"
                        type="text"
                        className="nri-input"
                        placeholder="City / District / State"
                        value={form.propertyLocation}
                        onChange={(e) =>
                          setForm({ ...form, propertyLocation: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="nri-prop-type" className="nri-label">
                        Property Type*
                      </label>
                      <select
                        id="nri-prop-type"
                        className="nri-input"
                        value={form.propertyType}
                        onChange={(e) => setForm({ ...form, propertyType: e.target.value })}
                        required
                      >
                        {propertyTypeOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="nri-size" className="nri-label">
                        Property Size <span className="nri-opt">(Optional)</span>
                      </label>
                      <input
                        id="nri-size"
                        type="text"
                        className="nri-input"
                        placeholder="e.g. 2,400 sq.ft or 1.5 Acres"
                        value={form.propertySize}
                        onChange={(e) => setForm({ ...form, propertySize: e.target.value })}
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="nri-service" className="nri-label">
                        Required Service*
                      </label>
                      <select
                        id="nri-service"
                        className="nri-input"
                        value={form.requiredService}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            requiredService: e.target.value,
                            customService:
                              e.target.value !== 'Other' ? '' : form.customService,
                          })
                        }
                        required
                      >
                        {requiredServiceOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    {form.requiredService === 'Other' && (
                      <div className="col-12">
                        <label htmlFor="nri-custom-service" className="nri-label">
                          Specify Required Service*
                        </label>
                        <input
                          id="nri-custom-service"
                          type="text"
                          className="nri-input"
                          placeholder="Tell us the service you need"
                          value={form.customService}
                          onChange={(e) =>
                            setForm({ ...form, customService: e.target.value })
                          }
                          required
                        />
                      </div>
                    )}

                    <div className="col-12">
                      <label htmlFor="nri-message" className="nri-label">
                        Additional Information <span className="nri-opt">(Optional)</span>
                      </label>
                      <textarea
                        id="nri-message"
                        rows={3}
                        className="nri-input nri-textarea"
                        placeholder="Share property details, current condition, or questions..."
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                      />
                    </div>

                    {submitError && (
                      <div className="col-12">
                        <p className="nri-form-error" role="alert">
                          {submitError}
                        </p>
                      </div>
                    )}

                    <div className="col-12 pt-2">
                      <button
                        type="submit"
                        className="theme-btn style-one w-100 justify-content-center"
                        disabled={submitting}
                      >
                        {submitting ? 'Submitting Enquiry...' : 'Submit NRI Enquiry'}
                        <i className="far fa-arrow-right" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
