import { siteContact } from '../../../data/contact';

export default function MapEmbed({ className = '', ...rest }) {
  return (
    <div className={`map-box mt-5 mt-xl-0 ${className}`.trim()} {...rest}>
      <iframe src={siteContact.mapUrl} title="Galaxy Ventures location map" loading="lazy" />
    </div>
  );
}
