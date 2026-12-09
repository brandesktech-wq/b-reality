import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PropertyProvider } from './context/PropertyContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SellerRequiredModal } from './components/SellerRequiredModal';
import { Home } from './pages/Home';
import { Category } from './pages/Category';
import { PropertyDetails } from './pages/PropertyDetails';
import { Dashboard } from './pages/Dashboard';
import { UserPasswordPage } from './pages/UserPasswordPage';
import { SellerDashboard } from './pages/SellerDashboard';
import { SellerPostPropertyPage } from './pages/seller/SellerPostPropertyPage';
import { SellerEditPropertyPage } from './pages/seller/SellerEditPropertyPage';
import { SellerMyPropertiesPage } from './pages/seller/SellerMyPropertiesPage';
import { SellerMessagesPage } from './pages/seller/SellerMessagesPage';
import { SellerProfilePage } from './pages/seller/SellerProfilePage';
import { SellerPasswordPage } from './pages/seller/SellerPasswordPage';
import {
  UserForgotPassword,
  UserLogin,
  UserRegister,
  UserResetPassword,
  UserVerifyOtp
} from './pages/auth/UserAuthPages';
import {
  SellerForgotPassword,
  SellerLogin,
  SellerRegister,
  SellerResetPassword,
  SellerVerifyOtp
} from './pages/auth/SellerAuthPages';
import { LegalPage } from './pages/LegalPage';
import { Blog } from './pages/Blog';
import { Contact } from './pages/Contact';

// Helper component to scroll window to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Legacy /dashboard route redirector preserving separate User & Seller portals
function LegacyDashboardRedirect() {
  const { isSellerAuthenticated, isUserAuthenticated } = useAuth();
  if (isSellerAuthenticated && !isUserAuthenticated) {
    return <Navigate to="/seller/dashboard" replace />;
  }
  if (isUserAuthenticated) {
    return <Navigate to="/user/dashboard" replace />;
  }
  return <Navigate to="/user/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PropertyProvider>
          <div className="min-h-screen flex flex-col bg-white text-[#202B24] font-['Plus_Jakarta_Sans',sans-serif] overflow-x-clip">
            <ScrollToTop />
            <Header />

            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/properties" element={<Category />} />
                <Route path="/property/:slug" element={<PropertyDetails />} />

                {/* Dedicated User Authentication & Dashboard Routes */}
                <Route path="/user/login" element={<UserLogin />} />
                <Route path="/user/register" element={<UserRegister />} />
                <Route path="/user/verify-otp" element={<UserVerifyOtp />} />
                <Route path="/user/forgot-password" element={<UserForgotPassword />} />
                <Route path="/user/reset-password" element={<UserResetPassword />} />
                <Route path="/user/dashboard" element={<Dashboard />} />
                <Route path="/user/password" element={<UserPasswordPage />} />

                {/* Dedicated Seller Authentication & Property Management Routes */}
                <Route path="/seller/login" element={<SellerLogin />} />
                <Route path="/seller/register" element={<SellerRegister />} />
                <Route path="/seller/verify-otp" element={<SellerVerifyOtp />} />
                <Route path="/seller/forgot-password" element={<SellerForgotPassword />} />
                <Route path="/seller/reset-password" element={<SellerResetPassword />} />
                <Route path="/seller/dashboard" element={<SellerDashboard />} />
                <Route path="/seller/post-property" element={<SellerPostPropertyPage />} />
                <Route path="/seller/edit-property/:id" element={<SellerEditPropertyPage />} />
                <Route path="/seller/my-properties" element={<SellerMyPropertiesPage />} />
                <Route path="/seller/messages" element={<SellerMessagesPage />} />
                <Route path="/seller/profile" element={<SellerProfilePage />} />
                <Route path="/seller/password" element={<SellerPasswordPage />} />

                {/* Legacy /dashboard redirect */}
                <Route path="/dashboard" element={<LegacyDashboardRedirect />} />

                <Route path="/blog" element={<Blog />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/terms" element={<LegalPage />} />
                <Route path="/privacy" element={<LegalPage />} />
                <Route path="/careers" element={<LegalPage />} />

                {/* Fallback route */}
                <Route path="*" element={<Home />} />
              </Routes>
            </main>

            <Footer />
            <SellerRequiredModal />
          </div>
        </PropertyProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
