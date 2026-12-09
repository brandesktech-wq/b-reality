import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SellerAccessGuardProps {
  children: React.ReactNode;
}

/**
 * Enforces strict Seller-only route protection across all Seller Dashboard & Property Posting routes.
 * - Unauthenticated guests are redirected to /seller/login.
 * - Normal Users see a clear Seller Registration Required wall and cannot access Seller tools.
 */
export const SellerAccessGuard: React.FC<SellerAccessGuardProps> = ({ children }) => {
  const { isSellerAuthenticated, sellerSession, isUserAuthenticated } = useAuth();

  if (isSellerAuthenticated && sellerSession) {
    return <>{children}</>;
  }

  if (isUserAuthenticated) {
    return (
      <section className="min-h-[calc(100vh-72px)] bg-[#F5F9F6] py-16 px-4 flex items-center">
        <div className="max-w-lg mx-auto bg-white rounded-3xl border border-[#E5EBE6] p-8 shadow-lg text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-[#202B24]">Seller Registration Required</h1>
            <p className="text-sm text-[#5F6D64] leading-relaxed">
              You are currently signed in as a <strong>User</strong>. Posting properties and
              managing listings require a dedicated <strong>Seller account</strong>.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              to="/seller/register"
              className="flex-1 py-3 px-4 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white text-sm font-bold transition-colors"
            >
              Register as Seller
            </Link>
            <Link
              to="/seller/login"
              className="flex-1 py-3 px-4 rounded-xl border border-[#0B6638] text-[#0B6638] hover:bg-[#F5F9F6] text-sm font-bold transition-colors"
            >
              Seller Login
            </Link>
          </div>
          <div className="pt-2">
            <Link
              to="/user/dashboard"
              className="text-xs font-bold text-[#748078] hover:text-[#0B6638] hover:underline"
            >
              Return to User Dashboard →
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return <Navigate to="/seller/login" replace />;
};
