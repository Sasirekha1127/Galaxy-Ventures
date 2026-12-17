import lineBefore from '../../../assets/icons/line1.png';
import lineAfter from '../../../assets/icons/line2.png';

/**
 * Small label + heading used at the top of most sections.
 * `animated` turns on the scroll fade and letter-by-letter heading reveal.
 */
export default function SectionTitle({
  label,
  title,
  className = '',
  before = false,
  after = true,
  animated = true,
  duration = 1000,
}) {
  const aos = animated ? { 'data-aos': 'fade-down', 'data-aos-duration': duration } : {};

  return (
    <div className={`section-title ${className}`.trim()}>
      <span className="sub-title" {...aos}>
        {before && <img src={lineBefore} alt="line" />}
        {label}
        {after && <img src={lineAfter} alt="line" />}
      </span>
      <h2 className={animated ? 'text-anm' : undefined}>{title}</h2>
    </div>
  );
}
