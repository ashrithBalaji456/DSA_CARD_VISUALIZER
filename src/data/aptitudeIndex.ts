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

export const APTITUDE_TOTAL_QUESTIONS = 811;

export const APTITUDE_COMPANY_INDEX: AptitudeCompanyMeta[] = [
  {
    "slug": "placement",
    "name": "Placement",
    "placementCount": 473,
    "technicalCount": 0,
    "totalCount": 473
  },
  {
    "slug": "mphasis",
    "name": "MPHASIS",
    "placementCount": 77,
    "technicalCount": 11,
    "totalCount": 88
  },
  {
    "slug": "sopra-steria",
    "name": "SOPRA STERIA",
    "placementCount": 40,
    "technicalCount": 0,
    "totalCount": 40
  },
  {
    "slug": "ibm",
    "name": "IBM",
    "placementCount": 32,
    "technicalCount": 6,
    "totalCount": 38
  },
  {
    "slug": "agreeya",
    "name": "AgreeYa",
    "placementCount": 35,
    "technicalCount": 0,
    "totalCount": 35
  },
  {
    "slug": "tcs",
    "name": "TCS",
    "placementCount": 7,
    "technicalCount": 18,
    "totalCount": 25
  },
  {
    "slug": "vmware",
    "name": "VMware",
    "placementCount": 24,
    "technicalCount": 0,
    "totalCount": 24
  },
  {
    "slug": "philips",
    "name": "Philips",
    "placementCount": 14,
    "technicalCount": 0,
    "totalCount": 14
  },
  {
    "slug": "hec",
    "name": "HEC",
    "placementCount": 12,
    "technicalCount": 0,
    "totalCount": 12
  },
  {
    "slug": "deloitte",
    "name": "Deloitte",
    "placementCount": 7,
    "technicalCount": 0,
    "totalCount": 7
  },
  {
    "slug": "ittiam",
    "name": "Ittiam",
    "placementCount": 7,
    "technicalCount": 0,
    "totalCount": 7
  },
  {
    "slug": "elitmus",
    "name": "ELITMUS",
    "placementCount": 6,
    "technicalCount": 0,
    "totalCount": 6
  },
  {
    "slug": "hexaware",
    "name": "Hexaware",
    "placementCount": 6,
    "technicalCount": 0,
    "totalCount": 6
  },
  {
    "slug": "delphi",
    "name": "Delphi",
    "placementCount": 5,
    "technicalCount": 0,
    "totalCount": 5
  },
  {
    "slug": "infosys",
    "name": "INFOSYS",
    "placementCount": 0,
    "technicalCount": 5,
    "totalCount": 5
  },
  {
    "slug": "amcat",
    "name": "AMCAT",
    "placementCount": 3,
    "technicalCount": 1,
    "totalCount": 4
  },
  {
    "slug": "cocubes",
    "name": "COCUBES",
    "placementCount": 2,
    "technicalCount": 1,
    "totalCount": 3
  },
  {
    "slug": "devsquare",
    "name": "DEVSQUARE",
    "placementCount": 3,
    "technicalCount": 0,
    "totalCount": 3
  },
  {
    "slug": "mindtree",
    "name": "MINDTREE",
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
    "slug": "cognizant",
    "name": "COGNIZANT",
    "placementCount": 0,
    "technicalCount": 2,
    "totalCount": 2
  },
  {
    "slug": "lg",
    "name": "LG",
    "placementCount": 0,
    "technicalCount": 2,
    "totalCount": 2
  },
  {
    "slug": "tech-mahindra",
    "name": "TECH MAHINDRA",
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
    "slug": "ca-technologies",
    "name": "CA Technologies",
    "placementCount": 1,
    "technicalCount": 0,
    "totalCount": 1
  },
  {
    "slug": "capgemini",
    "name": "CAPGEMINI",
    "placementCount": 0,
    "technicalCount": 1,
    "totalCount": 1
  },
  {
    "slug": "microsoft",
    "name": "Microsoft",
    "placementCount": 1,
    "technicalCount": 0,
    "totalCount": 1
  }
];
