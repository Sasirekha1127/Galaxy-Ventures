import { Link } from 'react-router-dom';

export default function ThemeButton({
  to,
  onClick,
  type = 'button',
  children,
  icon = 'far fa-arrow-right',
}) {
  if (onClick) {
    return (
      <button type={type} className="theme-btn style-one" onClick={onClick}>
        {children}
        <i className={icon} />
      </button>
    );
  }

  return (
    <Link to={to} className="theme-btn style-one">
      {children}
      <i className={icon} />
    </Link>
  );
}
