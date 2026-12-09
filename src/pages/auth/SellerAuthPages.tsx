import React from 'react';
import {
  AuthForgotPasswordView,
  AuthLoginView,
  AuthRegisterView,
  AuthResetPasswordView,
  AuthVerifyOtpView
} from '../../components/auth/AuthFlowViews';

export const SellerLogin: React.FC = () => <AuthLoginView role="seller" />;
export const SellerRegister: React.FC = () => <AuthRegisterView role="seller" />;
export const SellerVerifyOtp: React.FC = () => <AuthVerifyOtpView role="seller" />;
export const SellerForgotPassword: React.FC = () => <AuthForgotPasswordView role="seller" />;
export const SellerResetPassword: React.FC = () => <AuthResetPasswordView role="seller" />;
