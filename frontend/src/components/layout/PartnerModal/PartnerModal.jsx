import { useEffect, useState } from 'react';
import { publicApi } from '../../../services/api';
import { ScrollSmoother } from '../../../utils/gsap';
import BrandWordmark from '../../common/BrandWordmark/BrandWordmark';
import PhoneInputField, {
  PHONE_COUNTRIES,
  formatPhoneWithCountry,
  isValidEmail,
  isValidPhoneDigits,
} from '../../common/PhoneInputField/PhoneInputField';
import './PartnerModal.css';

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatTimeDisplay(timeStr) {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return timeStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${mStr || '00'} ${suffix}`;
}

const createInitialForm = () => ({
  fullName: '',
  email: '',
  countryCode: 'IN',
  phone: '',
  hasCurrentBusiness: null,
  businessName: '',
  businessBrief: '',
  preferredDate: '',
  preferredTime: '',
});

/**
 * Partner With Us modal popup form for prospective business partners.
 */
export default function PartnerModal({ open, onClose }) {
  const [form, setForm] = useState(createInitialForm);
  const [submittedInfo, setSubmittedInfo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!open) return undefined;
    setSubmittedInfo(null);
    setSubmitError('');
    setForm(createInitialForm());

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
  }, [open, onClose]);

  if (!open) return null;

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleBusinessToggle = (isYes) => {
    setForm((prev) => {
      const nextVal = prev.hasCurrentBusiness === isYes ? null : isYes;
      return {
        ...prev,
        hasCurrentBusiness: nextVal,
        ...(nextVal === true ? {} : { businessName: '', businessBrief: '' }),
      };
    });
  };

  const handleOpenPicker = (event) => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Fallback for browsers that do not expose showPicker()
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    const trimmedName = form.fullName.trim();
    const trimmedEmail = form.email.trim();
    const selectedCountry = PHONE_COUNTRIES.find((c) => c.code === form.countryCode);
    const trimmedBusinessName = form.businessName.trim();
    const trimmedBusinessBrief = form.businessBrief.trim();
    const todayDate = getTodayDateString();

    if (trimmedName.length < 2) {
      setSubmitError('Please enter your full name (minimum 2 characters).');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    if (!selectedCountry || !isValidPhoneDigits(form.phone)) {
      setSubmitError('Please select a country code and enter a valid 6–15 digit phone number.');
      return;
    }
    if (form.hasCurrentBusiness === null) {
      setSubmitError('Please select Yes or No for whether you have a current business.');
      return;
    }
    if (form.hasCurrentBusiness === true) {
      if (trimmedBusinessName.length < 2) {
        setSubmitError('Please enter your current business name.');
        return;
      }
      if (trimmedBusinessBrief.length < 5) {
        setSubmitError('Please share a brief overview of your business (at least 5 characters).');
        return;
      }
    }
    if (!form.preferredDate) {
      setSubmitError('Please choose a convenient date to connect.');
      return;
    }
    if (form.preferredDate < todayDate) {
      setSubmitError('Please select today or a future date to connect.');
      return;
    }
    if (!form.preferredTime) {
      setSubmitError('Please choose a convenient time to connect.');
      return;
    }

    const fullPhone = formatPhoneWithCountry(form.countryCode, form.phone);
    setSubmitting(true);

    try {
      await publicApi.submitPartnerEnquiry({
        fullName: trimmedName,
        email: trimmedEmail,
        phone: fullPhone,
        hasCurrentBusiness: form.hasCurrentBusiness,
        businessName: form.hasCurrentBusiness ? trimmedBusinessName : '',
        businessBrief: form.hasCurrentBusiness ? trimmedBusinessBrief : '',
        preferredDate: form.preferredDate,
        preferredTime: form.preferredTime,
      });

      setSubmittedInfo({
        fullName: trimmedName,
        email: trimmedEmail,
        phone: fullPhone,
        hasCurrentBusiness: form.hasCurrentBusiness,
        businessName: trimmedBusinessName,
        preferredDate: form.preferredDate,
        preferredTime: form.preferredTime,
      });
      setForm(createInitialForm());
    } catch (err) {
      setSubmitError(err.message || 'Could not submit your partnership request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmittedInfo(null);
    setSubmitError('');
    onClose();
  };

  const minDate = getTodayDateString();

  return (
    <div
      className="ptn-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="partner-modal-title"
      onClick={handleClose}
    >
      <div className="ptn-modal" onClick={(event) => event.stopPropagation()}>
        <aside className="ptn-aside" aria-hidden="true">
          <div className="ptn-aside__badge">Strategic Alliance</div>
          <h2 className="ptn-aside__heading">Grow Together with Galaxy Ventures</h2>
          <p className="ptn-aside__copy">
            Join our trusted ecosystem of property consultants, legal associates, maintenance
            specialists, and regional partners across India.
          </p>

          <ul className="ptn-aside__points">
            <li>
              <i className="far fa-check-circle" aria-hidden="true" />
              <span>Dedicated NRI &amp; local client pipeline</span>
            </li>
            <li>
              <i className="far fa-check-circle" aria-hidden="true" />
              <span>Transparent documentation &amp; reporting</span>
            </li>
            <li>
              <i className="far fa-check-circle" aria-hidden="true" />
              <span>Scheduled 1-on-1 discovery consultation</span>
            </li>
          </ul>
        </aside>

        <div className="ptn-main">
          <div className="ptn-top">
            <div>
              <BrandWordmark />
              <h3 id="partner-modal-title" className="ptn-top__title">
                Partner With Us
              </h3>
              <p className="ptn-top__subtitle">
                Share your details and convenient time for a partnership discussion
              </p>
            </div>
            <button
              type="button"
              className="ptn-close"
              onClick={handleClose}
              aria-label="Close Partner With Us popup"
            >
              <i className="far fa-times" />
            </button>
          </div>

          {submittedInfo ? (
            <div className="ptn-success">
              <div className="ptn-success__icon">
                <i className="far fa-handshake" aria-hidden="true" />
              </div>
              <h4>Partnership Request Received!</h4>
              <p>
                Thank you, <strong>{submittedInfo.fullName}</strong>. Our partnership desk will
                connect with you on <strong>{submittedInfo.preferredDate}</strong> at{' '}
                <strong>{formatTimeDisplay(submittedInfo.preferredTime)}</strong> via{' '}
                <strong>{submittedInfo.phone}</strong> or <strong>{submittedInfo.email}</strong>.
              </p>
              <button type="button" className="ptn-btn" onClick={handleClose}>
                Done <i className="far fa-arrow-right" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="ptn-form" noValidate>
              <div className="ptn-grid">
                <div className="ptn-field">
                  <label htmlFor="partner-full-name">Full Name*</label>
                  <input
                    id="partner-full-name"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={form.fullName}
                    onChange={handleFieldChange}
                    required
                  />
                </div>

                <div className="ptn-field">
                  <label htmlFor="partner-email">Email Address*</label>
                  <input
                    id="partner-email"
                    name="email"
                    type="email"
                    placeholder="Enter your email address"
                    value={form.email}
                    onChange={handleFieldChange}
                    required
                  />
                </div>

                <div className="ptn-field ptn-field--full">
                  <label htmlFor="partner-phone">Phone Number (with Country Code)*</label>
                  <PhoneInputField
                    id="partner-phone"
                    name="phone"
                    variant="modal"
                    countryCode={form.countryCode}
                    onCountryChange={(countryCode) =>
                      setForm((prev) => ({ ...prev, countryCode }))
                    }
                    value={form.phone}
                    onChange={(phone) => setForm((prev) => ({ ...prev, phone }))}
                    placeholder="Enter digits only"
                    required
                  />
                </div>

                <div className="ptn-field ptn-field--full">
                  <span className="ptn-group-label">Do you have a Current Business?*</span>
                  <div className="ptn-checkbox-row" role="group" aria-label="Current Business status">
                    <label
                      className={`ptn-check-card${form.hasCurrentBusiness === true ? ' is-selected' : ''}`}
                      htmlFor="partner-business-yes"
                    >
                      <input
                        id="partner-business-yes"
                        type="checkbox"
                        checked={form.hasCurrentBusiness === true}
                        onChange={() => handleBusinessToggle(true)}
                      />
                      <span className="ptn-check-box" aria-hidden="true">
                        {form.hasCurrentBusiness === true && <i className="far fa-check" />}
                      </span>
                      <span className="ptn-check-text">
                        <strong>Yes</strong>
                        <small>I run an existing business</small>
                      </span>
                    </label>

                    <label
                      className={`ptn-check-card${form.hasCurrentBusiness === false ? ' is-selected' : ''}`}
                      htmlFor="partner-business-no"
                    >
                      <input
                        id="partner-business-no"
                        type="checkbox"
                        checked={form.hasCurrentBusiness === false}
                        onChange={() => handleBusinessToggle(false)}
                      />
                      <span className="ptn-check-box" aria-hidden="true">
                        {form.hasCurrentBusiness === false && <i className="far fa-check" />}
                      </span>
                      <span className="ptn-check-text">
                        <strong>No</strong>
                        <small>Joining as an individual</small>
                      </span>
                    </label>
                  </div>
                </div>

                {form.hasCurrentBusiness === true && (
                  <>
                    <div className="ptn-field ptn-field--full ptn-field--reveal">
                      <label htmlFor="partner-business-name">Business Name*</label>
                      <input
                        id="partner-business-name"
                        name="businessName"
                        type="text"
                        placeholder="Enter your company or business name"
                        value={form.businessName}
                        onChange={handleFieldChange}
                        required
                      />
                    </div>

                    <div className="ptn-field ptn-field--full ptn-field--reveal">
                      <label htmlFor="partner-business-brief">Business Brief*</label>
                      <textarea
                        id="partner-business-brief"
                        name="businessBrief"
                        rows="3"
                        placeholder="Briefly describe your business, experience, and how we can collaborate..."
                        value={form.businessBrief}
                        onChange={handleFieldChange}
                        required
                      />
                    </div>
                  </>
                )}

                <div className="ptn-field">
                  <label htmlFor="partner-preferred-date">Convenient Date to Connect*</label>
                  <div className="ptn-picker-box">
                    <input
                      id="partner-preferred-date"
                      name="preferredDate"
                      type="date"
                      min={minDate}
                      value={form.preferredDate}
                      onChange={handleFieldChange}
                      onClick={handleOpenPicker}
                      required
                    />
                  </div>
                </div>

                <div className="ptn-field">
                  <label htmlFor="partner-preferred-time">Convenient Time to Connect*</label>
                  <div className="ptn-picker-box">
                    <input
                      id="partner-preferred-time"
                      name="preferredTime"
                      type="time"
                      value={form.preferredTime}
                      onChange={handleFieldChange}
                      onClick={handleOpenPicker}
                      required
                    />
                  </div>
                </div>
              </div>

              {submitError && (
                <div className="ptn-error" role="alert">
                  {submitError}
                </div>
              )}

              <button type="submit" className="ptn-btn ptn-btn--block" disabled={submitting}>
                {submitting ? 'Submitting Request...' : 'Submit Partnership Request'}
                <i className="far fa-arrow-right" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
