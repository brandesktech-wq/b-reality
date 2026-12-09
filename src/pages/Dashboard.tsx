import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, Navigate } from 'react-router-dom';
import {
  FileText,
  MessageSquare,
  Heart,
  Send,
  ArrowRight,
  ShieldCheck,
  Search
} from 'lucide-react';
import { UserSidebar } from '../components/UserSidebar';
import { PropertyCard } from '../components/PropertyCard';
import { useAuth } from '../context/AuthContext';
import { useProperty } from '../context/PropertyContext';
import { ALL_FILTER_CITIES } from '../data/cities';

const ALLOWED_USER_TABS = new Set(['overview', 'profile', 'enquiries', 'messages', 'saved']);

export const Dashboard: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { userSession, isUserAuthenticated, updateUserProfile } = useAuth();
  const {
    publicApprovedProperties,
    savedPropertyIds,
    enquiries,
    conversations,
    sendMessage
  } = useProperty();

  const rawTab = searchParams.get('tab') || 'overview';
  const currentTab = ALLOWED_USER_TABS.has(rawTab) ? rawTab : 'overview';

  const handleTabChange = (tab: string) => {
    setSearchParams({ tab });
  };

  // Profile edit state
  const [profileName, setProfileName] = useState(userSession?.fullName || '');
  const [profileEmail, setProfileEmail] = useState(userSession?.email || '');
  const [profilePhone, setProfilePhone] = useState(userSession?.phone || '');
  const [profileCity, setProfileCity] = useState(userSession?.city || 'Visakhapatnam');
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);

  // Active conversation state for chat tab
  const [activeConvId, setActiveConvId] = useState<string>(
    conversations.length > 0 ? conversations[0].id : ''
  );
  const [messageInput, setMessageInput] = useState('');

  useEffect(() => {
    if (userSession) {
      setProfileName(userSession.fullName);
      setProfileEmail(userSession.email);
      setProfilePhone(userSession.phone);
      if (userSession.city) setProfileCity(userSession.city);
    }
  }, [userSession]);

  useEffect(() => {
    if (!activeConvId && conversations.length > 0) {
      setActiveConvId(conversations[0].id);
    }
  }, [conversations, activeConvId]);

  // Strict route guard: requires an active User session
  if (!isUserAuthenticated || !userSession) {
    return <Navigate to="/user/login" replace />;
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      fullName: profileName,
      email: profileEmail,
      phone: profilePhone,
      city: profileCity
    });
    setProfileSavedMsg(true);
    window.setTimeout(() => setProfileSavedMsg(false), 3000);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeConvId) return;
    sendMessage(activeConvId, messageInput.trim(), 'user');
    setMessageInput('');
  };

  const activeConversation = conversations.find((c) => c.id === activeConvId);
  const savedPropertiesList = publicApprovedProperties.filter((p) =>
    savedPropertyIds.includes(p.id)
  );

  return (
    <div className="min-h-screen bg-[#F5F9F6] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Responsive User Sidebar */}
          <UserSidebar activeTab={currentTab} onTabChange={handleTabChange} />

          {/* Main User Dashboard Workspace */}
          <main className="flex-1 w-full min-w-0">
            {/* 1. OVERVIEW TAB (No Post New Property, No Recently Viewed Properties) */}
            {currentTab === 'overview' && (
              <div className="space-y-8">
                {/* Greeting banner */}
                <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#16864A] block">
                      User Dashboard
                    </span>
                    <h1 className="text-2xl font-black text-[#202B24] tracking-tight">
                      Welcome, {userSession.fullName}
                    </h1>
                    <p className="text-xs text-[#748078] mt-1">
                      Registered User • Member since {userSession.memberSince}
                    </p>
                  </div>
                  <Link
                    to="/properties"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white text-xs font-bold shadow-md shadow-[#0B6638]/20 shrink-0 transition-colors"
                  >
                    <Search className="w-4 h-4" />
                    <span>Explore Properties</span>
                  </Link>
                </div>

                {/* Clean 3-Card Summary: Total Enquiries, Active Conversations, Saved Properties */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={() => handleTabChange('enquiries')}
                    className="text-left bg-white p-5 rounded-2xl border border-[#E5EBE6] shadow-xs cursor-pointer hover:border-[#16864A] transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-[#748078]">Total Enquiries</span>
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#16864A] flex items-center justify-center">
                        <FileText className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-[#202B24]">{enquiries.length}</div>
                    <p className="text-[11px] text-[#16864A] mt-1 font-medium">
                      Submitted property enquiries
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabChange('messages')}
                    className="text-left bg-white p-5 rounded-2xl border border-[#E5EBE6] shadow-xs cursor-pointer hover:border-[#16864A] transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-[#748078]">
                        Active Conversations
                      </span>
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#16864A] flex items-center justify-center">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-[#202B24]">{conversations.length}</div>
                    <p className="text-[11px] text-[#16864A] mt-1 font-medium">
                      Direct chats with sellers
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabChange('saved')}
                    className="text-left bg-white p-5 rounded-2xl border border-[#E5EBE6] shadow-xs cursor-pointer hover:border-[#16864A] transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-[#748078]">Saved Properties</span>
                      <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center">
                        <Heart className="w-4 h-4 fill-rose-500" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-[#202B24]">
                      {savedPropertiesList.length}
                    </div>
                    <p className="text-[11px] text-[#748078] mt-1 font-medium">
                      Shortlisted for review
                    </p>
                  </button>
                </div>

                {/* Recent Enquiries */}
                <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5EBE6]">
                    <h2 className="font-bold text-base text-[#202B24]">Recent Enquiries</h2>
                    <button
                      type="button"
                      onClick={() => handleTabChange('enquiries')}
                      className="text-xs font-bold text-[#16864A] hover:underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>

                  {enquiries.length === 0 ? (
                    <p className="text-xs text-[#748078] text-center py-6">
                      No enquiries submitted yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {enquiries.slice(0, 4).map((enq) => (
                        <div
                          key={enq.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E5EBE6] hover:bg-[#F5F9F6] transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={enq.propertyImage}
                              alt={enq.propertyTitle}
                              className="w-14 h-14 rounded-lg object-cover shrink-0"
                            />
                            <div>
                              <h3 className="font-bold text-sm text-[#202B24] line-clamp-1">
                                {enq.propertyTitle}
                              </h3>
                              <p className="text-xs text-[#748078]">
                                Contacted: <strong className="text-[#202B24]">{enq.vendorName}</strong>{' '}
                                • {enq.date}
                              </p>
                              <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-[#0B6638]">
                                Status: {enq.status}
                              </span>
                            </div>
                          </div>
                          <Link
                            to={`/property/${enq.propertyId}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#16864A] hover:underline self-end sm:self-auto"
                          >
                            <span>View Property</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. MY PROFILE TAB */}
            {currentTab === 'profile' && (
              <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-8 shadow-xs max-w-2xl">
                <div className="flex items-center justify-between pb-4 border-b border-[#E5EBE6] mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#202B24]">Personal Profile Details</h2>
                    <p className="text-xs text-[#748078] mt-1">
                      Update your contact information and city preferences
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-[#16864A] border border-emerald-200">
                    Registered User
                  </span>
                </div>

                {profileSavedMsg && (
                  <div className="mb-5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#0B6638] font-bold">
                    ✓ Your profile changes have been successfully saved!
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="flex items-center gap-4 mb-4">
                    <img
                      src={
                        userSession.avatar ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
                      }
                      alt={userSession.fullName}
                      className="w-16 h-16 rounded-full object-cover border-2 border-[#16864A]/40"
                    />
                    <div>
                      <span className="text-xs font-semibold text-[#202B24] block">Profile Photo</span>
                      <span className="text-[11px] text-[#748078] block">
                        Linked to your B Reality User account ({userSession.username})
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#748078] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#748078] mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={profileEmail}
                        onChange={(e) => setProfileEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#748078] mb-1">
                        Mobile Phone
                      </label>
                      <input
                        type="tel"
                        required
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#748078] mb-1">
                      Preferred City
                    </label>
                    <select
                      value={profileCity}
                      onChange={(e) => setProfileCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                    >
                      {ALL_FILTER_CITIES.map((cityName) => (
                        <option key={cityName} value={cityName}>
                          {cityName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="pt-4 border-t border-[#E5EBE6]">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white font-bold text-xs shadow-md shadow-[#0B6638]/20 transition-all cursor-pointer"
                    >
                      Save Profile Changes
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* 3. MY ENQUIRIES TAB */}
            {currentTab === 'enquiries' && (
              <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs">
                <div className="flex items-center justify-between pb-4 border-b border-[#E5EBE6] mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#202B24]">My Enquiries</h2>
                    <p className="text-xs text-[#748078] mt-1">
                      Track the real-time status of your property consultation requests
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#16864A]">
                    {enquiries.length} Record{enquiries.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {enquiries.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-xs text-[#748078]">No enquiries submitted yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="p-5 rounded-2xl border border-[#E5EBE6] bg-[#F5F9F6] flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-4">
                          <img
                            src={enq.propertyImage}
                            alt={enq.propertyTitle}
                            className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#E5EBE6]"
                          />
                          <div className="space-y-1">
                            <span className="text-[11px] font-bold text-[#16864A] bg-white px-2 py-0.5 rounded border border-emerald-100">
                              {enq.propertyPrice}
                            </span>
                            <h3 className="font-bold text-sm text-[#202B24]">{enq.propertyTitle}</h3>
                            <p className="text-xs text-[#748078]">Location: {enq.propertyLocation}</p>
                            <p className="text-xs text-[#202B24] italic bg-white/70 p-2 rounded-lg border border-[#E5EBE6]">
                              “{enq.message}”
                            </p>
                            <div className="text-[11px] text-[#748078] pt-1">
                              Seller: <strong className="text-[#202B24]">{enq.vendorName}</strong> • Date:{' '}
                              {enq.date}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col md:items-end justify-between gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-[#E5EBE6]">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                              enq.status === 'Site Visit Scheduled'
                                ? 'bg-purple-100 text-purple-700'
                                : enq.status === 'Contacted'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-emerald-100 text-[#0B6638]'
                            }`}
                          >
                            {enq.status}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveConvId(`conv-${enq.propertyId}`);
                                handleTabChange('messages');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-white border border-[#16864A] text-[#16864A] text-xs font-bold hover:bg-emerald-50 transition-colors cursor-pointer"
                            >
                              Open Chat
                            </button>
                            <Link
                              to={`/property/${enq.propertyId}`}
                              className="px-3 py-1.5 rounded-lg bg-[#0B6638] text-white text-xs font-bold hover:bg-[#16864A] transition-colors"
                            >
                              View Property
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 4. MESSAGES TAB */}
            {currentTab === 'messages' && (
              <div className="bg-white rounded-2xl border border-[#E5EBE6] shadow-xs overflow-hidden flex flex-col md:flex-row h-[600px]">
                <div className="w-full md:w-72 border-r border-[#E5EBE6] bg-[#F5F9F6] flex flex-col">
                  <div className="p-4 border-b border-[#E5EBE6]">
                    <h3 className="font-bold text-sm text-[#202B24]">Conversations</h3>
                    <p className="text-[11px] text-[#748078]">Direct seller discussions</p>
                  </div>
                  <div className="flex-1 overflow-y-auto divide-y divide-[#E5EBE6]">
                    {conversations.map((c) => {
                      const isActive = c.id === activeConvId;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setActiveConvId(c.id)}
                          className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                            isActive ? 'bg-white border-l-4 border-l-[#16864A]' : 'hover:bg-white/60'
                          }`}
                        >
                          <img
                            src={c.vendorAvatar}
                            alt={c.vendorName}
                            className="w-10 h-10 rounded-full object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-bold text-xs text-[#202B24] truncate">{c.vendorName}</h4>
                              <span className="text-[10px] text-[#748078]">{c.lastTimestamp}</span>
                            </div>
                            <p className="text-[11px] text-[#16864A] font-semibold truncate">{c.propertyTitle}</p>
                            <p className="text-[11px] text-[#748078] truncate mt-0.5">{c.lastMessage}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {activeConversation ? (
                  <div className="flex-1 flex flex-col h-full bg-white">
                    <div className="p-4 border-b border-[#E5EBE6] flex items-center justify-between bg-white">
                      <div className="flex items-center gap-3">
                        <img
                          src={activeConversation.vendorAvatar}
                          alt={activeConversation.vendorName}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-bold text-sm text-[#202B24]">
                              {activeConversation.vendorName}
                            </h4>
                            <ShieldCheck className="w-3.5 h-3.5 text-[#16864A]" />
                          </div>
                          <span className="text-xs text-[#748078]">
                            Listing: {activeConversation.propertyTitle}
                          </span>
                        </div>
                      </div>
                      <Link
                        to={`/property/${activeConversation.propertyId}`}
                        className="text-xs font-bold text-[#16864A] hover:underline"
                      >
                        View Listing
                      </Link>
                    </div>

                    <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F5F9F6]/50">
                      {activeConversation.messages.map((msg) => {
                        const isMe = !msg.isVendor;
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                          >
                            <span className="text-[10px] text-[#748078] mb-0.5 px-1 font-medium">
                              {msg.senderName} • {msg.timestamp}
                            </span>
                            <div
                              className={`max-w-md p-3 rounded-2xl text-xs leading-relaxed ${
                                isMe
                                  ? 'bg-[#0B6638] text-white rounded-tr-none'
                                  : 'bg-white border border-[#E5EBE6] text-[#202B24] rounded-tl-none shadow-xs'
                              }`}
                            >
                              {msg.text}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <form
                      onSubmit={handleSendMessage}
                      className="p-3 border-t border-[#E5EBE6] bg-white flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        placeholder="Type your message to the seller..."
                        className="flex-1 px-4 py-2 text-xs rounded-xl border border-[#E5EBE6] focus:border-[#16864A] focus:outline-hidden"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#0B6638] hover:bg-[#16864A] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send</span>
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center p-8 text-center text-[#748078] text-xs">
                    Select a conversation thread to view messages.
                  </div>
                )}
              </div>
            )}

            {/* 5. SAVED PROPERTIES VIEW (Reached from Summary Card) */}
            {currentTab === 'saved' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#202B24]">Saved Properties</h2>
                    <p className="text-xs text-[#748078] mt-1">
                      Properties bookmarked for your future reference and site visits
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#16864A]">
                    {savedPropertiesList.length} Saved Listing{savedPropertiesList.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {savedPropertiesList.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#E5EBE6] p-12 text-center shadow-xs">
                    <Heart className="w-12 h-12 text-[#CBD5E1] mx-auto mb-3" />
                    <h3 className="font-bold text-base text-[#202B24] mb-1">No Saved Properties</h3>
                    <p className="text-xs text-[#748078] mb-4">
                      Browse properties and tap the heart icon on any card to save it here.
                    </p>
                    <Link
                      to="/properties"
                      className="inline-block px-5 py-2.5 rounded-xl bg-[#0B6638] text-white text-xs font-bold"
                    >
                      Browse Listings
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {savedPropertiesList.map((p) => (
                      <PropertyCard key={p.id} property={p} viewMode="grid" />
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
