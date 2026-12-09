import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Send, User } from 'lucide-react';
import { SellerSidebar } from '../../components/SellerSidebar';
import { SellerAccessGuard } from '../../components/seller/SellerAccessGuard';
import { useAuth } from '../../context/AuthContext';
import { useProperty } from '../../context/PropertyContext';

export const SellerMessagesPage: React.FC = () => {
  return (
    <SellerAccessGuard>
      <SellerMessagesWorkspace />
    </SellerAccessGuard>
  );
};

const SellerMessagesWorkspace: React.FC = () => {
  const { sellerSession } = useAuth();
  const { properties, enquiries, conversations, sendMessage } = useProperty();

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

  const sellerConversations = useMemo(() => {
    if (!sellerSession) return [];
    return conversations.filter(
      (c) => c.vendorId === sellerSession.id || sellerPropertyIds.has(c.propertyId)
    );
  }, [conversations, sellerSession, sellerPropertyIds]);

  const [activeConvId, setActiveConvId] = useState<string>(
    sellerConversations.length > 0 ? sellerConversations[0].id : ''
  );
  const [messageInput, setMessageInput] = useState('');

  useEffect(() => {
    if (sellerConversations.length > 0 && !sellerConversations.some((c) => c.id === activeConvId)) {
      setActiveConvId(sellerConversations[0].id);
    }
  }, [sellerConversations, activeConvId]);

  const activeConversation = sellerConversations.find((c) => c.id === activeConvId);

  const getCustomerMeta = (propertyId: string) => {
    const matchedEnquiry = enquiries.find((e) => e.propertyId === propertyId);
    return {
      customerName: matchedEnquiry?.userName || 'Interested Buyer',
      enquiryDate: matchedEnquiry?.date || 'Recent',
      status: matchedEnquiry?.status || 'Active'
    };
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeConvId) return;
    sendMessage(activeConvId, messageInput.trim(), 'seller');
    setMessageInput('');
  };

  return (
    <div className="min-h-screen bg-[#F5F9F6] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <SellerSidebar activeKey="messages" />

          <main className="flex-1 w-full min-w-0 space-y-5">
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs">
              <h1 className="text-2xl font-black text-[#202B24] tracking-tight">Messages</h1>
              <p className="text-xs text-[#748078] mt-1">
                View and respond directly to customer enquiries received on your properties
              </p>
            </div>

            {sellerConversations.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E5EBE6] p-12 text-center shadow-xs space-y-3">
                <MessageSquare className="w-12 h-12 text-[#CBD5E1] mx-auto" />
                <h2 className="font-bold text-base text-[#202B24]">No Customer Enquiries Yet</h2>
                <p className="text-xs text-[#748078]">
                  When buyers send enquiries on your approved properties, their messages will appear
                  here.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#E5EBE6] shadow-xs overflow-hidden flex flex-col md:flex-row h-[600px]">
                {/* Left Enquiry Thread List */}
                <div className="w-full md:w-80 border-r border-[#E5EBE6] bg-[#F5F9F6] flex flex-col">
                  <div className="p-4 border-b border-[#E5EBE6]">
                    <h2 className="font-bold text-sm text-[#202B24]">
                      Customer Enquiries ({sellerConversations.length})
                    </h2>
                  </div>
                  <div className="flex-1 overflow-y-auto divide-y divide-[#E5EBE6]">
                    {sellerConversations.map((c) => {
                      const isActive = c.id === activeConvId;
                      const meta = getCustomerMeta(c.propertyId);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setActiveConvId(c.id)}
                          className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                            isActive ? 'bg-white border-l-4 border-l-[#0B6638]' : 'hover:bg-white/60'
                          }`}
                        >
                          <div className="w-10 h-10 rounded-full bg-[#0B6638]/10 text-[#0B6638] flex items-center justify-center shrink-0">
                            <User className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-bold text-xs text-[#202B24] truncate">
                                {meta.customerName}
                              </h3>
                              <span className="text-[10px] text-[#748078] shrink-0">
                                {meta.enquiryDate}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#0B6638] font-semibold truncate mt-0.5">
                              {c.propertyTitle}
                            </p>
                            <p className="text-[11px] text-[#748078] truncate mt-0.5">
                              {c.lastMessage}
                            </p>
                            <span className="inline-block mt-1.5 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-[#0B6638]">
                              {meta.status}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right Conversation Pane */}
                {activeConversation ? (
                  <div className="flex-1 flex flex-col h-full bg-white">
                    <div className="p-4 border-b border-[#E5EBE6] flex items-center justify-between gap-3 bg-white">
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-[#202B24] truncate">
                          {getCustomerMeta(activeConversation.propertyId).customerName}
                        </h3>
                        <p className="text-xs text-[#748078] truncate">
                          Property: <strong>{activeConversation.propertyTitle}</strong>
                        </p>
                      </div>
                      <Link
                        to={`/property/${activeConversation.propertyId}`}
                        className="text-xs font-bold text-[#0B6638] hover:underline shrink-0"
                      >
                        View Property →
                      </Link>
                    </div>

                    <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F5F9F6]/50">
                      {activeConversation.messages.map((msg) => {
                        const isSeller = msg.isVendor;
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isSeller ? 'items-end' : 'items-start'}`}
                          >
                            <span className="text-[10px] text-[#748078] mb-0.5 px-1 font-medium">
                              {msg.senderName} • {msg.timestamp}
                            </span>
                            <div
                              className={`max-w-md p-3 rounded-2xl text-xs leading-relaxed ${
                                isSeller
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
                      onSubmit={handleSend}
                      className="p-3 border-t border-[#E5EBE6] bg-white flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        placeholder="Reply to customer enquiry..."
                        className="flex-1 px-4 py-2.5 text-xs rounded-xl border border-[#E5EBE6] focus:border-[#0B6638] focus:outline-hidden"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 bg-[#0B6638] hover:bg-[#16864A] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Reply</span>
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center p-8 text-xs text-[#748078]">
                    Select a customer enquiry to view and reply.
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
