import s1 from '../assets/images/services/service-img1.jpg';
import s2 from '../assets/images/services/service-img2.jpg';
import s3 from '../assets/images/services/service-img3.jpg';
import s4 from '../assets/images/services/service-img4.jpg';
import s5 from '../assets/images/services/service-img5.jpg';
import s6 from '../assets/images/services/service-img6.jpg';
import w1 from '../assets/images/about/work-img1.jpg';
import w2 from '../assets/images/about/work-img2.jpg';
import w3 from '../assets/images/about/work-img3.jpg';

export const serviceCategories = [
  'All Services',
  'Legal & Advisory',
  'Inspection & Upkeep',
  'Tenancy & Revenue',
];

export const propertyManagementOverview = {
  eyebrow: 'Core Service — Property Management',
  title: 'End-to-End Property Management Under One Roof',
  description:
    'Whether you own residential villas, apartments, commercial units, or open plots, Galaxy Ventures manages every legal, physical, tenant, and financial responsibility on your behalf with complete transparency.',
  highlights: [
    'Verified Legal & Title Protection',
    'Regular Site Visits With Photo Proof',
    'Timely Rent & Asset Stewardship',
  ],
};

export const services = [
  {
    id: 'legal-opinion',
    number: '01',
    category: 'Legal & Advisory',
    title: 'Legal Opinion',
    description:
      'Detailed written legal assessment of property ownership, chain of title, encumbrances, and statutory clearances.',
    deliverables: [
      'Title deed & parent document review',
      'Encumbrance & ownership risk check',
      'Written advocate opinion report',
    ],
    image: s1,
  },
  {
    id: 'periodic-visits',
    number: '02',
    category: 'Inspection & Upkeep',
    title: 'Periodic Visits & Photo Updates',
    description:
      'Scheduled on-site property inspections with geo-tagged, timestamped high-resolution photos and status reports.',
    deliverables: [
      'Scheduled physical property visits',
      'High-res photo & condition updates',
      'Occupancy & boundary safety checks',
    ],
    image: w1,
  },
  {
    id: 'tenant-screening',
    number: '03',
    category: 'Tenancy & Revenue',
    title: 'Tenant Screening',
    description:
      'Comprehensive identity, employment, financial background, and prior landlord verification before leasing.',
    deliverables: [
      'KYC & identity verification',
      'Income & employment validation',
      'Reference & tenancy history check',
    ],
    image: s3,
  },
  {
    id: 'due-diligence',
    number: '04',
    category: 'Legal & Advisory',
    title: 'Due Diligence',
    description:
      'Full legal, municipal, zoning, tax, and survey boundary verification to protect every property transaction.',
    deliverables: [
      'Revenue record & tax audit',
      'Approved plan & zoning check',
      'Litigation & lien screening',
    ],
    image: s6,
  },
  {
    id: 'legal-representation',
    number: '05',
    category: 'Legal & Advisory',
    title: 'Legal Representation',
    description:
      'Dedicated legal coordination covering lease drafting, dispute handling, boundary protection, and authority filings.',
    deliverables: [
      'Tenancy agreements & notices',
      'Encroachment & dispute support',
      'Local authority & court liaison',
    ],
    image: s5,
  },
  {
    id: 'compound-walls',
    number: '06',
    category: 'Inspection & Upkeep',
    title: 'Compound Walls',
    description:
      'Plot demarcation, perimeter compound wall construction, fencing, and security gate installation to safeguard open land.',
    deliverables: [
      'Boundary marking & survey alignment',
      'Masonry wall & fencing execution',
      'Access gate & signage setup',
    ],
    image: s2,
  },
  {
    id: 'property-maintenance',
    number: '07',
    category: 'Inspection & Upkeep',
    title: 'Property Maintenance',
    description:
      'Preventive upkeep, plumbing, electrical repairs, painting, and supervised vendor execution across your properties.',
    deliverables: [
      'Plumbing, electrical & civil fixes',
      'Painting & deep-clean turnarounds',
      'Transparent itemized cost quotes',
    ],
    image: w3,
  },
  {
    id: 'rental-collection',
    number: '08',
    category: 'Tenancy & Revenue',
    title: 'Rental Collection',
    description:
      'On-schedule rent invoicing, automated follow-ups, deposit tracking, and itemized monthly payout statements.',
    deliverables: [
      'Timely rent tracking & reminders',
      'Security deposit accounting',
      'Monthly owner statement reports',
    ],
    image: s4,
  },
  {
    id: 'document-recovery',
    number: '09',
    category: 'Legal & Advisory',
    title: 'Document Recovery',
    description:
      'End-to-end tracing and retrieval of lost sale deeds, EC filings, patta/khata extracts, and certified municipal records.',
    deliverables: [
      'Certified copy retrieval (SRO)',
      'Tax receipt & khata updates',
      'Missing link document tracing',
    ],
    image: w2,
  },
];

export const homeSliderServices = services;
