import { useEffect, useState } from 'react';
import { ArrowLeftRight, Sparkles, X } from 'lucide-react';
import { ApiError, api } from '../../lib/api.ts';
import type {
  SavedSchoolNoteItem,
  SchoolComparisonResult,
} from '../../types/app.ts';
import { SchoolAvatar } from '../explore/SchoolAvatar.tsx';

interface SchoolComparePanelProps {
  items: SavedSchoolNoteItem[];
}

export function SchoolComparePanel({ items }: SchoolComparePanelProps) {
  const [schoolAId, setSchoolAId] = useState<number>(0);
  const [schoolBId, setSchoolBId] = useState<number>(0);
  const [focus, setFocus] = useState('');
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SchoolComparisonResult | null>(null);

  useEffect(() => {
    if (items.length < 2) {
      setSchoolAId(items[0]?.schoolId ?? 0);
      setSchoolBId(0);
      setResult(null);
      return;
    }

    const ids = new Set(items.map((item) => item.schoolId));
    const nextA = ids.has(schoolAId) ? schoolAId : items[0].schoolId;
    let nextB = ids.has(schoolBId) ? schoolBId : items[1].schoolId;
    if (nextA === nextB) {
      const fallback = items.find((item) => item.schoolId !== nextA);
      nextB = fallback?.schoolId ?? 0;
    }

    setSchoolAId(nextA);
    setSchoolBId(nextB);
  }, [items, schoolAId, schoolBId]);

  if (items.length === 0) {
    return null;
  }

  if (items.length < 2) {
    return (
      <div className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-stone-100 dark:bg-[#191919] border border-stone-200 dark:border-[#3A3A3D] flex items-center justify-center shrink-0">
            <ArrowLeftRight
              className="w-4 h-4 text-[#2F6B4F] dark:text-[#4A9370]"
              aria-hidden="true"
            />
          </div>
          <div className="space-y-0.5">
            <h2 className="font-display text-sm font-semibold text-[#1F2328] dark:text-[#ECECEE]">
              Compare Two Schools with AI
            </h2>
            <p className="text-xs sm:text-sm text-[#57606A] dark:text-[#A1A1AA]">
              Save at least one more school in Explore to compare two institutions side by side.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleSelectA = (nextId: number) => {
    setError(null);
    if (nextId === schoolBId) {
      setSchoolBId(schoolAId);
    }
    setSchoolAId(nextId);
  };

  const handleSelectB = (nextId: number) => {
    setError(null);
    if (nextId === schoolAId) {
      setSchoolAId(schoolBId);
    }
    setSchoolBId(nextId);
  };

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolAId || !schoolBId || schoolAId === schoolBId || comparing) {
      return;
    }

    setError(null);
    setComparing(true);
    try {
      const data = await api.compareSchools({
        schoolAId,
        schoolBId,
        focus: focus.trim(),
      });
      setResult(data.comparison);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to compare these schools right now.',
      );
    } finally {
      setComparing(false);
    }
  };

  return (
    <section
      aria-labelledby="compare-heading"
      className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ArrowLeftRight
              className="w-4 h-4 text-[#2F6B4F] dark:text-[#4A9370]"
              aria-hidden="true"
            />
            <h2
              id="compare-heading"
              className="font-display text-base sm:text-lg font-semibold text-[#1F2328] dark:text-[#ECECEE]"
            >
              Compare Two Schools
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#57606A] dark:text-[#A1A1AA]">
            Generate a side-by-side AI synthesis grounded in stored school records. Always verify details directly with each school.
          </p>
        </div>

        {result && (
          <button
            type="button"
            onClick={() => setResult(null)}
            className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-md text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE] hover:bg-stone-100 dark:hover:bg-[#2A2A2D] transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear comparison</span>
          </button>
        )}
      </div>

      <form onSubmit={handleCompare} className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="compare-school-a"
              className="block text-xs font-medium text-[#57606A] dark:text-[#A1A1AA]"
            >
              First school
            </label>
            <select
              id="compare-school-a"
              value={schoolAId}
              onChange={(e) => handleSelectA(Number(e.target.value))}
              className="w-full min-h-[42px] rounded-lg border border-stone-300 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] px-3 py-2 text-sm text-[#1F2328] dark:text-[#ECECEE] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F] dark:focus:ring-[#4A9370]"
            >
              {items.map((item) => (
                <option key={item.schoolId} value={item.schoolId}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="compare-school-b"
              className="block text-xs font-medium text-[#57606A] dark:text-[#A1A1AA]"
            >
              Second school
            </label>
            <select
              id="compare-school-b"
              value={schoolBId}
              onChange={(e) => handleSelectB(Number(e.target.value))}
              className="w-full min-h-[42px] rounded-lg border border-stone-300 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] px-3 py-2 text-sm text-[#1F2328] dark:text-[#ECECEE] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F] dark:focus:ring-[#4A9370]"
            >
              {items.map((item) => (
                <option key={item.schoolId} value={item.schoolId}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="compare-focus-input" className="sr-only">
              Optional comparison focus
            </label>
            <input
              id="compare-focus-input"
              type="text"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              maxLength={300}
              placeholder="Optional priority (e.g., STEM strand, BS Computer Science, or tuition budget)"
              className="w-full min-h-[42px] rounded-lg border border-stone-300 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] px-3.5 py-2 text-sm text-[#1F2328] dark:text-[#ECECEE] placeholder:text-[#8C959F] dark:placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F] dark:focus:ring-[#4A9370]"
            />
          </div>

          <button
            type="submit"
            disabled={comparing || !schoolAId || !schoolBId || schoolAId === schoolBId}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#2F6B4F] hover:bg-[#25553E] dark:bg-[#4A9370] dark:hover:bg-[#3D7F5F] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F]"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>{comparing ? 'Comparing...' : 'Compare with AI'}</span>
          </button>
        </div>
      </form>

      {error && (
        <p
          role="alert"
          className="text-xs sm:text-sm text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}

      {result && (
        <div className="rounded-lg border border-stone-200 dark:border-[#2E2E30] bg-[#FAFAF9] dark:bg-[#191919] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-[#2E2E30]">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F2328] dark:text-[#ECECEE]">
              <Sparkles
                className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#4A9370]"
                aria-hidden="true"
              />
              <span>AI-Generated Comparison</span>
            </div>
            <span className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
              Based on stored records · Not verified advice
            </span>
          </div>

          {/* Side-by-side school identity header */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30]">
              <SchoolAvatar
                name={result.schoolA.name}
                imageUrl={result.schoolA.imageUrl}
                schoolType={result.schoolA.schoolType}
                size="sm"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1F2328] dark:text-[#ECECEE] truncate">
                  {result.schoolA.name}
                </p>
                <p className="text-xs text-[#57606A] dark:text-[#A1A1AA] truncate">
                  {result.schoolA.city}, {result.schoolA.province}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30]">
              <SchoolAvatar
                name={result.schoolB.name}
                imageUrl={result.schoolB.imageUrl}
                schoolType={result.schoolB.schoolType}
                size="sm"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1F2328] dark:text-[#ECECEE] truncate">
                  {result.schoolB.name}
                </p>
                <p className="text-xs text-[#57606A] dark:text-[#A1A1AA] truncate">
                  {result.schoolB.city}, {result.schoolB.province}
                </p>
              </div>
            </div>
          </div>

          <p className="text-sm text-[#1F2328] dark:text-[#ECECEE] leading-relaxed">
            {result.overview}
          </p>

          {/* Structured dimension rows */}
          <div className="divide-y divide-stone-200 dark:divide-[#2E2E30] border border-stone-200 dark:border-[#2E2E30] rounded-lg bg-white dark:bg-[#222222]">
            {result.dimensions.map((row, idx) => (
              <div key={idx} className="p-3.5 sm:p-4 space-y-2.5">
                <p className="text-xs font-semibold text-[#2F6B4F] dark:text-[#4A9370]">
                  {row.dimension}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#57606A] dark:text-[#A1A1AA]">
                      {result.schoolA.name}
                    </p>
                    <p className="text-[#1F2328] dark:text-[#ECECEE] leading-relaxed">
                      {row.schoolAPoint}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#57606A] dark:text-[#A1A1AA]">
                      {result.schoolB.name}
                    </p>
                    <p className="text-[#1F2328] dark:text-[#ECECEE] leading-relaxed">
                      {row.schoolBPoint}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Balanced decision fit guidance */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="p-3.5 rounded-lg bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] space-y-1">
              <p className="text-xs font-semibold text-[#1F2328] dark:text-[#ECECEE]">
                When to consider {result.schoolA.name}
              </p>
              <p className="text-[#57606A] dark:text-[#A1A1AA] leading-relaxed">
                {result.bestForSchoolA}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] space-y-1">
              <p className="text-xs font-semibold text-[#1F2328] dark:text-[#ECECEE]">
                When to consider {result.schoolB.name}
              </p>
              <p className="text-[#57606A] dark:text-[#A1A1AA] leading-relaxed">
                {result.bestForSchoolB}
              </p>
            </div>
          </div>

          <p className="text-xs text-[#57606A] dark:text-[#A1A1AA] border-t border-stone-200 dark:border-[#2E2E30] pt-3 leading-relaxed">
            <span className="font-medium text-[#1F2328] dark:text-[#ECECEE]">
              Limitations:{' '}
            </span>
            {result.limitations}
          </p>
        </div>
      )}
    </section>
  );
}
