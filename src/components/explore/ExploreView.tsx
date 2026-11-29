import { useCallback, useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { api, ApiError } from '../../lib/api.ts';
import type {
  SchoolDetail,
  SchoolFilterOptions,
  SchoolFilterState,
  SchoolSummary,
} from '../../types/app.ts';
import { SchoolCard } from './SchoolCard.tsx';
import { SchoolDetailsView } from './SchoolDetailsView.tsx';
import { SchoolFilters } from './SchoolFilters.tsx';

const DEFAULT_FILTERS: SchoolFilterState = {
  search: '',
  educationLevel: 'all',
  schoolType: 'all',
  region: '',
  province: '',
  city: '',
  strand: '',
  program: '',
  tuitionAvailability: 'all',
};

const EMPTY_OPTIONS: SchoolFilterOptions = {
  regions: [],
  provinces: [],
  cities: [],
  strands: [],
  collegeFields: [],
};

export function ExploreView() {
  const [filters, setFilters] = useState<SchoolFilterState>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [debouncedProgram, setDebouncedProgram] = useState('');

  const [schools, setSchools] = useState<SchoolSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [options, setOptions] = useState<SchoolFilterOptions>(EMPTY_OPTIONS);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [selectedSchoolId, setSelectedSchoolId] = useState<number | null>(null);
  const [selectedSchool, setSelectedSchool] = useState<SchoolDetail | null>(
    null,
  );
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search);
      setDebouncedProgram(filters.program);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [filters.search, filters.program]);

  const fetchSchools = useCallback(
    async (signal?: AbortSignal) => {
      setLoadingList(true);
      setListError(null);
      try {
        const res = await api.getSchools(
          {
            ...filters,
            search: debouncedSearch,
            program: debouncedProgram,
          },
          signal,
        );
        setSchools(res.schools);
        setTotal(res.total);
        setOptions(res.filterOptions);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setListError(
          err instanceof ApiError
            ? err.message
            : 'Unable to load schools right now.',
        );
      } finally {
        setLoadingList(false);
      }
    },
    [
      debouncedSearch,
      debouncedProgram,
      filters.educationLevel,
      filters.schoolType,
      filters.region,
      filters.province,
      filters.city,
      filters.strand,
      filters.tuitionAvailability,
    ],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchSchools(controller.signal);
    return () => controller.abort();
  }, [fetchSchools]);

  useEffect(() => {
    if (selectedSchoolId === null) {
      setSelectedSchool(null);
      setDetailError(null);
      return;
    }

    const controller = new AbortController();
    setLoadingDetail(true);
    setDetailError(null);

    api
      .getSchoolDetail(selectedSchoolId, controller.signal)
      .then((res) => {
        setSelectedSchool(res.school);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setDetailError(
          err instanceof ApiError
            ? err.message
            : 'Unable to load school details right now.',
        );
      })
      .finally(() => {
        setLoadingDetail(false);
      });

    return () => controller.abort();
  }, [selectedSchoolId]);

  const handleToggleSave = async (schoolId: number, currentlySaved: boolean) => {
    if (savingId !== null) return;
    setSaveError(null);
    setSavingId(schoolId);
    try {
      if (currentlySaved) {
        await api.unsaveSchool(schoolId);
      } else {
        await api.saveSchool(schoolId);
      }
      const nextSaved = !currentlySaved;
      setSchools((prev) =>
        prev.map((item) =>
          item.id === schoolId ? { ...item, isSaved: nextSaved } : item,
        ),
      );
      setSelectedSchool((prev) =>
        prev && prev.id === schoolId ? { ...prev, isSaved: nextSaved } : prev,
      );
    } catch (err) {
      setSaveError(
        err instanceof ApiError
          ? err.message
          : 'Unable to update saved schools right now.',
      );
    } finally {
      setSavingId(null);
    }
  };

  if (selectedSchoolId !== null) {
    if (loadingDetail) {
      return (
        <section aria-busy="true" className="space-y-6">
          <div className="h-9 w-36 rounded-lg bg-stone-200 dark:bg-[#2E2E30] animate-pulse" />
          <div className="h-48 rounded-xl border border-stone-200 dark:border-[#2E2E30] bg-white dark:bg-[#222222] animate-pulse" />
          <div className="h-64 rounded-xl border border-stone-200 dark:border-[#2E2E30] bg-white dark:bg-[#222222] animate-pulse" />
        </section>
      );
    }

    if (detailError || !selectedSchool) {
      return (
        <section className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-6 space-y-4">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {detailError || 'School details could not be loaded.'}
          </p>
          <button
            type="button"
            onClick={() => setSelectedSchoolId(null)}
            className="min-h-[40px] px-4 py-2 rounded-lg border border-stone-200 dark:border-[#3A3A3D] text-sm font-medium text-[#1F2328] dark:text-[#ECECEE]"
          >
            Back to Explore
          </button>
        </section>
      );
    }

    return (
      <div className="space-y-4">
        {saveError && (
          <p
            role="alert"
            className="px-4 py-2.5 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-sm text-red-700 dark:text-red-300"
          >
            {saveError}
          </p>
        )}
        <SchoolDetailsView
          school={selectedSchool}
          onBack={() => setSelectedSchoolId(null)}
          onToggleSave={handleToggleSave}
          saving={savingId === selectedSchool.id}
        />
      </div>
    );
  }

  return (
    <section aria-labelledby="explore-heading" className="space-y-6">
      <div className="space-y-1.5 max-w-2xl">
        <h1
          id="explore-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2328] dark:text-[#ECECEE]"
        >
          Explore Schools
        </h1>
        <p className="text-sm sm:text-base text-[#57606A] dark:text-[#A1A1AA]">
          Search Senior High School strands and College degree programs across the Philippines.
        </p>
      </div>

      <SchoolFilters
        filters={filters}
        options={options}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      {saveError && (
        <div
          role="alert"
          className="px-4 py-2.5 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-sm text-red-700 dark:text-red-300"
        >
          {saveError}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-[#57606A] dark:text-[#A1A1AA]">
        <p className="font-mono">
          {loadingList
            ? 'Loading institutions...'
            : `${total} ${total === 1 ? 'institution' : 'institutions'} found`}
        </p>
      </div>

      {loadingList ? (
        <div
          aria-busy="true"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-40 rounded-xl border border-stone-200 dark:border-[#2E2E30] bg-white dark:bg-[#222222] animate-pulse"
            />
          ))}
        </div>
      ) : listError ? (
        <div className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-6 space-y-3">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {listError}
          </p>
          <button
            type="button"
            onClick={() => fetchSchools()}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-[#2F6B4F] hover:bg-[#25553E] dark:bg-[#4A9370] text-white text-sm font-medium"
          >
            Try again
          </button>
        </div>
      ) : schools.length === 0 ? (
        <div className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-8 text-center space-y-3">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-stone-100 dark:bg-[#191919] text-[#57606A] dark:text-[#A1A1AA]">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-base font-semibold text-[#1F2328] dark:text-[#ECECEE]">
            No matching institutions found
          </h2>
          <p className="text-sm text-[#57606A] dark:text-[#A1A1AA] max-w-md mx-auto">
            Try clearing one or more filters or broadening your search query.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="min-h-[40px] px-4 py-2 rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] hover:bg-stone-50 dark:hover:bg-[#2A2A2D] text-sm font-medium text-[#1F2328] dark:text-[#ECECEE]"
            >
              Reset all filters
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schools.map((school) => (
            <SchoolCard
              key={school.id}
              school={school}
              onSelect={setSelectedSchoolId}
              onToggleSave={handleToggleSave}
              saving={savingId === school.id}
            />
          ))}
        </div>
      )}
    </section>
  );
}
