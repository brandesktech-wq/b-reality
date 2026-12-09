import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Store, User } from 'lucide-react';
import { AuthRole } from '../../types';
import userAuthImage from '../../assets/images/hero_telugu_villa_1795699968881.jpg';
import sellerAuthImage from '../../assets/images/hero_telugu_city_1795699967841.jpg';
import { assetUrl } from '../../utils/assetUrl';

interface AuthLayoutProps {
  role: AuthRole;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const SIDE_PANEL_CONTENT: Record<
  AuthRole,
  {
    badge: string;
    headline: string;
    description: string;
    image: string;
    highlights: string[];
    switchPrompt: string;
    switchLabel: string;
    switchTo: string;
  }
> = {
  user: {
    badge: 'Buyer & Tenant Portal',
    headline: 'Find Verified Homes & Plots Across Prime Cities',
    description:
      'Save shortlisted properties, track your site visit enquiries, and connect directly with verified sellers on B Reality.',
    image: userAuthImage,
    highlights: [
      'Direct enquiries with verified property owners & developers',
      'Save favorite flats, villas, plots, and commercial spaces',
      'Track conversation history and site visit schedules'
    ],
    switchPrompt: 'Want to list or sell your property?',
    switchLabel: 'Go to Seller Login',
    switchTo: '/seller/login'
  },
  seller: {
    badge: 'Seller & Builder Portal',
    headline: 'List Your Properties & Reach Serious Buyers Faster',
    description:
      'Publish residential plots, apartments, villas, and commercial spaces with a dedicated Seller Dashboard built for high-intent leads.',
    image: sellerAuthImage,
    highlights: [
      'Publish and manage all your property listings in one place',
      'Track listing review status and live buyer enquiries',
      'Respond directly to potential homebuyers & investors'
    ],
    switchPrompt: 'Looking to buy or explore properties?',
    switchLabel: 'Go to User Login',
    switchTo: '/user/login'
  }
};

export const AuthLayout: React.FC<AuthLayoutProps> = ({ role, title, subtitle, children }) => {
  const panel = SIDE_PANEL_CONTENT[role];

  return (
    <section className="min-h-[calc(100vh-72px)] bg-[#F5F9F6] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="max-w-5xl w-full mx-auto">
        <div className="bg-white rounded-3xl shadow-xl shadow-[#0B6638]/8 border border-[#E5EBE6] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Real Estate Visual Side Panel (Desktop) */}
          <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-8 xl:p-10 bg-[#0B6638] text-white overflow-hidden">
            <img
              src={panel.image}
              alt={role === 'seller' ? 'B Reality Seller Portal' : 'B Reality User Portal'}
              className="absolute inset-0 w-full h-full object-cover opacity-30 select-none"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#074425]/85 via-[#0B6638]/88 to-[#06361D]/95" />

            <div className="relative z-10 space-y-6">
              <Link to="/" className="inline-flex items-center">
                <img
                  src={assetUrl('/assets/b-reality-logo.png')}
                  alt="B Reality"
                  className="h-9 w-auto object-contain select-none"
                />
              </Link>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold tracking-wide text-emerald-50">
                {role === 'seller' ? (
                  <Store className="w-3.5 h-3.5 text-emerald-200" />
                ) : (
                  <User className="w-3.5 h-3.5 text-emerald-200" />
                )}
                <span>{panel.badge}</span>
              </div>

              <div className="space-y-3">
                <h2 className="text-2xl xl:text-[26px] font-extrabold leading-tight tracking-tight text-white">
                  {panel.headline}
                </h2>
                <p className="text-sm text-emerald-100/90 leading-relaxed">{panel.description}</p>
              </div>
            </div>

            <div className="relative z-10 space-y-4 pt-8 border-t border-white/15">
              <ul className="space-y-2.5">
                {panel.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs text-emerald-50/95">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex items-center gap-2 text-[11px] text-emerald-200/90">
                <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Separate, role-protected authentication for B Reality</span>
              </div>
            </div>
          </div>

          {/* Right Form Container */}
          <div className="lg:col-span-7 p-6 sm:p-8 xl:p-10 flex flex-col justify-between">
            <div>
              {/* Mobile Role Badge */}
              <div className="flex items-center justify-between gap-3 mb-5">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                    role === 'seller'
                      ? 'bg-[#0B6638]/10 text-[#0B6638] border-[#0B6638]/25'
                      : 'bg-emerald-50 text-[#16864A] border-emerald-200'
                  }`}
                >
                  {role === 'seller' ? (
                    <Store className="w-3.5 h-3.5" />
                  ) : (
                    <User className="w-3.5 h-3.5" />
                  )}
                  <span>{role === 'seller' ? 'Seller Account' : 'User Account'}</span>
                </span>
                <Link
                  to="/"
                  className="text-xs font-semibold text-[#748078] hover:text-[#0B6638] transition-colors"
                >
                  Back to Home
                </Link>
              </div>

              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202B24] tracking-tight">
                  {title}
                </h1>
                <p className="text-sm text-[#5F6D64] mt-1.5 leading-relaxed">{subtitle}</p>
              </div>

              {children}
            </div>

            {/* Clean Portal Switch Footer */}
            <div className="mt-8 pt-5 border-t border-[#E5EBE6] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#5F6D64]">
              <span>{panel.switchPrompt}</span>
              <Link
                to={panel.switchTo}
                className="font-bold text-[#0B6638] hover:text-[#16864A] hover:underline transition-colors"
              >
                {panel.switchLabel} →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
