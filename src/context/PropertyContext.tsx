import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Property,
  PropertyReview,
  Enquiry,
  Conversation,
  ListingPlanType,
  PaymentMethodType,
  PaymentStatus,
  OfflinePaymentProof,
  RazorpayDemoRecord
} from '../types';
import { INITIAL_PROPERTIES } from '../data/properties';
import { useAuth } from './AuthContext';
import {
  PAID_PLAN_DURATION_DAYS,
  PAID_PLAN_PRICE_INR,
  addDaysIso,
  formatIndianPriceDisplay,
  isPaidPlanActive,
  sortPublicPropertiesByPriority
} from '../utils/propertyHelpers';

export interface SubmitSellerPropertyInput {
  title: string;
  propertyType: Property['propertyType'];
  city: string;
  locality: string;
  facing: Property['facing'];
  price: number;
  area: number;
  bedrooms?: number | null;
  description: string;
  images: string[];
  videoUrl?: string;
  mapEmbedUrl?: string;
  plan: ListingPlanType;
  paymentMethod: PaymentMethodType;
  offlinePaymentProof?: OfflinePaymentProof;
  razorpayRecord?: RazorpayDemoRecord;
}

interface PropertyContextType {
  properties: Property[];
  publicApprovedProperties: Property[];
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  savedPropertyIds: string[];
  toggleSaveProperty: (propertyId: string) => void;
  isPropertySaved: (propertyId: string) => boolean;
  enquiries: Enquiry[];
  submitEnquiry: (payload: {
    property: Property;
    name: string;
    phone: string;
    email: string;
    message: string;
  }) => { success: boolean; message: string };
  conversations: Conversation[];
  sendMessage: (conversationId: string, text: string, senderRole?: 'user' | 'seller') => void;
  recentViewIds: string[];
  recordView: (propertyId: string) => void;
  addVendorProperty: (data: Partial<Property>) => Property;
  submitSellerProperty: (input: SubmitSellerPropertyInput) => Property;
  updateSellerProperty: (
    propertyId: string,
    updates: Partial<
      Pick<
        Property,
        | 'title'
        | 'propertyType'
        | 'city'
        | 'locality'
        | 'facing'
        | 'price'
        | 'area'
        | 'bedrooms'
        | 'description'
        | 'images'
        | 'videoUrl'
        | 'mapEmbedUrl'
      >
    >
  ) => { success: boolean; message: string; sentForReview?: boolean };
  reviews: PropertyReview[];
  getPropertyReviews: (propertyId: string) => PropertyReview[];
  hasUserReviewedProperty: (propertyId: string, userId?: string) => boolean;
  submitPropertyReview: (payload: {
    propertyId: string;
    rating: number;
    title: string;
    description: string;
  }) => { success: boolean; message: string; review?: PropertyReview };
}

const CUSTOM_PROPERTIES_STORAGE_KEY = 'b_reality_custom_properties';
const LEGACY_CUSTOM_PROPERTIES_KEY = 'freelansso_custom_properties';
const EDITED_PROPERTIES_STORAGE_KEY = 'b_reality_property_overrides';
const PROPERTY_REVIEWS_STORAGE_KEY = 'b_reality_property_reviews';

/**
 * Hydrates initial seed properties with MongoDB-ready plan, payment, approval,
 * and 30-day expiry metadata so Paid priority, Verified badge, and Free ordering work accurately.
 */
