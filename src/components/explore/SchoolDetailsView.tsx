import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import type { SchoolDetail } from '../../types/app.ts';
import {
  formatEducationLevel,
  formatFeeTypeLabel,
  formatPesoAmount,
  formatSchoolType,
  formatSourceTypeLabel,
  sanitizeExternalUrl,
} from '../../utils/schoolFormatters.ts';
import { SchoolAvatar } from './SchoolAvatar.tsx';

interface SchoolDetailsViewProps {
  school: SchoolDetail;
  onBack: () => void;
  onToggleSave: (schoolId: number, currentlySaved: boolean) => void;
  saving: boolean;
  backLabel?: string;
}

export function SchoolDetailsView({
  school,
  onBack,
  onToggleSave,
  saving,
  backLabel = 'Back to Explore',
}: SchoolDetailsViewProps) {
  const shsPrograms = school.programs.filter((p) => p.educationLevel === 'shs');
  const collegePrograms = school.programs.filter(
    (p) => p.educationLevel === 'college',
  );
  const safeWebsite = sanitizeExternalUrl(school.website);

  const socialEntries = Object.entries(school.socialLinks || {})
    .map(([platform, url]) => ({
      platform,
      url: sanitizeExternalUrl(url),
    }))
    .filter((item): item is { platform: string; url: string } =>
      Boolean(item.url),
    );

  return (
    <article aria-labelledby="school-detail-title" className="space-y-8">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 -ml-3 rounded-lg text-sm font-medium text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE] hover:bg-stone-100 dark:hover:bg-[#222222] transition-colors focus-visible:outline-2 focus-visible:outline-[#2F6B4F]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </button>
      </div>

      {/* Overview */}
      <section className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <SchoolAvatar
              name={school.name}
              imageUrl={school.imageUrl}
              schoolType={school.schoolType}
              size="lg"
            />
            <div className="min-w-0 space-y-1.5">
              <h1
                id="school-detail-title"
                className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1F2328] dark:text-[#ECECEE]"
              >
                {school.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[#57606A] dark:text-[#A1A1AA]">
                <span>{formatSchoolType(school.schoolType)} institution</span>
                <span aria-hidden="true">·</span>
                <span>{formatEducationLevel(school.educationLevel)}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {school.city}, {school.province}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(school.id, school.isSaved)}
              disabled={saving}
              aria-pressed={school.isSaved}
              className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F] ${
                school.isSaved
                  ? 'border-[#2F6B4F] bg-[#2F6B4F]/10 text-[#2F6B4F] dark:border-[#4A9370] dark:bg-[#4A9370]/15 dark:text-[#4A9370]'
                  : 'border-stone-200 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] hover:bg-stone-50 dark:hover:bg-[#2A2A2D]'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${school.isSaved ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{school.isSaved ? 'Saved to Notes' : 'Save school'}</span>
            </button>

            {safeWebsite && (
              <a
                href={safeWebsite}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#2F6B4F] hover:bg-[#25553E] dark:bg-[#4A9370] dark:hover:bg-[#3D7F5F] text-white text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F]"
              >
                <span>Visit Official Website</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {school.campusImageUrl && (
          <img
            src={school.campusImageUrl}
            alt={`${school.name} campus`}
            referrerPolicy="no-referrer"
            className="w-full max-h-72 object-cover rounded-lg border border-stone-200 dark:border-[#2E2E30]"
          />
        )}

        <p className="text-sm sm:text-base text-[#1F2328] dark:text-[#ECECEE] leading-relaxed max-w-3xl">
          {school.description}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 columns: Academics & Tuition */}
        <div className="lg:col-span-2 space-y-6">
          {/* Academic Offerings */}
          <section
            aria-labelledby="academics-heading"
            className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-6 space-y-5"
          >
            <h2
              id="academics-heading"
              className="font-display text-lg font-semibold text-[#1F2328] dark:text-[#ECECEE]"
            >
              Academic Offerings
            </h2>

            {shsPrograms.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-sm font-medium text-[#57606A] dark:text-[#A1A1AA]">
                  Senior High School Strands
                </h3>
                <ul className="divide-y divide-stone-100 dark:divide-[#2A2A2D] border border-stone-200 dark:border-[#2E2E30] rounded-lg">
                  {shsPrograms.map((prog) => (
                    <li
                      key={prog.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="text-[#1F2328] dark:text-[#ECECEE]">
                        {prog.programName}
                      </span>
                      <span className="text-xs text-[#57606A] dark:text-[#A1A1AA] whitespace-nowrap">
                        {prog.programType}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {collegePrograms.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-sm font-medium text-[#57606A] dark:text-[#A1A1AA]">
                  College Degree Programs
                </h3>
                <ul className="divide-y divide-stone-100 dark:divide-[#2A2A2D] border border-stone-200 dark:border-[#2E2E30] rounded-lg">
                  {collegePrograms.map((prog) => (
                    <li
                      key={prog.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="text-[#1F2328] dark:text-[#ECECEE]">
                        {prog.programName}
                      </span>
                      <span className="text-xs text-[#57606A] dark:text-[#A1A1AA] whitespace-nowrap">
                        {prog.programType}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {school.programs.length === 0 && (
              <p className="text-sm text-[#57606A] dark:text-[#A1A1AA]">
                No specific strands or degree programs are listed yet. Check the official website for the latest offerings.
              </p>
            )}
          </section>

          {/* Tuition Information */}
          <section
            aria-labelledby="tuition-heading"
            className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-6 space-y-4"
          >
            <div className="space-y-1">
              <h2
                id="tuition-heading"
                className="font-display text-lg font-semibold text-[#1F2328] dark:text-[#ECECEE]"
              >
                Tuition Information
              </h2>
              <p className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
                Exact figures are distinguished from estimated annual ranges. Always verify current fees directly with the institution.
              </p>
            </div>

            {school.fees.length > 0 ? (
              <div className="space-y-4">
                {school.fees.map((fee) => {
                  const safeFeeSource = sanitizeExternalUrl(fee.sourceUrl);
                  const verifiedDate = new Date(
                    fee.verifiedAt,
                  ).toLocaleDateString('en-PH', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  });

                  let amountDisplay = 'Refer to official source';
                  if (fee.amountMin !== null && fee.amountMax !== null) {
                    if (fee.amountMin === fee.amountMax) {
                      amountDisplay = formatPesoAmount(fee.amountMin);
                    } else {
                      amountDisplay = `${formatPesoAmount(fee.amountMin)} – ${formatPesoAmount(fee.amountMax)}`;
                    }
                  } else if (fee.amountMin !== null) {
                    amountDisplay = `From ${formatPesoAmount(fee.amountMin)}`;
                  } else if (fee.amountMax !== null) {
                    amountDisplay = `Up to ${formatPesoAmount(fee.amountMax)}`;
                  }

                  return (
                    <div
                      key={fee.id}
                      className="p-4 rounded-lg border border-stone-200 dark:border-[#2E2E30] bg-[#FAFAF9] dark:bg-[#191919] space-y-2.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="space-y-0.5">
                          <p className="text-sm font-medium text-[#1F2328] dark:text-[#ECECEE]">
                            {formatFeeTypeLabel(fee.feeType)}
                          </p>
                          <p className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
                            {fee.isExact
                              ? 'Verified exact figure'
                              : 'Estimated range — subject to unit load & program'}
                          </p>
                        </div>
                        <p className="font-mono text-base font-semibold text-[#1F2328] dark:text-[#ECECEE]">
                          {!fee.isExact && 'Est. '}
                          {amountDisplay}
                        </p>
                      </div>

                      {fee.scholarshipInfo && (
                        <p className="text-xs text-[#57606A] dark:text-[#A1A1AA] leading-relaxed">
                          <span className="font-medium text-[#1F2328] dark:text-[#ECECEE]">
                            Scholarships & subsidies:{' '}
                          </span>
                          {fee.scholarshipInfo}
                        </p>
                      )}

                      <div className="pt-2 border-t border-stone-200/80 dark:border-[#2E2E30] flex flex-wrap items-center justify-between gap-2 text-xs text-[#57606A] dark:text-[#A1A1AA]">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span>{fee.academicYear}</span>
                          <span aria-hidden="true">·</span>
                          <span>Last checked {verifiedDate}</span>
                          {fee.sourceType && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{formatSourceTypeLabel(fee.sourceType)}</span>
                            </>
                          )}
                        </div>

                        {safeFeeSource && (
                          <a
                            href={safeFeeSource}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="inline-flex items-center gap-1 text-[#2F6B4F] dark:text-[#4A9370] hover:underline"
                          >
                            <span>View source</span>
                            <ExternalLink
                              className="w-3 h-3"
                              aria-hidden="true"
                            />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-[#57606A] dark:text-[#A1A1AA]">
                No tuition records are currently available for this institution.
              </p>
            )}
          </section>
        </div>

        {/* Right column: Location & Contact */}
        <div className="space-y-6">
          <section
            aria-labelledby="location-heading"
            className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <MapPin
                className="w-4 h-4 text-[#2F6B4F] dark:text-[#4A9370]"
                aria-hidden="true"
              />
              <h2
                id="location-heading"
                className="font-display text-base font-semibold text-[#1F2328] dark:text-[#ECECEE]"
              >
                Location
              </h2>
            </div>

            <dl className="space-y-2.5 text-sm">
              <div>
                <dt className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
                  Address
                </dt>
                <dd className="text-[#1F2328] dark:text-[#ECECEE]">
                  {school.address}
                </dd>
              </div>
              {school.barangay && (
                <div>
                  <dt className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
                    Barangay
                  </dt>
                  <dd className="text-[#1F2328] dark:text-[#ECECEE]">
                    {school.barangay}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
                  City / Municipality
                </dt>
                <dd className="text-[#1F2328] dark:text-[#ECECEE]">
                  {school.city}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
                  Province
                </dt>
                <dd className="text-[#1F2328] dark:text-[#ECECEE]">
                  {school.province}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
                  Region
                </dt>
                <dd className="text-[#1F2328] dark:text-[#ECECEE]">
                  {school.region}
                </dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="contact-heading"
            className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-6 space-y-4"
          >
            <h2
              id="contact-heading"
              className="font-display text-base font-semibold text-[#1F2328] dark:text-[#ECECEE]"
            >
              Contact
            </h2>

            <div className="space-y-3 text-sm">
              {safeWebsite && (
                <div className="flex items-start gap-2.5">
                  <Globe
                    className="w-4 h-4 mt-0.5 text-[#57606A] dark:text-[#A1A1AA] shrink-0"
                    aria-hidden="true"
                  />
                  <a
                    href={safeWebsite}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="text-[#2F6B4F] dark:text-[#4A9370] hover:underline break-all"
                  >
                    {safeWebsite}
                  </a>
                </div>
              )}

              {school.contactNumber && (
                <div className="flex items-start gap-2.5">
                  <Phone
                    className="w-4 h-4 mt-0.5 text-[#57606A] dark:text-[#A1A1AA] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[#1F2328] dark:text-[#ECECEE]">
                    {school.contactNumber}
                  </span>
                </div>
              )}

              {school.contactEmail && (
                <div className="flex items-start gap-2.5">
                  <Mail
                    className="w-4 h-4 mt-0.5 text-[#57606A] dark:text-[#A1A1AA] shrink-0"
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${school.contactEmail}`}
                    className="text-[#1F2328] dark:text-[#ECECEE] hover:underline break-all"
                  >
                    {school.contactEmail}
                  </a>
                </div>
              )}

              {socialEntries.length > 0 && (
                <div className="pt-2 border-t border-stone-100 dark:border-[#2A2A2D] space-y-1.5">
                  <p className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
                    Verified Official Channels
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {socialEntries.map((item) => (
                      <a
                        key={item.platform}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="inline-flex items-center gap-1 text-xs font-medium capitalize text-[#2F6B4F] dark:text-[#4A9370] hover:underline"
                      >
                        <span>{item.platform}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}
