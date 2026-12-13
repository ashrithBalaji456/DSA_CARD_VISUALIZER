// Auto-generated & verified by scripts/clean_aptitude_company_qas.mjs — do not edit manually.
export type AptitudeSection = 'placement' | 'technical';

export interface AptitudeQuestion {
  id: string;
  number: number;
  section: AptitudeSection;
  question: string;
  answer: string;
}

export interface AptitudeCompanyMeta {
  slug: string;
  name: string;
  placementCount: number;
  technicalCount: number;
  totalCount: number;
}

export const APTITUDE_TOTAL_QUESTIONS = 377;

export const APTITUDE_COMPANY_INDEX: AptitudeCompanyMeta[] = [
  {
    "slug": "placement",
    "name": "Placement",
    "placementCount": 306,
    "technicalCount": 0,
    "totalCount": 306
  },
  {
    "slug": "agreeya",
    "name": "AgreeYa",
    "placementCount": 28,
    "technicalCount": 0,
    "totalCount": 28
  },
  {
    "slug": "vmware",
    "name": "VMware",
    "placementCount": 18,
    "technicalCount": 0,
    "totalCount": 18
  },
  {
    "slug": "philips",
    "name": "Philips",
    "placementCount": 6,
    "technicalCount": 0,
    "totalCount": 6
  },
  {
    "slug": "tcs",
    "name": "TCS",
    "placementCount": 5,
    "technicalCount": 0,
    "totalCount": 5
  },
  {
    "slug": "ittiam",
    "name": "Ittiam",
    "placementCount": 3,
    "technicalCount": 0,
    "totalCount": 3
  },
  {
    "slug": "bpcl",
    "name": "BPCL",
    "placementCount": 2,
    "technicalCount": 0,
    "totalCount": 2
  },
  {
    "slug": "deloitte",
    "name": "Deloitte",
    "placementCount": 2,
    "technicalCount": 0,
    "totalCount": 2
  },
  {
    "slug": "hexaware",
    "name": "Hexaware",
    "placementCount": 2,
    "technicalCount": 0,
    "totalCount": 2
  },
  {
    "slug": "trilogy-innovation",
    "name": "Trilogy Innovation",
    "placementCount": 2,
    "technicalCount": 0,
    "totalCount": 2
  },
  {
    "slug": "cocubes",
    "name": "COCUBES",
    "placementCount": 1,
    "technicalCount": 0,
    "totalCount": 1
  },
  {
    "slug": "mindtree",
    "name": "MINDTREE",
    "placementCount": 1,
    "technicalCount": 0,
    "totalCount": 1
  },
  {
    "slug": "tech-mahindra",
    "name": "TECH MAHINDRA",
    "placementCount": 1,
    "technicalCount": 0,
    "totalCount": 1
  }
];
