import { useEffect, useState } from 'react';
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
        <div id="loading-icon" aria-label="Loading">
          <svg
            viewBox="0 0 48 48"
            width="42"
            height="42"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M10 19 L24 9 L38 19"
              stroke="#168C8C"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x="7"
              y="38"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="800"
              fontSize="20"
              fill="#142D4E"
            >
              G
            </text>
            <text
              x="25"
              y="38"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="800"
              fontSize="20"
              fill="#168C8C"
            >
              V
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
