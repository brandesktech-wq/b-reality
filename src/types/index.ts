export type PropertyType =
  | 'Residential Plot'
  | 'Apartment'
  | 'Independent House'
  | 'Villa'
  | 'Commercial Property'
  | 'Agricultural Land';

export type PropertyStatus = 'Ready to Move' | 'Under Construction' | 'Resale' | 'New Launch';

export interface Vendor {
  id: string;
  name: string;
  company?: string;
  phone: string;
  email: string;
  avatar: string;
  rating: number;
  totalListings: number;
  isVerified: boolean;
}

export type PropertyFacing =
  | 'North'
  | 'South'
  | 'East'
  | 'West'
  | 'North-East'
  | 'North-West'
  | 'South-East'
  | 'South-West'
  | 'Not Applicable';

export type PropertyApprovalStatus =
  | 'Approved'
  | 'Pending Approval'
  | 'Rejected'
  | 'Draft';

export type ListingPlanType = 'free' | 'paid';

export type PaymentStatus =
  | 'Not Required'
  | 'Pending Verification'
  | 'Paid'
  | 'Rejected'
  | 'Refunded';

export type PaymentMethodType = 'none' | 'razorpay' | 'offline';

export interface OfflinePaymentProof {
  transactionId: string;
  screenshotDataUrl: string;
  screenshotFileName: string;
  submittedAt: string;
}

export interface RazorpayDemoRecord {
  orderId: string;
  demoPaymentId: string;
  isDemoMode: boolean;
  verifiedAt: string;
}

export interface Property {
  id: string;
  sellerId?: string;
  slug: string;
  title: string;
  propertyType: PropertyType;
  city: string;
  locality: string;
  address: string;
  price: number; // in INR
  priceDisplay: string; // e.g. "₹85 Lac", "₹1.45 Cr"
  pricePerSqFt?: string;
  area: number; // in sq ft (or sq yards for plots)
  areaUnit: 'sq.ft.' | 'sq.yards' | 'acres';
  bedrooms?: number | null;
  bathrooms?: number;
  facing?: PropertyFacing;
  floor?: string;
  totalFloors?: number;
  furnishing?: 'Furnished' | 'Semi-Furnished' | 'Unfurnished';
  ageOfProperty?: string;
  status: PropertyStatus;
  isVerified: boolean;
  featured?: boolean;
  postedDate: string;
  description: string;
  highlights: string[];
  amenities: string[];
  nearbyFacilities: {
    category: string;
    name: string;
    distance: string;
  }[];
  images: string[];
  videoThumbnail?: string;
  videoUrl?: string;
  mapEmbedUrl?: string;
  vendor: Vendor;
  approvalStatus: PropertyApprovalStatus;
  plan?: ListingPlanType;
  planPrice?: number;
  planDuration?: number | null; // days (30 for paid)
  paymentMethod?: PaymentMethodType;
  paymentStatus?: PaymentStatus;
  offlinePaymentProof?: OfflinePaymentProof;
  razorpayRecord?: RazorpayDemoRecord;
  submittedAt?: string;
  approvedAt?: string;
  planPaidAt?: string;
  planExpiresAt?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  location: string;
  avatar: string;
  rating: number;
  content: string;
  propertyPurchased?: string;
}

export interface PropertyReview {
  id: string;
  propertyId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number; // 1 to 5
  title: string;
  description: string;
  createdAt: string; // ISO timestamp for backend / MongoDB compatibility
  dateDisplay: string; // e.g. "Dec 9, 2026"
}

export type AuthRole = 'user' | 'seller';

export interface AuthAccount {
  id: string;
  role: AuthRole;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  companyName?: string;
  city?: string;
  avatar?: string;
  memberSince: string;
  isVerified: boolean;
  passwordHash: string;
  createdAt: string;
}

export interface AuthSession {
  id: string;
  role: AuthRole;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  companyName?: string;
  city?: string;
  avatar?: string;
  memberSince: string;
  rememberMe: boolean;
  loggedInAt: string;
}

export interface PendingAuthChallenge {
  role: AuthRole;
  purpose: 'register' | 'reset-password';
  email: string;
  fullName?: string;
  otpVerified?: boolean;
  createdAt: number;
  resendAvailableAt: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'vendor' | 'seller';
  avatar?: string;
  city?: string;
  memberSince: string;
  companyName?: string;
}

export interface Enquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string;
  propertyPrice: string;
  propertyLocation: string;
  vendorId: string;
  vendorName: string;
  userId: string;
  userName: string;
  userPhone: string;
  userEmail: string;
  message: string;
  date: string;
  status: 'New' | 'Contacted' | 'Site Visit Scheduled' | 'Closed';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isVendor: boolean;
}

export interface Conversation {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string;
  vendorId: string;
  vendorName: string;
  vendorAvatar: string;
  userId: string;
  lastMessage: string;
  lastTimestamp: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface FilterState {
  city: string;
  locality: string;
  propertyType: string;
  minBudget: number;
  maxBudget: number;
  minArea: number;
  maxArea: number;
  bedrooms: string;
  status: string;
  keyword: string;
}
