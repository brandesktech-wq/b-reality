import React from 'react';
import { SellerSidebar } from '../../components/SellerSidebar';
import { SellerAccessGuard } from '../../components/seller/SellerAccessGuard';
import { ChangePasswordForm } from '../../components/auth/ChangePasswordForm';

export const SellerPasswordPage: React.FC = () => {
  return (
    <SellerAccessGuard>
      <div className="min-h-screen bg-[#F5F9F6] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <SellerSidebar activeKey="password" />
            <main className="flex-1 w-full min-w-0">
              <ChangePasswordForm role="seller" />
            </main>
          </div>
        </div>
      </div>
    </SellerAccessGuard>
  );
};
