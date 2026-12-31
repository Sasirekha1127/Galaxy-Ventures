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
  'Legal Opinion',
  'Due Diligence',
  'Personal Property Management',
  'Rental Property Management',
  'Legal Representation',
  'Documentation Works',
];

export const propertyManagementOverview = {
  eyebrow: 'Primary Service — Property Management',
  title: 'Complete Property Management Under One Roof',
  description:
    'Galaxy Ventures focuses exclusively on Property Management. Whether you own an independent home, apartment, commercial unit, or open plot, we handle every legal, physical, tenant, and rental responsibility on your behalf.',
  highlights: [
    'Verified Legal Opinion & Due Diligence',
    'Periodic Site Visits With Photo Updates',
    'Tenant Screening, Rent & Upkeep Care',
  ],
};

export const services = [
  {
    id: 'legal-opinion',
    number: '01',
    category: 'Legal Opinion',
    title: 'Legal Opinion',
    tagline: 'Independent written legal review of ownership records, title continuity, and encumbrances.',
    turnaround: 'Confirmed after document review',
    reporting: 'Written Legal Opinion Report',
    description:
      'Detailed written legal assessment of property ownership, chain of title, encumbrances, and statutory clearances.',
    overview:
      'Clear ownership documentation is the foundation of safe property stewardship. Our Legal Opinion service reviews parent deeds, link documents, encumbrance history, and statutory approvals so property owners understand their exact legal standing and resolve gaps early.',
    deliverables: [
      'Title deed & parent document chain verification',
      'Encumbrance Certificate (EC) & ownership risk audit',
      'Statutory approval & property tax compliance review',
      'Written advocate opinion summarizing findings & next steps',
    ],
    idealFor: [
      'Home & Villa Owners',
      'NRI & Out-of-City Owners',
      'Commercial & Open Plot Owners',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Document Intake',
        text: 'We collect copies of sale deeds, parent deeds, EC records, patta/khata extracts, and tax receipts.',
      },
      {
        step: '02',
        title: 'Title Chain & Registry Check',
        text: 'Property legal specialists trace ownership continuity, mortgages, and revenue classifications.',
      },
      {
        step: '03',
        title: 'Final Written Opinion',
        text: 'You receive a clear written Legal Opinion summarizing findings, missing links (if any), and recommended actions.',
      },
    ],
    image: s1,
  },
  {
    id: 'due-diligence',
    number: '02',
    category: 'Due Diligence',
    title: 'Due Diligence',
    tagline: 'Structured legal, municipal, zoning, tax, and boundary verification for property assets.',
    turnaround: 'Scope-based post document & site check',
    reporting: 'Property Due Diligence Summary',
    description:
      'Full legal, municipal, zoning, tax, and survey boundary verification to protect your property.',
    overview:
      'Protecting a property requires checking more than surface paperwork. Our Due Diligence process cross-verifies revenue records, municipal sanctions, tax status, encumbrances, and physical site boundaries to surface potential risks before they become disputes.',
    deliverables: [
      'Revenue record, mutation & property tax arrears audit',
      'Approved plan & zoning compliance check',
      'Litigation, mortgage, and statutory lien screening',
      'Physical measurement vs. survey sketch verification',
    ],
    idealFor: [
      'Individual Property Owners',
      'Inherited & Family Properties',
      'Commercial & Plot Owners',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Scope & Record Gathering',
        text: 'We assemble title records, municipal approvals, tax receipts, and revenue survey sketches.',
      },
      {
        step: '02',
        title: 'Legal & Physical Verification',
        text: 'Our team verifies official records alongside on-ground boundaries, access paths, and occupancy status.',
      },
      {
        step: '03',
        title: 'Risk Summary & Briefing',
        text: 'We provide a structured summary detailing clearances, discrepancies, and protective steps.',
      },
    ],
    image: s6,
  },
  {
    id: 'property-maintenance',
    number: '03',
    category: 'Personal Property Management',
    title: 'Property Maintenance',
    tagline: 'Preventive care, essential repairs, and supervised vendor work to keep your asset sound.',
    turnaround: 'Scheduled based on work scope',
    reporting: 'Before/After Photos & Itemized Quotes',
    description:
      'Preventive upkeep, plumbing, electrical repairs, painting, and supervised vendor execution across your properties.',
    overview:
      'Neglected repairs reduce asset life and create unnecessary disputes with tenants. Our maintenance team coordinates plumbing, electrical, waterproofing, civil fixes, repainting, and deep-clean turnarounds—sharing itemized estimates for your approval before work starts.',
    deliverables: [
      'Plumbing, electrical, carpentry & waterproofing repairs',
      'Interior/exterior repainting & deep-clean turnarounds',
      'Pre-move-in & post-move-out maintenance checks',
      'Owner-approved quotes with before-and-after photo updates',
    ],
    idealFor: [
      'Leased Apartments & Independent Homes',
      'Vacant Residences & Villas',
      'Commercial Units Requiring Upkeep',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Diagnostic Inspection',
        text: 'Our supervisor inspects the issue on site and obtains clear repair quotes from vetted technicians.',
      },
      {
        step: '02',
        title: 'Owner Approval & Execution',
        text: 'Once approved by you, work is carried out under our on-site supervision.',
      },
      {
        step: '03',
        title: 'Completion Proof',
        text: 'You receive before-and-after photographs along with final repair receipts.',
      },
    ],
    image: w3,
  },
  {
    id: 'periodic-visits',
    number: '04',
    category: 'Personal Property Management',
    title: 'Periodic Visits & Photo Updates',
    tagline: 'Regular on-site inspections with visual photo updates—wherever you are located.',
    turnaround: 'Scheduled on owner-selected intervals',
    reporting: 'Timestamped Site Photo & Condition Update',
    description:
      'Scheduled on-site property inspections with clear, timestamped photos and property condition updates.',
    overview:
      'Open plots, locked homes, and rented units benefit from regular physical checks. Our field team visits your property on a pre-agreed schedule, checks boundaries, locks, dampness, and general upkeep, and shares clear photographic updates with you.',
    deliverables: [
      'Scheduled physical site visits by field coordinators',
      'Clear timestamped photo & video condition updates',
      'Boundary, lock, compound wall, and utility meter checks',
      'Prompt alert if encroachment, damage, or wear is spotted',
    ],
    idealFor: [
      'NRI & Out-of-City Owners',
      'Open Plot & Land Holders',
      'Vacant Residential Properties',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Baseline Audit',
        text: 'We record an initial condition log, boundary landmarks, and meter readings on our first visit.',
      },
      {
        step: '02',
        title: 'Scheduled Walkthroughs',
        text: 'Field staff visit on your chosen cadence using a consistent physical inspection checklist.',
      },
      {
        step: '03',
        title: 'Photo Update Delivery',
        text: 'You receive organized photographs and notes detailing your property’s current condition.',
      },
    ],
    image: w1,
  },
  {
    id: 'legal-representation',
    number: '05',
    category: 'Legal Representation',
    title: 'Legal Representation',
    tagline: 'Dedicated legal coordination for lease agreements, notices, boundary protection, and filings.',
    turnaround: 'Ongoing / Case-based support',
    reporting: 'Milestone & Filing Status Updates',
    description:
      'Dedicated legal coordination covering lease drafting, dispute handling, boundary protection, and authority filings.',
    overview:
      'Managing legal matters from afar can be challenging. From drafting enforceable rental agreements to issuing formal notices, coordinating municipal representations, and protecting against boundary disputes, we work alongside qualified legal counsel on your behalf.',
    deliverables: [
      'Rental agreements, addendums & renewal paperwork',
      'Formal legal notices for rent default or breach',
      'Encroachment & boundary protection coordination',
      'Liaison with local municipal & revenue offices',
    ],
    idealFor: [
      'Absentee & NRI Property Owners',
      'Owners Resolving Tenancy or Boundary Matters',
      'Residential & Commercial Landlords',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Case & Record Review',
        text: 'We examine existing agreements, correspondence, and property records to clarify options.',
      },
      {
        step: '02',
        title: 'Drafting & Action',
        text: 'Qualified advocates prepare agreements, notices, or official submissions tailored to your property.',
      },
      {
        step: '03',
        title: 'Documented Follow-Through',
        text: 'You receive regular progress updates and copies of every notice or filing.',
      },
    ],
    image: s5,
  },
  {
    id: 'rental-collection',
    number: '06',
    category: 'Rental Property Management',
    title: 'Rental Collection',
    tagline: 'Organized monthly rent tracking, tenant reminders, deposit logs, and owner statements.',
    turnaround: 'Monthly rental cycle',
    reporting: 'Monthly Income & Maintenance Summary',
    description:
      'On-schedule rent tracking, timely tenant follow-ups, deposit accounting, and clear monthly owner statements.',
    overview:
      'Managing monthly rent follow-ups, utility settlements, and approved repair deductions takes consistent attention. Galaxy Ventures oversees the complete rental cycle—tracking due dates, coordinating tenant payments, logging deposits, and keeping clean records.',
    deliverables: [
      'Scheduled rent reminders & payment follow-up',
      'Utility, association & approved repair reconciliation',
      'Security deposit tracking & move-out settlement',
      'Annual escalation & lease renewal reminders',
    ],
    idealFor: [
      'Individual Apartment & House Landlords',
      'Out-of-City & NRI Property Owners',
      'Commercial Space Owners',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Ledger Setup',
        text: 'We record lease start dates, rent amounts, escalation terms, and security deposit details.',
      },
      {
        step: '02',
        title: 'Timely Reminders & Tracking',
        text: 'Tenants receive scheduled rent reminders with proactive follow-up whenever needed.',
      },
      {
        step: '03',
        title: 'Monthly Owner Summary',
        text: 'You receive a clear breakdown of rent collected, approved deductions, and lease status.',
      },
    ],
    image: s4,
  },
  {
    id: 'tenant-screening',
    number: '07',
    category: 'Rental Property Management',
    title: 'Tenant Screening',
    tagline: 'Careful identity, background, and reference verification before handing over keys.',
    turnaround: 'Completed prior to lease signing',
    reporting: 'Applicant Verification Summary',
    description:
      'Comprehensive identity, employment, financial background, and prior landlord verification before leasing.',
    overview:
      'Placing a reliable tenant protects both your property condition and rental consistency. Before any tenancy begins, we verify applicant identity documents, employment or business details, and prior landlord references so you can approve with confidence.',
    deliverables: [
      'Government ID & KYC verification',
      'Employment or business income verification',
      'Prior landlord & personal reference checks',
      'Police verification & occupancy terms coordination',
    ],
    idealFor: [
      'Residential Home & Apartment Owners',
      'Corporate Lease Landlords',
      'Owners Leasing Furnished Homes',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Applicant Intake',
        text: 'Prospective tenants submit application forms alongside identity and income proof.',
      },
      {
        step: '02',
        title: 'Background Verification',
        text: 'We cross-check documents, employment credentials, and previous landlord feedback.',
      },
      {
        step: '03',
        title: 'Owner Approval',
        text: 'You review the verified summary and make the final tenant selection.',
      },
    ],
    image: s3,
  },
  {
    id: 'compound-walls',
    number: '08',
    category: 'Personal Property Management',
    title: 'Compound Walls',
    tagline: 'Survey-aligned boundary walls, fencing, and secure gates for open land and plots.',
    turnaround: 'Confirmed per plot size & site survey',
    reporting: 'Stage-Wise Site Photos & Material Receipts',
    description:
      'Plot demarcation, perimeter compound wall construction, fencing, and gate setup to safeguard open land.',
    overview:
      'Unprotected plots are vulnerable to encroachment, dumping, and unclear boundaries. Galaxy Ventures coordinates licensed surveyors and contractors to demarcate corners accurately, build sturdy masonry or precast compound walls, and install secure entry gates.',
    deliverables: [
      'Survey boundary alignment & corner marking',
      'Masonry, block, or precast compound wall work',
      'Fencing, steel entrance gate & lock installation',
      'Plot clearing & property ownership board placement',
    ],
    idealFor: [
      'Open Residential Plots',
      'Out-of-Station Land Owners',
      'Commercial & Corner Plots',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Survey & Boundary Marking',
        text: 'Surveyors verify exact plot measurements against your deed and official layout.',
      },
      {
        step: '02',
        title: 'Estimate Approval & Work',
        text: 'After you approve material specs and cost estimates, supervised work begins on site.',
      },
      {
        step: '03',
        title: 'Inspection & Handover',
        text: 'We verify wall alignment, gate security, and share completion photographs and invoices.',
      },
    ],
    image: s2,
  },
  {
    id: 'document-recovery',
    number: '09',
    category: 'Documentation Works',
    title: 'Document Recovery',
    tagline: 'End-to-end tracing and retrieval of lost deeds, ECs, and certified municipal records.',
    turnaround: 'Depends on registry & office archives',
    reporting: 'Indexed Certified Document Packet',
    description:
      'End-to-end tracing and retrieval of lost sale deeds, EC filings, patta/khata extracts, and certified municipal records.',
    overview:
      'Missing link deeds or incomplete revenue records can delay verification, leasing, or legal procedures. Our team coordinates with Sub-Registrar Offices, revenue departments, and municipal offices to locate archival entries and obtain certified replacement copies.',
    deliverables: [
      'Certified copies of sale & parent deeds from registry offices',
      'Updated Encumbrance Certificates (EC) & index searches',
      'Patta, khata, mutation & property tax record retrieval',
      'Lost-document complaint & public notice coordination',
    ],
    idealFor: [
      'Owners With Misplaced Property Deeds',
      'Inherited Family Properties',
      'Owners Completing Missing Link Files',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Gap & Index Audit',
        text: 'We identify missing documents, registration numbers, years, and issuing jurisdictions.',
      },
      {
        step: '02',
        title: 'Registry & Office Filing',
        text: 'Coordinators submit official requests and track certified copy issuance.',
      },
      {
        step: '03',
        title: 'Organized Handover',
        text: 'Retrieved certified records are indexed and delivered safely in physical and digital form.',
      },
    ],
    image: w2,
  },
];

