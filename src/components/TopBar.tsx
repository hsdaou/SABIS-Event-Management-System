import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Eye,
  EyeOff,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  ShieldCheck,
  Sliders,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEvent } from '../context/EventContext';

export const TopBar: React.FC = () => {
  const {
    events,
    activeEvent,
    setActiveEventId,
    session,
    isLiveSupabase,
    audioMuted,
    toggleAudioMute,
    updateUserPassword,
    showToast,
    logout,
  } = useEvent();
  const navigate = useNavigate();
  const location = useLocation();

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPassText, setShowPassText] = useState(false);
  const [passError, setPassError] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  if (!session) return null;

  const isControl = session.role === 'control';
  const currentPath = location.pathname;

  const roleBadgeLabel =
    session.role === 'control'
      ? 'Control Admin'
      : session.role === 'regular'
      ? 'School Dashboard'
      : 'Gate Control';

  const handleSignOut = async () => {
    await logout();
    navigate('/login');
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    if (newPass.length < 8) {
      setPassError('Password must be at least 8 characters long.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassError('Passwords do not match.');
      return;
    }
    setSavingPass(true);
    try {
      const res = await updateUserPassword(newPass);
      if (!res.ok) {
        setPassError(res.error || 'Could not update password.');
        return;
      }
      showToast('Your password has been updated!', 'success');
      setShowPasswordModal(false);
      setNewPass('');
      setConfirmPass('');
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b-2 border-[#016836] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Official SABIS® Logo + Event Selector */}
        <div className="flex items-center gap-3.5 min-w-0">
          <img
            src="/sabis-logo.svg"
            alt="SABIS® Logo"
            className="h-9 sm:h-10 w-auto shrink-0"
          />
          <div className="h-8 w-px bg-[#E3DBD3] hidden sm:block" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#016836] shrink-0" />
                {events.length === 0 ? (
                  <span className="text-xs font-semibold text-[#8A6D3B] bg-[#FCF8E3] border border-[#8A6D3B]/30 rounded-lg px-2.5 py-1">
                    No Events Assigned
                  </span>
                ) : (
                  <select
                    aria-label="Select Event"
                    value={activeEvent.id}
                    onChange={(e) => setActiveEventId(e.target.value)}
                    className="text-xs sm:text-sm font-bold text-[#26211E] bg-[#F7F4F2] border border-[#E3DBD3] rounded-lg px-2.5 py-1 focus:outline-none focus:border-[#016836] max-w-[230px] sm:max-w-[300px] truncate cursor-pointer"
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.eventDate ? `${ev.name} (${ev.eventDate})` : ev.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                  isLiveSupabase
                    ? 'bg-[#DFF0D8] text-[#016836] border-[#016836]/25'
                    : 'bg-[#E6F4FA] text-[#0080BB] border-[#0080BB]/25'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isLiveSupabase ? 'bg-[#016836] animate-pulse' : 'bg-[#0080BB]'
                  }`}
                />
                {isLiveSupabase ? 'Supabase Live' : 'Preview Sync'}
              </span>
            </div>
            <p className="text-[11px] text-[#7B6E65] truncate mt-0.5">
              {session.fullName} ({session.email}) •{' '}
              <span className="text-[#016836] font-semibold">{roleBadgeLabel}</span>
            </p>
          </div>
        </div>

        {/* View Toggle for Authenticated Control Dashboard Users */}
        {isControl && (
          <div
            className="flex items-center gap-1 bg-[#F7F4F2] p-1 rounded-xl border border-[#E3DBD3]"
            role="navigation"
            aria-label="Control View Switcher"
          >
            <button
              type="button"
              onClick={() => navigate('/control')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                currentPath.startsWith('/control')
                  ? 'bg-[#016836] text-white shadow-sm'
                  : 'text-[#7B6E65] hover:text-[#26211E] hover:bg-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Control Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                currentPath.startsWith('/dashboard')
                  ? 'bg-[#0080BB] text-white shadow-sm'
                  : 'text-[#7B6E65] hover:text-[#26211E] hover:bg-white'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>School Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/gate')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                currentPath.startsWith('/gate')
                  ? 'bg-[#046937] text-white shadow-sm'
                  : 'text-[#7B6E65] hover:text-[#26211E] hover:bg-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Gate Scanner</span>
            </button>
          </div>
        )}

        {/* Right Utility Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAudioMute}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#F7F4F2] hover:bg-[#E3DBD3]/60 text-[#26211E] border border-[#E3DBD3] flex items-center gap-1.5 transition"
            title="Toggle Scanner Audio Feedback"
          >
            {audioMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-[#E53C2E]" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#016836]" />
            )}
            <span className="hidden md:inline">{audioMuted ? 'Muted' : 'Sound'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPassError('');
              setNewPass('');
              setConfirmPass('');
              setShowPasswordModal(true);
            }}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#F7F4F2] hover:bg-[#EDF6F1] hover:text-[#016836] hover:border-[#016836]/30 text-[#26211E] border border-[#E3DBD3] flex items-center gap-1.5 transition"
            title="Set or Change Your Password"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#016836]" />
            <span className="hidden md:inline">Password</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-[#F2DEDE] hover:text-[#E53C2E] hover:border-[#E53C2E]/40 text-[#7B6E65] border border-[#E3DBD3] flex items-center gap-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Change / Set Own Password Modal */}
      {showPasswordModal && (
        <div
          className="fixed inset-0 z-50 bg-[#26211E]/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            if (!savingPass) setShowPasswordModal(false);
          }}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#E3DBD3] border-t-4 border-t-[#016836] shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E3DBD3] pb-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#016836]" />
                <h3 className="text-base font-bold text-[#26211E]">Change / Set Password</h3>
              </div>
              <button
                type="button"
                disabled={savingPass}
                onClick={() => setShowPasswordModal(false)}
                className="p-1 rounded-lg text-[#7B6E65] hover:bg-[#F7F4F2]"
                aria-label="Close password modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#7B6E65]">
              Update the login password for <strong className="text-[#26211E]">{session.email}</strong>.
            </p>

            {passError && (
              <div className="p-2.5 rounded-xl bg-[#F2DEDE] border border-[#E53C2E]/35 text-xs text-[#A94442] font-medium">
                {passError}
              </div>
            )}

            <form onSubmit={handleSavePassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#26211E] mb-1">
                  New Password <span className="font-normal text-[#7B6E65]">(min. 8 characters)</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassText ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-white border border-[#B6ADA4] text-sm text-[#26211E] focus:outline-none focus:border-[#016836]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassText((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B6E65] hover:text-[#26211E]"
                    aria-label={showPassText ? 'Hide password' : 'Show password'}
                  >
                    {showPassText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#26211E] mb-1">
                  Confirm New Password
                </label>
                <input
                  type={showPassText ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#B6ADA4] text-sm text-[#26211E] focus:outline-none focus:border-[#016836]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E3DBD3]">
                <button
                  type="button"
                  disabled={savingPass}
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#F7F4F2] text-[#7B6E65] hover:bg-[#E3DBD3]/60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPass}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#016836] hover:bg-[#01522B] text-white shadow-sm disabled:opacity-50"
                >
                  {savingPass ? 'Saving...' : 'Save Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
