import React from 'react';
import {
  AuthForgotPasswordView,
  AuthLoginView,
  AuthRegisterView,
  AuthResetPasswordView,
  AuthVerifyOtpView
} from '../../components/auth/AuthFlowViews';

export const UserLogin: React.FC = () => <AuthLoginView role="user" />;
export const UserRegister: React.FC = () => <AuthRegisterView role="user" />;
export const UserVerifyOtp: React.FC = () => <AuthVerifyOtpView role="user" />;
export const UserForgotPassword: React.FC = () => <AuthForgotPasswordView role="user" />;
export const UserResetPassword: React.FC = () => <AuthResetPasswordView role="user" />;
