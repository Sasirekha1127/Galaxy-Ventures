import { useEffect, useLayoutEffect, useRef } from 'react';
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
  const initialContentSettledRef = useRef(false);

  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const smoother = ScrollSmoother.create({ smooth: 1, effects: true, smoothTouch: 0.1 });
    return () => smoother.kill();
  }, []);

  // Every navigation or reload begins cleanly at the top, including after initial data mounts.
  useLayoutEffect(() => {
    initialContentSettledRef.current = false;
    scrollPageToTop();
  }, [pathname, locationKey]);

  useEffect(() => {
    scrollPageToTop();
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      scrollPageToTop();
    });

    const onWindowLoad = () => scrollPageToTop();
    const onContentReady = () => {
      if (!initialContentSettledRef.current) {
        initialContentSettledRef.current = true;
        window.requestAnimationFrame(() => {
          ScrollTrigger.refresh();
          scrollPageToTop();
        });
      }
    };

    window.addEventListener('load', onWindowLoad, { once: true });
    window.addEventListener('gv:content-ready', onContentReady);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('load', onWindowLoad);
      window.removeEventListener('gv:content-ready', onContentReady);
    };
  }, [pathname, locationKey]);
}

export { scrollPageToTop };
