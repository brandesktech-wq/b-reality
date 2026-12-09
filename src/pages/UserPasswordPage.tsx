import React from 'react';
import { Navigate } from 'react-router-dom';
import { UserSidebar } from '../components/UserSidebar';
import { ChangePasswordForm } from '../components/auth/ChangePasswordForm';
import { useAuth } from '../context/AuthContext';

export const UserPasswordPage: React.FC = () => {
  const { isUserAuthenticated, userSession } = useAuth();

  if (!isUserAuthenticated || !userSession) {
    return <Navigate to="/user/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#F5F9F6] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <UserSidebar activeTab="password" />
          <main className="flex-1 w-full min-w-0">
            <ChangePasswordForm role="user" />
          </main>
        </div>
      </div>
    </div>
  );
};
