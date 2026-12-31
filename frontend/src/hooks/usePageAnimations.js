import AOS from 'aos';
import { useLayoutEffect } from 'react';
import { gsap, ScrollTrigger, SplitText } from '../utils/gsap';

let aosStarted = false;

export function notifyContentReady() {
  window.dispatchEvent(new CustomEvent('gv:content-ready'));
}

/** Scroll effects shared by every page: heading reveals and AOS fades. */
export default function usePageAnimations() {
  useLayoutEffect(() => {
    let cancelled = false;
    let context = gsap.context(() => {});
    let aosObserver = null;

    const revealVisibleAos = () => {
      const vh = window.innerHeight || 900;
      document.querySelectorAll('[data-aos]').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh + 40) {
          el.classList.add('aos-animate');
        }
      });
    };

    const runEffects = () => {
      if (cancelled) return;
      context.revert();
      context = gsap.context(() => {
        document.querySelectorAll('.text-anm').forEach((element) => {
          const split = new SplitText(element, { type: 'chars, words' });
          gsap.from(split.chars, {
            duration: 1,
            delay: 0.2,
            x: 40,
            autoAlpha: 0,
            stagger: 0.01,
            ease: 'power2.out',
            scrollTrigger: { trigger: element, start: 'top 96%' },
          });
        });
      });

      if (aosStarted) {
        AOS.refreshHard();
      } else {
        AOS.init({ offset: 0, once: true });
        aosStarted = true;
      }

      aosObserver?.disconnect();
      if (typeof IntersectionObserver !== 'undefined') {
        aosObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting || entry.boundingClientRect.top <= (window.innerHeight || 900)) {
                entry.target.classList.add('aos-animate');
                aosObserver?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.02, rootMargin: '60px 0px' },
        );
        document.querySelectorAll('[data-aos]').forEach((el) => aosObserver.observe(el));
      }

      revealVisibleAos();
      ScrollTrigger.refresh();
    };

    if (document.fonts.status === 'loaded') {
      runEffects();
    } else {
      document.fonts.ready.then(runEffects);
    }

    const onContentReady = () => {
      window.requestAnimationFrame(runEffects);
    };
    window.addEventListener('gv:content-ready', onContentReady);

    return () => {
      cancelled = true;
      window.removeEventListener('gv:content-ready', onContentReady);
      aosObserver?.disconnect();
      context.revert();
    };
  }, []);
}
