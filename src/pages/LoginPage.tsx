import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Shield,
  Smartphone,
  UserPlus,
  Users,
} from 'lucide-react';
import { useEvent } from '../context/EventContext';
import type { UserRole } from '../types';

type AuthMode = 'signin' | 'signup' | 'forgot' | 'recovery';

export const LoginPage: React.FC = () => {
  const {
    activeEvent,
    isLiveSupabase,
    session,
    passwordRecoveryMode,
    clearPasswordRecoveryMode,
    loginWithEmail,
    createUserPassword,
    sendPasswordReset,
    updateUserPassword,
    sendMagicLink,
    showToast,
  } = useEvent();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>(() => (passwordRecoveryMode ? 'recovery' : 'signin'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [alreadyExistsHint, setAlreadyExistsHint] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (passwordRecoveryMode) {
      setMode('recovery');
      setErrorMsg('');
      setSuccessMsg('');
      setPassword('');
      setConfirmPassword('');
    }
  }, [passwordRecoveryMode]);

  const redirectByRole = (role: UserRole) => {
    if (role === 'control') navigate('/control');
    else if (role === 'regular') navigate('/dashboard');
    else navigate('/gate');
  };

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg('');
    setAlreadyExistsHint(false);
    setSuccessMsg('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const res = await loginWithEmail(email, password || undefined);
      if (!res.ok || !res.role) {
        setErrorMsg(res.error || 'Unable to sign in.');
        return;
      }
      showToast('Signed in successfully!', 'success');
      redirectByRole(res.role);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setAlreadyExistsHint(false);
    setSuccessMsg('');

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter both fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createUserPassword(email, password);
      if (!res.ok) {
        setErrorMsg(res.error || 'Could not create password.');
        if (res.alreadyExists) setAlreadyExistsHint(true);
        return;
      }
      if (res.signedIn && res.role) {
        showToast(res.message || 'Password created & signed in!', 'success');
        redirectByRole(res.role);
        return;
      }
      setSuccessMsg(
        res.message ||
          `Password created! Check your inbox (${email}) to confirm your account, then sign in.`
      );
      setPassword('');
      setConfirmPassword('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const res = await sendPasswordReset(email);
      if (!res.ok) {
        setErrorMsg(res.error || 'Could not send password reset link.');
        return;
      }
      if (res.localRecovery) {
        setMode('recovery');
        setSuccessMsg(res.message || 'Set your new password below.');
        return;
      }
      setSuccessMsg(
        res.message ||
          `Password reset link sent to ${email}. Click the link in your email to set a new password.`
      );
      showToast('Password reset link sent!', 'success');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateRecoveredPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (password.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter both fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await updateUserPassword(password);
      if (!res.ok) {
        setErrorMsg(res.error || 'Could not update password.');
        return;
      }
      showToast('Password updated successfully!', 'success');
      if (res.role) {
        redirectByRole(res.role);
      } else if (session?.role) {
        redirectByRole(session.role);
      } else {
        switchMode('signin');
        setSuccessMsg('Password updated! You can now sign in with your new password.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleMagicLink = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const res = await sendMagicLink(email);
      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to send magic link.');
      } else {
        setSuccessMsg(`Check your inbox! We sent a one-click sign-in link to ${email}.`);
        showToast('Magic login link sent to your email!', 'success');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const quickDemoLogin = async (demoEmail: string) => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await loginWithEmail(demoEmail);
      if (res.ok && res.role) {
        showToast(`Signed in as ${demoEmail}`, 'success');
        redirectByRole(res.role);
      } else {
        setErrorMsg(res.error || 'Quick login failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-10 bg-[#F7F4F2]">
      <div className="w-full max-w-md space-y-6">
        {/* Official SABIS® Header */}
        <div className="text-center space-y-3">
          <img
            src="/sabis-logo.svg"
            alt="SABIS® Logo"
            className="h-12 w-auto mx-auto"
          />
          <div>
            <h1 className="text-2xl font-bold text-[#26211E] tracking-tight">
              Event Management System
            </h1>
            <p className="text-xs text-[#7B6E65] max-w-sm mx-auto mt-1">{activeEvent.name}</p>
          </div>
          <div className="flex items-center justify-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border ${
                isLiveSupabase
                  ? 'bg-[#DFF0D8] text-[#016836] border-[#016836]/25'
                  : 'bg-[#E6F4FA] text-[#0080BB] border-[#0080BB]/25'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isLiveSupabase ? 'bg-[#016836]' : 'bg-[#0080BB]'
                }`}
              />
              {isLiveSupabase ? 'Supabase Auth Connected' : 'Local Preview Mode'}
            </span>
          </div>
        </div>

        {/* Auth Card */}
        <div className="glass-panel rounded-2xl p-6 sm:p-7 border-t-4 border-t-[#016836] space-y-5">
          {/* Mode Switcher Tabs (Sign In vs Create Password) */}
          {(mode === 'signin' || mode === 'signup') && (
            <div className="grid grid-cols-2 gap-1.5 bg-[#F7F4F2] p-1 rounded-xl border border-[#E3DBD3]">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  mode === 'signin'
                    ? 'bg-[#016836] text-white shadow-sm'
                    : 'text-[#7B6E65] hover:text-[#26211E]'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  mode === 'signup'
                    ? 'bg-[#016836] text-white shadow-sm'
                    : 'text-[#7B6E65] hover:text-[#26211E]'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Password</span>
              </button>
            </div>
          )}

          {/* Header Subtitle per Mode */}
          <div className="space-y-1">
            {mode === 'signin' && (
              <>
                <h2 className="text-base font-bold text-[#26211E]">Staff &amp; Control Sign In</h2>
                <p className="text-xs text-[#7B6E65]">
                  Sign in with an email address authorized by the Control Dashboard.
                </p>
              </>
            )}
            {mode === 'signup' && (
              <>
                <h2 className="text-base font-bold text-[#26211E]">Create Your Own Password</h2>
                <p className="text-xs text-[#7B6E65]">
                  First time signing in? Enter the email authorized by your Control Dashboard Admin and set your personal password.
                </p>
              </>
            )}
            {mode === 'forgot' && (
              <>
                <h2 className="text-base font-bold text-[#26211E]">Reset Your Password</h2>
                <p className="text-xs text-[#7B6E65]">
                  Enter your registered email address and we&apos;ll send you a secure link to choose a new password.
                </p>
              </>
            )}
            {mode === 'recovery' && (
              <>
                <h2 className="text-base font-bold text-[#26211E] flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#016836]" />
                  <span>Set New Password</span>
                </h2>
                <p className="text-xs text-[#7B6E65]">
                  Choose a strong new password (at least 8 characters) for your SABIS® Event Management account.
                </p>
              </>
            )}
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#F2DEDE] border border-[#E53C2E]/35 text-xs text-[#A94442] font-medium space-y-2">
              <p>{errorMsg}</p>
              {alreadyExistsHint && (
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#016836] hover:underline"
                >
                  <span>Go to Forgot / Reset Password</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-[#DFF0D8] border border-[#016836]/30 text-xs text-[#016836] font-medium flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ==================== MODE 1: SIGN IN ==================== */}
          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#26211E] mb-1.5">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#7B6E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@sabis.net"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#B6ADA4] text-sm text-[#26211E] placeholder-[#7B6E65]/70 focus:outline-none focus:border-[#016836]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-[#26211E]">Password</label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs font-semibold text-[#016836] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#7B6E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-[#B6ADA4] text-sm text-[#26211E] placeholder-[#7B6E65]/70 focus:outline-none focus:border-[#016836]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B6E65] hover:text-[#26211E]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl text-sm font-bold bg-[#016836] hover:bg-[#01522B] text-white shadow-md shadow-[#016836]/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <span>{submitting ? 'Signing in...' : 'Sign In to Portal'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {isLiveSupabase && (
                <button
                  type="button"
                  disabled={submitting || !email}
                  onClick={handleMagicLink}
                  className="w-full py-2 rounded-xl text-xs font-semibold bg-[#F7F4F2] hover:bg-[#E3DBD3]/60 text-[#016836] border border-[#E3DBD3] transition disabled:opacity-50"
                >
                  Send One-Click Email Magic Link Instead
                </button>
              )}

              <p className="text-center text-xs text-[#7B6E65]">
                First time here?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-bold text-[#016836] hover:underline"
                >
                  Create your own password
                </button>
              </p>
            </form>
          )}

          {/* ==================== MODE 2: CREATE OWN PASSWORD ==================== */}
          {mode === 'signup' && (
            <form onSubmit={handleCreatePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#26211E] mb-1.5">
                  Authorized Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#7B6E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@sabis.net"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#B6ADA4] text-sm text-[#26211E] placeholder-[#7B6E65]/70 focus:outline-none focus:border-[#016836]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#26211E] mb-1.5">
                  Create Password <span className="font-normal text-[#7B6E65]">(min. 8 characters)</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7B6E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Choose a strong password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-[#B6ADA4] text-sm text-[#26211E] placeholder-[#7B6E65]/70 focus:outline-none focus:border-[#016836]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B6E65] hover:text-[#26211E]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#26211E] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7B6E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#B6ADA4] text-sm text-[#26211E] placeholder-[#7B6E65]/70 focus:outline-none focus:border-[#016836]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl text-sm font-bold bg-[#016836] hover:bg-[#01522B] text-white shadow-md shadow-[#016836]/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <UserPlus className="w-4 h-4" />
                <span>{submitting ? 'Creating Password...' : 'Create Account & Password'}</span>
              </button>
            </form>
          )}

          {/* ==================== MODE 3: FORGOT PASSWORD ==================== */}
          {mode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#26211E] mb-1.5">
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#7B6E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@sabis.net"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#B6ADA4] text-sm text-[#26211E] placeholder-[#7B6E65]/70 focus:outline-none focus:border-[#016836]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl text-sm font-bold bg-[#016836] hover:bg-[#01522B] text-white shadow-md shadow-[#016836]/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <Mail className="w-4 h-4" />
                <span>{submitting ? 'Sending Reset Link...' : 'Send Password Reset Link'}</span>
              </button>

              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="w-full py-2 rounded-xl text-xs font-semibold bg-[#F7F4F2] hover:bg-[#E3DBD3]/60 text-[#26211E] border border-[#E3DBD3] flex items-center justify-center gap-1.5 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>
            </form>
          )}

          {/* ==================== MODE 4: SET NEW PASSWORD (RECOVERY) ==================== */}
          {mode === 'recovery' && (
            <form onSubmit={handleUpdateRecoveredPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#26211E] mb-1.5">
                  New Password <span className="font-normal text-[#7B6E65]">(min. 8 characters)</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7B6E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-[#B6ADA4] text-sm text-[#26211E] placeholder-[#7B6E65]/70 focus:outline-none focus:border-[#016836]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B6E65] hover:text-[#26211E]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#26211E] mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7B6E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#B6ADA4] text-sm text-[#26211E] placeholder-[#7B6E65]/70 focus:outline-none focus:border-[#016836]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl text-sm font-bold bg-[#016836] hover:bg-[#01522B] text-white shadow-md shadow-[#016836]/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Updating Password...' : 'Save New Password & Sign In'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  clearPasswordRecoveryMode();
                  switchMode('signin');
                }}
                className="w-full py-2 rounded-xl text-xs font-semibold bg-[#F7F4F2] hover:bg-[#E3DBD3]/60 text-[#26211E] border border-[#E3DBD3] flex items-center justify-center gap-1.5 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Cancel &amp; Back to Sign In</span>
              </button>
            </form>
          )}

          {!isLiveSupabase && mode === 'signin' && (
            <div className="pt-4 border-t border-[#E3DBD3] space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#7B6E65]">
                Quick Access (Preview Mode Accounts)
              </p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => quickDemoLogin('admin@sabis-events.edu')}
                  className="p-2.5 rounded-xl bg-[#EDF6F1] hover:bg-[#DFF0D8] border border-[#016836]/25 flex items-center justify-between text-left transition"
                >
                  <div className="flex items-center gap-2.5">
                    <Shield className="w-4 h-4 text-[#016836] shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-[#26211E]">Control Dashboard Admin</p>
                      <p className="text-[11px] font-mono text-[#016836]">admin@sabis-events.edu</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#016836]" />
                </button>

                <button
                  type="button"
                  onClick={() => quickDemoLogin('staff@sabis-events.edu')}
                  className="p-2.5 rounded-xl bg-[#E6F4FA] hover:bg-[#D4ECF8] border border-[#0080BB]/25 flex items-center justify-between text-left transition"
                >
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-[#0080BB] shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-[#26211E]">Tier 1 — School Dashboard User</p>
                      <p className="text-[11px] font-mono text-[#0080BB]">staff@sabis-events.edu</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#0080BB]" />
                </button>

                <button
                  type="button"
                  onClick={() => quickDemoLogin('gate@sabis-events.edu')}
                  className="p-2.5 rounded-xl bg-[#FCF8E3] hover:bg-[#F5EBCB] border border-[#8A6D3B]/30 flex items-center justify-between text-left transition"
                >
                  <div className="flex items-center gap-2.5">
                    <Smartphone className="w-4 h-4 text-[#8A6D3B] shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-[#26211E]">Tier 2 — Gate Control Mobile Scanner</p>
                      <p className="text-[11px] font-mono text-[#8A6D3B]">gate@sabis-events.edu</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#8A6D3B]" />
                </button>
              </div>
              <p className="text-[11px] text-[#7B6E65]">
                Any new email added in Control Dashboard &rarr; User Access can create their password or sign in above.
              </p>
            </div>
          )}
        </div>

        <div className="text-center">
          <Link
            to={`/register?event=${encodeURIComponent(activeEvent.slug)}`}
            className="text-xs font-semibold text-[#016836] hover:underline underline-offset-4 transition"
          >
            Open Public Parent Invitation Page (/register) &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};
