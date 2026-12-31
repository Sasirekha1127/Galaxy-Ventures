export function CountryFlag({ code }) {
  const wrapProps = {
    width: 22,
    height: 15,
    viewBox: '0 0 24 16',
    style: {
      display: 'block',
      borderRadius: 3,
      flexShrink: 0,
      boxShadow: '0 0 0 1px rgba(15, 23, 42, 0.14)',
    },
    'aria-hidden': true,
  };

  switch (code) {
    case 'IN':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="5.33" fill="#FF9933" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.67" width="24" height="5.33" fill="#138808" />
          <circle cx="12" cy="8" r="1.8" fill="none" stroke="#000080" strokeWidth="0.7" />
        </svg>
      );
    case 'AE':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="5.33" fill="#00732F" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.67" width="24" height="5.33" fill="#000000" />
          <rect width="6.5" height="16" fill="#FF0000" />
        </svg>
      );
    case 'US':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect y="0" width="24" height="2.2" fill="#B22234" />
          <rect y="4.5" width="24" height="2.2" fill="#B22234" />
          <rect y="9" width="24" height="2.2" fill="#B22234" />
          <rect y="13.6" width="24" height="2.4" fill="#B22234" />
          <rect width="11" height="9" fill="#3C3B6E" />
          <circle cx="3" cy="2.5" r="0.7" fill="#FFF" />
          <circle cx="6" cy="2.5" r="0.7" fill="#FFF" />
          <circle cx="9" cy="2.5" r="0.7" fill="#FFF" />
          <circle cx="4.5" cy="4.8" r="0.7" fill="#FFF" />
          <circle cx="7.5" cy="4.8" r="0.7" fill="#FFF" />
          <circle cx="3" cy="7" r="0.7" fill="#FFF" />
          <circle cx="6" cy="7" r="0.7" fill="#FFF" />
          <circle cx="9" cy="7" r="0.7" fill="#FFF" />
        </svg>
      );
    case 'GB':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.6" />
          <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.6" />
        </svg>
      );
    case 'SG':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="8" fill="#EF3340" />
          <rect y="8" width="24" height="8" fill="#FFFFFF" />
          <circle cx="6.2" cy="4" r="2.3" fill="#FFFFFF" />
          <circle cx="7.2" cy="4" r="1.9" fill="#EF3340" />
        </svg>
      );
    case 'AU':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="16" fill="#00008B" />
          <rect width="11" height="8" fill="#012169" />
          <path d="M5.5 0V8M0 4H11" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M5.5 0V8M0 4H11" stroke="#C8102E" strokeWidth="1" />
          <circle cx="17" cy="4.5" r="0.9" fill="#FFF" />
          <circle cx="20" cy="7.5" r="0.9" fill="#FFF" />
          <circle cx="17" cy="11.5" r="1" fill="#FFF" />
          <circle cx="5.5" cy="12" r="1.3" fill="#FFF" />
        </svg>
      );
    case 'CA':
      return (
        <svg {...wrapProps}>
          <rect width="6" height="16" fill="#D80621" />
          <rect x="6" width="12" height="16" fill="#FFFFFF" />
          <rect x="18" width="6" height="16" fill="#D80621" />
          <path d="M12 3.5L13.3 6.5H15.5L13.7 8.4L14.3 11H12.7V12.8H11.3V11H9.7L10.3 8.4L8.5 6.5H10.7Z" fill="#D80621" />
        </svg>
      );
    case 'MY':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect y="0" width="24" height="2.3" fill="#CC0001" />
          <rect y="4.5" width="24" height="2.3" fill="#CC0001" />
          <rect y="9" width="24" height="2.3" fill="#CC0001" />
          <rect y="13.5" width="24" height="2.5" fill="#CC0001" />
          <rect width="12" height="9" fill="#010066" />
          <circle cx="5.5" cy="4.5" r="2.2" fill="#FFCC00" />
          <circle cx="6.5" cy="4.5" r="1.8" fill="#010066" />
        </svg>
      );
    case 'QA':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="16" fill="#8D1B3D" />
          <polygon points="0,0 7.5,0 9.5,1.6 7.5,3.2 9.5,4.8 7.5,6.4 9.5,8 7.5,9.6 9.5,11.2 7.5,12.8 9.5,14.4 7.5,16 0,16" fill="#FFFFFF" />
        </svg>
      );
    case 'SA':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="16" fill="#006C35" />
          <rect x="6" y="5.5" width="12" height="2" rx="1" fill="#FFFFFF" />
          <rect x="7" y="10.5" width="10" height="1.4" rx="0.7" fill="#FFFFFF" />
        </svg>
      );
    case 'OM':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="5.33" fill="#FFFFFF" />
          <rect y="5.33" width="24" height="5.34" fill="#DB161B" />
          <rect y="10.67" width="24" height="5.33" fill="#008000" />
          <rect width="6.5" height="16" fill="#DB161B" />
        </svg>
      );
    case 'KW':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="5.33" fill="#007A3D" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.67" width="24" height="5.33" fill="#CE1126" />
          <polygon points="0,0 6.5,5.33 6.5,10.67 0,16" fill="#000000" />
        </svg>
      );
    case 'BH':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="16" fill="#CE1126" />
          <polygon points="0,0 7,0 9.5,2 7,4 9.5,6 7,8 9.5,10 7,12 9.5,14 7,16 0,16" fill="#FFFFFF" />
        </svg>
      );
    case 'DE':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="5.33" fill="#000000" />
          <rect y="5.33" width="24" height="5.34" fill="#DD0000" />
          <rect y="10.67" width="24" height="5.33" fill="#FFCE00" />
        </svg>
      );
    case 'FR':
      return (
        <svg {...wrapProps}>
          <rect width="8" height="16" fill="#0055A4" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#EF4135" />
        </svg>
      );
    case 'NL':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="5.33" fill="#AE1C28" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.67" width="24" height="5.33" fill="#21468B" />
        </svg>
      );
    case 'CH':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="16" fill="#FF0000" />
          <rect x="10.5" y="3.5" width="3" height="9" fill="#FFFFFF" />
          <rect x="7.5" y="6.5" width="9" height="3" fill="#FFFFFF" />
        </svg>
      );
    case 'IE':
      return (
        <svg {...wrapProps}>
          <rect width="8" height="16" fill="#169B62" />
          <rect x="8" width="8" height="16" fill="#FFFFFF" />
          <rect x="16" width="8" height="16" fill="#FF883E" />
        </svg>
      );
    case 'NZ':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="16" fill="#00247D" />
          <rect width="11" height="8" fill="#012169" />
          <path d="M5.5 0V8M0 4H11" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M5.5 0V8M0 4H11" stroke="#CC142B" strokeWidth="1" />
          <circle cx="17.5" cy="4.2" r="1" fill="#CC142B" />
          <circle cx="20.5" cy="7.5" r="1" fill="#CC142B" />
          <circle cx="17.5" cy="11.5" r="1" fill="#CC142B" />
        </svg>
      );
    case 'JP':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="4.2" fill="#BC002D" />
        </svg>
      );
    case 'LK':
      return (
        <svg {...wrapProps}>
          <rect width="24" height="16" fill="#FFBE29" />
          <rect x="1.5" y="1.5" width="4" height="13" fill="#00534E" />
          <rect x="5.5" y="1.5" width="4" height="13" fill="#EB7400" />
          <rect x="10.5" y="1.5" width="12" height="13" fill="#8D153A" />
        </svg>
      );
    default:
      return (
        <svg {...wrapProps}>
          <rect width="24" height="16" fill="#E2E8F0" />
        </svg>
      );
  }
}
