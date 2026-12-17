// The minified build matches the original site; the unminified one adds extra wrapper divs.
import 'slick-carousel/slick/slick.min.js';
import { useLayoutEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import $ from '../utils/jquery';

const arrows = (prev, next) => ({
  prevArrow: `<div class="prev"><i class="far ${prev}"></i></div>`,
  nextArrow: `<div class="next"><i class="far ${next}"></i></div>`,
});

export const slickDefaults = {
  dots: false,
  arrows: false,
  infinite: true,
  speed: 800,
  autoplay: true,
  slidesToShow: 1,
  slidesToScroll: 1,
  ...arrows('fa-arrow-left', 'fa-arrow-right'),
};

/**
 * Turns the element behind the returned ref into a Slick carousel.
 * `getOptions` runs once on mount, so it can read other refs.
 */
export default function useSlick(getOptions) {
  const ref = useRef(null);
  const navigate = useNavigate();

  useLayoutEffect(() => {
    const element = ref.current;
    const $slider = $(element);
    $slider.slick({ ...slickDefaults, ...getOptions() });

    // Slick's cloned slides are plain DOM copies, so route their links by hand.
    const onClick = (event) => {
      const link = event.target.closest('.slick-cloned a[href^="/"]');
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      navigate(link.getAttribute('href'));
    };
    element.addEventListener('click', onClick);

    return () => {
      element.removeEventListener('click', onClick);
      $slider.slick('unslick');
    };
    // The slide content is static, so the carousel is only built once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ref;
}
