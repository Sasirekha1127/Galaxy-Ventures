import useSmoothScroll from '../../hooks/useSmoothScroll';

export default function SmoothScroll({ pathname, locationKey }) {
  useSmoothScroll(pathname, locationKey);
  return null;
}
