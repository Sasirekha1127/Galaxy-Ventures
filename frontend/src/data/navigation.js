import { PATHS } from '../routes/paths';

export const mainNav = [
  { label: 'Home', to: PATHS.home },
  { label: 'About', to: PATHS.about },
  { label: 'Services', to: PATHS.services },
  { label: 'Blogs', to: PATHS.blogs },
];

export const footerQuickLinks = [
  { label: 'About Us', to: PATHS.about },
  { label: 'Why Choose Us', to: PATHS.about },
  { label: 'Property Services', to: PATHS.services },
  { label: 'Blogs & Insights', to: PATHS.blogs },
  { label: 'Contact', to: PATHS.contact },
];

export const footerServiceLinks = [
  { label: 'Property Management', to: PATHS.services },
  { label: 'Legal & Due Diligence', to: PATHS.services },
  { label: 'Tenant Screening & Rent', to: PATHS.services },
  { label: 'Market Blogs', to: PATHS.blogs },
  { label: 'Contact', to: PATHS.contact },
];
