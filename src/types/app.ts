export type ThemeMode = 'light' | 'dark';

export type ActiveTab = 'explore' | 'notes' | 'settings';

export interface AuthUser {
  id: number;
  username: string;
}

export interface AuthSessionResponse {
  user: AuthUser;
  preferences: {
    theme: ThemeMode;
  };
}

export interface SchoolPrimaryFee {
  feeType: string;
  amountMin: number | null;
  amountMax: number | null;
  isExact: boolean;
  academicYear: string;
}

export interface SchoolSummary {
  id: number;
  slug: string;
  name: string;
  description: string;
  schoolType: 'public' | 'private' | string;
  educationLevel: 'shs' | 'college' | 'both' | string;
  imageUrl: string | null;
  city: string;
  province: string;
  region: string;
  primaryFee: SchoolPrimaryFee | null;
  isSaved: boolean;
}

export interface SchoolProgramItem {
  id: number;
  programName: string;
  educationLevel: 'shs' | 'college' | string;
  programType: string;
}

export interface SchoolFeeItem {
  id: number;
  feeType: string;
  amountMin: number | null;
  amountMax: number | null;
  isExact: boolean;
  academicYear: string;
  scholarshipInfo: string | null;
  verifiedAt: string;
  sourceUrl: string | null;
  sourceType: string | null;
  verificationStatus: string | null;
}

export interface SchoolSourceItem {
  id: number;
  sourceUrl: string;
  sourceType: string;
  verificationStatus: string;
  lastCheckedAt: string;
}

export interface SchoolDetail {
  id: number;
  slug: string;
  name: string;
  description: string;
  schoolType: 'public' | 'private' | string;
  educationLevel: 'shs' | 'college' | 'both' | string;
  imageUrl: string | null;
  campusImageUrl: string | null;
  address: string;
  barangay: string | null;
  city: string;
  province: string;
  region: string;
  website: string | null;
  contactNumber: string | null;
  contactEmail: string | null;
  socialLinks: {
    facebook?: string;
    x?: string;
    instagram?: string;
    youtube?: string;
  };
  isSaved: boolean;
  programs: SchoolProgramItem[];
  fees: SchoolFeeItem[];
  sources: SchoolSourceItem[];
}

export interface SchoolFilterState {
  search: string;
  educationLevel: 'all' | 'shs' | 'college';
  schoolType: 'all' | 'public' | 'private';
  region: string;
  province: string;
  city: string;
  strand: string;
  program: string;
  tuitionAvailability: 'all' | 'has_records' | 'exact' | 'estimated' | 'free';
}

export interface SchoolFilterOptions {
  regions: string[];
  provinces: string[];
  cities: string[];
  strands: string[];
  collegeFields: string[];
}

export interface SchoolsListResponse {
  schools: SchoolSummary[];
  total: number;
  filterOptions: SchoolFilterOptions;
}

export interface PersonalNote {
  id: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface SchoolProsCons {
  pros: string[];
  cons: string[];
  limitations: string;
  generatedAt: string;
}

export interface SavedSchoolNoteItem {
  schoolId: number;
  slug: string;
  name: string;
  imageUrl: string | null;
  city: string;
  province: string;
  region: string;
  educationLevel: 'shs' | 'college' | string;
  schoolType: 'public' | 'private' | string;
  savedAt: string;
  note: PersonalNote | null;
  prosCons: SchoolProsCons | null;
}

export interface NotesWorkspaceResponse {
  items: SavedSchoolNoteItem[];
}

export interface SchoolComparisonDimension {
  dimension: string;
  schoolAPoint: string;
  schoolBPoint: string;
}

export interface SchoolComparisonResult {
  schoolA: {
    id: number;
    name: string;
    imageUrl: string | null;
    city: string;
    province: string;
    schoolType: string;
    educationLevel: string;
  };
  schoolB: {
    id: number;
    name: string;
    imageUrl: string | null;
    city: string;
    province: string;
    schoolType: string;
    educationLevel: string;
  };
  focus: string;
  overview: string;
  dimensions: SchoolComparisonDimension[];
  bestForSchoolA: string;
  bestForSchoolB: string;
  limitations: string;
  generatedAt: string;
}

