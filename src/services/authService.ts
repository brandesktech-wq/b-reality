import { AuthAccount, AuthRole, AuthSession, PendingAuthChallenge } from '../types';
import {
  AUTH_STORAGE_KEYS,
  DEMO_ACCOUNTS,
  DEMO_OTP_NOTICE_MESSAGE,
  DEMO_STATIC_OTP,
  IS_DEMO_AUTH_ENABLED,
  OTP_RESEND_COOLDOWN_SECONDS
} from '../config/demoAuthConfig';

export interface AuthActionResult<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
}

export interface RegisterPayload {
  fullName: string;
  companyName?: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface LoginPayload {
  identifier: string; // email or username
  password: string;
  rememberMe?: boolean;
}

const DEFAULT_AVATARS: Record<AuthRole, string> = {
  user: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  seller: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'
};

function getAccountsKey(role: AuthRole): string {
  return role === 'seller' ? AUTH_STORAGE_KEYS.sellerAccounts : AUTH_STORAGE_KEYS.userAccounts;
}

function getSessionKey(role: AuthRole): string {
  return role === 'seller' ? AUTH_STORAGE_KEYS.sellerSession : AUTH_STORAGE_KEYS.userSession;
}

function getOtpChallengeKey(role: AuthRole): string {
  return role === 'seller' ? AUTH_STORAGE_KEYS.sellerOtpChallenge : AUTH_STORAGE_KEYS.userOtpChallenge;
}

/**
 * Computes a deterministic salted SHA-256 digest so raw passwords are never stored
 * in localStorage during static demo operation.
 * Production backend must replace this with server-side bcrypt/argon2 password hashing.
 */
async function hashPasswordForDemo(password: string, role: AuthRole): Promise<string> {
  const salted = `b_reality_demo_v1:${role}:${password}`;
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const encoded = new TextEncoder().encode(salted);
      const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(hashBuffer))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below if Web Crypto is unavailable
  }
  // Deterministic non-reversible fallback digest for non-HTTPS local preview
  let h1 = 0xdeadbeef ^ salted.length;
  let h2 = 0x41c6ce57 ^ salted.length;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `demo_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function readStoredAccounts(role: AuthRole): AuthAccount[] {
  try {
    const raw = localStorage.getItem(getAccountsKey(role));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredAccounts(role: AuthRole, accounts: AuthAccount[]): void {
  try {
    localStorage.setItem(getAccountsKey(role), JSON.stringify(accounts));
  } catch {
    // Ignore storage quota issues in preview
  }
}

export function getActiveSession(role: AuthRole): AuthSession | null {
  try {
    const raw = localStorage.getItem(getSessionKey(role));
    if (!raw) return null;
    const parsed: AuthSession = JSON.parse(raw);
    if (parsed && parsed.role === role && parsed.id && parsed.email) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveActiveSession(session: AuthSession): void {
  try {
    localStorage.setItem(getSessionKey(session.role), JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }
}

export function clearActiveSession(role: AuthRole): void {
  try {
    localStorage.removeItem(getSessionKey(role));
  } catch {
    // Ignore storage errors
  }
}

export function getPendingChallenge(role: AuthRole): PendingAuthChallenge | null {
  try {
    const raw = localStorage.getItem(getOtpChallengeKey(role));
    if (!raw) return null;
    const parsed: PendingAuthChallenge = JSON.parse(raw);
    if (parsed && parsed.role === role && parsed.email) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function savePendingChallenge(challenge: PendingAuthChallenge): void {
  try {
    localStorage.setItem(getOtpChallengeKey(challenge.role), JSON.stringify(challenge));
  } catch {
    // Ignore storage errors
  }
}

export function clearPendingChallenge(role: AuthRole): void {
  try {
    localStorage.removeItem(getOtpChallengeKey(role));
  } catch {
    // Ignore storage errors
  }
}

export function maskEmail(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 1) return trimmed;
  const localPart = trimmed.slice(0, atIndex);
  const domainPart = trimmed.slice(atIndex);
  const visiblePrefix = localPart.slice(0, Math.min(2, localPart.length));
  return `${visiblePrefix}${'*'.repeat(Math.max(3, localPart.length - visiblePrefix.length))}${domainPart}`;
}

export function validateEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateMobileFormat(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 13;
}

/**
 * Ensures the single demo User and demo Seller accounts exist in their respective
 * isolated localStorage collections when demo auth mode is enabled.
 */
export async function ensureDemoAccountsSeeded(): Promise<void> {
  if (!IS_DEMO_AUTH_ENABLED) return;

  for (const role of ['user', 'seller'] as AuthRole[]) {
    const seed = DEMO_ACCOUNTS[role];
    const existing = readStoredAccounts(role);
    const hasSeed = existing.some(
      (acc) =>
        acc.username.toLowerCase() === seed.username.toLowerCase() ||
        acc.email.toLowerCase() === seed.email.toLowerCase()
    );

    if (!hasSeed) {
      const passwordHash = await hashPasswordForDemo(seed.password, role);
      const seededAccount: AuthAccount = {
        id: seed.id,
        role,
        fullName: seed.fullName,
        username: seed.username,
        email: seed.email,
        phone: seed.phone,
        companyName: seed.companyName,
        city: seed.city,
        avatar: seed.avatar,
        memberSince: seed.memberSince,
        isVerified: true,
        passwordHash,
        createdAt: new Date().toISOString()
      };
      writeStoredAccounts(role, [seededAccount, ...existing]);
    }
  }
}

function accountToSession(account: AuthAccount, rememberMe: boolean): AuthSession {
  return {
    id: account.id,
    role: account.role,
    fullName: account.fullName,
    username: account.username,
    email: account.email,
    phone: account.phone,
    companyName: account.companyName,
    city: account.city || 'Visakhapatnam',
    avatar: account.avatar || DEFAULT_AVATARS[account.role],
    memberSince: account.memberSince,
    rememberMe,
    loggedInAt: new Date().toISOString()
  };
}

/**
 * Authenticates either a User or a Seller strictly against that role's account collection.
 */
export async function loginAccount(
  role: AuthRole,
  payload: LoginPayload
): Promise<AuthActionResult<AuthSession>> {
  await ensureDemoAccountsSeeded();

  const identifier = payload.identifier.trim().toLowerCase();
  const password = payload.password;

  if (!identifier) {
    return { success: false, message: 'Please enter your email address or username.' };
  }
  if (!password) {
    return { success: false, message: 'Please enter your password.' };
  }

  const accounts = readStoredAccounts(role);
  const matchedAccount = accounts.find(
    (acc) =>
      acc.email.toLowerCase() === identifier || acc.username.toLowerCase() === identifier
  );

  if (!matchedAccount) {
    return {
      success: false,
      message:
        role === 'seller'
          ? 'No Seller account found with those credentials. Please check your details or register as a Seller.'
          : 'No User account found with those credentials. Please check your details or create a User account.'
    };
  }

  const candidateHash = await hashPasswordForDemo(password, role);
  if (candidateHash !== matchedAccount.passwordHash) {
    return { success: false, message: 'Incorrect password. Please try again or reset your password.' };
  }

  if (!matchedAccount.isVerified) {
    const now = Date.now();
    savePendingChallenge({
      role,
      purpose: 'register',
      email: matchedAccount.email,
      fullName: matchedAccount.fullName,
      createdAt: now,
      resendAvailableAt: now + OTP_RESEND_COOLDOWN_SECONDS * 1000
    });
    return {
      success: false,
      message: 'Your account is pending OTP verification. Please complete OTP verification to sign in.'
    };
  }

  const session = accountToSession(matchedAccount, Boolean(payload.rememberMe));
  saveActiveSession(session);
  return {
    success: true,
    message: role === 'seller' ? 'Welcome back to your Seller Dashboard!' : 'Welcome back to B Reality!',
    data: session
  };
}

/**
 * Registers a new User or Seller in their respective isolated collection
 * and creates a pending OTP verification challenge.
 */
export async function registerAccount(
  role: AuthRole,
  payload: RegisterPayload
): Promise<AuthActionResult<PendingAuthChallenge>> {
  await ensureDemoAccountsSeeded();

  const fullName = payload.fullName.trim();
  const companyName = payload.companyName?.trim();
  const email = payload.email.trim().toLowerCase();
  const phone = payload.phone.trim();

  if (fullName.length < 2) {
    return { success: false, message: 'Please enter your full name (at least 2 characters).' };
  }
  if (!validateEmailFormat(email)) {
    return { success: false, message: 'Please enter a valid email address.' };
  }
  if (!validateMobileFormat(phone)) {
    return { success: false, message: 'Please enter a valid 10-digit mobile number.' };
  }
  if (payload.password.length < 6) {
    return { success: false, message: 'Password must be at least 6 characters long.' };
  }
  if (payload.password !== payload.confirmPassword) {
    return { success: false, message: 'Password and Confirm Password do not match.' };
  }

  const accounts = readStoredAccounts(role);
  const existing = accounts.find((acc) => acc.email.toLowerCase() === email);
  if (existing && existing.isVerified) {
    return {
      success: false,
      message:
        role === 'seller'
          ? 'A Seller account with this email is already registered. Please log in instead.'
          : 'A User account with this email is already registered. Please log in instead.'
    };
  }

  const passwordHash = await hashPasswordForDemo(payload.password, role);
  const generatedUsername = email.split('@')[0].replace(/[^a-z0-9._-]/g, '') || `${role}_${Date.now()}`;
  const nowDate = new Date();
  const monthYear = nowDate.toLocaleString('en-US', { month: 'short', year: 'numeric' });

  const newAccount: AuthAccount = {
    id: existing?.id || `${role === 'seller' ? 'seller' : 'user'}-${Date.now()}`,
    role,
    fullName,
    username: generatedUsername,
    email,
    phone,
    companyName: role === 'seller' ? companyName || undefined : undefined,
    city: 'Visakhapatnam',
    avatar: DEFAULT_AVATARS[role],
    memberSince: monthYear,
    isVerified: false,
    passwordHash,
    createdAt: nowDate.toISOString()
  };

  const updatedAccounts = existing
    ? accounts.map((acc) => (acc.email.toLowerCase() === email ? newAccount : acc))
    : [newAccount, ...accounts];
  writeStoredAccounts(role, updatedAccounts);

  const now = Date.now();
  const challenge: PendingAuthChallenge = {
    role,
    purpose: 'register',
    email,
    fullName,
    createdAt: now,
    resendAvailableAt: now + OTP_RESEND_COOLDOWN_SECONDS * 1000
  };
  savePendingChallenge(challenge);

  return {
    success: true,
    message: IS_DEMO_AUTH_ENABLED
      ? DEMO_OTP_NOTICE_MESSAGE
      : 'Verification OTP generated. Please check your verification code.',
    data: challenge
  };
}

/**
 * Verifies the registration OTP for the specified role and activates the account.
 */
export async function verifyRegistrationOtp(
  role: AuthRole,
  otpInput: string
): Promise<AuthActionResult<{ email: string }>> {
  const challenge = getPendingChallenge(role);
  if (!challenge || challenge.purpose !== 'register') {
    return {
      success: false,
      message: 'No pending verification session found. Please register or log in again.'
    };
  }

  const normalizedOtp = otpInput.replace(/\s+/g, '');
  if (!normalizedOtp) {
    return { success: false, message: 'Please enter the verification OTP.' };
  }

  const isOtpValid = IS_DEMO_AUTH_ENABLED && normalizedOtp === DEMO_STATIC_OTP;
  if (!isOtpValid) {
    return {
      success: false,
      message: IS_DEMO_AUTH_ENABLED
        ? `Invalid OTP. ${DEMO_OTP_NOTICE_MESSAGE}`
        : 'Invalid verification OTP. Please try again.'
    };
  }

  const accounts = readStoredAccounts(role);
  const found = accounts.some((acc) => acc.email.toLowerCase() === challenge.email.toLowerCase());
  if (!found) {
    return { success: false, message: 'Account record could not be found. Please register again.' };
  }

  const updatedAccounts = accounts.map((acc) =>
    acc.email.toLowerCase() === challenge.email.toLowerCase()
      ? { ...acc, isVerified: true }
      : acc
  );
  writeStoredAccounts(role, updatedAccounts);
  clearPendingChallenge(role);

  return {
    success: true,
    message:
      role === 'seller'
        ? 'Seller account verified and activated! You can now sign in to your Seller Dashboard.'
        : 'User account verified and activated! You can now sign in to your account.',
    data: { email: challenge.email }
  };
}

/**
 * Resends the static demo OTP and refreshes the cooldown timer.
 */
export async function resendOtpChallenge(
  role: AuthRole
): Promise<AuthActionResult<PendingAuthChallenge>> {
  const existing = getPendingChallenge(role);
  if (!existing) {
    return { success: false, message: 'Verification session expired. Please start again.' };
  }

  const now = Date.now();
  const refreshed: PendingAuthChallenge = {
    ...existing,
    createdAt: now,
    resendAvailableAt: now + OTP_RESEND_COOLDOWN_SECONDS * 1000
  };
  savePendingChallenge(refreshed);

  return {
    success: true,
    message: IS_DEMO_AUTH_ENABLED
      ? DEMO_OTP_NOTICE_MESSAGE
      : 'A new verification code has been generated.',
    data: refreshed
  };
}

/**
 * Step 1 of Forgot Password: checks registered email in the role's collection
 * and starts an isolated password reset OTP challenge.
 */
export async function requestPasswordReset(
  role: AuthRole,
  emailInput: string
): Promise<AuthActionResult<PendingAuthChallenge>> {
  await ensureDemoAccountsSeeded();

  const email = emailInput.trim().toLowerCase();
  if (!validateEmailFormat(email)) {
    return { success: false, message: 'Please enter a valid registered email address.' };
  }

  const accounts = readStoredAccounts(role);
  const matched = accounts.find((acc) => acc.email.toLowerCase() === email);
  if (!matched) {
    return {
      success: false,
      message:
        role === 'seller'
          ? 'No registered Seller account found with this email address.'
          : 'No registered User account found with this email address.'
    };
  }

  const now = Date.now();
  const challenge: PendingAuthChallenge = {
    role,
    purpose: 'reset-password',
    email: matched.email,
    fullName: matched.fullName,
    otpVerified: false,
    createdAt: now,
    resendAvailableAt: now + OTP_RESEND_COOLDOWN_SECONDS * 1000
  };
  savePendingChallenge(challenge);

  return {
    success: true,
    message: IS_DEMO_AUTH_ENABLED
      ? DEMO_OTP_NOTICE_MESSAGE
      : 'Password reset verification code generated.',
    data: challenge
  };
}

/**
 * Step 2 of Forgot Password: validates the OTP (`123` in demo mode) before allowing reset.
 */
export async function verifyPasswordResetOtp(
  role: AuthRole,
  otpInput: string
): Promise<AuthActionResult<PendingAuthChallenge>> {
  const challenge = getPendingChallenge(role);
  if (!challenge || challenge.purpose !== 'reset-password') {
    return {
      success: false,
      message: 'Password reset session not found. Please enter your registered email again.'
    };
  }

  const normalizedOtp = otpInput.replace(/\s+/g, '');
  if (!normalizedOtp) {
    return { success: false, message: 'Please enter the OTP to continue.' };
  }

  const isOtpValid = IS_DEMO_AUTH_ENABLED && normalizedOtp === DEMO_STATIC_OTP;
  if (!isOtpValid) {
    return {
      success: false,
      message: IS_DEMO_AUTH_ENABLED
        ? `Invalid OTP. ${DEMO_OTP_NOTICE_MESSAGE}`
        : 'Invalid verification OTP.'
    };
  }

  const verifiedChallenge: PendingAuthChallenge = {
    ...challenge,
    otpVerified: true
  };
  savePendingChallenge(verifiedChallenge);

  return {
    success: true,
    message: 'OTP verified. You can now set a new password.',
    data: verifiedChallenge
  };
}

/**
 * Step 3 of Forgot Password: updates the password hash in the role's isolated account list.
 */
export async function resetAccountPassword(
  role: AuthRole,
  newPassword: string,
  confirmPassword: string
): Promise<AuthActionResult> {
  const challenge = getPendingChallenge(role);
  if (!challenge || challenge.purpose !== 'reset-password' || !challenge.otpVerified) {
    return {
      success: false,
      message: 'Please complete email and OTP verification before resetting your password.'
    };
  }

  if (newPassword.length < 6) {
    return { success: false, message: 'New password must be at least 6 characters long.' };
  }
  if (newPassword !== confirmPassword) {
    return { success: false, message: 'New Password and Confirm New Password do not match.' };
  }

  const accounts = readStoredAccounts(role);
  const newHash = await hashPasswordForDemo(newPassword, role);
  let updated = false;

  const nextAccounts = accounts.map((acc) => {
    if (acc.email.toLowerCase() === challenge.email.toLowerCase()) {
      updated = true;
      return { ...acc, passwordHash: newHash, isVerified: true };
    }
    return acc;
  });

  if (!updated) {
    return { success: false, message: 'Account not found. Please try again.' };
  }

  writeStoredAccounts(role, nextAccounts);
  clearPendingChallenge(role);

  return {
    success: true,
    message: 'Password updated successfully! Please sign in with your new password.'
  };
}

/**
 * Changes the password for an already authenticated User or Seller account.
 * Completely separate from Forgot Password; validates the current password first.
 */
export async function changeAccountPassword(
  role: AuthRole,
  currentPassword: string,
  newPassword: string,
  confirmPassword: string
): Promise<AuthActionResult> {
  await ensureDemoAccountsSeeded();

  const activeSession = getActiveSession(role);
  if (!activeSession) {
    return {
      success: false,
      message: 'You must be signed in to change your password.'
    };
  }

  if (!currentPassword) {
    return { success: false, message: 'Please enter your current password.' };
  }
  if (newPassword.length < 6) {
    return { success: false, message: 'New password must be at least 6 characters long.' };
  }
  if (newPassword !== confirmPassword) {
    return { success: false, message: 'New Password and Confirm New Password do not match.' };
  }
  if (currentPassword === newPassword) {
    return {
      success: false,
      message: 'New password must be different from your current password.'
    };
  }

  const accounts = readStoredAccounts(role);
  const matched = accounts.find(
    (acc) =>
      acc.id === activeSession.id ||
      acc.email.toLowerCase() === activeSession.email.toLowerCase()
  );

  if (!matched) {
    return { success: false, message: 'Account record could not be found.' };
  }

  const currentHash = await hashPasswordForDemo(currentPassword, role);
  if (currentHash !== matched.passwordHash) {
    return { success: false, message: 'Current password is incorrect. Please try again.' };
  }

  const newHash = await hashPasswordForDemo(newPassword, role);
  const nextAccounts = accounts.map((acc) =>
    acc.id === matched.id ? { ...acc, passwordHash: newHash } : acc
  );
  writeStoredAccounts(role, nextAccounts);

  return {
    success: true,
    message: 'Your password has been updated successfully!'
  };
}

/**
 * Updates profile details for the active User or Seller session and persists to that role's account store.
 */
export function updateAccountProfile(
  role: AuthRole,
  updates: Partial<
    Pick<AuthSession, 'fullName' | 'email' | 'phone' | 'city' | 'companyName' | 'avatar'>
  >
): AuthSession | null {
  const current = getActiveSession(role);
  if (!current) return null;

  const updatedSession: AuthSession = {
    ...current,
    fullName: updates.fullName?.trim() || current.fullName,
    email: updates.email?.trim() || current.email,
    phone: updates.phone?.trim() || current.phone,
    city: updates.city || current.city,
    avatar: updates.avatar || current.avatar,
    companyName:
      role === 'seller'
        ? updates.companyName !== undefined
          ? updates.companyName.trim()
          : current.companyName
        : undefined
  };

  saveActiveSession(updatedSession);

  const accounts = readStoredAccounts(role);
  const nextAccounts = accounts.map((acc) =>
    acc.id === current.id
      ? {
          ...acc,
          fullName: updatedSession.fullName,
          email: updatedSession.email,
          phone: updatedSession.phone,
          city: updatedSession.city,
          avatar: updatedSession.avatar,
          companyName: updatedSession.companyName
        }
      : acc
  );
  writeStoredAccounts(role, nextAccounts);

  return updatedSession;
}
