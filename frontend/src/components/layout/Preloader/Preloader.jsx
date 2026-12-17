import { useEffect, useState } from 'react';
import loader from '../../../assets/icons/loader.png';
import './Preloader.css';

/** Shown on every page change, like the original: 500ms hold, then 500ms fade. */
export default function Preloader() {
  const [phase, setPhase] = useState('visible');

  useEffect(() => {
    const timers = [];
    const start = () => {
      timers.push(setTimeout(() => setPhase('fading'), 500));
      timers.push(setTimeout(() => setPhase('hidden'), 1000));
    };

    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });

    return () => {
      window.removeEventListener('load', start);
      timers.forEach(clearTimeout);
    };
  }, []);

  if (phase === 'hidden') return null;

  return (
    <div
      className="preloader"
      style={{ opacity: phase === 'fading' ? 0 : 1, transition: 'opacity 500ms ease-in-out' }}
    >
      <div className="loading-wrapper">
        <div className="loading" />
        <div id="loading-icon">
          <img src={loader} alt="Loading" />
        </div>
      </div>
    </div>
  );
}