function hydrateSeedProperties(): Property[] {
  const now = new Date();
  return INITIAL_PROPERTIES.map((prop, index) => {
    const submittedDate = new Date(now.getTime() - (index + 2) * 24 * 60 * 60 * 1000);
    const approvedDate = new Date(submittedDate.getTime() + 6 * 60 * 60 * 1000);

    // Demonstrate one expired paid listing on ven-1 (prop-1015) so Seller Dashboard shows expiry behavior clearly
    if (prop.id === 'prop-1015') {
      const paidDate = new Date(now.getTime() - 36 * 24 * 60 * 60 * 1000);
      const expiredDate = new Date(paidDate.getTime() + PAID_PLAN_DURATION_DAYS * 24 * 60 * 60 * 1000);
      return {
        ...prop,
        sellerId: prop.vendor.id,
        plan: 'paid',
        planPrice: PAID_PLAN_PRICE_INR,
        planDuration: PAID_PLAN_DURATION_DAYS,
        paymentMethod: 'razorpay',
        paymentStatus: 'Paid',
        isVerified: true,
        featured: false,
        submittedAt: paidDate.toISOString(),
        approvedAt: paidDate.toISOString(),
        planPaidAt: paidDate.toISOString(),
        planExpiresAt: expiredDate.toISOString()
      };
    }

    if (prop.featured) {
      const paidDate = new Date(now.getTime() - (index + 1) * 24 * 60 * 60 * 1000);
      return {
        ...prop,
        sellerId: prop.vendor.id,
        plan: 'paid',
        planPrice: PAID_PLAN_PRICE_INR,
        planDuration: PAID_PLAN_DURATION_DAYS,
        paymentMethod: 'razorpay',
        paymentStatus: 'Paid',
        isVerified: true,
        featured: true,
        submittedAt: submittedDate.toISOString(),
        approvedAt: approvedDate.toISOString(),
        planPaidAt: paidDate.toISOString(),
        planExpiresAt: addDaysIso(paidDate, PAID_PLAN_DURATION_DAYS)
      };
    }

    // Standard Approved Free Listing: normal order, no paid Verified badge
    return {
      ...prop,
      sellerId: prop.vendor.id,
      plan: 'free',
      planPrice: 0,
      planDuration: null,
      paymentMethod: 'none',
      paymentStatus: 'Not Required',
      isVerified: false,
      featured: false,
      submittedAt: submittedDate.toISOString(),
      approvedAt: approvedDate.toISOString()
    };
  });
}

const DEFAULT_SAMPLE_ENQUIRIES: Enquiry[] = [
  {
    id: 'enq-1',
    propertyId: 'prop-1001',
    propertyTitle: 'Premium Residential Plot in Madhurawada',
    propertyImage:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80',
    propertyPrice: '₹48 Lac',
    propertyLocation: 'Madhurawada, Visakhapatnam',
    vendorId: 'ven-1',
    vendorName: 'Venkata Rao Estates',
    userId: 'usr-demo-1',
    userName: 'Vikramaditya Roy',
    userPhone: '+91 98450 11223',
    userEmail: 'user@breality.demo',
    message:
      'Hello, I am interested in visiting the plot this Saturday morning. Please confirm if legal documents and VMRDA permissions are ready for inspection.',
    date: '2026-11-09',
    status: 'Site Visit Scheduled'
  },
  {
    id: 'enq-2',
    propertyId: 'prop-1002',
    propertyTitle: '3 BHK Luxury High-Rise in Gachibowli',
    propertyImage:
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80',
    propertyPrice: '₹1.65 Cr',
    propertyLocation: 'Gachibowli, Hyderabad',
    vendorId: 'ven-2',
    vendorName: 'Cyber Properties Ltd',
    userId: 'usr-demo-1',
    userName: 'Vikramaditya Roy',
    userPhone: '+91 98450 11223',
    userEmail: 'user@breality.demo',
    message:
      'Interested in the 14th floor 3 BHK unit. Could you send the floor plan and discuss home loan options through SBI or HDFC?',
    date: '2026-11-10',
    status: 'Contacted'
  }
];

