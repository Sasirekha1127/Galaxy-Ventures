import { useEffect, useState } from 'react';

/** The header reappears when scrolling up, after the first 200px. */
export default function useStickyHeader(resetKey) {
  const [isSticky, setSticky] = useState(false);

  useEffect(() => {
    let lastScroll = 0;
    setSticky(false);

    const onScroll = () => {
      const current = window.scrollY;
      if (current > 200) setSticky(current < lastScroll);
      else if (current === 0) setSticky(false);
      lastScroll = current;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [resetKey]);

  return isSticky;
}
