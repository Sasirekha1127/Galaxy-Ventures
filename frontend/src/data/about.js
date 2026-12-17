import icon1 from '../assets/icons/about-responsibility.png';
import icon2 from '../assets/icons/about-team.png';
import work1 from '../assets/images/about/work-img1.jpg';
import work2 from '../assets/images/about/work-img2.jpg';
import work3 from '../assets/images/about/work-img3.jpg';

export const values = [
  {
    title: 'Documented Protection',
    icon: icon1,
    duration: 1000,
    className: 'mb-25',
    text: 'Every managed property starts with verified title checks, clear legal opinions, and organized ownership records.',
  },
  {
    title: 'Accountable Stewardship',
    icon: icon2,
    duration: 1200,
    className: '',
    text: 'Scheduled site visits, visual photo reports, vetted tenants, and supervised maintenance under one accountable team.',
  },
];

export const workSteps = [
  {
    step: '01',
    eyebrow: 'Onboarding & Audit',
    title: 'Document review & site baseline',
    text: 'We begin by reviewing your property paperwork, performing due diligence or legal opinion checks if needed, and recording an on-site visual baseline.',
    image: work1,
    duration: 1000,
  },
  {
    step: '02',
    eyebrow: 'Protection & Readiness',
    title: 'Legal clarity, upkeep & boundaries',
    text: 'Whether recovering missing documents, securing an open plot with a compound wall, or completing repairs, we make sure your asset is fully protected.',
    image: work2,
    duration: 1200,
  },
  {
    step: '03',
    eyebrow: 'Ongoing Management',
    title: 'Tenancy, photo visits & rent care',
    text: 'From tenant screening and rental collection to periodic site visits with photo updates and legal representation, we care for your property year-round.',
    image: work3,
    duration: 1400,
  },
];

export const missionPillars = [
  {
    id: 'vision',
    tag: 'Our Vision',
    title: 'A Clearer Standard in Property Management',
    text: 'To become the most dependable Property Management partner for homeowners and plot owners—where every title, tenant, boundary, and maintenance need is cared for with total clarity.',
    featured: true,
    icon: 'fa-compass',
  },
  {
    id: 'mission',
    tag: 'Our Mission',
    title: 'Stress-Free Property Ownership',
    text: 'To protect and manage residential, commercial, and open land assets by uniting legal opinions, due diligence, periodic photo updates, tenant screening, rental collection, and document care under one accountable team.',
    featured: false,
    icon: 'fa-shield-check',
  },
  {
    id: 'promise',
    tag: 'Our Commitment',
    title: 'Built Around Accountability & Care',
    points: [
      'Written legal opinions & thorough due diligence checks',
      'Scheduled site visits with clear photo updates',
      'Consistent maintenance, tenancy & boundary protection',
    ],
    featured: false,
    icon: 'fa-award',
  },
];
