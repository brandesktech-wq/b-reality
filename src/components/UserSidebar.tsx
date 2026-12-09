import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  FileText,
  MessageSquare,
  KeyRound,
  LogOut,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProperty } from '../context/PropertyContext';

interface UserSidebarProps {
  activeTab: string;
  onTabChange?: (tab: string) => void;
}

export const UserSidebar: React.FC<UserSidebarProps> = ({ activeTab, onTabChange }) => {
  const navigate = useNavigate();
  const { userSession, logoutUser } = useAuth();
  const { enquiries, conversations } = useProperty();

  // Exact User Sidebar Menu Order: Dashboard, My Profile, My Enquiries, Messages, Password, Logout
  const menuItems = [
    {
      id: 'overview',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
      to: '/user/dashboard'
    },
    {
      id: 'profile',
      label: 'My Profile',
      icon: User,
      badge: null,
      to: '/user/dashboard?tab=profile'
    },
    {
      id: 'enquiries',
      label: 'My Enquiries',
      icon: FileText,
      badge: enquiries.length > 0 ? enquiries.length : null,
      to: '/user/dashboard?tab=enquiries'
    },
    {
      id: 'messages',
      label: 'Messages',
      icon: MessageSquare,
      badge: conversations.length > 0 ? conversations.length : null,
      to: '/user/dashboard?tab=messages'
    },
    {
      id: 'password',
      label: 'Password',
      icon: KeyRound,
      badge: null,
      to: '/user/password'
    }
  ];

  const handleSelect = (item: (typeof menuItems)[number]) => {
    if (item.id === 'password') {
      navigate('/user/password');
      return;
    }
    if (onTabChange) {
      onTabChange(item.id);
    } else {
      navigate(item.to);
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/user/login', { replace: true });
  };

  return (
    <aside className="w-full lg:w-64 bg-white rounded-2xl border border-[#E5EBE6] p-5 shadow-xs shrink-0 self-start">
      {/* User Profile summary card */}
      <div className="flex items-center gap-3 pb-5 mb-5 border-b border-[#E5EBE6]">
        <img
          src={
            userSession?.avatar ||
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
          }
          alt={userSession?.fullName || 'User'}
          className="w-12 h-12 rounded-full object-cover border-2 border-[#16864A]/30 shrink-0"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <h4 className="font-bold text-sm text-[#202B24] truncate">
              {userSession?.fullName || 'Valued User'}
            </h4>
            <ShieldCheck className="w-3.5 h-3.5 text-[#16864A] shrink-0" />
          </div>
          <p className="text-xs text-[#748078] truncate">{userSession?.email}</p>
          <span className="inline-block px-2 py-0.5 mt-1 rounded text-[10px] font-bold uppercase tracking-wider bg-[#16864A]/10 text-[#16864A]">
            User Account
          </span>
        </div>
      </div>

      {/* Navigation menu list */}
      <nav className="space-y-1.5" aria-label="User Dashboard Menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#0B6638] text-white shadow-xs'
                  : 'text-[#202B24] hover:bg-[#F5F9F6] hover:text-[#16864A]'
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
                      : 'bg-[#F5F9F6] text-[#16864A] border border-[#E5EBE6]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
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
