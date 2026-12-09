import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthRole, AuthSession, PendingAuthChallenge, UserProfile } from '../types';
import {
  AuthActionResult,
  LoginPayload,
  RegisterPayload,
  changeAccountPassword,
  clearActiveSession,
  ensureDemoAccountsSeeded,
  getActiveSession,
  getPendingChallenge,
  loginAccount,
  registerAccount,
  requestPasswordReset,
  resendOtpChallenge,
  resetAccountPassword,
  updateAccountProfile,
  verifyPasswordResetOtp,
  verifyRegistrationOtp
} from '../services/authService';

interface AuthContextType {
  // Independent User & Seller sessions
  userSession: AuthSession | null;
  sellerSession: AuthSession | null;
  isUserAuthenticated: boolean;
  isSellerAuthenticated: boolean;

  // Dedicated User & Seller auth operations
  loginWithRole: (role: AuthRole, payload: LoginPayload) => Promise<AuthActionResult<AuthSession>>;
  registerWithRole: (
    role: AuthRole,
    payload: RegisterPayload
  ) => Promise<AuthActionResult<PendingAuthChallenge>>;
  verifyOtpForRole: (role: AuthRole, otp: string) => Promise<AuthActionResult<{ email: string }>>;
  resendOtpForRole: (role: AuthRole) => Promise<AuthActionResult<PendingAuthChallenge>>;
  requestResetForRole: (
    role: AuthRole,
    email: string
  ) => Promise<AuthActionResult<PendingAuthChallenge>>;
  verifyResetOtpForRole: (
    role: AuthRole,
    otp: string
  ) => Promise<AuthActionResult<PendingAuthChallenge>>;
  resetPasswordForRole: (
    role: AuthRole,
    newPassword: string,
    confirmPassword: string
  ) => Promise<AuthActionResult>;
  changePasswordForRole: (
    role: AuthRole,
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ) => Promise<AuthActionResult>;
  getPendingOtpForRole: (role: AuthRole) => PendingAuthChallenge | null;

  updateUserProfile: (
    updates: Partial<Pick<AuthSession, 'fullName' | 'email' | 'phone' | 'city' | 'avatar'>>
  ) => void;
  updateSellerProfile: (
    updates: Partial<
      Pick<AuthSession, 'fullName' | 'email' | 'phone' | 'city' | 'companyName' | 'avatar'>
    >
  ) => void;
  logoutUser: () => void;
  logoutSeller: () => void;

  // Role-aware Post Property modal when a normal User clicks "Post Property"
  isSellerRequiredModalOpen: boolean;
  openSellerRequiredModal: () => void;
  closeSellerRequiredModal: () => void;

  // Backward-compatible fields for PropertyDetails & PropertyContext
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  openLoginModal: (tab?: 'login' | 'register', role?: 'user' | 'vendor' | 'seller') => void;
  updateProfile: (updatedData: Partial<UserProfile>) => void;
  logout: () => void;
}

