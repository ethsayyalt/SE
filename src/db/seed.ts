import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  schoolFees,
  schoolPrograms,
  schools,
  schoolSources,
  type SocialLinks,
} from './schema.ts';

interface SeedProgram {
  programName: string;
  educationLevel: 'shs' | 'college';
  programType: string;
}

interface SeedFee {
  feeType: 'tuition' | 'miscellaneous' | 'full_year_estimate';
  amountMin: number | null;
  amountMax: number | null;
  isExact: boolean;
  academicYear: string;
  scholarshipInfo: string | null;
  sourceUrl: string;
  sourceType: 'official_website' | 'ched' | 'deped' | 'publication';
}

interface SeedSchool {
  slug: string;
  name: string;
  description: string;
  schoolType: 'public' | 'private';
  educationLevel: 'shs' | 'college' | 'both';
  address: string;
  barangay: string | null;
  city: string;
  province: string;
  region: string;
  website: string;
  contactNumber: string | null;
  contactEmail: string | null;
  socialLinks: SocialLinks;
  programs: SeedProgram[];
  fees: SeedFee[];
}

const SEED_SCHOOLS: SeedSchool[] = [
  {
    slug: 'up-diliman',
    name: 'University of the Philippines Diliman',
    description:
      'Flagship constituent university of the University of the Philippines System offering research-intensive undergraduate degree programs across engineering, sciences, humanities, social sciences, and business.',
    schoolType: 'public',
    educationLevel: 'college',
    address: 'Roxas Avenue, UP Diliman Campus',
    barangay: 'UP Campus',
    city: 'Quezon City',
    province: 'Metro Manila',
    region: 'NCR (National Capital Region)',
    website: 'https://upd.edu.ph',
    contactNumber: '(02) 8981-8500',
    contactEmail: 'our.diliman@up.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/OfficialUPDiliman',
    },
    programs: [
      { programName: 'BS Computer Science', educationLevel: 'college', programType: 'Computing & IT' },
      { programName: 'BS Civil Engineering', educationLevel: 'college', programType: 'Engineering' },
      { programName: 'BS Accountancy', educationLevel: 'college', programType: 'Business & Management' },
      { programName: 'BS Biology', educationLevel: 'college', programType: 'Natural Sciences' },
      { programName: 'BA Political Science', educationLevel: 'college', programType: 'Social Sciences' },
      { programName: 'BS Architecture', educationLevel: 'college', programType: 'Architecture & Design' },
    ],
    fees: [
      {
        feeType: 'tuition',
        amountMin: 0,
        amountMax: 0,
        isExact: true,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Eligible Filipino undergraduate students are covered by RA 10931 (Universal Access to Quality Tertiary Education Act) with free tuition and standard miscellaneous fees.',
        sourceUrl: 'https://upd.edu.ph',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'ateneo-de-manila-university',
    name: 'Ateneo de Manila University',
    description:
      'Private Jesuit research university and Senior High School in Loyola Heights known for liberal arts core curriculum, management engineering, computing, and social sciences.',
    schoolType: 'private',
    educationLevel: 'both',
    address: 'Katipunan Avenue, Loyola Heights',
    barangay: 'Loyola Heights',
    city: 'Quezon City',
    province: 'Metro Manila',
    region: 'NCR (National Capital Region)',
    website: 'https://www.ateneo.edu',
    contactNumber: '(02) 8426-6001',
    contactEmail: 'admissions.ls@ateneo.edu',
    socialLinks: {
      facebook: 'https://www.facebook.com/ateneodemanila',
    },
    programs: [
      { programName: 'STEM (Science, Technology, Engineering, and Mathematics)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'ABM (Accountancy, Business, and Management)', educationLevel: 'shs', programType: 'ABM' },
      { programName: 'HUMSS (Humanities and Social Sciences)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'GAS (General Academic Strand)', educationLevel: 'shs', programType: 'GAS' },
      { programName: 'BS Management Engineering', educationLevel: 'college', programType: 'Business & Management' },
      { programName: 'BS Computer Science', educationLevel: 'college', programType: 'Computing & IT' },
      { programName: 'AB Economics', educationLevel: 'college', programType: 'Social Sciences' },
      { programName: 'BS Biology', educationLevel: 'college', programType: 'Natural Sciences' },
    ],
    fees: [
      {
        feeType: 'full_year_estimate',
        amountMin: 210000,
        amountMax: 270000,
        isExact: false,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Financial aid grants (25% to 100% tuition and dormitory scholarships) and DepEd SHS Voucher support are available through the Office of Admission and Aid.',
        sourceUrl: 'https://www.ateneo.edu/college/tuition-fees',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'de-la-salle-university-manila',
    name: 'De La Salle University – Manila',
    description:
      'Private Lasallian research university in Malate operating a trimestral college academic calendar alongside Senior High School tracks through its Integrated School.',
    schoolType: 'private',
    educationLevel: 'both',
    address: '2401 Taft Avenue, Malate',
    barangay: 'Malate',
    city: 'Manila',
    province: 'Metro Manila',
    region: 'NCR (National Capital Region)',
    website: 'https://www.dlsu.edu.ph',
    contactNumber: '(02) 8524-4611',
    contactEmail: 'admissions@dlsu.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/DLSU.Manila.100',
    },
    programs: [
      { programName: 'STEM (Science, Technology, Engineering, and Mathematics)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'ABM (Accountancy, Business, and Management)', educationLevel: 'shs', programType: 'ABM' },
      { programName: 'HUMSS (Humanities and Social Sciences)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'Arts and Design Track (ADT)', educationLevel: 'shs', programType: 'Arts & Design' },
      { programName: 'BS Computer Science', educationLevel: 'college', programType: 'Computing & IT' },
      { programName: 'BS Accountancy', educationLevel: 'college', programType: 'Business & Management' },
      { programName: 'BS Industrial Engineering', educationLevel: 'college', programType: 'Engineering' },
      { programName: 'BS Psychology', educationLevel: 'college', programType: 'Social Sciences' },
    ],
    fees: [
      {
        feeType: 'full_year_estimate',
        amountMin: 220000,
        amountMax: 290000,
        isExact: false,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Archer Achievers, Star Scholars, and St. La Salle Financial Assistance Grants cover partial to full tuition; DepEd SHS vouchers apply for eligible SHS entrants.',
        sourceUrl: 'https://www.dlsu.edu.ph/admissions/undergraduate/tuition-and-fees/',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'university-of-santo-tomas',
    name: 'University of Santo Tomas',
    description:
      'Comprehensive Catholic university in Sampaloc with a large Senior High School division and recognized college programs in health sciences, architecture, engineering, and accountancy.',
    schoolType: 'private',
    educationLevel: 'both',
    address: 'España Boulevard, Sampaloc',
    barangay: 'Sampaloc',
    city: 'Manila',
    province: 'Metro Manila',
    region: 'NCR (National Capital Region)',
    website: 'https://www.ust.edu.ph',
    contactNumber: '(02) 8731-3101',
    contactEmail: 'ofad@ust.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/UST1611official',
    },
    programs: [
      { programName: 'STEM (Health Allied & Engineering)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'ABM (Accountancy, Business, and Management)', educationLevel: 'shs', programType: 'ABM' },
      { programName: 'HUMSS (Humanities and Social Sciences)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'GAS (General Academic Strand)', educationLevel: 'shs', programType: 'GAS' },
      { programName: 'Music, Arts, and Design (MAD)', educationLevel: 'shs', programType: 'Arts & Design' },
      { programName: 'BS Nursing', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'BS Medical Technology', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'BS Architecture', educationLevel: 'college', programType: 'Architecture & Design' },
      { programName: 'BS Accountancy', educationLevel: 'college', programType: 'Business & Management' },
    ],
    fees: [
      {
        feeType: 'full_year_estimate',
        amountMin: 115000,
        amountMax: 165000,
        isExact: false,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Santo Tomas, San Martin de Porres, and San Lorenzo Ruiz scholarships alongside DepEd SHS voucher subsidies.',
        sourceUrl: 'https://www.ust.edu.ph/tuition-fees/',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'pup-manila',
    name: 'Polytechnic University of the Philippines – Manila',
    description:
      'Major state university in Sta. Mesa serving Senior High School and undergraduate students across accountancy, engineering, information technology, and education.',
    schoolType: 'public',
    educationLevel: 'both',
    address: 'Anonas Street, Sta. Mesa',
    barangay: 'Barangay 630',
    city: 'Manila',
    province: 'Metro Manila',
    region: 'NCR (National Capital Region)',
    website: 'https://www.pup.edu.ph',
    contactNumber: '(02) 5335-1787',
    contactEmail: 'inquire@pup.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/ThePUPOfficial',
    },
    programs: [
      { programName: 'STEM (Science, Technology, Engineering, and Mathematics)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'ABM (Accountancy, Business, and Management)', educationLevel: 'shs', programType: 'ABM' },
      { programName: 'HUMSS (Humanities and Social Sciences)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'TVL — Information and Communications Technology', educationLevel: 'shs', programType: 'TVL' },
      { programName: 'BS Information Technology', educationLevel: 'college', programType: 'Computing & IT' },
      { programName: 'BS Accountancy', educationLevel: 'college', programType: 'Business & Management' },
      { programName: 'BS Civil Engineering', educationLevel: 'college', programType: 'Engineering' },
      { programName: 'Bachelor of Secondary Education', educationLevel: 'college', programType: 'Education' },
    ],
    fees: [
      {
        feeType: 'tuition',
        amountMin: 0,
        amountMax: 0,
        isExact: true,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Free tuition and standard school fees for eligible Filipino students under RA 10931 and public SHS funding.',
        sourceUrl: 'https://www.pup.edu.ph',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'mapua-university',
    name: 'Mapúa University',
    description:
      'Engineering and technology-focused private university with campuses in Intramuros and Makati offering Senior High School and ABET-accredited engineering and computing degrees.',
    schoolType: 'private',
    educationLevel: 'both',
    address: '658 Muralla Street, Intramuros',
    barangay: 'Barangay 656',
    city: 'Manila',
    province: 'Metro Manila',
    region: 'NCR (National Capital Region)',
    website: 'https://www.mapua.edu.ph',
    contactNumber: '(02) 8247-5000',
    contactEmail: 'admissions@mapua.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/MapuaUniv',
    },
    programs: [
      { programName: 'STEM (Science, Technology, Engineering, and Mathematics)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'ABM (Accountancy, Business, and Management)', educationLevel: 'shs', programType: 'ABM' },
      { programName: 'HUMSS (Humanities and Social Sciences)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'TVL — ICT (Animation / Programming)', educationLevel: 'shs', programType: 'TVL' },
      { programName: 'BS Civil Engineering', educationLevel: 'college', programType: 'Engineering' },
      { programName: 'BS Computer Engineering', educationLevel: 'college', programType: 'Engineering' },
      { programName: 'BS Computer Science', educationLevel: 'college', programType: 'Computing & IT' },
      { programName: 'BS Architecture', educationLevel: 'college', programType: 'Architecture & Design' },
    ],
    fees: [
      {
        feeType: 'full_year_estimate',
        amountMin: 155000,
        amountMax: 215000,
        isExact: false,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Academic Merit Scholarships, Yuchengco Foundation grants, and DepEd SHS Voucher acceptance.',
        sourceUrl: 'https://www.mapua.edu.ph',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'far-eastern-university-manila',
    name: 'Far Eastern University – Manila',
    description:
      'Private non-sectarian university in Manila’s University Belt paired with FEU High School, offering health sciences, accountancy, communication, and Senior High School tracks.',
    schoolType: 'private',
    educationLevel: 'both',
    address: 'Nicanor Reyes Street, Sampaloc',
    barangay: 'Sampaloc',
    city: 'Manila',
    province: 'Metro Manila',
    region: 'NCR (National Capital Region)',
    website: 'https://www.feu.edu.ph',
    contactNumber: '(02) 8849-4000',
    contactEmail: 'admissions@feu.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/FarEasternUniversity',
    },
    programs: [
      { programName: 'STEM (Science, Technology, Engineering, and Mathematics)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'ABM (Accountancy, Business, and Management)', educationLevel: 'shs', programType: 'ABM' },
      { programName: 'HUMSS (Humanities and Social Sciences)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'GAS (General Academic Strand)', educationLevel: 'shs', programType: 'GAS' },
      { programName: 'BS Nursing', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'BS Medical Technology', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'BS Accountancy', educationLevel: 'college', programType: 'Business & Management' },
      { programName: 'BA Communication', educationLevel: 'college', programType: 'Arts & Humanities' },
    ],
    fees: [
      {
        feeType: 'full_year_estimate',
        amountMin: 110000,
        amountMax: 155000,
        isExact: false,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Entrance scholarships, Academic Scholars discounts, and DepEd Senior High School Voucher Program.',
        sourceUrl: 'https://www.feu.edu.ph/tuition-and-other-fees/',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'pshs-main-campus',
    name: 'Philippine Science High School – Main Campus',
    description:
      'National specialized public science high school under the Department of Science and Technology (DOST) providing a STEM-focused curriculum including Grades 11–12 Senior High School.',
    schoolType: 'public',
    educationLevel: 'shs',
    address: 'Agham Road, Diliman',
    barangay: 'Bagong Pag-asa',
    city: 'Quezon City',
    province: 'Metro Manila',
    region: 'NCR (National Capital Region)',
    website: 'https://mc.pshs.edu.ph',
    contactNumber: '(02) 8924-0639',
    contactEmail: 'registrar.mc@pshs.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/PhilippineScienceHighSchoolSystem',
    },
    programs: [
      { programName: 'STEM — DOST Specialization Curriculum (Grades 11–12)', educationLevel: 'shs', programType: 'STEM' },
    ],
    fees: [
      {
        feeType: 'tuition',
        amountMin: 0,
        amountMax: 0,
        isExact: true,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Full DOST government scholarship covering tuition, textbook loan, and monthly stipend based on family income.',
        sourceUrl: 'https://pshs.edu.ph',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'manila-science-high-school',
    name: 'Manila Science High School',
    description:
      'Public DepEd science high school in Ermita offering an intensive Senior High School STEM curriculum alongside research and mathematics electives.',
    schoolType: 'public',
    educationLevel: 'shs',
    address: 'Taft Avenue corner Padre Faura Street, Ermita',
    barangay: 'Ermita',
    city: 'Manila',
    province: 'Metro Manila',
    region: 'NCR (National Capital Region)',
    website: 'https://manilascience.edu.ph',
    contactNumber: '(02) 8525-6197',
    contactEmail: null,
    socialLinks: {},
    programs: [
      { programName: 'STEM (Science, Technology, Engineering, and Mathematics)', educationLevel: 'shs', programType: 'STEM' },
    ],
    fees: [
      {
        feeType: 'tuition',
        amountMin: 0,
        amountMax: 0,
        isExact: true,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Public secondary institution under DepEd with zero tuition fees.',
        sourceUrl: 'https://www.deped.gov.ph',
        sourceType: 'deped',
      },
    ],
  },
  {
    slug: 'up-los-banos',
    name: 'University of the Philippines Los Baños',
    description:
      'Leading public research university in Laguna renowned for agriculture, forestry, biotechnology, veterinary medicine, computing, and engineering programs.',
    schoolType: 'public',
    educationLevel: 'college',
    address: 'Pedro R. Sandoval Avenue, UPLB Campus',
    barangay: 'Batong Malake',
    city: 'Los Baños',
    province: 'Laguna',
    region: 'Region IV-A (CALABARZON)',
    website: 'https://uplb.edu.ph',
    contactNumber: '(049) 536-3604',
    contactEmail: 'our.uplb@up.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/UPLBOfficial',
    },
    programs: [
      { programName: 'BS Agriculture', educationLevel: 'college', programType: 'Agriculture & Forestry' },
      { programName: 'BS Forestry', educationLevel: 'college', programType: 'Agriculture & Forestry' },
      { programName: 'Doctor of Veterinary Medicine', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'BS Computer Science', educationLevel: 'college', programType: 'Computing & IT' },
      { programName: 'BS Chemical Engineering', educationLevel: 'college', programType: 'Engineering' },
    ],
    fees: [
      {
        feeType: 'tuition',
        amountMin: 0,
        amountMax: 0,
        isExact: true,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Covered by RA 10931 Universal Access to Quality Tertiary Education Act for eligible undergraduate students.',
        sourceUrl: 'https://uplb.edu.ph',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'de-la-salle-lipa',
    name: 'De La Salle Lipa',
    description:
      'Private Lasallian institution in Batangas serving Senior High School and College students across business, nursing, computing, engineering, and education.',
    schoolType: 'private',
    educationLevel: 'both',
    address: '1962 J.P. Laurel National Highway, Mataas na Lupa',
    barangay: 'Mataas na Lupa',
    city: 'Lipa City',
    province: 'Batangas',
    region: 'Region IV-A (CALABARZON)',
    website: 'https://www.dlsl.edu.ph',
    contactNumber: '(043) 302-2900',
    contactEmail: 'admissions@dlsl.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/DeLaSalleLipaOfficial',
    },
    programs: [
      { programName: 'STEM (Science, Technology, Engineering, and Mathematics)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'ABM (Accountancy, Business, and Management)', educationLevel: 'shs', programType: 'ABM' },
      { programName: 'HUMSS (Humanities and Social Sciences)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'TVL — Culinary & Hospitality', educationLevel: 'shs', programType: 'TVL' },
      { programName: 'BS Nursing', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'BS Accountancy', educationLevel: 'college', programType: 'Business & Management' },
      { programName: 'BS Computer Science', educationLevel: 'college', programType: 'Computing & IT' },
    ],
    fees: [
      {
        feeType: 'full_year_estimate',
        amountMin: 80000,
        amountMax: 130000,
        isExact: false,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Brother President Scholarships, academic grants, and DepEd SHS Voucher subsidies.',
        sourceUrl: 'https://www.dlsl.edu.ph',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'saint-louis-university-baguio',
    name: 'Saint Louis University',
    description:
      'Private Catholic missionary university in Baguio City recognized across Northern Luzon for nursing, medical laboratory science, engineering, accountancy, and Senior High School tracks.',
    schoolType: 'private',
    educationLevel: 'both',
    address: 'A. Bonifacio Street',
    barangay: 'Holyghost Proper',
    city: 'Baguio City',
    province: 'Benguet',
    region: 'CAR (Cordillera Administrative Region)',
    website: 'https://www.slu.edu.ph',
    contactNumber: '(074) 444-8246',
    contactEmail: 'admissions@slu.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/slu.edu.ph',
    },
    programs: [
      { programName: 'STEM (Science, Technology, Engineering, and Mathematics)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'ABM (Accountancy, Business, and Management)', educationLevel: 'shs', programType: 'ABM' },
      { programName: 'HUMSS (Humanities and Social Sciences)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'TVL — Information and Communications Technology', educationLevel: 'shs', programType: 'TVL' },
      { programName: 'BS Nursing', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'BS Medical Laboratory Science', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'BS Civil Engineering', educationLevel: 'college', programType: 'Engineering' },
      { programName: 'BS Accountancy', educationLevel: 'college', programType: 'Business & Management' },
    ],
    fees: [
      {
        feeType: 'full_year_estimate',
        amountMin: 70000,
        amountMax: 115000,
        isExact: false,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'SLU Academic and Service Scholarships alongside CHED UniFAST TES and DepEd SHS Vouchers.',
        sourceUrl: 'https://www.slu.edu.ph',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'university-of-san-carlos',
    name: 'University of San Carlos',
    description:
      'Private Catholic research university in Cebu City offering Basic Education Senior High School strands and undergraduate programs in engineering, architecture, sciences, and business.',
    schoolType: 'private',
    educationLevel: 'both',
    address: 'P. del Rosario Street',
    barangay: 'Kamagayan',
    city: 'Cebu City',
    province: 'Cebu',
    region: 'Region VII (Central Visayas)',
    website: 'https://www.usc.edu.ph',
    contactNumber: '(032) 230-0100',
    contactEmail: 'admissions@usc.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/usceduph',
    },
    programs: [
      { programName: 'STEM (Science, Technology, Engineering, and Mathematics)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'ABM (Accountancy, Business, and Management)', educationLevel: 'shs', programType: 'ABM' },
      { programName: 'HUMSS (Humanities and Social Sciences)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'GAS (General Academic Strand)', educationLevel: 'shs', programType: 'GAS' },
      { programName: 'BS Chemical Engineering', educationLevel: 'college', programType: 'Engineering' },
      { programName: 'BS Architecture', educationLevel: 'college', programType: 'Architecture & Design' },
      { programName: 'BS Accountancy', educationLevel: 'college', programType: 'Business & Management' },
      { programName: 'BS Computer Science', educationLevel: 'college', programType: 'Computing & IT' },
    ],
    fees: [
      {
        feeType: 'full_year_estimate',
        amountMin: 85000,
        amountMax: 135000,
        isExact: false,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Entrance scholarships, academic grants, and DepEd SHS Voucher Program participation.',
        sourceUrl: 'https://www.usc.edu.ph',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'up-cebu',
    name: 'University of the Philippines Cebu',
    description:
      'Constituent university of the UP System in Lahug, Cebu City offering college degrees in computer science, management, design, and communication, plus UP High School Cebu SHS.',
    schoolType: 'public',
    educationLevel: 'both',
    address: 'Gorordo Avenue, Lahug',
    barangay: 'Lahug',
    city: 'Cebu City',
    province: 'Cebu',
    region: 'Region VII (Central Visayas)',
    website: 'https://upcebu.edu.ph',
    contactNumber: '(032) 232-8185',
    contactEmail: 'our.upcebu@up.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/UPCebuOfficial',
    },
    programs: [
      { programName: 'STEM (UP High School Cebu)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'ABM (UP High School Cebu)', educationLevel: 'shs', programType: 'ABM' },
      { programName: 'HUMSS (UP High School Cebu)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'BS Computer Science', educationLevel: 'college', programType: 'Computing & IT' },
      { programName: 'BS Management', educationLevel: 'college', programType: 'Business & Management' },
      { programName: 'BFA Product Design', educationLevel: 'college', programType: 'Architecture & Design' },
      { programName: 'BA Communication', educationLevel: 'college', programType: 'Arts & Humanities' },
    ],
    fees: [
      {
        feeType: 'tuition',
        amountMin: 0,
        amountMax: 0,
        isExact: true,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Free undergraduate tuition under RA 10931 for eligible Filipino students.',
        sourceUrl: 'https://upcebu.edu.ph',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'ateneo-de-davao-university',
    name: 'Ateneo de Davao University',
    description:
      'Private Jesuit university in Davao City offering Senior High School tracks and college degrees in accountancy, nursing, engineering, computing, and international studies.',
    schoolType: 'private',
    educationLevel: 'both',
    address: 'E. Jacinto Street',
    barangay: 'Barangay 32-D',
    city: 'Davao City',
    province: 'Davao del Sur',
    region: 'Region XI (Davao Region)',
    website: 'https://www.addu.edu.ph',
    contactNumber: '(082) 221-2411',
    contactEmail: 'admissions@addu.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/ateneo.dedavao',
    },
    programs: [
      { programName: 'STEM (Science, Technology, Engineering, and Mathematics)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'ABM (Accountancy, Business, and Management)', educationLevel: 'shs', programType: 'ABM' },
      { programName: 'HUMSS (Humanities and Social Sciences)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'GAS (General Academic Strand)', educationLevel: 'shs', programType: 'GAS' },
      { programName: 'BS Accountancy', educationLevel: 'college', programType: 'Business & Management' },
      { programName: 'BS Civil Engineering', educationLevel: 'college', programType: 'Engineering' },
      { programName: 'BS Computer Science', educationLevel: 'college', programType: 'Computing & IT' },
      { programName: 'BS Nursing', educationLevel: 'college', programType: 'Health Sciences' },
    ],
    fees: [
      {
        feeType: 'full_year_estimate',
        amountMin: 85000,
        amountMax: 135000,
        isExact: false,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'AdDU Grant-in-Aid, Jubilee Scholarship, and DepEd SHS Voucher acceptance.',
        sourceUrl: 'https://www.addu.edu.ph',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'central-luzon-state-university',
    name: 'Central Luzon State University',
    description:
      'Public state university in the Science City of Muñoz recognized as a Center of Excellence in agriculture, veterinary medicine, engineering, and science high school education.',
    schoolType: 'public',
    educationLevel: 'both',
    address: 'Maharlika Highway, Bantug',
    barangay: 'Bantug',
    city: 'Science City of Muñoz',
    province: 'Nueva Ecija',
    region: 'Region III (Central Luzon)',
    website: 'https://clsu.edu.ph',
    contactNumber: '(044) 940-8785',
    contactEmail: 'oad@clsu.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/clsuofficial',
    },
    programs: [
      { programName: 'STEM (University Science High School)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'TVL — Agri-Fishery Arts', educationLevel: 'shs', programType: 'TVL' },
      { programName: 'BS Agriculture', educationLevel: 'college', programType: 'Agriculture & Forestry' },
      { programName: 'Doctor of Veterinary Medicine', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'BS Civil Engineering', educationLevel: 'college', programType: 'Engineering' },
      { programName: 'BS Information Technology', educationLevel: 'college', programType: 'Computing & IT' },
    ],
    fees: [
      {
        feeType: 'tuition',
        amountMin: 0,
        amountMax: 0,
        isExact: true,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Covered under RA 10931 Universal Access to Quality Tertiary Education Act for eligible Filipino students.',
        sourceUrl: 'https://clsu.edu.ph',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'southwestern-university-phinma',
    name: 'Southwestern University PHINMA',
    description:
      'Private university in Cebu City under the PHINMA Education network offering Senior High School tracks and college programs across allied health, rehabilitative sciences, information technology, engineering, and business.',
    schoolType: 'private',
    educationLevel: 'both',
    address: 'Urgello Street, Sambag II',
    barangay: 'Sambag II',
    city: 'Cebu City',
    province: 'Cebu',
    region: 'Region VII (Central Visayas)',
    website: 'https://swuphinma.com',
    contactNumber: '0917-835-2881',
    contactEmail: 'info.swu@phinmaed.com',
    socialLinks: {
      facebook: 'https://www.facebook.com/swuphinma',
    },
    programs: [
      { programName: 'STEM (General & Health Allied)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'ABM (Accountancy, Business, and Management)', educationLevel: 'shs', programType: 'ABM' },
      { programName: 'HUMSS (Humanities and Social Sciences)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'GAS (General Academic Strand)', educationLevel: 'shs', programType: 'GAS' },
      { programName: 'TVL — Computer Programming & Hospitality', educationLevel: 'shs', programType: 'TVL' },
      { programName: 'Arts and Design Track (Multimedia & Graphic Design)', educationLevel: 'shs', programType: 'Arts & Design' },
      { programName: 'BS Nursing', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'BS Physical Therapy', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'BS Occupational Therapy', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'BS Information Technology', educationLevel: 'college', programType: 'Computing & IT' },
      { programName: 'BS Accountancy', educationLevel: 'college', programType: 'Business & Management' },
    ],
    fees: [
      {
        feeType: 'tuition',
        amountMin: null,
        amountMax: null,
        isExact: false,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'PHINMA scholarships, installment payment arrangements across grading periods, and DepEd SHS Voucher Program participation; contact admissions for exact strand or degree rates.',
        sourceUrl: 'https://swuphinma.com',
        sourceType: 'official_website',
      },
    ],
  },
  {
    slug: 'university-of-cebu',
    name: 'University of Cebu',
    description:
      'Private non-sectarian university with its flagship Main Campus along Sanciangko Street in Cebu City offering Senior High School strands and undergraduate degrees in engineering, computing, business, teacher education, nursing, and criminology.',
    schoolType: 'private',
    educationLevel: 'both',
    address: 'Sanciangko Street',
    barangay: 'Kalubihan',
    city: 'Cebu City',
    province: 'Cebu',
    region: 'Region VII (Central Visayas)',
    website: 'https://uc.edu.ph',
    contactNumber: '(032) 255-7777',
    contactEmail: 'info@uc.edu.ph',
    socialLinks: {
      facebook: 'https://www.facebook.com/UCMainOfficial',
    },
    programs: [
      { programName: 'STEM (Science, Technology, Engineering, and Mathematics)', educationLevel: 'shs', programType: 'STEM' },
      { programName: 'HUMSS (Humanities and Social Sciences)', educationLevel: 'shs', programType: 'HUMSS' },
      { programName: 'GAS (General Academic Strand)', educationLevel: 'shs', programType: 'GAS' },
      { programName: 'TVL (Technical-Vocational-Livelihood Track)', educationLevel: 'shs', programType: 'TVL' },
      { programName: 'Arts and Design Track', educationLevel: 'shs', programType: 'Arts & Design' },
      { programName: 'BS Accountancy', educationLevel: 'college', programType: 'Business & Management' },
      { programName: 'BS Computer Science', educationLevel: 'college', programType: 'Computing & IT' },
      { programName: 'BS Information Technology', educationLevel: 'college', programType: 'Computing & IT' },
      { programName: 'BS Civil Engineering', educationLevel: 'college', programType: 'Engineering' },
      { programName: 'BS Nursing', educationLevel: 'college', programType: 'Health Sciences' },
      { programName: 'Bachelor of Secondary Education', educationLevel: 'college', programType: 'Education' },
      { programName: 'BS Criminology', educationLevel: 'college', programType: 'Social Sciences' },
    ],
    fees: [
      {
        feeType: 'tuition',
        amountMin: null,
        amountMax: null,
        isExact: false,
        academicYear: 'AY 2024–2025',
        scholarshipInfo:
          'Institutional academic/athletic scholarships, DepEd SHS Voucher Program, and CHED UniFAST subsidies; contact the UC Main Cashier or Registrar for unit-based tuition rates.',
        sourceUrl: 'https://uc.edu.ph',
        sourceType: 'official_website',
      },
    ],
  },
];

let seedPromise: Promise<void> | null = null;

async function insertSeedSchool(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  item: SeedSchool,
): Promise<void> {
  const [insertedSchool] = await tx
    .insert(schools)
    .values({
      slug: item.slug,
      name: item.name,
      description: item.description,
      schoolType: item.schoolType,
      educationLevel: item.educationLevel,
      imageUrl: `/logos/${item.slug}.svg`,
      address: item.address,
      barangay: item.barangay,
      city: item.city,
      province: item.province,
      region: item.region,
      website: item.website,
      contactNumber: item.contactNumber,
      contactEmail: item.contactEmail,
      socialLinks: item.socialLinks,
    })
    .returning({ id: schools.id });

  if (item.programs.length > 0) {
    await tx.insert(schoolPrograms).values(
      item.programs.map((prog) => ({
        schoolId: insertedSchool.id,
        programName: prog.programName,
        educationLevel: prog.educationLevel,
        programType: prog.programType,
      })),
    );
  }

  for (const fee of item.fees) {
    const [insertedSource] = await tx
      .insert(schoolSources)
      .values({
        schoolId: insertedSchool.id,
        sourceUrl: fee.sourceUrl,
        sourceType: fee.sourceType,
        verificationStatus: 'verified',
      })
      .returning({ id: schoolSources.id });

    await tx.insert(schoolFees).values({
      schoolId: insertedSchool.id,
      feeType: fee.feeType,
      amountMin: fee.amountMin,
      amountMax: fee.amountMax,
      isExact: fee.isExact,
      academicYear: fee.academicYear,
      scholarshipInfo: fee.scholarshipInfo,
      sourceId: insertedSource.id,
    });
  }
}

async function runSeed(): Promise<void> {
  const existingSchools = await db
    .select({
      id: schools.id,
      slug: schools.slug,
      imageUrl: schools.imageUrl,
    })
    .from(schools);

  const existingBySlug = new Map(existingSchools.map((row) => [row.slug, row]));
  const knownSlugs = new Set(SEED_SCHOOLS.map((item) => item.slug));

  for (const row of existingSchools) {
    if (!row.imageUrl && knownSlugs.has(row.slug)) {
      await db
        .update(schools)
        .set({ imageUrl: `/logos/${row.slug}.svg` })
        .where(eq(schools.id, row.id));
    }
  }

  const missingSeeds = SEED_SCHOOLS.filter(
    (item) => !existingBySlug.has(item.slug),
  );

  if (missingSeeds.length === 0) {
    return;
  }

  await db.transaction(async (tx) => {
    const currentRows = await tx
      .select({ slug: schools.slug })
      .from(schools);
    const currentSlugs = new Set(currentRows.map((row) => row.slug));

    for (const item of missingSeeds) {
      if (!currentSlugs.has(item.slug)) {
        await insertSeedSchool(tx, item);
      }
    }
  });
}

export async function ensureSchoolsSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}
