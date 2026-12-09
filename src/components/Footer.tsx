import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Youtube,
  ArrowRight,
  Phone,
  Mail,
  MessageCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { assetUrl } from '../utils/assetUrl';

// Configurable store URLs — replace with live store links once published
export const APP_DOWNLOAD_LINKS = {
  googlePlay: '#google-play-store',
  appleAppStore: '#apple-app-store'
};

// Reuses existing portal contact details — WhatsApp URL is configurable
export const FOOTER_CONTACT_LINKS = {
  mobileDisplay: '9199999999',
  mobileHref: 'tel:9199999999',
  whatsappDisplay: '9199999999',
  whatsappHref: 'https://wa.me/9199999999',
  emailDisplay: 'mail@yourdomain.com',
  emailHref: 'mailto:mail@yourdomain.com'
};

export const Footer: React.FC = () => {
  const navigate = useNavigate();
  const { isSellerAuthenticated, isUserAuthenticated, openSellerRequiredModal } = useAuth();

  const handlePostProperty = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isSellerAuthenticated) {
      navigate('/seller/post-property');
    } else if (isUserAuthenticated) {
      openSellerRequiredModal();
    } else {
      navigate('/seller/login');
    }
  };

  return (
    <footer className="bg-[#0B6638] text-white pt-14 pb-8 border-t border-[#16864A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Five Balanced Columns on Desktop, Three on Tablet, Stacked on Mobile */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-6 pb-12">
          {/* COLUMN 1 – BRAND INFORMATION */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center">
              <img
                src={assetUrl('/assets/b-reality-logo.png')}
                alt="B Reality"
                loading="lazy"
                className="h-10 w-auto object-contain select-none"
              />
            </Link>
            <p className="text-sm text-emerald-100/80 leading-relaxed">
              India’s premier real estate marketplace. Connecting buyers, tenants, and verified property vendors with transparency, accurate pricing, and legal clarity.
            </p>
            {/* Social Media Icons */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white hover:text-[#0B6638] flex items-center justify-center text-white transition-all cursor-pointer"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white hover:text-[#0B6638] flex items-center justify-center text-white transition-all cursor-pointer"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white hover:text-[#0B6638] flex items-center justify-center text-white transition-all cursor-pointer"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white hover:text-[#0B6638] flex items-center justify-center text-white transition-all cursor-pointer"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white hover:text-[#0B6638] flex items-center justify-center text-white transition-all cursor-pointer"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* COLUMN 2 – QUICK LINKS */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-emerald-100/90">
              <li>
                <Link to="/" className="hover:text-white flex items-center gap-1.5 transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" /> Home
                </Link>
              </li>
              <li>
                <Link to="/properties" className="hover:text-white flex items-center gap-1.5 transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" /> Properties
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white flex items-center gap-1.5 transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" /> Contact Us
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handlePostProperty}
                  className="hover:text-white flex items-center gap-1.5 transition-colors text-left cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" /> Post Property
                </button>
              </li>
            </ul>
          </div>

          {/* COLUMN 3 – IMPORTANT LINKS */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase">
              Important Links
            </h3>
            <ul className="space-y-2.5 text-sm text-emerald-100/90">
              <li>
                <Link to="/terms" className="hover:text-white flex items-center gap-1.5 transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" /> Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-white flex items-center gap-1.5 transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" /> Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/careers" className="hover:text-white flex items-center gap-1.5 transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" /> Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* COLUMN 4 – DOWNLOAD APP BADGES ONLY (NO HEADING) */}
          <div className="flex flex-col justify-start">
            <div className="flex flex-wrap lg:flex-col items-start gap-3">
              {/* Google Play Store Badge */}
              <a
                href={APP_DOWNLOAD_LINKS.googlePlay}
                aria-label="Get it on Google Play"
                className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#F5F9F6] text-[#101510] shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-95 min-h-[46px] min-w-[152px]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-6 h-6 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M3.609 1.814L13.792 12 3.61 22.186a1.96 1.96 0 0 1-.609-1.425V3.239c0-.55.224-1.055.608-1.425z"
                  />
                  <path
                    fill="#34A853"
                    d="M17.207 8.585L13.792 12l3.415 3.415 3.854-2.189c.732-.416.732-1.471 0-1.887l-3.854-2.754z"
                  />
                  <path
                    fill="#FBBC04"
                    d="M17.207 8.585L5.012 1.659c-.511-.29-1.077-.213-1.403.155L13.792 12l3.415-3.415z"
                  />
                  <path
                    fill="#EA4335"
                    d="M13.792 12L3.609 22.186c.326.368.892.445 1.403.155l12.195-6.926L13.792 12z"
                  />
                </svg>
                <div className="text-left leading-tight">
                  <span className="block text-[9px] font-semibold uppercase tracking-wide text-[#526058]">
                    Get it on
                  </span>
                  <span className="block text-xs font-extrabold text-[#101510] whitespace-nowrap">
                    Google Play
                  </span>
                </div>
              </a>

              {/* Apple App Store Badge */}
              <a
                href={APP_DOWNLOAD_LINKS.appleAppStore}
                aria-label="Download on the App Store"
                className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#F5F9F6] text-[#101510] shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-95 min-h-[46px] min-w-[152px]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-6 h-6 shrink-0 fill-[#101510]"
                  aria-hidden="true"
                >
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.67-.81 1.12-1.94 1-3.08-.96.04-2.13.64-2.82 1.45-.61.7-.115 1.85-1 2.96 1.07.08 2.16-.52 2.82-1.33z" />
                </svg>
                <div className="text-left leading-tight">
                  <span className="block text-[9px] font-semibold tracking-wide text-[#526058]">
                    Download on the
                  </span>
                  <span className="block text-xs font-extrabold text-[#101510] whitespace-nowrap">
                    App Store
                  </span>
                </div>
              </a>
            </div>
          </div>

          {/* COLUMN 5 – REACH TO US */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase">
              Reach to Us
            </h3>
            <ul className="space-y-3 text-sm text-emerald-100/90">
              <li>
                <a
                  href={FOOTER_CONTACT_LINKS.mobileHref}
                  className="hover:text-white flex items-center gap-2.5 transition-colors"
                >
                  <Phone className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>{FOOTER_CONTACT_LINKS.mobileDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={FOOTER_CONTACT_LINKS.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white flex items-center gap-2.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>WhatsApp: {FOOTER_CONTACT_LINKS.whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={FOOTER_CONTACT_LINKS.emailHref}
                  className="hover:text-white flex items-center gap-2.5 transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>{FOOTER_CONTACT_LINKS.emailDisplay}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Thin Separator Line & Centered Copyright */}
        <div className="border-t border-white/15 pt-6 pb-2">
          <p className="text-center text-xs sm:text-sm text-emerald-100/85">
            All Rights Reserved by B Reality. Developed by Brandesk.
          </p>
        </div>
      </div>
    </footer>
  );
};
