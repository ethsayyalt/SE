export function sanitizeExternalUrl(
  rawUrl: string | null | undefined,
): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatPesoAmount(amount: number): string {
  return `₱${amount.toLocaleString('en-PH')}`;
}

export interface TuitionDisplayInput {
  amountMin: number | null;
  amountMax: number | null;
  isExact: boolean;
  feeType?: string;
}

export function formatTuitionSummary(fee: TuitionDisplayInput): string {
  const { amountMin, amountMax, isExact } = fee;

  if (isExact) {
    if (amountMin === 0 && (amountMax === null || amountMax === 0)) {
      return 'Exact: ₱0 tuition';
    }
    if (amountMin !== null && amountMax !== null && amountMax !== amountMin) {
      return `Exact: ${formatPesoAmount(amountMin)} – ${formatPesoAmount(amountMax)}`;
    }
    if (amountMin !== null) {
      return `Exact: ${formatPesoAmount(amountMin)}`;
    }
    if (amountMax !== null) {
      return `Exact: ${formatPesoAmount(amountMax)}`;
    }
    return 'Exact amount on file';
  }

  if (amountMin !== null && amountMax !== null && amountMax !== amountMin) {
    return `Estimated: ${formatPesoAmount(amountMin)} – ${formatPesoAmount(amountMax)}`;
  }
  if (amountMin !== null) {
    return `Estimated: from ${formatPesoAmount(amountMin)}`;
  }
  if (amountMax !== null) {
    return `Estimated: up to ${formatPesoAmount(amountMax)}`;
  }
  return 'Estimated (see official source)';
}

export function formatEducationLevel(level: string): string {
  if (level === 'shs') return 'Senior High School';
  if (level === 'college') return 'College';
  if (level === 'both') return 'SHS & College';
  return level;
}

export function formatSchoolType(schoolType: string): string {
  if (schoolType === 'public') return 'Public';
  if (schoolType === 'private') return 'Private';
  return schoolType;
}

export function formatFeeTypeLabel(feeType: string): string {
  switch (feeType) {
    case 'tuition':
      return 'Tuition Fee';
    case 'miscellaneous':
      return 'Miscellaneous Fees';
    case 'full_year_estimate':
      return 'Annual Tuition Estimate';
    default:
      return feeType;
  }
}

export function formatSourceTypeLabel(sourceType: string): string {
  switch (sourceType) {
    case 'official_website':
      return 'Official School Website';
    case 'ched':
      return 'CHED / Government Dataset';
    case 'deped':
      return 'DepEd / Government Dataset';
    case 'publication':
      return 'Official Institutional Publication';
    default:
      return sourceType;
  }
}

export function getSchoolMonogram(name: string): string {
  const stopWords = new Set(['of', 'the', 'and', 'in', 'at', 'de', 'la', 'san']);
  const words = name
    .replace(/[-–—()]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0 && !stopWords.has(w.toLowerCase()));

  if (words.length === 0) return 'SE';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
