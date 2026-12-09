import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User, Store, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { assetUrl } from '../utils/assetUrl';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Properties', to: '/properties' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact Us', to: '/contact' }
];

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    userSession,
    sellerSession,
    isUserAuthenticated,
    isSellerAuthenticated,
    openSellerRequiredModal
  } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleUserAction = () => {
    navigate(isUserAuthenticated ? '/user/dashboard' : '/user/login');
  };

  const handleSellerAction = () => {
    navigate(isSellerAuthenticated ? '/seller/dashboard' : '/seller/login');
  };

  const handlePostProperty = () => {
    if (isSellerAuthenticated) {
      navigate('/seller/post-property');
    } else if (isUserAuthenticated) {
      openSellerRequiredModal();
    } else {
      navigate('/seller/login');
    }
  };

  const isNavActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const isUserRoute = location.pathname.startsWith('/user');
  const isSellerRoute = location.pathname.startsWith('/seller');

  return (
    <header
      className={`sticky top-0 z-40 w-full bg-[#0B6638] border-b border-white/15 transition-shadow duration-200 ${
        isScrolled ? 'shadow-lg shadow-[#063B20]/30' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 lg:gap-6 h-[72px]">
          {/* LEFT: Complete B Reality Logo (Single Transparent PNG Image) */}
          <Link
            to="/"
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-white rounded-md"
            aria-label="B Reality Home"
          >
            <img
              src={assetUrl('/assets/b-reality-logo.png')}
              alt="B Reality"
              className="h-9 sm:h-10 w-auto object-contain select-none"
            />
          </Link>

          {/* CENTER: Navigation Menu (Home, Properties, Blog, Contact Us) */}
          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-7 xl:gap-8">
            {NAV_LINKS.map((item) => {
              const active = isNavActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative py-2 text-sm font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    active ? 'text-white' : 'text-white/85 hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-white transition-transform duration-200 origin-left ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* RIGHT: Three Separate Actions (User, Seller, Post Property) */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-2.5">
              {/* 1. USER */}
              <button
                type="button"
                onClick={handleUserAction}
                aria-label={isUserAuthenticated ? `User Dashboard (${userSession?.fullName})` : 'User Login'}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  isUserRoute || isUserAuthenticated
                    ? 'border-white/70 bg-white/15 text-white hover:bg-white/20'
                    : 'border-white/35 text-white hover:border-white hover:bg-white/10'
                }`}
              >
                <User className="w-4 h-4 shrink-0" />
                <span>User</span>
                {isUserAuthenticated && (
                  <span
                    className="w-2 h-2 rounded-full bg-emerald-300 shrink-0"
                    title={`Signed in as ${userSession?.fullName}`}
                  />
                )}
              </button>

              {/* 2. SELLER */}
              <button
                type="button"
                onClick={handleSellerAction}
                aria-label={
                  isSellerAuthenticated ? `Seller Dashboard (${sellerSession?.fullName})` : 'Seller Login'
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  isSellerRoute || isSellerAuthenticated
                    ? 'border-white/70 bg-white/15 text-white hover:bg-white/20'
                    : 'border-white/35 text-white hover:border-white hover:bg-white/10'
                }`}
              >
                <Store className="w-4 h-4 shrink-0" />
                <span>Seller</span>
                {isSellerAuthenticated && (
                  <span
                    className="w-2 h-2 rounded-full bg-emerald-300 shrink-0"
                    title={`Signed in as ${sellerSession?.fullName}`}
                  />
                )}
              </button>

              {/* 3. POST PROPERTY */}
              <button
                type="button"
                onClick={handlePostProperty}
                className="px-4 py-2 rounded-lg bg-white hover:bg-[#F5F9F6] text-[#0B6638] text-sm font-bold shadow-sm shadow-black/15 transition-all duration-200 whitespace-nowrap shrink-0 active:scale-95 cursor-pointer"
              >
                Post Property
              </button>
            </div>

            {/* Mobile Hamburger Menu Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2.5 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Toggle Menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-In Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden fixed inset-0 top-[72px] bg-black/50 backdrop-blur-xs z-50"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto w-[82%] max-w-xs h-full bg-[#0B6638] border-l border-white/15 p-6 flex flex-col justify-between overflow-y-auto shadow-2xl"
            >
              <div className="space-y-6">
                <nav className="flex flex-col space-y-1">
                  {NAV_LINKS.map((item) => {
                    const active = isNavActive(item.to);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                          active
                            ? 'bg-white/15 text-white'
                            : 'text-white/85 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>

                {/* Three Separate Actions in Mobile Drawer */}
                <div className="pt-4 border-t border-white/15 space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleUserAction();
                    }}
                    className="w-full py-3 px-4 rounded-xl border border-white/40 hover:border-white hover:bg-white/10 text-white font-semibold text-sm flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <User className="w-4 h-4" />
                      <span>User</span>
                    </span>
                    <span className="text-xs text-emerald-200">
                      {isUserAuthenticated ? 'Dashboard' : 'Login'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleSellerAction();
                    }}
                    className="w-full py-3 px-4 rounded-xl border border-white/40 hover:border-white hover:bg-white/10 text-white font-semibold text-sm flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Store className="w-4 h-4" />
                      <span>Seller</span>
                    </span>
                    <span className="text-xs text-emerald-200">
                      {isSellerAuthenticated ? 'Dashboard' : 'Login'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handlePostProperty();
                    }}
                    className="w-full py-3 px-4 rounded-xl bg-white hover:bg-[#F5F9F6] text-[#0B6638] font-bold text-sm text-center transition-colors shadow-md cursor-pointer"
                  >
                    Post Property
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
