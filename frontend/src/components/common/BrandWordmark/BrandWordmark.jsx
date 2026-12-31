import { useSite } from '../../../context/SiteContext';
import './BrandWordmark.css';

export default function BrandWordmark({ light = false }) {
  const { settings } = useSite();
  const rawName = (settings?.siteName || 'Galaxy Ventures').trim();
  const words = rawName.split(/\s+/);
  const accentWord = words.length > 1 ? words.pop() : '';
  const leadText = words.join(' ');

  return (
    <span className={`brand-wordmark${light ? ' brand-wordmark--light' : ''}`}>
      {leadText}
      {accentWord ? (
        <>
          {' '}
          <span>{accentWord}</span>
        </>
      ) : null}
    </span>
  );
}
