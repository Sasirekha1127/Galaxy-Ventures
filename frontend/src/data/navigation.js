import { PATHS, getServiceDetailPath } from '../routes/paths';

export const mainNav = [
  { label: 'Home', to: PATHS.home },
  { label: 'About', to: PATHS.about },
  { label: 'Services', to: PATHS.services },
  { label: 'Blogs', to: PATHS.blogs },
];

export const footerQuickLinks = [
  { label: 'Home', to: PATHS.home },
  { label: 'About Us', to: PATHS.about },
  { label: 'Property Management', to: PATHS.services },
  { label: 'Blogs & Guides', to: PATHS.blogs },
  { label: 'Contact Us', to: PATHS.contact },
];

export const footerServiceLinks = [
  { label: 'Legal Opinion & Due Diligence', to: getServiceDetailPath('legal-opinion') },
  { label: 'Periodic Visits & Photo Updates', to: getServiceDetailPath('periodic-visits') },
  { label: 'Tenant Screening & Rent', to: getServiceDetailPath('tenant-screening') },
  { label: 'Maintenance & Compound Walls', to: getServiceDetailPath('property-maintenance') },
  { label: 'Document Recovery', to: getServiceDetailPath('document-recovery') },
];
