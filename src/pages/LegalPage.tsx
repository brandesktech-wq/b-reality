import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Breadcrumb } from '../components/Breadcrumb';
import { Shield, FileText, Briefcase, ArrowLeft } from 'lucide-react';

export const LegalPage: React.FC = () => {
  const { pathname } = useLocation();

  const isPrivacy = pathname.includes('privacy');
  const isCareers = pathname.includes('careers');

  const title = isCareers
    ? 'Careers at B Reality'
    : isPrivacy
    ? 'Privacy Policy'
    : 'Terms & Conditions';

  const icon = isCareers ? Briefcase : isPrivacy ? Shield : FileText;
  const Icon = icon;

  return (
    <div className="min-h-screen bg-[#F5F9F6] py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: 'Home', url: '/' },
            { label: title }
          ]}
        />

        <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-10 shadow-xs mt-4">
          <div className="flex items-center gap-3 pb-6 border-b border-[#E5EBE6] mb-8">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#16864A] flex items-center justify-center font-bold">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#202B24] tracking-tight">
                {title}
              </h1>
              <p className="text-xs text-[#748078] mt-1">
                Last updated: November 2026 • Official Document of B Reality Technologies India
              </p>
            </div>
          </div>

          {isCareers ? (
            <div className="space-y-6 text-sm text-[#202B24] leading-relaxed">
              <p>
                Join B Reality in building India’s most trusted and transparent multi-vendor real estate marketplace. We are constantly expanding our engineering, legal verification, and customer success teams.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl border border-[#E5EBE6] bg-[#F5F9F6]">
                  <h3 className="font-bold text-[#16864A]">Senior Full-Stack Engineer</h3>
                  <p className="text-xs text-[#748078] mt-1">Remote / Hyderabad, India • Full Time</p>
                </div>
                <div className="p-4 rounded-xl border border-[#E5EBE6] bg-[#F5F9F6]">
                  <h3 className="font-bold text-[#16864A]">Real Estate Legal Verification Lead</h3>
                  <p className="text-xs text-[#748078] mt-1">Visakhapatnam, India • Full Time</p>
                </div>
              </div>
              <p className="text-xs text-[#748078] pt-4">
                To submit your resume, please email your profile to <strong className="text-[#202B24]">careers@breality.in</strong>.
              </p>
            </div>
          ) : isPrivacy ? (
            <div className="space-y-5 text-sm text-[#202B24] leading-relaxed">
              <p>
                At B Reality, we take your privacy and data security with utmost seriousness. This policy outlines how your personal details, property enquiries, and verification documentation are gathered and protected.
              </p>
              <h2 className="font-bold text-base text-[#202B24] pt-2">1. Data We Collect</h2>
              <p className="text-xs text-[#748078]">
                We only collect contact details (name, email, phone number) provided willingly during account creation or property enquiries to connect you directly with verified sellers.
              </p>
              <h2 className="font-bold text-base text-[#202B24] pt-2">2. Zero Unauthorized Sharing</h2>
              <p className="text-xs text-[#748078]">
                Your information is never sold to third-party telemarketers or unauthorized broker networks.
              </p>
            </div>
          ) : (
            <div className="space-y-5 text-sm text-[#202B24] leading-relaxed">
              <p>
                Welcome to B Reality. By accessing our website, listing properties, or submitting enquiries, you agree to comply with our platform policies and RERA guidelines.
              </p>
              <h2 className="font-bold text-base text-[#202B24] pt-2">1. Listing Authenticity</h2>
              <p className="text-xs text-[#748078]">
                All registered vendors and direct owners warrant that the property descriptions, approvals (VMRDA, CRDA, GHMC, RERA), and titles are accurate and lawfully held.
              </p>
              <h2 className="font-bold text-base text-[#202B24] pt-2">2. Marketplace Disclaimer</h2>
              <p className="text-xs text-[#748078]">
                B Reality acts as an aggregator platform providing direct owner-to-buyer connectivity. Prospective buyers are advised to perform standard legal due diligence.
              </p>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-[#E5EBE6]">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#16864A] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
