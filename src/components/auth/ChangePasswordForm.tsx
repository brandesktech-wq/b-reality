import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Lock } from 'lucide-react';
import { AuthRole } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface ChangePasswordFormProps {
  role: AuthRole;
}

export const ChangePasswordForm: React.FC<ChangePasswordFormProps> = ({ role }) => {
  const { changePasswordForRole } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!currentPassword) {
      setErrorMsg('Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New Password and Confirm New Password do not match.');
      return;
    }

    setIsSubmitting(true);
    const result = await changePasswordForRole(
      role,
      currentPassword,
      newPassword,
      confirmPassword
    );
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.message);
      return;
    }

    setSuccessMsg(result.message);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-8 shadow-xs max-w-2xl">
      <div className="flex items-center justify-between pb-4 border-b border-[#E5EBE6] mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0B6638] flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#202B24]">Change Password</h1>
            <p className="text-xs text-[#748078] mt-0.5">
              Update your {role === 'seller' ? 'Seller' : 'User'} account password securely
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-[#0B6638] font-semibold flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#16864A] shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Current Password */}
        <div>
          <label
            htmlFor={`${role}-current-password`}
            className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
          >
            Current Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id={`${role}-current-password`}
              type={showCurrent ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter your current password"
              className="w-full pl-10 pr-11 py-3 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((prev) => !prev)}
              aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#748078] hover:text-[#0B6638] cursor-pointer"
            >
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div>
          <label
            htmlFor={`${role}-new-password`}
            className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
          >
            New Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id={`${role}-new-password`}
              type={showNew ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full pl-10 pr-11 py-3 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? 'Hide new password' : 'Show new password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#748078] hover:text-[#0B6638] cursor-pointer"
            >
              {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Confirm New Password */}
        <div>
          <label
            htmlFor={`${role}-confirm-new-password`}
            className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
          >
            Confirm New Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id={`${role}-confirm-new-password`}
              type={showConfirm ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
              className="w-full pl-10 pr-11 py-3 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? 'Hide confirm new password' : 'Show confirm new password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#748078] hover:text-[#0B6638] cursor-pointer"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E5EBE6]">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 rounded-xl bg-[#0B6638] hover:bg-[#16864A] disabled:opacity-60 text-white font-bold text-xs sm:text-sm shadow-md shadow-[#0B6638]/20 transition-all cursor-pointer"
          >
            {isSubmitting ? 'Updating Password...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
};