const DEFAULT_SAMPLE_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-prop-1001',
    propertyId: 'prop-1001',
    propertyTitle: 'Premium Residential Plot in Madhurawada',
    propertyImage:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=300&q=80',
    vendorId: 'ven-1',
    vendorName: 'Venkata Rao Estates',
    vendorAvatar:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80',
    userId: 'usr-demo-1',
    lastMessage:
      'Site visit confirmed for Saturday 10:30 AM! Our site manager Ramesh will welcome you.',
    lastTimestamp: 'Yesterday 4:15 PM',
    unreadCount: 0,
    messages: [
      {
        id: 'msg-1',
        senderId: 'usr-demo-1',
        senderName: 'Vikramaditya Roy',
        text: 'Hello, I am interested in visiting the plot this Saturday morning. Please confirm if legal documents and VMRDA permissions are ready for inspection.',
        timestamp: 'Nov 9, 10:20 AM',
        isVendor: false
      },
      {
        id: 'msg-2',
        senderId: 'ven-1',
        senderName: 'Venkata Rao Estates',
        text: 'Hello Mr. Roy! Yes, all 100% VMRDA sanction certificates, Encumbrance Certificate (EC), and link title deeds are ready at our site office.',
        timestamp: 'Nov 9, 11:05 AM',
        isVendor: true
      },
      {
        id: 'msg-3',
        senderId: 'ven-1',
        senderName: 'Venkata Rao Estates',
        text: 'Site visit confirmed for Saturday 10:30 AM! Our site manager Ramesh will welcome you.',
        timestamp: 'Yesterday 4:15 PM',
        isVendor: true
      }
    ]
  },
  {
    id: 'conv-prop-1002',
    propertyId: 'prop-1002',
    propertyTitle: '3 BHK Luxury High-Rise in Gachibowli',
    propertyImage:
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=300&q=80',
    vendorId: 'ven-2',
    vendorName: 'Cyber Properties Ltd',
    vendorAvatar:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
    userId: 'usr-demo-1',
    lastMessage:
      'I have attached the floor plan and bank sanction brochures to your enquiry profile.',
    lastTimestamp: 'Today 11:30 AM',
    unreadCount: 1,
    messages: [
      {
        id: 'msg-201',
        senderId: 'usr-demo-1',
        senderName: 'Vikramaditya Roy',
        text: 'Interested in the 14th floor 3 BHK unit. Could you send the floor plan and discuss home loan options through SBI or HDFC?',
        timestamp: 'Yesterday 8:00 PM',
        isVendor: false
      },
      {
        id: 'msg-202',
        senderId: 'ven-2',
        senderName: 'Cyber Properties Ltd',
        text: 'I have attached the floor plan and bank sanction brochures to your enquiry profile.',
        timestamp: 'Today 11:30 AM',
        isVendor: true
      }
    ]
  }
];

const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

