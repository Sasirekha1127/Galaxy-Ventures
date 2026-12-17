import hero1 from '../assets/images/home/hero/hero-bg1.jpg';
import hero2 from '../assets/images/home/hero/hero-bg2.jpg';
import hero3 from '../assets/images/home/hero/hero-bg3.jpg';
import reveal1 from '../assets/images/home/reveal/reveal-1.jpg';
import reveal2 from '../assets/images/home/reveal/reveal-2.jpg';
import reveal3 from '../assets/images/home/reveal/reveal-3.jpg';
import reveal4 from '../assets/images/home/reveal/reveal-4.jpg';
import icon1 from '../assets/icons/icon1.png';
import icon2 from '../assets/icons/icon2.png';

export const heroSlides = [
  {
    id: 'property-stewardship',
    background: hero1,
    tagLine: 'Complete Property Management & Legal Care',
    titleLine1: 'Protecting Your',
    titleLine2: 'Property With',
    titleAccents: ['Clarity', 'Care', 'Trust', 'Control'],
  },
  {
    id: 'visits-and-maintenance',
    background: hero2,
    tagLine: 'Periodic Visits, Maintenance & Tenancy Oversight',
    titleLine1: 'Dependable Care',
    titleLine2: 'For Every',
    titleAccents: ['Residence', 'Plot', 'Property', 'Owner'],
  },
  {
    id: 'legal-and-documents',
    background: hero3,
    tagLine: 'Legal Opinion, Due Diligence & Document Recovery',
    titleLine1: 'Total Ownership',
    titleLine2: 'Managed With',
    titleAccents: ['Precision', 'Integrity', 'Oversight', 'Ease'],
  },
];

export const revealSlides = [
  {
    id: 'property-care',
    index: '01',
    label: 'PROPERTY CARE',
    title: 'Complete Residential & Plot Maintenance',
    caption:
      'Preventive repairs, periodic upkeep, and supervised maintenance to keep your property in dependable condition.',
    image: reveal1,
  },
  {
    id: 'site-visits',
    index: '02',
    label: 'SITE VISITS',
    title: 'Periodic Inspections & Photo Updates',
    caption:
      'Scheduled physical visits with clear photographic updates so you stay informed wherever you live.',
    image: reveal2,
  },
  {
    id: 'tenancy-care',
    index: '03',
    label: 'TENANCY & RENT',
    title: 'Tenant Screening & Rental Collection',
    caption:
      'Thorough applicant verification, lease coordination, and timely monthly rent tracking under one system.',
    image: reveal3,
  },
  {
    id: 'legal-plots',
    index: '04',
    label: 'LEGAL & PLOTS',
    title: 'Legal Protection & Compound Walls',
    caption:
      'Legal opinions, due diligence, document recovery, legal representation, and plot boundary fencing.',
    image: reveal4,
  },
];

export const highlights = [
  { title: 'Complete Property Care', icon: icon1, duration: 1000 },
  { title: '9 Core Management Services', icon: icon2, duration: 1200 },
];

export const whyChooseUs = [
  {
    id: 'legal-protection',
    icon: 'document',
    title: 'Legal Opinion & Due Diligence',
    description:
      'Thorough title deed checks, encumbrance audits, and legal representation to safeguard your ownership.',
    duration: 900,
  },
  {
    id: 'photo-visits',
    icon: 'search',
    title: 'Periodic Visits & Photo Updates',
    description:
      'Scheduled physical property checks paired with clear visual photo reports on condition and security.',
    duration: 1050,
  },
  {
    id: 'tenant-screening',
    icon: 'clock',
    title: 'Verified Tenant Screening',
    description:
      'Careful identity, background, and reference checks before handing over keys to any residential or commercial unit.',
    duration: 1200,
  },
  {
    id: 'maintenance-upkeep',
    icon: 'rocket',
    title: 'Proactive Property Maintenance',
    description:
      'Supervised civil, plumbing, electrical, and repainting work to keep occupied or vacant properties well kept.',
    duration: 900,
  },
  {
    id: 'compound-walls',
    icon: 'growth',
    title: 'Compound Walls & Plot Security',
    description:
      'Boundary demarcation, compound wall execution, and gate protection to prevent encroachment on open plots.',
    duration: 1050,
  },
  {
    id: 'rental-recovery',
    icon: 'payment',
    title: 'Rental Collection & Document Recovery',
    description:
      'Structured monthly rent administration alongside certified tracing and recovery of missing property papers.',
    duration: 1200,
  },
];

export const howItWorksSteps = [
  {
    id: 1,
    step: '01',
    icon: 'contract',
    duration: 900,
    title: 'Management Agreement',
    desc: 'Finalize scope, schedule, and service terms for your property.',
  },
  {
    id: 2,
    step: '02',
    icon: 'audit',
    duration: 1100,
    title: 'Document & Site Audit',
    desc: 'Review ownership records and capture baseline condition photos.',
  },
  {
    id: 3,
    step: '03',
    icon: 'marketing',
    duration: 1300,
    title: 'Readiness & Protection',
    desc: 'Complete maintenance repairs, due diligence, or compound wall work.',
  },
  {
    id: 4,
    step: '04',
    icon: 'screening',
    duration: 1500,
    title: 'Tenant Screening',
    desc: 'Verify identity, background, and employment before lease approval.',
  },
  {
    id: 5,
    step: '05',
    icon: 'moveIn',
    duration: 900,
    title: 'Agreement & Handover',
    desc: 'Execute tenancy paperwork and document move-in condition.',
  },
  {
    id: 6,
    step: '06',
    icon: 'inspection',
    duration: 1100,
    title: 'Periodic Photo Visits',
    desc: 'Conduct scheduled walkthroughs with clear visual updates.',
  },
  {
    id: 7,
    step: '07',
    icon: 'renewal',
    duration: 1300,
    title: 'Rent & Legal Care',
    desc: 'Manage monthly rent collection, renewals, and legal support.',
  },
  {
    id: 8,
    step: '08',
    icon: 'replacement',
    duration: 1500,
    title: 'Exit Check & Continuity',
    desc: 'Inspect property at move-out and prepare for the next term.',
  },
];

export const heroReviews = [
  {
    id: 'rev-1',
    name: 'Karthik Subramanian',
    quote:
      'Their written legal opinion and due diligence gave our family complete clarity on title continuity and encumbrance records.',
  },
  {
    id: 'rev-2',
    name: 'Priya Nair',
    quote:
      'Periodic site visits with clear timestamped photo updates let me monitor my apartment effortlessly while living abroad.',
  },
  {
    id: 'rev-3',
    name: 'Arjun Rajendran',
    quote:
      'They handled boundary marking and compound wall construction for our open plot cleanly, with regular photo updates at every stage.',
  },
  {
    id: 'rev-4',
    name: 'Meenakshi Sundaram',
    quote:
      'From thorough tenant screening to timely monthly rental collection, every step of managing our home has been completely hassle-free.',
  },
  {
    id: 'rev-5',
    name: 'Rohan Malhotra',
    quote:
      'Responsive property maintenance and clear before-and-after repair updates kept our residence well cared for without repeated travel.',
  },
  {
    id: 'rev-6',
    name: 'Ananya Krishnan',
    quote:
      'Galaxy Ventures traced and recovered missing certified deeds and revenue records smoothly while keeping us updated throughout.',
  },
];

export const testimonials = heroReviews;
