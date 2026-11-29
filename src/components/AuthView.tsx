import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, GraduationCap, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { ApiError } from '../lib/api.ts';
import {
  formatZodError,
  loginSchema,
  registerSchema,
} from '../utils/validation.ts';

type AuthMode = 'login' | 'register';

export function AuthView() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (mode === 'login') {
      const parsed = loginSchema.safeParse({ username, password });
      if (!parsed.success) {
        setError(formatZodError(parsed.error));
        return;
      }

      setSubmitting(true);
      try {
        await login(parsed.data.username, parsed.data.password);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Unable to sign in right now. Please try again.');
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const parsed = registerSchema.safeParse({
      username,
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      setError(formatZodError(parsed.error));
      return;
    }

    setSubmitting(true);
    try {
      await register(
        parsed.data.username,
        parsed.data.password,
        parsed.data.confirmPassword,
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to create account right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] flex flex-col justify-center px-4 py-10">
      <div className="w-full max-w-md mx-auto">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-[#2F6B4F]/10 dark:bg-[#4A9370]/15 text-[#2F6B4F] dark:text-[#4A9370] mb-4">
            <GraduationCap className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1F2328] dark:text-[#ECECEE]">
            School Explorer
          </h1>
          <p className="mt-2 text-sm text-[#57606A] dark:text-[#A1A1AA]">
            Research Senior High School and College institutions across the Philippines.
          </p>
        </div>

        <section
          aria-label="Authentication"
          className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-6 sm:p-7"
        >
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 p-1 mb-6 bg-stone-100 dark:bg-[#191919] rounded-lg border border-stone-200/70 dark:border-[#2E2E30]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`min-h-[40px] px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F] ${
                mode === 'login'
                  ? 'bg-white dark:bg-[#2A2A2D] text-[#1F2328] dark:text-[#ECECEE] shadow-xs'
                  : 'text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE]'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => switchMode('register')}
              className={`min-h-[40px] px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F] ${
                mode === 'register'
                  ? 'bg-white dark:bg-[#2A2A2D] text-[#1F2328] dark:text-[#ECECEE] shadow-xs'
                  : 'text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE]'
              }`}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="auth-username"
                className="block text-sm font-medium text-[#1F2328] dark:text-[#ECECEE] mb-1.5"
              >
                Username
              </label>
              <input
                id="auth-username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. juan_delacruz"
                className="w-full min-h-[44px] px-3.5 py-2 text-sm rounded-lg border border-stone-300 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] placeholder:text-[#8B949E] focus:outline-none focus:border-[#2F6B4F] dark:focus:border-[#4A9370]"
              />
              {mode === 'register' && (
                <p className="mt-1.5 text-xs text-[#57606A] dark:text-[#A1A1AA]">
                  3–30 characters. Letters, numbers, underscores, dots, or hyphens only. No email required.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-[#1F2328] dark:text-[#ECECEE] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === 'register'
                      ? 'At least 8 characters'
                      : 'Enter your password'
                  }
                  className="w-full min-h-[44px] pl-3.5 pr-11 py-2 text-sm rounded-lg border border-stone-300 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] placeholder:text-[#8B949E] focus:outline-none focus:border-[#2F6B4F] dark:focus:border-[#4A9370]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-md text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE] focus-visible:outline-2 focus-visible:outline-[#2F6B4F]"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-sm font-medium text-[#1F2328] dark:text-[#ECECEE] mb-1.5"
                >
                  Confirm password
                </label>
                <input
                  id="auth-confirm-password"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm rounded-lg border border-stone-300 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] text-[#1F2328] dark:text-[#ECECEE] placeholder:text-[#8B949E] focus:outline-none focus:border-[#2F6B4F] dark:focus:border-[#4A9370]"
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-sm text-red-700 dark:text-red-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#2F6B4F] hover:bg-[#25553E] dark:bg-[#4A9370] dark:hover:bg-[#3D7F5F] text-white text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F]"
            >
              {submitting
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                  ? 'Sign in'
                  : 'Create account'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-stone-200 dark:border-[#2E2E30] flex items-start gap-2.5 text-xs text-[#57606A] dark:text-[#A1A1AA] leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2F6B4F] dark:text-[#4A9370]" aria-hidden="true" />
            <p>
              Accounts use username and password only without collecting an email address. Automated password recovery is not available in this initial release—please store your credentials securely.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