export const PropertyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, userSession, sellerSession } = useAuth();

  // Properties list (custom seller submissions + hydrated initial catalog + persisted edits)
  const [properties, setProperties] = useState<Property[]>(() => {
    const seeded = hydrateSeedProperties();
    let customProps: Property[] = [];
    let overrides: Record<string, Partial<Property>> = {};

    try {
      const storedCustom =
        localStorage.getItem(CUSTOM_PROPERTIES_STORAGE_KEY) ||
        localStorage.getItem(LEGACY_CUSTOM_PROPERTIES_KEY);
      if (storedCustom) {
        const parsed = JSON.parse(storedCustom);
        if (Array.isArray(parsed)) customProps = parsed;
      }
      const storedOverrides = localStorage.getItem(EDITED_PROPERTIES_STORAGE_KEY);
      if (storedOverrides) {
        overrides = JSON.parse(storedOverrides) || {};
      }
    } catch {
      // ignore parse fallback
    }

    const combined = [...customProps, ...seeded];
    return combined.map((prop) => {
      const override = overrides[prop.id];
      const merged = override ? { ...prop, ...override } : prop;
      return {
        ...merged,
        sellerId: merged.sellerId || merged.vendor.id,
        featured: isPaidPlanActive(merged)
      };
    });
  });

  // Public Approved properties pre-sorted with Verified Active Paid listings prioritized first
  const publicApprovedProperties = useMemo(() => {
    const approvedOnly = properties.filter((p) => p.approvalStatus === 'Approved');
    return sortPublicPropertiesByPriority(approvedOnly, 'latest');
  }, [properties]);

  // Selected city across portal
  const [selectedCity, setSelectedCity] = useState<string>(() => {
    return localStorage.getItem('freelansso_selected_city') || 'Visakhapatnam';
  });

  useEffect(() => {
    localStorage.setItem('freelansso_selected_city', selectedCity);
  }, [selectedCity]);

  // Saved / Bookmarked properties
  const [savedPropertyIds, setSavedPropertyIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('freelansso_saved_properties');
      return stored ? JSON.parse(stored) : ['prop-1001', 'prop-1004'];
    } catch {
      return ['prop-1001', 'prop-1004'];
    }
  });

  useEffect(() => {
    localStorage.setItem('freelansso_saved_properties', JSON.stringify(savedPropertyIds));
  }, [savedPropertyIds]);

  // Enquiries
  const [enquiries, setEnquiries] = useState<Enquiry[]>(() => {
    try {
      const stored = localStorage.getItem('freelansso_enquiries');
      return stored ? JSON.parse(stored) : DEFAULT_SAMPLE_ENQUIRIES;
    } catch {
      return DEFAULT_SAMPLE_ENQUIRIES;
    }
  });

  useEffect(() => {
    localStorage.setItem('freelansso_enquiries', JSON.stringify(enquiries));
  }, [enquiries]);

  // Conversations
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const stored = localStorage.getItem('freelansso_conversations');
      return stored ? JSON.parse(stored) : DEFAULT_SAMPLE_CONVERSATIONS;
    } catch {
      return DEFAULT_SAMPLE_CONVERSATIONS;
    }
  });

  useEffect(() => {
    localStorage.setItem('freelansso_conversations', JSON.stringify(conversations));
  }, [conversations]);

  // Recently viewed properties (kept only for internal analytics/compatibility; not shown on User Dashboard)
  const [recentViewIds, setRecentViewIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('freelansso_recent_views');
      return stored ? JSON.parse(stored) : ['prop-1001', 'prop-1002', 'prop-1003'];
    } catch {
      return ['prop-1001', 'prop-1002', 'prop-1003'];
    }
  });

  useEffect(() => {
    localStorage.setItem('freelansso_recent_views', JSON.stringify(recentViewIds));
  }, [recentViewIds]);

  // Property Reviews (MERN-ready, stored in localStorage; no fake seeded reviews)
  const [reviews, setReviews] = useState<PropertyReview[]>(() => {
    try {
      const stored = localStorage.getItem(PROPERTY_REVIEWS_STORAGE_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PROPERTY_REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // ignore quota errors
    }
  }, [reviews]);

  const getPropertyReviews = (propertyId: string): PropertyReview[] => {
    return reviews.filter((r) => r.propertyId === propertyId);
  };

  const hasUserReviewedProperty = (propertyId: string, userId?: string): boolean => {
    const checkId = userId || userSession?.id;
    if (!checkId) return false;
    return reviews.some((r) => r.propertyId === propertyId && r.userId === checkId);
  };

  const submitPropertyReview = (payload: {
    propertyId: string;
    rating: number;
    title: string;
    description: string;
  }): { success: boolean; message: string; review?: PropertyReview } => {
    if (!userSession) {
      return { success: false, message: 'Please log in to your User account to submit a review.' };
    }

    if (hasUserReviewedProperty(payload.propertyId, userSession.id)) {
      return {
        success: false,
        message: 'You have already submitted a review for this property.'
      };
    }

    const rating = Math.round(Number(payload.rating));
    const title = payload.title.trim();
    const description = payload.description.trim();

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return { success: false, message: 'Please select a star rating between 1 and 5.' };
    }
    if (!title || title.length < 3) {
      return { success: false, message: 'Please enter a review title (at least 3 characters).' };
    }
    if (!description || description.length < 10) {
      return {
        success: false,
        message: 'Please write a review description (at least 10 characters).'
      };
    }

    const now = new Date();
    const dateDisplay = now.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const newReview: PropertyReview = {
      id: `rev-${Date.now()}`,
      propertyId: payload.propertyId,
      userId: userSession.id,
      userName: userSession.fullName,
      userAvatar: userSession.avatar,
      rating,
      title,
      description,
      createdAt: now.toISOString(),
      dateDisplay
    };

    setReviews((prev) => [newReview, ...prev]);

    return {
      success: true,
      message: 'Thank you! Your review has been published.',
      review: newReview
    };
  };

  const toggleSaveProperty = (propertyId: string) => {
    setSavedPropertyIds((prev) =>
      prev.includes(propertyId) ? prev.filter((id) => id !== propertyId) : [...prev, propertyId]
    );
  };

  const isPropertySaved = (propertyId: string) => savedPropertyIds.includes(propertyId);

  const recordView = (propertyId: string) => {
    setRecentViewIds((prev) => {
      const filtered = prev.filter((id) => id !== propertyId);
      return [propertyId, ...filtered].slice(0, 10);
    });
  };

  const submitEnquiry = (payload: {
    property: Property;
    name: string;
    phone: string;
    email: string;
    message: string;
  }) => {
    const activeBuyerId = userSession?.id || currentUser?.id || 'guest-user';
    const newEnquiry: Enquiry = {
      id: `enq-${Date.now()}`,
      propertyId: payload.property.id,
      propertyTitle: payload.property.title,
      propertyImage: payload.property.images[0] || '',
      propertyPrice: payload.property.priceDisplay,
      propertyLocation: `${payload.property.locality}, ${payload.property.city}`,
      vendorId: payload.property.sellerId || payload.property.vendor.id,
      vendorName: payload.property.vendor.name,
      userId: activeBuyerId,
      userName: payload.name,
      userPhone: payload.phone,
      userEmail: payload.email,
      message: payload.message,
      date: new Date().toISOString().split('T')[0],
      status: 'New'
    };

    setEnquiries((prev) => [newEnquiry, ...prev]);

    setConversations((prev) => {
      const convId = `conv-${payload.property.id}`;
      const existingConv = prev.find((c) => c.id === convId);

      const newMsg = {
        id: `msg-${Date.now()}`,
        senderId: activeBuyerId,
        senderName: payload.name,
        text: payload.message,
        timestamp: 'Just now',
        isVendor: false
      };

      if (existingConv) {
        return prev.map((c) =>
          c.id === convId
            ? {
                ...c,
                lastMessage: payload.message,
                lastTimestamp: 'Just now',
                messages: [...c.messages, newMsg]
              }
            : c
        );
      } else {
        const freshConv: Conversation = {
          id: convId,
          propertyId: payload.property.id,
          propertyTitle: payload.property.title,
          propertyImage: payload.property.images[0] || '',
          vendorId: payload.property.sellerId || payload.property.vendor.id,
          vendorName: payload.property.vendor.name,
          vendorAvatar: payload.property.vendor.avatar,
          userId: activeBuyerId,
          lastMessage: payload.message,
          lastTimestamp: 'Just now',
          unreadCount: 1,
          messages: [newMsg]
        };
        return [freshConv, ...prev];
      }
    });

    return {
      success: true,
      message: 'Your enquiry has been successfully sent to the property owner/seller!'
    };
  };

  const sendMessage = (conversationId: string, text: string, senderRole?: 'user' | 'seller') => {
    const isVendor =
      senderRole === 'seller'
        ? true
        : senderRole === 'user'
        ? false
        : currentUser?.role === 'vendor' || currentUser?.role === 'seller';
    const activeSender = isVendor ? sellerSession : userSession;
    const senderName = activeSender?.fullName || currentUser?.name || 'You';
    const senderId = activeSender?.id || currentUser?.id || 'guest';
    const newMsg = {
      id: `msg-${Date.now()}`,
      senderId,
      senderName,
      text,
      timestamp: 'Just now',
      isVendor
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              lastMessage: text,
              lastTimestamp: 'Just now',
              unreadCount: 0,
              messages: [...c.messages, newMsg]
            }
          : c
      )
    );

    if (!isVendor) {
      setTimeout(() => {
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id === conversationId) {
              const autoReply = {
                id: `msg-${Date.now() + 1}`,
                senderId: c.vendorId,
                senderName: c.vendorName,
                text: 'Thank you for reaching out. We have received your query and our team will get in touch shortly.',
                timestamp: 'Just now',
                isVendor: true
              };
              return {
                ...c,
                lastMessage: autoReply.text,
                lastTimestamp: 'Just now',
                messages: [...c.messages, autoReply]
              };
            }
            return c;
          })
        );
      }, 1200);
    }
  };

  const persistCustomProperty = (newProp: Property) => {
    try {
      const stored = localStorage.getItem(CUSTOM_PROPERTIES_STORAGE_KEY);
      const existingCustom: Property[] = stored ? JSON.parse(stored) : [];
      localStorage.setItem(
        CUSTOM_PROPERTIES_STORAGE_KEY,
        JSON.stringify([newProp, ...existingCustom])
      );
    } catch {
      // Storage quota fallback: keep state in memory
    }
  };

  const submitSellerProperty = (input: SubmitSellerPropertyInput): Property => {
    const now = new Date();
    const nowIso = now.toISOString();
    const isPaid = input.plan === 'paid';

    let paymentStatus: PaymentStatus = 'Not Required';
    let planPaidAt: string | undefined;
    let planExpiresAt: string | undefined;

    if (isPaid) {
      if (input.paymentMethod === 'razorpay' && input.razorpayRecord) {
        paymentStatus = 'Paid';
        planPaidAt = input.razorpayRecord.verifiedAt || nowIso;
        planExpiresAt = addDaysIso(new Date(planPaidAt), PAID_PLAN_DURATION_DAYS);
      } else {
        // Offline payment is NEVER automatically marked Paid
        paymentStatus = 'Pending Verification';
      }
    }

    const sellerId = sellerSession?.id || 'seller-guest';
    const pricePerSqFt =
      input.area > 0
        ? `₹${Math.round(input.price / input.area).toLocaleString('en-IN')} / sq.ft.`
        : undefined;

    const newProp: Property = {
      id: `prop-${Date.now()}`,
      sellerId,
      slug:
        (input.title || 'property')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') + `-${Date.now().toString(36)}`,
      title: input.title.trim(),
      propertyType: input.propertyType,
      city: input.city,
      locality: input.locality.trim(),
      address: `${input.locality.trim()}, ${input.city}`,
      price: input.price,
      priceDisplay: formatIndianPriceDisplay(input.price),
      pricePerSqFt,
      area: input.area,
      areaUnit: 'sq.ft.',
      bedrooms: input.bedrooms ?? null,
      facing: input.facing || 'East',
      status: 'Ready to Move',
      // Important: Verified badge & Featured placement NEVER activate before Admin approval + verified payment
      isVerified: false,
      featured: false,
      postedDate: 'Just now',
      description: input.description.trim(),
      highlights: ['Direct Seller Listing', `${input.facing || 'Prime'} Facing`, `${input.locality}, ${input.city}`],
      amenities: ['24/7 Water Supply', 'Clear Title Documentation', 'Prime Connectivity'],
      nearbyFacilities: [
        { category: 'Locality', name: input.locality.trim(), distance: '0.5 km' },
        { category: 'City Center', name: input.city, distance: '4.0 km' }
      ],
      images:
        input.images.length > 0
          ? input.images
          : [
              'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80'
            ],
      videoUrl: input.videoUrl || undefined,
      mapEmbedUrl: input.mapEmbedUrl || undefined,
      vendor: {
        id: sellerId,
        name: sellerSession?.fullName || 'Verified Seller',
        company: sellerSession?.companyName || 'Independent Seller',
        phone: sellerSession?.phone || '+91 98480 00000',
        email: sellerSession?.email || 'seller@breality.demo',
        avatar:
          sellerSession?.avatar ||
          'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
        rating: 4.8,
        totalListings: 1,
        isVerified: false
      },
      // Every newly submitted property enters Pending Approval and remains private until Admin approval
      approvalStatus: 'Pending Approval',
      plan: input.plan,
      planPrice: isPaid ? PAID_PLAN_PRICE_INR : 0,
      planDuration: isPaid ? PAID_PLAN_DURATION_DAYS : null,
      paymentMethod: isPaid ? input.paymentMethod : 'none',
      paymentStatus,
      offlinePaymentProof: input.offlinePaymentProof,
      razorpayRecord: input.razorpayRecord,
      submittedAt: nowIso,
      planPaidAt,
      planExpiresAt
    };

    setProperties((prev) => [newProp, ...prev]);
    persistCustomProperty(newProp);
    return newProp;
  };

  const addVendorProperty = (data: Partial<Property>): Property => {
    return submitSellerProperty({
      title: data.title || 'Untitled Property',
      propertyType: data.propertyType || 'Apartment',
      city: data.city || selectedCity,
      locality: data.locality || 'Prime Locality',
      facing: data.facing || 'East',
      price: data.price || 5000000,
      area: data.area || 1200,
      bedrooms: data.bedrooms ?? null,
      description: data.description || 'Prime residential property with modern amenities.',
      images: data.images || [],
      videoUrl: data.videoUrl,
      mapEmbedUrl: data.mapEmbedUrl,
      plan: data.plan || 'free',
      paymentMethod: data.paymentMethod || 'none'
    });
  };

  const updateSellerProperty = (
    propertyId: string,
    updates: Partial<
      Pick<
        Property,
        | 'title'
        | 'propertyType'
        | 'city'
        | 'locality'
        | 'facing'
        | 'price'
        | 'area'
        | 'bedrooms'
        | 'description'
        | 'images'
        | 'videoUrl'
        | 'mapEmbedUrl'
      >
    >
  ): { success: boolean; message: string; sentForReview?: boolean } => {
    if (!sellerSession) {
      return { success: false, message: 'Seller login required to edit property listings.' };
    }

    const target = properties.find((p) => p.id === propertyId);
    if (!target) {
      return { success: false, message: 'Property listing could not be found.' };
    }

    const ownsProperty =
      target.sellerId === sellerSession.id ||
      target.vendor.id === sellerSession.id ||
      target.vendor.email.toLowerCase() === sellerSession.email.toLowerCase();

    if (!ownsProperty) {
      return { success: false, message: 'You can only edit your own property listings.' };
    }

    const importantFieldChanged =
      (updates.title !== undefined && updates.title.trim() !== target.title) ||
      (updates.price !== undefined && updates.price !== target.price) ||
      (updates.area !== undefined && updates.area !== target.area) ||
      (updates.city !== undefined && updates.city !== target.city) ||
      (updates.locality !== undefined && updates.locality.trim() !== target.locality) ||
      (updates.propertyType !== undefined && updates.propertyType !== target.propertyType) ||
      (updates.description !== undefined && updates.description.trim() !== target.description);

    const sentForReview = target.approvalStatus === 'Approved' && importantFieldChanged;
    const nextPrice = updates.price ?? target.price;
    const nextArea = updates.area ?? target.area;
    const nextCity = updates.city ?? target.city;
    const nextLocality = (updates.locality ?? target.locality).trim();

    const patched: Partial<Property> = {
      ...updates,
      title: (updates.title ?? target.title).trim(),
      locality: nextLocality,
      address: `${nextLocality}, ${nextCity}`,
      price: nextPrice,
      priceDisplay: formatIndianPriceDisplay(nextPrice),
      pricePerSqFt:
        nextArea > 0
          ? `₹${Math.round(nextPrice / nextArea).toLocaleString('en-IN')} / sq.ft.`
          : target.pricePerSqFt,
      videoUrl:
        updates.videoUrl !== undefined ? updates.videoUrl.trim() || undefined : target.videoUrl,
      mapEmbedUrl:
        updates.mapEmbedUrl !== undefined
          ? updates.mapEmbedUrl.trim() || undefined
          : target.mapEmbedUrl,
      approvalStatus: sentForReview ? 'Pending Approval' : target.approvalStatus,
      featured: sentForReview ? false : target.featured,
      isVerified: sentForReview ? false : target.isVerified
    };

    setProperties((prev) =>
      prev.map((p) => (p.id === propertyId ? { ...p, ...patched } : p))
    );

    try {
      const storedCustom = localStorage.getItem(CUSTOM_PROPERTIES_STORAGE_KEY);
      if (storedCustom) {
        const customList: Property[] = JSON.parse(storedCustom);
        if (customList.some((p) => p.id === propertyId)) {
          const nextCustom = customList.map((p) =>
            p.id === propertyId ? { ...p, ...patched } : p
          );
          localStorage.setItem(CUSTOM_PROPERTIES_STORAGE_KEY, JSON.stringify(nextCustom));
        }
      }
      const storedOverrides = localStorage.getItem(EDITED_PROPERTIES_STORAGE_KEY);
      const overrides: Record<string, Partial<Property>> = storedOverrides
        ? JSON.parse(storedOverrides)
        : {};
      overrides[propertyId] = { ...(overrides[propertyId] || {}), ...patched };
      localStorage.setItem(EDITED_PROPERTIES_STORAGE_KEY, JSON.stringify(overrides));
    } catch {
      // Ignore storage errors
    }

    return {
      success: true,
      sentForReview,
      message: sentForReview
        ? 'Property updated! Because key listing details changed, this property has been sent back to Pending Approval for review.'
        : 'Property details updated successfully.'
    };
  };

  return (
    <PropertyContext.Provider
      value={{
        properties,
        publicApprovedProperties,
        selectedCity,
        setSelectedCity,
        savedPropertyIds,
        toggleSaveProperty,
        isPropertySaved,
        enquiries,
        submitEnquiry,
        conversations,
        sendMessage,
        recentViewIds,
        recordView,
        addVendorProperty,
        submitSellerProperty,
        updateSellerProperty,
        reviews,
        getPropertyReviews,
        hasUserReviewedProperty,
        submitPropertyReview
      }}
    >
      {children}
    </PropertyContext.Provider>
  );
};

export const useProperty = () => {
  const context = useContext(PropertyContext);
  if (!context) {
    throw new Error('useProperty must be used within a PropertyProvider');
  }
  return context;
};
