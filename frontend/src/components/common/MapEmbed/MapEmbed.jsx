const MAP_URL =
  'https://www.google.com/maps/embed?pb=!1m10!1m8!1m3!1d96777.16150026117!2d-74.00840582560909!3d40.71171357405996!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sbd!4v1706508986625!5m2!1sen!2sbd';

export default function MapEmbed({ className = '', ...rest }) {
  return (
    <div className={`map-box mt-5 mt-xl-0 ${className}`.trim()} {...rest}>
      <iframe src={MAP_URL} title="Office location map" loading="lazy" />
    </div>
  );
}
