import AOS from 'aos';
import { useLayoutEffect } from 'react';
import { gsap, ScrollTrigger, SplitText } from '../utils/gsap';

let aosStarted = false;

/** Scroll effects shared by every page: heading reveals and AOS fades. */
export default function usePageAnimations() {
  useLayoutEffect(() => {
    let cancelled = false;
    const context = gsap.context(() => {});

    const initSplitText = () => {
      if (cancelled) return;
      context.add(() => {
        document.querySelectorAll('.text-anm').forEach((element) => {
          const split = new SplitText(element, { type: 'chars, words' });
          gsap.from(split.chars, {
            duration: 1,
            delay: 0.3,
            x: 40,
            autoAlpha: 0,
            stagger: 0.01,
            ease: 'power2.out',
            scrollTrigger: { trigger: element, start: 'top 85%' },
          });
        });
      });
      ScrollTrigger.refresh();
    };

    // Wait for web fonts only if not already loaded, avoiding a 1-frame flash before SplitText runs.
    if (document.fonts.status === 'loaded') {
      initSplitText();
    } else {
      document.fonts.ready.then(initSplitText);
    }

    if (aosStarted) {
      AOS.refreshHard();
    } else {
      AOS.init({ offset: 0, once: true });
      aosStarted = true;
    }
    ScrollTrigger.refresh();

    return () => {
      cancelled = true;
      context.revert();
    };
  }, []);
}
