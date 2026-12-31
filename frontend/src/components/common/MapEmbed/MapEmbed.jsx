import { useSite } from '../../../context/SiteContext';

export default function MapEmbed({ className = '', ...rest }) {
  const { settings } = useSite();
  const mapUrl = settings?.mapUrl;
  if (!mapUrl) return null;

  return (
    <div className={`map-box mt-5 mt-xl-0 ${className}`.trim()} {...rest}>
      <iframe
        src={mapUrl}
        title={`${settings?.siteName || 'Galaxy Ventures'} location map`}
        loading="lazy"
      />
    </div>
  );
}
