/**
 * Centralized Development / Demo Authentication Configuration for B Reality.
 *
 * SECURITY & PRODUCTION MIGRATION NOTE:
 * - This file is the single source of truth for static demo credentials and demo OTP
 *   while running the frontend-only static authentication layer.
 * - For production deployment with Node.js, Express.js, and MongoDB:
 *   1. Set VITE_DEMO_AUTH=false in the production environment.
 *   2. Replace the localStorage implementation inside src/services/authService.ts
 *      with real /api/user/auth/* and /api/seller/auth/* backend API calls using
 *      bcrypt password hashing, cryptographic random OTPs with expiry, and HttpOnly JWT sessions.
 */

export const IS_DEMO_AUTH_ENABLED: boolean =
  import.meta.env.DEV || import.meta.env.VITE_DEMO_AUTH !== 'false';

export const AUTH_STORAGE_KEYS = {
  userAccounts: 'b_reality_user_accounts',
  sellerAccounts: 'b_reality_seller_accounts',
  userSession: 'b_reality_user_session',
  sellerSession: 'b_reality_seller_session',
  userOtpChallenge: 'b_reality_user_otp_challenge',
  sellerOtpChallenge: 'b_reality_seller_otp_challenge'
} as const;

export const DEMO_STATIC_OTP = '123';
export const OTP_RESEND_COOLDOWN_SECONDS = 30;
export const DEMO_OTP_NOTICE_MESSAGE = 'Demo OTP generated. Use 123 for verification.';

export interface DemoAccountSeed {
  id: string;
  role: 'user' | 'seller';
  username: string;
  email: string;
  password: string;
  fullName: string;
  phone: string;
  city: string;
  companyName?: string;
  avatar: string;
  memberSince: string;
}

export const DEMO_ACCOUNTS: Record<'user' | 'seller', DemoAccountSeed> = {
  user: {
    id: 'usr-demo-1',
    role: 'user',
    username: 'user',
    email: 'user@breality.demo',
    password: 'pass123',
    fullName: 'Vikramaditya Roy',
    phone: '9845011223',
    city: 'Visakhapatnam',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    memberSince: 'Jan 2025'
  },
  seller: {
    id: 'ven-1',
    role: 'seller',
    username: 'admin',
    email: 'admin@breality.demo',
    password: 'pass123',
    fullName: 'Venkata Rao Estates',
    companyName: 'Coastal Realty Developers',
    phone: '9848012345',
    city: 'Visakhapatnam',
    avatar:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
    memberSince: 'Oct 2024'
  }
};
