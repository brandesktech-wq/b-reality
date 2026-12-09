import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  User
} from 'lucide-react';
import { AuthRole } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  DEMO_ACCOUNTS,
  DEMO_OTP_NOTICE_MESSAGE,
  IS_DEMO_AUTH_ENABLED
} from '../../config/demoAuthConfig';
import { maskEmail } from '../../services/authService';
import { AuthLayout } from './AuthLayout';
import { OtpInput } from './OtpInput';

interface RouteLocationState {
  notice?: string;
  prefillEmail?: string;
  redirectTo?: string;
}

function getSafeRedirectTarget(rawTarget: string | undefined, fallback: string): string {
  if (!rawTarget) return fallback;
  const trimmed = rawTarget.trim();
  // Only allow safe internal app routes (never external URLs or protocol-relative paths)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.includes('://')) {
    return trimmed;
  }
  return fallback;
}

const ROLE_PATHS: Record<
  AuthRole,
  {
    login: string;
    register: string;
    verifyOtp: string;
    forgotPassword: string;
    resetPassword: string;
    dashboard: string;
  }
> = {
  user: {
    login: '/user/login',
    register: '/user/register',
    verifyOtp: '/user/verify-otp',
    forgotPassword: '/user/forgot-password',
    resetPassword: '/user/reset-password',
    dashboard: '/user/dashboard'
  },
  seller: {
    login: '/seller/login',
    register: '/seller/register',
    verifyOtp: '/seller/verify-otp',
    forgotPassword: '/seller/forgot-password',
    resetPassword: '/seller/reset-password',
    dashboard: '/seller/dashboard'
  }
};

/* ============================================================================
 * 1. LOGIN VIEW (USER & SELLER)
 * ========================================================================== */
