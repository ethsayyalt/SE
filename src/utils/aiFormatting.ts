import crypto from 'node:crypto';
import { formatPesoAmount } from './schoolFormatters.ts';

export interface PromptSchoolRecord {
  id: number;
  slug: string;
  name: string;
  description: string;
  schoolType: string;
  educationLevel: string;
  address: string;
  barangay: string | null;
  city: string;
  province: string;
  region: string;
  website: string | null;
  programs: Array<{
    programName: string;
    educationLevel: string;
    programType: string;
  }>;
  fees: Array<{
    feeType: string;
    amountMin: number | null;
    amountMax: number | null;
    isExact: boolean;
    academicYear: string;
    scholarshipInfo: string | null;
  }>;
  sourcesCount: number;
}

export function buildSchoolFactsSignature(school: PromptSchoolRecord): string {
  const canonical = {
    promptVersion: 'v2-pwd',
    slug: school.slug,
    name: school.name,
    description: school.description,
    schoolType: school.schoolType,
    educationLevel: school.educationLevel,
    city: school.city,
    province: school.province,
    region: school.region,
    programs: [...school.programs]
      .map((p) => `${p.educationLevel}:${p.programType}:${p.programName}`)
      .sort(),
    fees: [...school.fees]
      .map(
        (f) =>
          `${f.feeType}:${f.isExact}:${f.amountMin ?? 'null'}:${f.amountMax ?? 'null'}:${f.academicYear}:${f.scholarshipInfo ?? ''}`,
      )
      .sort(),
    sourcesCount: school.sourcesCount,
  };

  return crypto
    .createHash('sha256')
    .update(JSON.stringify(canonical))
    .digest('hex')
    .slice(0, 16);
}

function formatPromptFee(fee: PromptSchoolRecord['fees'][number]): string {
  const label = fee.isExact ? 'EXACT' : 'ESTIMATED';
  let amount = 'Amount unavailable';
  if (fee.amountMin !== null && fee.amountMax !== null) {
    amount =
      fee.amountMin === fee.amountMax
        ? formatPesoAmount(fee.amountMin)
        : `${formatPesoAmount(fee.amountMin)} - ${formatPesoAmount(fee.amountMax)}`;
  } else if (fee.amountMin !== null) {
    amount = `From ${formatPesoAmount(fee.amountMin)}`;
  } else if (fee.amountMax !== null) {
    amount = `Up to ${formatPesoAmount(fee.amountMax)}`;
  }

  const scholarship = fee.scholarshipInfo
    ? ` | Scholarships/Subsidies: ${fee.scholarshipInfo}`
    : '';
  return `- [${label}] ${fee.feeType}: ${amount} (${fee.academicYear})${scholarship}`;
}

export function formatSchoolFactsForPrompt(school: PromptSchoolRecord): string {
  const shs = school.programs.filter((p) => p.educationLevel === 'shs');
  const college = school.programs.filter((p) => p.educationLevel === 'college');

  const lines = [
    `Institution: ${school.name}`,
    `Classification: ${school.schoolType} | Education Level: ${school.educationLevel}`,
    `Location: ${school.address}${school.barangay ? `, Brgy. ${school.barangay}` : ''}, ${school.city}, ${school.province}, ${school.region}`,
    `Overview: ${school.description}`,
    `Official Website: ${school.website ?? 'Not listed'}`,
    `Verified Source Count: ${school.sourcesCount}`,
    shs.length > 0
      ? `SHS Strands (${shs.length}): ${shs.map((p) => `${p.programName} [${p.programType}]`).join('; ')}`
      : 'SHS Strands: None listed in database',
    college.length > 0
      ? `College Programs (${college.length}): ${college.map((p) => `${p.programName} [${p.programType}]`).join('; ')}`
      : 'College Programs: None listed in database',
    school.fees.length > 0
      ? `Tuition & Fee Records:\n${school.fees.map(formatPromptFee).join('\n')}`
      : 'Tuition & Fee Records: None recorded in database',
  ];

  return lines.join('\n');
}
