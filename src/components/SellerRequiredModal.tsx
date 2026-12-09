import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, X, ShieldAlert, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const SellerRequiredModal: React.FC = () => {
  const navigate = useNavigate();
  const { isSellerRequiredModalOpen, closeSellerRequiredModal } = useAuth();

  if (!isSellerRequiredModalOpen) return null;

  const handleGoTo = (path: string) => {
    closeSellerRequiredModal();
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={closeSellerRequiredModal}
      role="dialog"
      aria-modal="true"
      aria-labelledby="seller-required-heading"
    >
      <div
        className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#E5EBE6] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0B6638] px-6 py-5 text-white flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 id="seller-required-heading" className="text-lg font-extrabold leading-tight">
                Seller Account Required
              </h2>
              <p className="text-xs text-emerald-100/90 mt-0.5">
                Separate account needed to post properties
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeSellerRequiredModal}
            aria-label="Close notice"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm leading-relaxed">
              You are currently signed in with a <strong>User account</strong>. To post and manage
              property listings on B Reality, please register or sign in with a dedicated{' '}
              <strong>Seller account</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => handleGoTo('/seller/register')}
              className="flex-1 py-3 px-4 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
            >
              <span>Register as Seller</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleGoTo('/seller/login')}
              className="flex-1 py-3 px-4 rounded-xl border border-[#0B6638] text-[#0B6638] hover:bg-[#F5F9F6] text-sm font-bold transition-colors cursor-pointer"
            >
              Seller Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
