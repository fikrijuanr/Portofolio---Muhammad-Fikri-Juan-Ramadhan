import React, { useEffect, useState } from 'react';
import { Lock, Eye, EyeOff, ShieldCheck, X, KeyRound, Cloud } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { ADMIN_EMAIL } from '../lib/firebase';

type AuthMode = 'loading' | 'setup-required' | 'vercel-env-required' | 'env' | 'claimed';

export const AdminGateModal: React.FC = () => {
  const {
    isAuthModalOpen,
    authPromptReason,
    closeAuthGate,
    completePasswordGate,
    finishCloudAuthStep,
    hasPasswordSession,
    isCloudAdmin,
    signInWithGoogleAdmin,
  } = usePortfolio();

  const [mode, setMode] = useState<AuthMode>('loading');
  const [step, setStep] = useState<'password' | 'cloud'>('password');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthModalOpen) return;

    let cancelled = false;
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setError('');

    if (hasPasswordSession && !isCloudAdmin) {
      setStep('cloud');
      setMode('env');
      return;
    }

    setStep('password');
    setMode('loading');

    fetch('/api/auth/status')
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to check auth status');
        return res.json() as Promise<{
          hasPassword: boolean;
          mode: 'env' | 'claimed' | 'setup-required' | 'vercel-env-required';
        }>;
      })
      .then((data) => {
        if (!cancelled) {
          setMode(data.mode);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMode('env');
          setError('Unable to reach authentication service. Please try again.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthModalOpen, hasPasswordSession, isCloudAdmin]);

  useEffect(() => {
    if (!isAuthModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthGate();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuthModalOpen, closeAuthGate]);

  if (!isAuthModalOpen) return null;

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setError(data.error || 'Failed to set admin password.');
        if (res.status === 403) {
          setMode('claimed');
        }
        return;
      }
      const fullyUnlocked = completePasswordGate(data.token);
      if (!fullyUnlocked) {
        setStep('cloud');
      }
    } catch {
      setError('Network error while setting up password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!password) {
      setError('Please enter your admin password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setError(data.error || 'Incorrect password.');
        return;
      }
      const fullyUnlocked = completePasswordGate(data.token);
      if (!fullyUnlocked) {
        setStep('cloud');
      }
    } catch {
      setError('Network error while verifying password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleVerify = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signInWithGoogleAdmin();
      finishCloudAuthStep();
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : String(err);
      if (rawMessage.includes('auth/unauthorized-domain')) {
        const host = window.location.hostname;
        setError(
          `Domain "${host}" is not yet authorized for Google Sign-In. Add "${host}" in Firebase Console -> Authentication -> Settings -> Authorized domains.`
        );
      } else if (rawMessage.includes('auth/popup-closed-by-user')) {
        setError('Google sign-in popup was closed. Please try again.');
      } else {
        setError(rawMessage || 'Google sign-in failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isSetup = step === 'password' && mode === 'setup-required';

  return (
    <div
      className="fixed inset-0 z-70 flex items-center justify-center p-4 sm:p-6 bg-black/82 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-gate-title"
      onClick={closeAuthGate}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#11151C] border border-white/[0.12] p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#171C25] border border-[#8B9CFF]/35 flex items-center justify-center text-[#8B9CFF] shrink-0">
              {step === 'cloud' ? (
                <Cloud className="w-4 h-4 text-[#53D6BB]" />
              ) : isSetup ? (
                <KeyRound className="w-4 h-4" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
            </div>
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#53D6BB]">
                {step === 'cloud'
                  ? 'Cloud Sync Verification'
                  : isSetup
                  ? 'First-Run Admin Setup'
                  : 'Password Gate'}
              </span>
              <h3
                id="admin-gate-title"
                className="font-display text-lg font-bold text-[#F1F3F6]"
              >
                {step === 'cloud'
                  ? 'Connect Owner Account'
                  : isSetup
                  ? 'Set Admin Password'
                  : 'Unlock Customization'}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={closeAuthGate}
            aria-label="Close password gate"
            className="w-9 h-9 rounded-lg bg-[#171C25] border border-white/10 flex items-center justify-center text-[#9AA4B2] hover:text-[#F1F3F6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 'cloud' ? (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-[#9AA4B2] leading-relaxed">
              Password verified. Sign in with your owner Google account (<span className="text-[#F1F3F6] font-medium">{ADMIN_EMAIL}</span>) so every edit and uploaded photo saves permanently to the cloud database for all visitors.
            </p>

            {error && (
              <p
                className="text-xs text-red-400 bg-red-500/10 border border-red-400/25 rounded-lg px-3 py-2 leading-relaxed"
                role="alert"
              >
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={closeAuthGate}
                className="px-4 py-2.5 rounded-lg bg-[#171C25] border border-white/10 text-xs font-medium text-[#9AA4B2] hover:text-[#F1F3F6] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleGoogleVerify()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#53D6BB] text-[#090B0F] text-xs font-semibold hover:bg-[#6BE0C8] disabled:opacity-60 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{submitting ? 'Signing in...' : 'Continue with Google'}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="text-xs sm:text-sm text-[#9AA4B2] leading-relaxed mb-5">
              {isSetup
                ? 'No admin password is configured yet. Create a password now to protect portfolio editing and photo replacement.'
                : authPromptReason}
            </p>

            {mode === 'loading' ? (
              <div className="py-8 text-center font-mono-tech text-xs text-[#9AA4B2]">
                Verifying security status...
              </div>
            ) : mode === 'vercel-env-required' ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#090B0F] border border-amber-400/30 text-xs sm:text-sm text-[#F1F3F6]/90 leading-relaxed space-y-2">
                  <p className="font-semibold text-amber-300">
                    Admin password not configured on Vercel
                  </p>
                  <p className="text-[#9AA4B2]">
                    Add <code className="font-mono-tech text-[#F1F3F6]">ADMIN_PASSWORD</code> in your{' '}
                    <strong className="text-[#F1F3F6]">Vercel Project Settings &rarr; Environment Variables</strong>{' '}
                    and redeploy to enable password unlocking.
                  </p>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={closeAuthGate}
                    className="px-4 py-2.5 rounded-lg bg-[#171C25] border border-white/10 text-xs font-medium text-[#F1F3F6] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : isSetup ? (
              <form onSubmit={handleSetupSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-setup-password"
                    className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5"
                  >
                    New Admin Password (min. 6 characters)
                  </label>
                  <div className="relative">
                    <input
                      id="admin-setup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoFocus
                      required
                      minLength={6}
                      maxLength={128}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter new password..."
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#9AA4B2] hover:text-[#F1F3F6] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-setup-confirm"
                    className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-setup-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    maxLength={128}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                  />
                </div>

                {error && (
                  <p
                    className="text-xs text-red-400 bg-red-500/10 border border-red-400/25 rounded-lg px-3 py-2"
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                <p className="text-[11px] text-[#9AA4B2]/80 leading-relaxed">
                  For permanent protection across deployments, also set <code className="font-mono-tech text-[#F1F3F6]">ADMIN_PASSWORD</code> in Settings &rarr; Secrets.
                </p>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={closeAuthGate}
                    className="px-4 py-2.5 rounded-lg bg-[#171C25] border border-white/10 text-xs font-medium text-[#9AA4B2] hover:text-[#F1F3F6] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#53D6BB] text-[#090B0F] text-xs font-semibold hover:bg-[#6BE0C8] disabled:opacity-60 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{submitting ? 'Saving...' : 'Set Password & Continue'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-login-password"
                    className="block font-mono-tech text-xs text-[#9AA4B2] mb-1.5"
                  >
                    Admin Password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoFocus
                      required
                      maxLength={128}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter admin password..."
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-lg bg-[#090B0F] border border-white/12 text-sm text-[#F1F3F6] focus:outline-none focus:border-[#8B9CFF]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#9AA4B2] hover:text-[#F1F3F6] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p
                    className="text-xs text-red-400 bg-red-500/10 border border-red-400/25 rounded-lg px-3 py-2"
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={closeAuthGate}
                    className="px-4 py-2.5 rounded-lg bg-[#171C25] border border-white/10 text-xs font-medium text-[#9AA4B2] hover:text-[#F1F3F6] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#8B9CFF] text-[#090B0F] text-xs font-semibold hover:bg-[#9FADFF] disabled:opacity-60 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Verifying...' : 'Unlock'}</span>
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};