export const homeSliderServices = services;

// Draft popup summary copy; confirm final wording with client before production launch.
export const popupIntroContent = {
  badge: 'Your Trusted Property Management Partner',
  heading: 'Welcome to Galaxy Ventures',
  subheading:
    'Complete Property Management Solutions – Protecting, Maintaining and Managing Your Property with Care.',
  primaryServiceLabel: 'Property Management — Our Core Services',
  ctaHeading: 'Need Professional Property Management?',
  ctaDescription: 'Let Galaxy Ventures take care of your property.',
  subServices: [
    {
      id: 'legal-opinion',
      title: 'Legal Opinion',
      summary: 'Professional legal guidance for property-related matters.',
    },
    {
      id: 'due-diligence',
      title: 'Due Diligence',
      summary: 'Thorough property document and legal verification.',
    },
    {
      id: 'property-maintenance',
      title: 'Property Maintenance',
      summary: 'Regular property upkeep and maintenance support.',
    },
    {
      id: 'periodic-visits',
      title: 'Periodic Visits & Photo Updates',
      summary: 'Scheduled property visits with photo-based updates.',
    },
    {
      id: 'legal-representation',
      title: 'Legal Representation',
      summary: 'Legal support and representation for property-related matters.',
    },
    {
      id: 'rental-collection',
      title: 'Rental Collection',
      summary: 'Assistance with rental collection and tracking.',
    },
    {
      id: 'tenant-screening',
      title: 'Tenant Screening',
      summary: 'Tenant verification and screening support.',
    },
    {
      id: 'compound-walls',
      title: 'Compound Walls',
      summary: 'Property boundary and compound wall-related support.',
    },
    {
      id: 'document-recovery',
      title: 'Document Recovery',
      summary: 'Assistance with recovering important property documents.',
    },
  ],
};

export function getServiceById(slug) {
  return services.find((service) => service.id === slug);
}
