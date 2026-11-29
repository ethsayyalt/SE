import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type {
  SchoolFilterOptions,
  SchoolFilterState,
} from '../../types/app.ts';

interface SchoolFiltersProps {
  filters: SchoolFilterState;
  options: SchoolFilterOptions;
  onChange: (next: SchoolFilterState) => void;
  onReset: () => void;
}

export function countActiveSecondaryFilters(filters: SchoolFilterState): number {
  let count = 0;
  if (filters.schoolType !== 'all') count++;
  if (filters.region) count++;
  if (filters.province) count++;
  if (filters.city) count++;
  if (filters.strand) count++;
  if (filters.program.trim()) count++;
  if (filters.tuitionAvailability !== 'all') count++;
  return count;
}

export function SchoolFilters({
  filters,
  options,
  onChange,
  onReset,
}: SchoolFiltersProps) {
  const [expanded, setExpanded] = useState(false);
  const activeCount = countActiveSecondaryFilters(filters);
  const hasAnyFilter =
    activeCount > 0 ||
    filters.search.trim().length > 0 ||
    filters.educationLevel !== 'all';

  const update = (patch: Partial<SchoolFilterState>) => {
    onChange({ ...filters, ...patch });
  };

  return (
    <div className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <label htmlFor="school-search-input" className="sr-only">
            Search schools by name, region, province, city, or program
          </label>
          <Search
            className="w-4 h-4 text-[#57606A] dark:text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="school-search-input"
            type="search"
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            placeholder="Search by school name, region, province, city, or course..."
            className="w-full min-h-[44px] pl-10 pr-9 py-2 text-sm rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] placeholder:text-[#8B949E] focus:outline-none focus:border-[#2F6B4F] dark:focus:border-[#4A9370]"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => update({ search: '' })}
              aria-label="Clear search query"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center rounded text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Education level filter"
            className="inline-flex items-center p-1 rounded-lg bg-stone-100 dark:bg-[#191919] border border-stone-200/80 dark:border-[#2E2E30]"
          >
            {(
              [
                { id: 'all', label: 'All levels' },
                { id: 'shs', label: 'Senior High' },
                { id: 'college', label: 'College' },
              ] as const
            ).map((opt) => {
              const active = filters.educationLevel === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => update({ educationLevel: opt.id })}
                  aria-pressed={active}
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#2F6B4F] ${
                    active
                      ? 'bg-white dark:bg-[#2A2A2D] text-[#1F2328] dark:text-[#ECECEE] shadow-xs'
                      : 'text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-controls="explore-advanced-filters"
            className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#2F6B4F] ${
              expanded || activeCount > 0
                ? 'border-[#2F6B4F] bg-[#2F6B4F]/10 text-[#2F6B4F] dark:border-[#4A9370] dark:bg-[#4A9370]/15 dark:text-[#4A9370]'
                : 'border-stone-200 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] hover:bg-stone-50 dark:hover:bg-[#2A2A2D]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Filters{activeCount > 0 ? ` (${activeCount})` : ''}
            </span>
          </button>

          {hasAnyFilter && (
            <button
              type="button"
              onClick={onReset}
              className="min-h-[44px] px-3 py-2 text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE] whitespace-nowrap shrink-0"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div
          id="explore-advanced-filters"
          className="pt-4 border-t border-stone-200 dark:border-[#2E2E30] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
        >
          <div>
            <label
              htmlFor="filter-region"
              className="block text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] mb-1.5"
            >
              Region
            </label>
            <select
              id="filter-region"
              value={filters.region}
              onChange={(e) =>
                update({
                  region: e.target.value,
                  province: '',
                  city: '',
                })
              }
              className="w-full min-h-[40px] px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] focus:outline-none focus:border-[#2F6B4F] dark:focus:border-[#4A9370]"
            >
              <option value="">All regions</option>
              {options.regions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-province"
              className="block text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] mb-1.5"
            >
              Province
            </label>
            <select
              id="filter-province"
              value={filters.province}
              onChange={(e) =>
                update({
                  province: e.target.value,
                  city: '',
                })
              }
              className="w-full min-h-[40px] px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] focus:outline-none focus:border-[#2F6B4F] dark:focus:border-[#4A9370]"
            >
              <option value="">All provinces</option>
              {options.provinces.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-city"
              className="block text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] mb-1.5"
            >
              City or Municipality
            </label>
            <select
              id="filter-city"
              value={filters.city}
              onChange={(e) => update({ city: e.target.value })}
              className="w-full min-h-[40px] px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] focus:outline-none focus:border-[#2F6B4F] dark:focus:border-[#4A9370]"
            >
              <option value="">All cities & municipalities</option>
              {options.cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-school-type"
              className="block text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] mb-1.5"
            >
              Classification
            </label>
            <select
              id="filter-school-type"
              value={filters.schoolType}
              onChange={(e) =>
                update({
                  schoolType: e.target.value as SchoolFilterState['schoolType'],
                })
              }
              className="w-full min-h-[40px] px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] focus:outline-none focus:border-[#2F6B4F] dark:focus:border-[#4A9370]"
            >
              <option value="all">Public & Private</option>
              <option value="public">Public institutions</option>
              <option value="private">Private institutions</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-strand"
              className="block text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] mb-1.5"
            >
              SHS Strand
            </label>
            <select
              id="filter-strand"
              value={filters.strand}
              onChange={(e) => update({ strand: e.target.value })}
              className="w-full min-h-[40px] px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] focus:outline-none focus:border-[#2F6B4F] dark:focus:border-[#4A9370]"
            >
              <option value="">All strands</option>
              {options.strands.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-college-program"
              className="block text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] mb-1.5"
            >
              College Course / Field
            </label>
            <input
              id="filter-college-program"
              type="text"
              value={filters.program}
              onChange={(e) => update({ program: e.target.value })}
              placeholder="e.g. Nursing, Computer Science..."
              className="w-full min-h-[40px] px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] placeholder:text-[#8B949E] focus:outline-none focus:border-[#2F6B4F] dark:focus:border-[#4A9370]"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="filter-tuition"
              className="block text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] mb-1.5"
            >
              Tuition Availability
            </label>
            <select
              id="filter-tuition"
              value={filters.tuitionAvailability}
              onChange={(e) =>
                update({
                  tuitionAvailability: e.target
                    .value as SchoolFilterState['tuitionAvailability'],
                })
              }
              className="w-full min-h-[40px] px-3 py-2 text-sm rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] focus:outline-none focus:border-[#2F6B4F] dark:focus:border-[#4A9370]"
            >
              <option value="all">Any tuition record</option>
              <option value="free">Free tuition (RA 10931 / Public)</option>
              <option value="exact">Exact verified tuition only</option>
              <option value="estimated">Estimated tuition ranges</option>
              <option value="has_records">Has tuition information</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