function sessionToUserProfile(session: AuthSession | null): UserProfile | null {
  if (!session) return null;
  return {
    id: session.id,
    name: session.fullName,
    email: session.email,
    phone: session.phone,
    role: session.role === 'seller' ? 'seller' : 'user',
    avatar: session.avatar,
    city: session.city,
    memberSince: session.memberSince,
    companyName: session.companyName
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const [userSession, setUserSession] = useState<AuthSession | null>(() =>
    getActiveSession('user')
  );
  const [sellerSession, setSellerSession] = useState<AuthSession | null>(() =>
    getActiveSession('seller')
  );
  const [isSellerRequiredModalOpen, setIsSellerRequiredModalOpen] = useState(false);

  // Seed demo accounts (user & seller) cleanly on initial load
  useEffect(() => {
    void ensureDemoAccountsSeeded();
  }, []);

  const loginWithRole = async (
    role: AuthRole,
    payload: LoginPayload
  ): Promise<AuthActionResult<AuthSession>> => {
    const result = await loginAccount(role, payload);
    if (result.success && result.data) {
      if (role === 'seller') {
        setSellerSession(result.data);
      } else {
        setUserSession(result.data);
      }
    }
    return result;
  };

  const registerWithRole = async (
    role: AuthRole,
    payload: RegisterPayload
  ): Promise<AuthActionResult<PendingAuthChallenge>> => {
    return registerAccount(role, payload);
  };

  const verifyOtpForRole = async (
    role: AuthRole,
    otp: string
  ): Promise<AuthActionResult<{ email: string }>> => {
    return verifyRegistrationOtp(role, otp);
  };

  const resendOtpForRole = async (
    role: AuthRole
  ): Promise<AuthActionResult<PendingAuthChallenge>> => {
    return resendOtpChallenge(role);
  };

  const requestResetForRole = async (
    role: AuthRole,
    email: string
  ): Promise<AuthActionResult<PendingAuthChallenge>> => {
    return requestPasswordReset(role, email);
  };

  const verifyResetOtpForRole = async (
    role: AuthRole,
    otp: string
  ): Promise<AuthActionResult<PendingAuthChallenge>> => {
    return verifyPasswordResetOtp(role, otp);
  };

  const resetPasswordForRole = async (
    role: AuthRole,
    newPassword: string,
    confirmPassword: string
  ): Promise<AuthActionResult> => {
    return resetAccountPassword(role, newPassword, confirmPassword);
  };

  const changePasswordForRole = async (
    role: AuthRole,
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ): Promise<AuthActionResult> => {
    return changeAccountPassword(role, currentPassword, newPassword, confirmPassword);
  };

  const getPendingOtpForRole = (role: AuthRole): PendingAuthChallenge | null => {
    return getPendingChallenge(role);
  };

  const updateUserProfile = (
    updates: Partial<Pick<AuthSession, 'fullName' | 'email' | 'phone' | 'city' | 'avatar'>>
  ) => {
    const updated = updateAccountProfile('user', updates);
    if (updated) setUserSession(updated);
  };

  const updateSellerProfile = (
    updates: Partial<
      Pick<AuthSession, 'fullName' | 'email' | 'phone' | 'city' | 'companyName' | 'avatar'>
    >
  ) => {
    const updated = updateAccountProfile('seller', updates);
    if (updated) setSellerSession(updated);
  };

  const logoutUser = () => {
    clearActiveSession('user');
    setUserSession(null);
  };

  const logoutSeller = () => {
    clearActiveSession('seller');
    setSellerSession(null);
  };

  const openSellerRequiredModal = () => setIsSellerRequiredModalOpen(true);
  const closeSellerRequiredModal = () => setIsSellerRequiredModalOpen(false);

  // Route-aware active profile for existing shared components (PropertyDetails, PropertyContext)
  const currentUser = useMemo<UserProfile | null>(() => {
    if (location.pathname.startsWith('/seller')) {
      return sessionToUserProfile(sellerSession);
    }
    if (location.pathname.startsWith('/user')) {
      return sessionToUserProfile(userSession);
    }
    return sessionToUserProfile(userSession || sellerSession);
  }, [location.pathname, userSession, sellerSession]);

  const openLoginModal = (
    tab: 'login' | 'register' = 'login',
    role: 'user' | 'vendor' | 'seller' = 'user'
  ) => {
    const isSeller = role === 'vendor' || role === 'seller';
    const prefix = isSeller ? '/seller' : '/user';
    navigate(`${prefix}/${tab === 'register' ? 'register' : 'login'}`);
  };

  const updateProfile = (updatedData: Partial<UserProfile>) => {
    if (location.pathname.startsWith('/seller') && sellerSession) {
      updateSellerProfile({
        fullName: updatedData.name,
        email: updatedData.email,
        phone: updatedData.phone,
        city: updatedData.city,
        companyName: updatedData.companyName
      });
    } else if (userSession) {
      updateUserProfile({
        fullName: updatedData.name,
        email: updatedData.email,
        phone: updatedData.phone,
        city: updatedData.city
      });
    }
  };

  const logout = () => {
    if (location.pathname.startsWith('/seller')) {
      logoutSeller();
    } else {
      logoutUser();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        userSession,
        sellerSession,
        isUserAuthenticated: Boolean(userSession),
        isSellerAuthenticated: Boolean(sellerSession),
        loginWithRole,
        registerWithRole,
        verifyOtpForRole,
        resendOtpForRole,
        requestResetForRole,
        verifyResetOtpForRole,
        resetPasswordForRole,
        changePasswordForRole,
        getPendingOtpForRole,
        updateUserProfile,
        updateSellerProfile,
        logoutUser,
        logoutSeller,
        isSellerRequiredModalOpen,
        openSellerRequiredModal,
        closeSellerRequiredModal,
        currentUser,
        isAuthenticated: Boolean(currentUser),
        openLoginModal,
        updateProfile,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
