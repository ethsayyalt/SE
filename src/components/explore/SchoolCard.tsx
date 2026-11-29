import { Bookmark } from 'lucide-react';
import type { SchoolSummary } from '../../types/app.ts';
import {
  formatEducationLevel,
  formatSchoolType,
  formatTuitionSummary,
} from '../../utils/schoolFormatters.ts';
import { SchoolAvatar } from './SchoolAvatar.tsx';

interface SchoolCardProps {
  school: SchoolSummary;
  onSelect: (schoolId: number) => void;
  onToggleSave: (schoolId: number, currentlySaved: boolean) => void;
  saving: boolean;
}

export function SchoolCard({
  school,
  onSelect,
  onToggleSave,
  saving,
}: SchoolCardProps) {
  const tuitionText = school.primaryFee
    ? formatTuitionSummary(school.primaryFee)
    : 'Tuition info not listed';

  return (
    <article className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-5 flex items-start gap-4 transition-colors hover:border-stone-300 dark:hover:border-[#3E3E42]">
      <SchoolAvatar
        name={school.name}
        imageUrl={school.imageUrl}
        schoolType={school.schoolType}
        size="sm"
      />

      <div className="min-w-0 flex-1 flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelect(school.id)}
            className="text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F] rounded"
          >
            <h2 className="font-display text-base font-semibold text-[#1F2328] dark:text-[#ECECEE] group-hover:text-[#2F6B4F] dark:group-hover:text-[#4A9370] transition-colors leading-snug">
              {school.name}
            </h2>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(school.id, school.isSaved)}
            disabled={saving}
            aria-pressed={school.isSaved}
            aria-label={
              school.isSaved
                ? `Remove ${school.name} from saved schools`
                : `Save ${school.name}`
            }
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F] ${
              school.isSaved
                ? 'border-[#2F6B4F] bg-[#2F6B4F]/10 text-[#2F6B4F] dark:border-[#4A9370] dark:bg-[#4A9370]/15 dark:text-[#4A9370]'
                : 'border-stone-200 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE]'
            }`}
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${school.isSaved ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{school.isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        <p className="text-sm text-[#57606A] dark:text-[#A1A1AA] line-clamp-2 leading-relaxed">
          {school.description}
        </p>

        <div className="pt-2 border-t border-stone-100 dark:border-[#2A2A2D] flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs text-[#57606A] dark:text-[#A1A1AA]">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <span>
              {school.city}, {school.province}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatEducationLevel(school.educationLevel)}</span>
            <span aria-hidden="true">·</span>
            <span>{formatSchoolType(school.schoolType)}</span>
          </div>

          <span className="font-mono text-xs text-[#1F2328] dark:text-[#ECECEE]">
            {tuitionText}
          </span>
        </div>
      </div>
    </article>
  );
}
