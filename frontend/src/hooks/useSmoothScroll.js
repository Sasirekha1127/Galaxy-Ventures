import { useEffect, useLayoutEffect } from 'react';
import { ScrollSmoother, ScrollTrigger } from '../utils/gsap';

function scrollPageToTop() {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
  const smoother = ScrollSmoother.get();
  if (smoother) {
    smoother.scrollTop(0);
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export default function useSmoothScroll(pathname, locationKey) {
  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const smoother = ScrollSmoother.create({ smooth: 1, effects: true, smoothTouch: 0.1 });
    return () => smoother.kill();
  }, []);

  // Every navigation (including clicking links to the current route) starts at the top.
  useLayoutEffect(() => {
    scrollPageToTop();
  }, [pathname, locationKey]);

  useEffect(() => {
    scrollPageToTop();
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      scrollPageToTop();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname, locationKey]);
}

export { scrollPageToTop };
