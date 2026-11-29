import { useState } from 'react';
import { getSchoolMonogram } from '../../utils/schoolFormatters.ts';

interface SchoolAvatarProps {
  name: string;
  imageUrl?: string | null;
  schoolType: string;
  size?: 'sm' | 'lg';
}

export function SchoolAvatar({
  name,
  imageUrl,
  schoolType,
  size = 'sm',
}: SchoolAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const monogram = getSchoolMonogram(name);

  const dimensions =
    size === 'lg' ? 'w-14 h-14 text-base' : 'w-12 h-12 text-sm';

  const paletteClass =
    schoolType === 'public'
      ? 'bg-[#2F6B4F]/10 text-[#2F6B4F] border-[#2F6B4F]/20 dark:bg-[#4A9370]/15 dark:text-[#4A9370] dark:border-[#4A9370]/25'
      : 'bg-stone-100 text-[#1F2328] border-stone-200 dark:bg-[#2A2A2D] dark:text-[#ECECEE] dark:border-[#3A3A3D]';

  if (imageUrl && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={`${name} logo`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${dimensions} rounded-lg object-cover border border-stone-200 dark:border-[#3A3A3D] shrink-0 bg-white dark:bg-[#191919]`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${dimensions} rounded-lg border flex items-center justify-center font-display font-bold tracking-tight shrink-0 select-none ${paletteClass}`}
    >
      {monogram}
    </div>
  );
}
