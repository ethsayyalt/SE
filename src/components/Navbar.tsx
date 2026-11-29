import { BookMarked, Compass, LogOut, Settings } from 'lucide-react';
import type { ActiveTab } from '../types/app.ts';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  username: string;
  onLogout: () => Promise<void>;
  loggingOut: boolean;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: typeof Compass }[] = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'notes', label: 'Notes', icon: BookMarked },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Navbar({
  activeTab,
  onSelectTab,
  username,
  onLogout,
  loggingOut,
}: NavbarProps) {
  return (
    <>
      <header className="md:sticky md:top-0 z-30 border-b border-stone-200 dark:border-[#2E2E30] bg-white/95 dark:bg-[#222222]/95 backdrop-blur-xs">
        <div className="max-w-6xl mx-auto h-14 sm:h-16 px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onSelectTab('explore')}
            className="font-display text-base sm:text-lg font-bold tracking-tight text-[#1F2328] dark:text-[#ECECEE] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2F6B4F] rounded"
          >
            School Explorer
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2F6B4F] rounded ${
                    isActive
                      ? 'text-[#1F2328] dark:text-[#ECECEE] underline decoration-2 decoration-[#2F6B4F] dark:decoration-[#4A9370] underline-offset-8'
                      : 'text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-sm text-[#57606A] dark:text-[#A1A1AA] max-w-[140px] truncate">
              {username}
            </span>
            <button
              type="button"
              onClick={onLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] hover:bg-stone-50 dark:hover:bg-[#2A2A2D] text-xs font-medium text-[#1F2328] dark:text-[#ECECEE] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F]"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{loggingOut ? 'Signing out...' : 'Log out'}</span>
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 border-t border-stone-200 dark:border-[#2E2E30] bg-white/95 dark:bg-[#222222]/95 backdrop-blur-xs grid grid-cols-3"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2F6B4F] ${
                isActive
                  ? 'text-[#2F6B4F] dark:text-[#4A9370]'
                  : 'text-[#57606A] dark:text-[#A1A1AA]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
