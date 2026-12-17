import icon1 from '../assets/icons/about-responsibility.png';
import icon2 from '../assets/icons/about-team.png';
import work1 from '../assets/images/about/work-img1.jpg';
import work2 from '../assets/images/about/work-img2.jpg';
import work3 from '../assets/images/about/work-img3.jpg';
import client1 from '../assets/images/about/client-img1.png';
import client2 from '../assets/images/about/client-img2.png';
import client3 from '../assets/images/about/client-img3.png';
import client4 from '../assets/images/about/client-img4.png';
import client5 from '../assets/images/about/client-img5.png';
import client6 from '../assets/images/about/client-img6.png';

export const values = [
  {
    title: 'Architectural Integrity',
    icon: icon1,
    duration: 1000,
    className: 'mb-25',
    text: 'Every residence is crafted with enduring natural materials, precision engineering, and timeless spatial proportions.',
  },
  {
    title: 'Client-First Advisory',
    icon: icon2,
    duration: 1200,
    className: '',
    text: 'Transparent market valuations, bespoke property curation, and dedicated guidance from discovery to closing.',
  },
];

export const workSteps = [
  {
    step: '01',
    eyebrow: 'Discovery & Curation',
    title: 'Identify your ideal residence',
    text: 'We begin by understanding your lifestyle priorities, architectural preferences, and investment objectives to curate premier on-market and private off-market properties.',
    image: work1,
    duration: 1000,
  },
  {
    step: '02',
    eyebrow: 'Valuation & Advisory',
    title: 'Private tours & due diligence',
    text: 'Our senior property advisors arrange private viewings, conduct thorough structural and title assessments, and negotiate optimal terms on your behalf.',
    image: work2,
    duration: 1200,
  },
  {
    step: '03',
    eyebrow: 'Closing & Stewardship',
    title: 'Seamless handover & management',
    text: 'From escrow coordination and bespoke interior styling to ongoing rental and asset management, Galaxy Ventures protects your property long after closing.',
    image: work3,
    duration: 1400,
  },
];

export const clientLogos = [client1, client2, client3, client4, client5, client6, client4];

export const missionPillars = [
  {
    id: 'vision',
    tag: 'Our Vision',
    title: 'A New Standard in Property Stewardship',
    text: 'To become the most trusted modern real estate and property management partner for homeowners and investors—where every title, tenant, and asset is protected with total clarity.',
    featured: true,
    icon: 'fa-compass',
  },
  {
    id: 'mission',
    tag: 'Our Mission',
    title: 'Transparent Ownership, Zero Stress',
    text: 'To simplify real estate ownership by uniting verified legal opinions, thorough due diligence, scheduled site photo updates, and dependable maintenance under one accountable team.',
    featured: false,
    icon: 'fa-shield-check',
  },
  {
    id: 'promise',
    tag: 'Our Commitment',
    title: 'Built Around Clarity & Accountability',
    points: [
      'Written legal & title checks on every asset',
      'Time-stamped photo reports from site visits',
      'Dedicated advisor support from start to finish',
    ],
    featured: false,
    icon: 'fa-award',
  },
];
