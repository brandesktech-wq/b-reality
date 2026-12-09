import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  MessageSquare,
  User,
  KeyRound,
  LogOut,
  ShieldCheck,
  Store
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProperty } from '../context/PropertyContext';

export type SellerSidebarKey =
  | 'dashboard'
  | 'my-properties'
  | 'messages'
  | 'profile'
  | 'password'
  | 'post-property';

interface SellerSidebarProps {
  activeKey: SellerSidebarKey;
}

export const SellerSidebar: React.FC<SellerSidebarProps> = ({ activeKey }) => {
  const navigate = useNavigate();
  const { sellerSession, logoutSeller } = useAuth();
  const { properties, conversations } = useProperty();

  const sellerPropertyIds = useMemo(() => {
    if (!sellerSession) return new Set<string>();
    return new Set(
      properties
        .filter(
          (p) =>
            p.sellerId === sellerSession.id ||
            p.vendor.id === sellerSession.id ||
            p.vendor.email.toLowerCase() === sellerSession.email.toLowerCase()
        )
        .map((p) => p.id)
    );
  }, [properties, sellerSession]);

  const sellerConversationsCount = useMemo(() => {
    if (!sellerSession) return 0;
    return conversations.filter(
      (c) => c.vendorId === sellerSession.id || sellerPropertyIds.has(c.propertyId)
    ).length;
  }, [conversations, sellerSession, sellerPropertyIds]);

  // Exact Seller Sidebar Menu: Dashboard, My Properties, Messages, Profile, Password, Logout
  const menuItems: Array<{
    key: SellerSidebarKey;
    label: string;
    to: string;
    icon: React.ComponentType<{ className?: string }>;
    badge: number | null;
  }> = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      to: '/seller/dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      key: 'my-properties',
      label: 'My Properties',
      to: '/seller/my-properties',
      icon: Building2,
      badge: sellerPropertyIds.size > 0 ? sellerPropertyIds.size : null
    },
    {
      key: 'messages',
      label: 'Messages',
      to: '/seller/messages',
      icon: MessageSquare,
      badge: sellerConversationsCount > 0 ? sellerConversationsCount : null
    },
    {
      key: 'profile',
      label: 'Profile',
      to: '/seller/profile',
      icon: User,
      badge: null
    },
    {
      key: 'password',
      label: 'Password',
      to: '/seller/password',
      icon: KeyRound,
      badge: null
    }
  ];

  const handleLogout = () => {
    logoutSeller();
    navigate('/seller/login', { replace: true });
  };

  return (
    <aside className="w-full lg:w-64 bg-white rounded-2xl border border-[#E5EBE6] p-5 shadow-xs shrink-0 self-start">
      {/* Seller Profile summary card */}
      <div className="flex items-center gap-3 pb-5 mb-5 border-b border-[#E5EBE6]">
        <img
          src={
            sellerSession?.avatar ||
            'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80'
          }
          alt={sellerSession?.fullName || 'Seller'}
          className="w-12 h-12 rounded-full object-cover border-2 border-[#0B6638]/40 shrink-0"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <h4 className="font-bold text-sm text-[#202B24] truncate">
              {sellerSession?.fullName || 'Seller Partner'}
            </h4>
            <ShieldCheck className="w-3.5 h-3.5 text-[#0B6638] shrink-0" />
          </div>
          <p className="text-xs text-[#748078] truncate">
            {sellerSession?.companyName || sellerSession?.email}
          </p>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 mt-1 rounded text-[10px] font-bold uppercase tracking-wider bg-[#0B6638]/10 text-[#0B6638]">
            <Store className="w-3 h-3" />
            <span>Seller Account</span>
          </span>
        </div>
      </div>

      {/* Exact 6-Item Seller Sidebar Navigation */}
      <nav className="space-y-1.5" aria-label="Seller Dashboard Menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeKey === item.key;
          return (
            <Link
              key={item.key}
              to={item.to}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-[#0B6638] text-white shadow-xs'
                  : 'text-[#202B24] hover:bg-[#F5F9F6] hover:text-[#0B6638]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#748078]'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge !== null && (
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F5F9F6] text-[#0B6638] border border-[#E5EBE6]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        <div className="pt-3 border-t border-[#E5EBE6] mt-3">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </nav>
    </aside>
  );
};
