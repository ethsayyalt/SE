import { useEffect, useRef, useState } from 'react';
import { Check, Info, LogOut, Moon, Sun, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { ApiError } from '../lib/api.ts';
import type { ThemeMode } from '../types/app.ts';

export function SettingsView() {
  const { user, theme, setTheme, logout } = useAuth();
  const [savingTheme, setSavingTheme] = useState(false);
  const [themeError, setThemeError] = useState<string | null>(null);
  const [themeSaved, setThemeSaved] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const savedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  const handleThemeChange = async (nextTheme: ThemeMode) => {
    if (nextTheme === theme || savingTheme) return;
    setThemeError(null);
    setThemeSaved(false);
    setSavingTheme(true);
    try {
      await setTheme(nextTheme);
      setThemeSaved(true);
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
      savedTimerRef.current = window.setTimeout(() => {
        setThemeSaved(false);
      }, 3000);
    } catch (err) {
      setThemeError(
        err instanceof ApiError
          ? err.message
          : 'Unable to save theme preference. Please try again.',
      );
    } finally {
      setSavingTheme(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <section aria-labelledby="settings-heading" className="space-y-8 max-w-2xl">
      <div className="space-y-2">
        <h1
          id="settings-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2328] dark:text-[#ECECEE]"
        >
          Settings
        </h1>
        <p className="text-sm sm:text-base text-[#57606A] dark:text-[#A1A1AA]">
          Manage your display preferences and account session.
        </p>
      </div>

      <div className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#1F2328] dark:text-[#ECECEE]">
              Appearance
            </h2>
            <p className="text-sm text-[#57606A] dark:text-[#A1A1AA]">
              Choose light or dark mode. Your preference is saved to your database account across sessions.
            </p>
          </div>

          {savingTheme && (
            <span className="text-xs text-[#57606A] dark:text-[#A1A1AA] shrink-0">
              Saving...
            </span>
          )}
          {!savingTheme && themeSaved && (
            <span
              role="status"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2F6B4F] dark:text-[#4A9370] shrink-0"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Saved</span>
            </span>
          )}
        </div>

        <div
          role="group"
          aria-label="Theme mode"
          className="grid grid-cols-2 gap-3 pt-1"
        >
          <button
            type="button"
            onClick={() => handleThemeChange('light')}
            disabled={savingTheme}
            aria-pressed={theme === 'light'}
            className={`min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F] ${
              theme === 'light'
                ? 'border-[#2F6B4F] bg-[#2F6B4F]/10 text-[#2F6B4F] dark:border-[#4A9370] dark:bg-[#4A9370]/15 dark:text-[#4A9370]'
                : 'border-stone-200 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE]'
            }`}
          >
            <Sun className="w-4 h-4" aria-hidden="true" />
            <span>Light mode</span>
          </button>

          <button
            type="button"
            onClick={() => handleThemeChange('dark')}
            disabled={savingTheme}
            aria-pressed={theme === 'dark'}
            className={`min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F] ${
              theme === 'dark'
                ? 'border-[#2F6B4F] bg-[#2F6B4F]/10 text-[#2F6B4F] dark:border-[#4A9370] dark:bg-[#4A9370]/15 dark:text-[#4A9370]'
                : 'border-stone-200 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE]'
            }`}
          >
            <Moon className="w-4 h-4" aria-hidden="true" />
            <span>Dark mode</span>
          </button>
        </div>

        {themeError && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {themeError}
          </p>
        )}
      </div>

      <div className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[#1F2328] dark:text-[#ECECEE]">
            Account
          </h2>
          <p className="text-sm text-[#57606A] dark:text-[#A1A1AA]">
            Signed-in account details and session controls.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 py-3 border-y border-stone-200 dark:border-[#2E2E30]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-stone-100 dark:bg-[#191919] border border-stone-200 dark:border-[#3A3A3D] flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-[#57606A] dark:text-[#A1A1AA]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
                Username
              </p>
              <p className="text-sm font-medium text-[#1F2328] dark:text-[#ECECEE] truncate">
                {user?.username}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] hover:bg-stone-50 dark:hover:bg-[#2A2A2D] text-sm font-medium text-[#1F2328] dark:text-[#ECECEE] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
          </button>
        </div>

        <div className="flex items-start gap-2.5 text-xs text-[#57606A] dark:text-[#A1A1AA] leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2F6B4F] dark:text-[#4A9370]" aria-hidden="true" />
          <p>
            Password recovery is not available without an email address in this initial release. Secure server-side account deletion with password confirmation will be added in the Settings milestone.
          </p>
        </div>
      </div>
    </section>
  );
}
