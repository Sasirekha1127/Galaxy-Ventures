import './BrandWordmark.css';

export default function BrandWordmark({ light = false }) {
  return (
    <span className={`brand-wordmark${light ? ' brand-wordmark--light' : ''}`}>
      Galaxy <span>Ventures</span>
    </span>
  );
}
