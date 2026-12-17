import { siteContact } from '../../../data/contact';
import './FloatingContact.css';

export default function FloatingContact({ onOpenEnquiry }) {
  const hasPhone = Boolean(siteContact.phoneHref);
  const hasWhatsapp = Boolean(siteContact.whatsappHref);

  const handleFallback = (hasTarget) => (event) => {
    if (hasTarget) return;
    event.preventDefault();
    onOpenEnquiry?.();
  };

  return (
    <div className="gv-float-actions" aria-label="Quick contact options">
      <a
        href={hasWhatsapp ? siteContact.whatsappHref : '#enquiry'}
        target={hasWhatsapp ? '_blank' : undefined}
        rel={hasWhatsapp ? 'noopener noreferrer' : undefined}
        onClick={handleFallback(hasWhatsapp)}
        className="gv-float-btn gv-float-btn--whatsapp"
        aria-label="Chat with us on WhatsApp"
      >
        <span className="gv-float-btn__tooltip" aria-hidden="true">
          WhatsApp
        </span>
        <i className="fab fa-whatsapp" aria-hidden="true" />
      </a>

      <a
        href={hasPhone ? siteContact.phoneHref : '#enquiry'}
        onClick={handleFallback(hasPhone)}
        className="gv-float-btn gv-float-btn--phone"
        aria-label="Call or enquire with Galaxy Ventures"
      >
        <span className="gv-float-btn__tooltip" aria-hidden="true">
          Call Us
        </span>
        <i className="fas fa-phone-alt" aria-hidden="true" />
      </a>
    </div>
  );
}
