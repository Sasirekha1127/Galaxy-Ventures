import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CountryFlag } from './countryFlags';
import './PhoneInputField.css';

export const PHONE_COUNTRIES = [
  { code: 'IN', name: 'India', dialCode: '+91' },
  { code: 'AE', name: 'United Arab Emirates', dialCode: '+971' },
  { code: 'US', name: 'United States', dialCode: '+1' },
  { code: 'GB', name: 'United Kingdom', dialCode: '+44' },
  { code: 'SG', name: 'Singapore', dialCode: '+65' },
  { code: 'AU', name: 'Australia', dialCode: '+61' },
  { code: 'CA', name: 'Canada', dialCode: '+1' },
  { code: 'MY', name: 'Malaysia', dialCode: '+60' },
  { code: 'QA', name: 'Qatar', dialCode: '+974' },
  { code: 'SA', name: 'Saudi Arabia', dialCode: '+966' },
  { code: 'OM', name: 'Oman', dialCode: '+968' },
  { code: 'KW', name: 'Kuwait', dialCode: '+965' },
  { code: 'BH', name: 'Bahrain', dialCode: '+973' },
  { code: 'DE', name: 'Germany', dialCode: '+49' },
  { code: 'FR', name: 'France', dialCode: '+33' },
  { code: 'NL', name: 'Netherlands', dialCode: '+31' },
  { code: 'CH', name: 'Switzerland', dialCode: '+41' },
  { code: 'IE', name: 'Ireland', dialCode: '+353' },
  { code: 'NZ', name: 'New Zealand', dialCode: '+64' },
  { code: 'JP', name: 'Japan', dialCode: '+81' },
  { code: 'LK', name: 'Sri Lanka', dialCode: '+94' },
];

export function getCountryByCode(code) {
  return PHONE_COUNTRIES.find((c) => c.code === code) || PHONE_COUNTRIES[0];
}

export function isValidPhoneDigits(rawNumber) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  return digits.length >= 6 && digits.length <= 15;
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

export function formatPhoneWithCountry(countryCode, rawNumber) {
  const country = getCountryByCode(countryCode);
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (!digits) return '';
  return `${country.dialCode} ${digits}`;
}

export default function PhoneInputField({
  id,
  name = 'phone',
  countryCode = 'IN',
  onCountryChange,
  value = '',
  onChange,
  placeholder = 'Enter phone number',
  required = false,
  variant = 'modal',
  showIcon = false,
}) {
  const selectedCountry = getCountryByCode(countryCode);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 280 });

  const wrapRef = useRef(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const searchRef = useRef(null);

  const usePortal = variant === 'modal';

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PHONE_COUNTRIES;
    return PHONE_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.code.toLowerCase().includes(q),
    );
  }, [query]);

  useLayoutEffect(() => {
    if (!open || !usePortal) return undefined;

    const placePortal = () => {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dropWidth = Math.max(rect.width, 275);
      const maxLeft = Math.max(8, window.innerWidth - dropWidth - 8);
      const left = Math.min(Math.max(8, rect.left), maxLeft);
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < 260 && rect.top > 280;

      setMenuPos({
        top: openUpward ? Math.max(8, rect.top - 268) : rect.bottom + 6,
        left,
        width: Math.min(dropWidth, window.innerWidth - 16),
      });
    };

    placePortal();
    window.addEventListener('resize', placePortal);
    return () => window.removeEventListener('resize', placePortal);
  }, [open, usePortal]);

  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setTimeout(() => searchRef.current?.focus(), 20);

    const onMouseDown = (e) => {
      if (
        wrapRef.current?.contains(e.target) ||
        dropdownRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        inputRef.current?.focus();
      }
    };

    const onScrollModal = (e) => {
      if (!usePortal) return;
      if (dropdownRef.current?.contains(e.target)) return;
      setOpen(false);
    };

    document.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown);
    if (usePortal) {
      window.addEventListener('scroll', onScrollModal, true);
    }

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
      if (usePortal) {
        window.removeEventListener('scroll', onScrollModal, true);
      }
    };
  }, [open, usePortal]);

  const handleSelectCountry = (code) => {
    onCountryChange?.(code);
    setOpen(false);
    setQuery('');
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const popoverNode = open ? (
    <div
      ref={dropdownRef}
      className={`gv-country-popover${usePortal ? ' gv-country-popover--portal' : ' gv-country-popover--inline'}`}
      style={
        usePortal
          ? {
              top: `${menuPos.top}px`,
              left: `${menuPos.left}px`,
              width: `${menuPos.width}px`,
            }
          : undefined
      }
      role="listbox"
      aria-label="Choose country dial code"
    >
      <div className="gv-country-popover__search-wrap">
        <i className="far fa-search gv-country-popover__search-icon" aria-hidden="true" />
        <input
          ref={searchRef}
          type="text"
          className="gv-country-popover__search"
          placeholder="Search country or +code..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="gv-country-popover__list">
        {filteredCountries.length === 0 ? (
          <div className="gv-country-popover__empty">No matching country</div>
        ) : (
          filteredCountries.map((country) => {
            const isSelected = country.code === selectedCountry.code;
            return (
              <button
                key={country.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`gv-country-option${isSelected ? ' is-selected' : ''}`}
                onClick={() => handleSelectCountry(country.code)}
              >
                <CountryFlag code={country.code} />
                <span className="gv-country-option__name">{country.name}</span>
                <span className="gv-country-option__dial">{country.dialCode}</span>
              </button>
            );
          })
        )}
      </div>
    </div>
  ) : null;

  return (
    <div ref={wrapRef} className={`gv-phone-wrap${open ? ' is-open' : ''}`}>
      <div className={`gv-phone-field gv-phone-field--${variant}${open ? ' is-open' : ''}`}>
        <button
          type="button"
          className="gv-phone-trigger"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`Country code ${selectedCountry.name} ${selectedCountry.dialCode}`}
        >
          <CountryFlag code={selectedCountry.code} />
          <span className="gv-phone-trigger__dial">{selectedCountry.dialCode}</span>
          <i
            className={`far fa-chevron-down gv-phone-trigger__caret${open ? ' is-rotated' : ''}`}
            aria-hidden="true"
          />
        </button>

        <input
          ref={inputRef}
          id={id}
          name={name}
          type="tel"
          inputMode="numeric"
          pattern="[0-9]{6,15}"
          maxLength={15}
          autoComplete="tel-national"
          className="gv-phone-input"
          placeholder={placeholder}
          value={value}
          onKeyDown={(e) => {
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            const allowedControl = [
              'Backspace',
              'Delete',
              'Tab',
              'ArrowLeft',
              'ArrowRight',
              'Home',
              'End',
              'Enter',
            ];
            if (allowedControl.includes(e.key)) return;
            if (!/^[0-9]$/.test(e.key)) {
              e.preventDefault();
            }
          }}
          onChange={(e) => {
            const sanitized = e.target.value.replace(/\D/g, '').slice(0, 15);
            onChange?.(sanitized);
          }}
          required={required}
        />

        {showIcon && (
          <span className="gv-phone-icon" aria-hidden="true">
            <i className="far fa-phone" />
          </span>
        )}
      </div>

      {usePortal && popoverNode ? createPortal(popoverNode, document.body) : popoverNode}
    </div>
  );
}
