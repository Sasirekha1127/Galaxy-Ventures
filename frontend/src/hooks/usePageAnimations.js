import AOS from 'aos';
import { useLayoutEffect } from 'react';
import { gsap, ScrollTrigger, SplitText } from '../utils/gsap';

let aosStarted = false;

/** Scroll effects shared by every page: heading reveals and AOS fades. */
export default function usePageAnimations() {
  useLayoutEffect(() => {
    let cancelled = false;
    const context = gsap.context(() => {});

    // Wait for web fonts so headings are split using their final letter widths.
    document.fonts.ready.then(() => {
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
    });

    if (aosStarted) {
      AOS.refreshHard();
    } else {
      AOS.init({ offset: 0 });
      aosStarted = true;
    }
    ScrollTrigger.refresh();

    return () => {
      cancelled = true;
      context.revert();
    };
  }, []);
}
