export function LoadingScreen() {
  return (
    <div
      className="min-h-screen bg-[#FAFAF9] dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] flex flex-col"
      aria-busy="true"
      aria-label="Loading School Explorer"
    >
      <div className="h-16 border-b border-stone-200 dark:border-[#2E2E30] bg-white dark:bg-[#222222] px-6 flex items-center justify-between">
        <div className="h-5 w-36 rounded bg-stone-200 dark:bg-[#2E2E30] animate-pulse" />
        <div className="hidden md:flex items-center gap-6">
          <div className="h-4 w-16 rounded bg-stone-200 dark:bg-[#2E2E30] animate-pulse" />
          <div className="h-4 w-16 rounded bg-stone-200 dark:bg-[#2E2E30] animate-pulse" />
          <div className="h-4 w-16 rounded bg-stone-200 dark:bg-[#2E2E30] animate-pulse" />
        </div>
        <div className="h-8 w-24 rounded bg-stone-200 dark:bg-[#2E2E30] animate-pulse" />
      </div>
      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="h-8 w-64 rounded bg-stone-200 dark:bg-[#2E2E30] animate-pulse" />
        <div className="h-40 w-full rounded-lg border border-stone-200 dark:border-[#2E2E30] bg-white dark:bg-[#222222] animate-pulse" />
      </main>
    </div>
  );
}
