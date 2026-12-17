import { useEffect, useRef, useState } from 'react';
import './NiceSelect.css';

/** React version of the jQuery "Nice Select" dropdown; same markup, same CSS. */
export default function NiceSelect({ name, placeholder, options }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  const [focused, setFocused] = useState(0);
  const ref = useRef(null);

  // The first option is displayed as the placeholder label.
  const current = selected === 0 ? placeholder : options[selected];

  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('click', closeOnOutsideClick);
    return () => document.removeEventListener('click', closeOnOutsideClick);
  }, [open]);

  const choose = (index) => {
    setSelected(index);
    setFocused(index);
  };

  const handleKeyDown = (event) => {
    const { key } = event;
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open) choose(focused);
      setOpen(!open);
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      const step = key === 'ArrowDown' ? 1 : -1;
      setOpen(true);
      setFocused((index) => Math.min(Math.max(index + step, 0), options.length - 1));
    } else if (key === 'Escape' || key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <>
      <input type="hidden" name={name} value={options[selected]} />
      <div
        ref={ref}
        className={`nice-select wide${open ? ' open' : ''}`}
        tabIndex={0}
        role="combobox"
        aria-expanded={open}
        aria-label={placeholder}
        onClick={() => setOpen(!open)}
        onKeyDown={handleKeyDown}
      >
        <span className="current">{current}</span>
        <ul className="list" role="listbox">
          {options.map((option, index) => (
            <li
              key={option}
              role="option"
              aria-selected={index === selected}
              className={[
                'option',
                index === selected && 'selected',
                open && index === focused && 'focus',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => choose(index)}
            >
              {option}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
