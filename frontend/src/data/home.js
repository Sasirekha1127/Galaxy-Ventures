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
    id: 'azure-palm',
    background: hero1,
    tagLine: 'Curated Luxury Estates Across Global Prime Markets',
    titleLine1: 'Crafting Spaces',
    titleLine2: 'Built For Your',
    titleAccents: ['Future', 'Legacy', 'Lifestyle', 'Vision'],
    
  },
  {
    id: 'marina-sky',
    background: hero2,
    tagLine: 'Waterfront Penthouses & Bespoke Sky Residences',
    titleLine1: 'Panoramic Living',
    titleLine2: 'Above Every',
    titleAccents: ['Horizon', 'Skyline', 'Coastline', 'Marina'],
    
  },
  {
    id: 'solstice-estate',
    background: hero3,
    tagLine: 'Verified Ownership & Architectural Distinction',
    titleLine1: 'Timeless Estates',
    titleLine2: 'Designed For',
    titleAccents: ['Generations', 'Serenity', 'Excellence', 'Prestige'],
  }
];

export const revealSlides = [
  {
    id: 'exterior',
    index: '01',
    label: 'EXTERIOR',
    title: 'Sculptural Waterfront Architecture',
    caption: 'Cantilevered travertine volumes, private infinity pools, and timeless facades.',
    image: reveal1,
  },
  {
    id: 'interior',
    index: '02',
    label: 'INTERIOR',
    title: 'Bespoke Culinary & Material Craft',
    caption: 'Warm fluted timber, honed stone surfaces, and precision architectural joinery.',
    image: reveal2,
  },
  {
    id: 'luxury-living',
    index: '03',
    label: 'LUXURY LIVING',
    title: 'Sunlit Open-Plan Sanctuary Spaces',
    caption: 'Curated dining and lounge rooms designed for effortless indoor-outdoor flow.',
    image: reveal3,
  },
  {
    id: 'skyline',
    index: '04',
    label: 'SKYLINE RESIDENCES',
    title: 'Iconic Towers & Waterfront Living',
    caption: 'Elevated urban penthouses overlooking illuminated marina promenades.',
    image: reveal4,
  },
];

export const highlights = [
  { title: 'Curated Luxury Portfolio', icon: icon1, duration: 1000 },
  { title: 'Dedicated Property Advisors', icon: icon2, duration: 1200 },
];

export const whyChooseUs = [
  {
    id: 'acquisition',
    icon: 'rocket',
    title: 'Curated Access, Faster',
    description: 'Priority entry to off-market villas, sky penthouses, and prime listings.',
    duration: 900,
  },
  {
    id: 'concierge',
    icon: 'clock',
    title: 'Dedicated Concierge, Anytime',
    description: 'Round-the-clock senior advisory supporting buyers, owners, and families.',
    duration: 1050,
  },
  {
    id: 'appreciation',
    icon: 'growth',
    title: 'Portfolio Value on the Rise',
    description: 'Data-backed asset selection engineered for steady long-term appreciation.',
    duration: 1200,
  },
  {
    id: 'diligence',
    icon: 'search',
    title: 'Architectural Due Diligence',
    description: 'Rigorous structural inspection, valuation checks, and quality audits.',
    duration: 900,
  },
  {
    id: 'legal',
    icon: 'document',
    title: 'Legal & Title Precision',
    description: 'Seamless escrow coordination and clear title support from viewing to handover.',
    duration: 1050,
  },
  {
    id: 'transactions',
    icon: 'payment',
    title: 'Transparent Closings & Yields',
    description: 'Worry-free payment schedules, rental yield tracking, and asset stewardship.',
    duration: 1200,
  },
];
// Replace only the howItWorksSteps export in data/home.js with this.
export const howItWorksSteps = [
  { id: 1, step: '01', icon: 'contract', duration: 900, title: 'Seal the partnership' },
  { id: 2, step: '02', icon: 'audit', duration: 1100, title: 'Capture every corner' },
  { id: 3, step: '03', icon: 'marketing', duration: 1300, title: 'Put it in the spotlight' },
  { id: 4, step: '04', icon: 'screening', duration: 1500, title: 'Find the right fit' },
  { id: 5, step: '05', icon: 'moveIn', duration: 900, title: 'Hand over the keys' },
  { id: 6, step: '06', icon: 'inspection', duration: 1100, title: 'Keep watch for you' },
  { id: 7, step: '07', icon: 'renewal', duration: 1300, title: 'Begin the next chapter' },
  { id: 8, step: '08', icon: 'replacement', duration: 1500, title: 'Fill the gap' },
];

export const heroReviews = [
  {
    id: 'rev-1',
    name: 'Alexander Sterling',
    location: 'Dubai, UAE',
    date: 'Dec 08, 2026',
    quote:
      'Smooth, transparent closing on our Palm Jumeirah villa. Their advisory team handled every legal and inspection detail seamlessly.',
  },
  {
    id: 'rev-2',
    name: 'Sophia Al-Mansoor',
    location: 'Miami, FL',
    date: 'Nov 29, 2026',
    quote:
      'From private penthouse viewings to portfolio yield structuring, Galaxy Ventures delivered unmatched market insight and professionalism.',
  },
  {
    id: 'rev-3',
    name: 'Arjun Rajendran',
    location: 'Singapore',
    date: 'Nov 21, 2026',
    quote:
      'Exceptional off-market access and rapid communication. We secured a waterfront residence at prime valuation within three weeks.',
  },
  {
    id: 'rev-4',
    name: 'Claire Beaumont',
    location: 'London, UK',
    date: 'Nov 14, 2026',
    quote:
      'Their architectural eye and due diligence saved us months of search time. Truly the most trusted property partners we have worked with.',
  },
  {
    id: 'rev-5',
    name: 'Rohan Malhotra',
    location: 'Beverly Hills, CA',
    date: 'Nov 03, 2026',
    quote:
      'Every milestone from escrow to interior handover felt effortless. Responsive senior advisors who genuinely protect client value.',
  },
  {
    id: 'rev-6',
    name: 'Nadia Haddad',
    location: 'Geneva, CH',
    date: 'Oct 24, 2026',
    quote:
      'Galaxy Ventures paired us with a turnkey commercial landmark yielding above projections. Highly disciplined underwriting and service.',
  },
];

export const testimonials = heroReviews;
