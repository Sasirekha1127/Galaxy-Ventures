import { useSite } from '../../../context/SiteContext';
import './FloatingContact.css';

export default function FloatingContact({ onOpenEnquiry }) {
  const { settings } = useSite();
  if (settings?.showFloatingContact === false) return null;

  const hasPhone = Boolean(settings?.phoneHref);
  const hasWhatsapp = Boolean(settings?.whatsappHref);
  const whatsappLabel = settings?.whatsappTooltip || 'WhatsApp';
  const phoneLabel = settings?.phoneTooltip || 'Call Us';

  const handleFallback = (hasTarget) => (event) => {
    if (hasTarget) return;
    event.preventDefault();
    onOpenEnquiry?.();
  };

  return (
    <div className="gv-float-actions" aria-label="Quick contact options">
      <a
        href={hasWhatsapp ? settings.whatsappHref : '#enquiry'}
        target={hasWhatsapp ? '_blank' : undefined}
        rel={hasWhatsapp ? 'noopener noreferrer' : undefined}
        onClick={handleFallback(hasWhatsapp)}
        className="gv-float-btn gv-float-btn--whatsapp"
        aria-label={`Chat with us on ${whatsappLabel}`}
      >
        <span className="gv-float-btn__tooltip" aria-hidden="true">
          {whatsappLabel}
        </span>
        <i className="fab fa-whatsapp" aria-hidden="true" />
      </a>

      <a
        href={hasPhone ? settings.phoneHref : '#enquiry'}
        onClick={handleFallback(hasPhone)}
        className="gv-float-btn gv-float-btn--phone"
        aria-label={`${phoneLabel} or enquire with Galaxy Ventures`}
      >
        <span className="gv-float-btn__tooltip" aria-hidden="true">
          {phoneLabel}
        </span>
        <i className="fas fa-phone-alt" aria-hidden="true" />
      </a>
    </div>
  );
}