export const AuthLoginView: React.FC<{ role: AuthRole }> = ({ role }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as RouteLocationState | null) || null;
  const { isUserAuthenticated, isSellerAuthenticated, loginWithRole } = useAuth();
  const paths = ROLE_PATHS[role];

  const [identifier, setIdentifier] = useState(state?.prefillEmail || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState(state?.notice || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const alreadyLoggedIn = role === 'seller' ? isSellerAuthenticated : isUserAuthenticated;
  const postLoginDestination = getSafeRedirectTarget(state?.redirectTo, paths.dashboard);

  useEffect(() => {
    if (alreadyLoggedIn) {
      navigate(postLoginDestination, { replace: true });
    }
  }, [alreadyLoggedIn, navigate, postLoginDestination]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setNoticeMsg('');
    setIsSubmitting(true);

    const result = await loginWithRole(role, {
      identifier,
      password,
      rememberMe: true
    });

    setIsSubmitting(false);
    if (!result.success) {
      setErrorMsg(result.message);
      if (result.message.toLowerCase().includes('otp verification')) {
        navigate(paths.verifyOtp);
      }
      return;
    }

    navigate(postLoginDestination, { replace: true });
  };

  const isSeller = role === 'seller';
  const moduleLabel = isSeller ? 'Seller Module' : 'User Module';
  const headingLabel = isSeller ? 'Seller Login' : 'User Login';
  const registerPrompt = isSeller
    ? "Don't have a Seller account? "
    : "Don't have a User account? ";
  const switchLabel = isSeller ? 'Go to User Login →' : 'Go to Seller Login →';
  const switchPath = isSeller ? '/user/login' : '/seller/login';

  return (
    <section className="min-h-[calc(100vh-72px)] bg-[#F5F9F6] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="max-w-5xl w-full mx-auto">
        <div className="bg-white rounded-3xl shadow-xl shadow-[#0B6638]/8 border border-[#E5EBE6] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          {/* Left Side – Centered Module Label Only */}
          <div className="lg:col-span-5 relative flex items-center justify-center p-10 sm:p-12 bg-[#0B6638] text-white overflow-hidden min-h-[160px] lg:min-h-full">
            <div className="absolute inset-0 bg-gradient-to-b from-[#074425]/85 via-[#0B6638]/90 to-[#06361D]/95" />
            <div className="relative z-10 text-center">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                {moduleLabel}
              </h2>
            </div>
          </div>

          {/* Right Side – Minimal Vertically Centered Login Form */}
          <div className="lg:col-span-7 p-8 sm:p-12 xl:p-14 flex flex-col justify-center">
            <div className="w-full max-w-md mx-auto">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202B24] tracking-tight mb-7">
                {headingLabel}
              </h1>

              {noticeMsg && (
                <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-[#0B6638] flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16864A] shrink-0 mt-0.5" />
                  <span>{noticeMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* 1. Username */}
                <div>
                  <label
                    htmlFor={`${role}-login-identifier`}
                    className="block text-sm font-semibold text-[#2E3D34] mb-1.5"
                  >
                    Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id={`${role}-login-identifier`}
                      type="text"
                      required
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Enter your username or email"
                      className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden transition-colors"
                    />
                  </div>
                </div>

                {/* 2. Password */}
                <div>
                  <label
                    htmlFor={`${role}-login-password`}
                    className="block text-sm font-semibold text-[#2E3D34] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id={`${role}-login-password`}
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-11 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#748078] hover:text-[#0B6638] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* 3. Forgot Password */}
                <div className="flex justify-end -mt-1">
                  <Link
                    to={paths.forgotPassword}
                    className="text-sm font-semibold text-[#16864A] hover:text-[#0B6638] hover:underline transition-colors"
                  >
                    Forgot Password
                  </Link>
                </div>

                {/* 4. Login button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-[#0B6638]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{isSubmitting ? 'Signing In...' : 'Login'}</span>
                </button>
              </form>

              {/* 5. Register Link */}
              <div className="mt-6 text-center text-sm text-[#5F6D64]">
                <span>{registerPrompt}</span>
                <Link
                  to={paths.register}
                  className="font-bold text-[#0B6638] hover:text-[#16864A] hover:underline transition-colors"
                >
                  Register
                </Link>
              </div>

              {/* 6. Portal Switch Link */}
              <div className="mt-4 pt-4 border-t border-[#E5EBE6] text-center">
                <Link
                  to={switchPath}
                  className="inline-block text-sm font-bold text-[#0B6638] hover:text-[#16864A] hover:underline transition-colors"
                >
                  {switchLabel}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
 * 2. REGISTER VIEW (USER & SELLER)
 * ========================================================================== */
export const AuthRegisterView: React.FC<{ role: AuthRole }> = ({ role }) => {
  const navigate = useNavigate();
  const { registerWithRole } = useAuth();
  const paths = ROLE_PATHS[role];

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    const result = await registerWithRole(role, {
      fullName,
      companyName: role === 'seller' ? companyName : undefined,
      email,
      phone,
      password,
      confirmPassword
    });

    setIsSubmitting(false);
    if (!result.success) {
      setErrorMsg(result.message);
      return;
    }

    navigate(paths.verifyOtp, {
      state: { notice: result.message }
    });
  };

  return (
    <AuthLayout
      role={role}
      title={role === 'seller' ? 'Create Seller Account' : 'Create User Account'}
      subtitle={
        role === 'seller'
          ? 'Register as a verified property owner, builder, or agent to list properties on B Reality.'
          : 'Sign up to shortlist properties, track enquiries, and message sellers directly.'
      }
    >
      {errorMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className={role === 'seller' ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' : ''}>
          <div>
            <label
              htmlFor={`${role}-reg-name`}
              className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
            >
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={`${role}-reg-name`}
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
              />
            </div>
          </div>

          {role === 'seller' && (
            <div>
              <label
                htmlFor="seller-reg-company"
                className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
              >
                Business / Agency Name <span className="text-[#8A968E] normal-case">(Optional)</span>
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="seller-reg-company"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Green Valley Realty"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                />
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor={`${role}-reg-email`}
              className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={`${role}-reg-email`}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={`${role}-reg-phone`}
              className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
            >
              Mobile Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={`${role}-reg-phone`}
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98480 12345"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor={`${role}-reg-password`}
              className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={`${role}-reg-password`}
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#748078] hover:text-[#0B6638] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor={`${role}-reg-confirm`}
              className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={`${role}-reg-confirm`}
                type={showConfirmPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#748078] hover:text-[#0B6638] cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 px-5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-[#0B6638]/20 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
        >
          <span>
            {isSubmitting
              ? 'Creating Account...'
              : role === 'seller'
              ? 'Register as Seller'
              : 'Create User Account'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="mt-5 text-center text-sm text-[#5F6D64]">
        Already have {role === 'seller' ? 'a Seller' : 'a User'} account?{' '}
        <Link
          to={paths.login}
          className="font-bold text-[#0B6638] hover:text-[#16864A] hover:underline"
        >
          {role === 'seller' ? 'Seller Login' : 'Login'}
        </Link>
      </div>
    </AuthLayout>
  );
};

/* ============================================================================
 * 3. VERIFY OTP VIEW (USER & SELLER REGISTRATION)
 * ========================================================================== */
export const AuthVerifyOtpView: React.FC<{ role: AuthRole }> = ({ role }) => {
  const navigate = useNavigate();
  const { getPendingOtpForRole, verifyOtpForRole, resendOtpForRole } = useAuth();
  const paths = ROLE_PATHS[role];

  const [challenge, setChallenge] = useState(() => getPendingOtpForRole(role));
  const [otpValue, setOtpValue] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [resendInfo, setResendInfo] = useState('');
  const [cooldown, setCooldown] = useState(() => {
    if (!challenge) return 0;
    return Math.max(0, Math.ceil((challenge.resendAvailableAt - Date.now()) / 1000));
  });
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsVerifying(true);

    const result = await verifyOtpForRole(role, otpValue);
    setIsVerifying(false);

    if (!result.success) {
      setErrorMsg(result.message);
      return;
    }

    setSuccessMsg(result.message);
    window.setTimeout(() => {
      navigate(paths.login, {
        replace: true,
        state: {
          notice: result.message,
          prefillEmail: result.data?.email
        }
      });
    }, 1200);
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setErrorMsg('');
    const result = await resendOtpForRole(role);
    if (!result.success) {
      setErrorMsg(result.message);
      return;
    }
    if (result.data) {
      setChallenge(result.data);
      setCooldown(Math.max(1, Math.ceil((result.data.resendAvailableAt - Date.now()) / 1000)));
    }
    setResendInfo(result.message);
  };

  if (!challenge || challenge.purpose !== 'register') {
    return (
      <AuthLayout
        role={role}
        title="Verify Your Account"
        subtitle="Complete OTP verification to activate your B Reality account."
      >
        <div className="p-5 rounded-2xl bg-[#F5F9F6] border border-[#DCE5DF] text-center space-y-4">
          <ShieldCheck className="w-10 h-10 text-[#16864A] mx-auto" />
          <p className="text-sm text-[#4A5750]">
            No pending OTP verification session was found. Please register a new account or sign in.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to={paths.register}
              className="px-5 py-2.5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white text-sm font-bold"
            >
              Go to Registration
            </Link>
            <Link
              to={paths.login}
              className="px-5 py-2.5 rounded-xl border border-[#0B6638] text-[#0B6638] text-sm font-bold"
            >
              Back to Login
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      role={role}
      title="OTP Verification"
      subtitle={`Verify your ${role === 'seller' ? 'Seller' : 'User'} registration for ${maskEmail(
        challenge.email
      )}.`}
    >
      {/* Explicit Demo OTP Notice (Never claims a real email was sent) */}
      {IS_DEMO_AUTH_ENABLED && (
        <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-[#0B6638] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#16864A] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">{DEMO_OTP_NOTICE_MESSAGE}</p>
            <p className="text-xs text-[#3C5847] mt-0.5">
              Account email: <strong>{maskEmail(challenge.email)}</strong>
            </p>
          </div>
        </div>
      )}

      {resendInfo && (
        <div className="mb-4 p-3 rounded-xl bg-[#F5F9F6] border border-[#DCE5DF] text-xs text-[#0B6638] font-medium">
          {resendInfo}
        </div>
      )}

      {errorMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs sm:text-sm text-[#0B6638] flex items-start gap-2.5 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#16864A] shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-6">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-3">
            Enter Verification OTP
          </label>
          <OtpInput value={otpValue} onChange={setOtpValue} length={6} disabled={isVerifying} />
          <p className="text-xs text-[#748078] mt-2">
            Enter the verification code into the boxes above and click Verify OTP.
          </p>
        </div>

        <button
          type="submit"
          disabled={isVerifying || otpValue.length < 3}
          className="w-full py-3.5 px-5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] disabled:opacity-50 text-white text-sm font-bold shadow-md shadow-[#0B6638]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{isVerifying ? 'Verifying OTP...' : 'Verify OTP'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <div className="flex items-center justify-between pt-2 text-xs sm:text-sm">
          <span className="text-[#5F6D64]">Need a fresh verification code?</span>
          <button
            type="button"
            disabled={cooldown > 0}
            onClick={handleResend}
            className="inline-flex items-center gap-1.5 font-bold text-[#0B6638] hover:text-[#16864A] disabled:text-[#94A39B] cursor-pointer disabled:cursor-not-allowed"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{cooldown > 0 ? `Resend OTP (${cooldown}s)` : 'Resend OTP'}</span>
          </button>
        </div>
      </form>
    </AuthLayout>
  );
};

/* ============================================================================
 * 4. FORGOT PASSWORD VIEW (EMAIL + OTP VERIFICATION)
 * ========================================================================== */
export const AuthForgotPasswordView: React.FC<{ role: AuthRole }> = ({ role }) => {
  const navigate = useNavigate();
  const { requestResetForRole, verifyResetOtpForRole, resendOtpForRole } = useAuth();
  const paths = ROLE_PATHS[role];

  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [maskedTargetEmail, setMaskedTargetEmail] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setIsSubmitting(true);

    const result = await requestResetForRole(role, email);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.message);
      return;
    }

    setMaskedTargetEmail(maskEmail(email));
    setInfoMsg(result.message);
    if (result.data) {
      setCooldown(Math.max(1, Math.ceil((result.data.resendAvailableAt - Date.now()) / 1000)));
    }
    setStep('otp');
  };

  const handleVerifyResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    const result = await verifyResetOtpForRole(role, otpValue);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.message);
      return;
    }

    navigate(paths.resetPassword);
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setErrorMsg('');
    const result = await resendOtpForRole(role);
    if (!result.success) {
      setErrorMsg(result.message);
      return;
    }
    if (result.data) {
      setCooldown(Math.max(1, Math.ceil((result.data.resendAvailableAt - Date.now()) / 1000)));
    }
    setInfoMsg(result.message);
  };

  return (
    <AuthLayout
      role={role}
      title={role === 'seller' ? 'Seller Password Recovery' : 'Forgot Password'}
      subtitle={
        step === 'email'
          ? `Enter your registered ${role === 'seller' ? 'Seller' : 'User'} email address to receive a verification OTP.`
          : `Enter the verification OTP for ${maskedTargetEmail} to proceed to password reset.`
      }
    >
      {errorMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {step === 'email' ? (
        <form onSubmit={handleRequestOtp} className="space-y-4">
          <div>
            <label
              htmlFor={`${role}-forgot-email`}
              className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
            >
              Registered Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={`${role}-forgot-email`}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={DEMO_ACCOUNTS[role].email}
                className="w-full pl-10 pr-4 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-[#0B6638]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{isSubmitting ? 'Generating OTP...' : 'Generate Reset OTP'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-2 text-center text-sm text-[#5F6D64]">
            Remembered your password?{' '}
            <Link to={paths.login} className="font-bold text-[#0B6638] hover:underline">
              Back to Login
            </Link>
          </div>
        </form>
      ) : (
        <form onSubmit={handleVerifyResetOtp} className="space-y-5">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-[#0B6638] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#16864A] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">{infoMsg || DEMO_OTP_NOTICE_MESSAGE}</p>
              <p className="text-xs text-[#3C5847] mt-0.5">
                Registered email: <strong>{maskedTargetEmail}</strong>
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-3">
              Enter Verification OTP
            </label>
            <OtpInput value={otpValue} onChange={setOtpValue} length={6} disabled={isSubmitting} />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || otpValue.length < 3}
            className="w-full py-3.5 px-5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] disabled:opacity-50 text-white text-sm font-bold shadow-md shadow-[#0B6638]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{isSubmitting ? 'Verifying...' : 'Verify OTP & Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-between text-xs sm:text-sm pt-1">
            <button
              type="button"
              onClick={() => {
                setStep('email');
                setOtpValue('');
                setErrorMsg('');
              }}
              className="text-[#5F6D64] hover:text-[#0B6638] font-semibold cursor-pointer"
            >
              Change Email
            </button>
            <button
              type="button"
              disabled={cooldown > 0}
              onClick={handleResend}
              className="inline-flex items-center gap-1.5 font-bold text-[#0B6638] hover:text-[#16864A] disabled:text-[#94A39B] cursor-pointer disabled:cursor-not-allowed"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{cooldown > 0 ? `Resend OTP (${cooldown}s)` : 'Resend OTP'}</span>
            </button>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};

/* ============================================================================
 * 5. RESET PASSWORD VIEW (USER & SELLER)
 * ========================================================================== */
export const AuthResetPasswordView: React.FC<{ role: AuthRole }> = ({ role }) => {
  const navigate = useNavigate();
  const { getPendingOtpForRole, resetPasswordForRole } = useAuth();
  const paths = ROLE_PATHS[role];

  const challenge = getPendingOtpForRole(role);
  const isVerifiedResetSession = Boolean(
    challenge && challenge.purpose === 'reset-password' && challenge.otpVerified
  );

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);

    const result = await resetPasswordForRole(role, newPassword, confirmPassword);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.message);
      return;
    }

    setSuccessMsg(result.message);
    const targetEmail = challenge?.email;
    window.setTimeout(() => {
      navigate(paths.login, {
        replace: true,
        state: {
          notice: result.message,
          prefillEmail: targetEmail
        }
      });
    }, 1200);
  };

  if (!isVerifiedResetSession) {
    return (
      <AuthLayout
        role={role}
        title="Reset Password"
        subtitle="Verify your email with OTP before choosing a new password."
      >
        <div className="p-5 rounded-2xl bg-[#F5F9F6] border border-[#DCE5DF] text-center space-y-4">
          <KeyRound className="w-10 h-10 text-[#16864A] mx-auto" />
          <p className="text-sm text-[#4A5750]">
            Your password reset verification session has expired or is incomplete. Please request a
            new OTP first.
          </p>
          <Link
            to={paths.forgotPassword}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white text-sm font-bold"
          >
            Restart Password Recovery
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      role={role}
      title="Set New Password"
      subtitle={`Create a strong new password for ${maskEmail(challenge!.email)}.`}
    >
      {errorMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs sm:text-sm text-[#0B6638] flex items-start gap-2.5 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#16864A] shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor={`${role}-reset-new`}
            className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
          >
            New Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id={`${role}-reset-new`}
              type={showNew ? 'text' : 'password'}
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full pl-10 pr-11 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
            />
            <button
              type="button"
              onClick={() => setShowNew((prev) => !prev)}
              aria-label={showNew ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#748078] hover:text-[#0B6638] cursor-pointer"
            >
              {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor={`${role}-reset-confirm`}
            className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
          >
            Confirm New Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id={`${role}-reset-confirm`}
              type={showConfirm ? 'text' : 'password'}
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
              className="w-full pl-10 pr-11 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#748078] hover:text-[#0B6638] cursor-pointer"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 px-5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-[#0B6638]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{isSubmitting ? 'Updating Password...' : 'Reset Password'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </AuthLayout>
  );
};
