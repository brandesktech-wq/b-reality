import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Hourglass,
  MapPin,
  PlusCircle,
  Sparkles,
  Store,
  Tag
} from 'lucide-react';
import { SellerSidebar } from '../components/SellerSidebar';
import { SellerAccessGuard } from '../components/seller/SellerAccessGuard';
import { useAuth } from '../context/AuthContext';
import { useProperty } from '../context/PropertyContext';
import {
  formatShortDate,
  isPaidPlanActive,
  isPaidPlanExpired
} from '../utils/propertyHelpers';

export const SellerDashboard: React.FC = () => {
  return (
    <SellerAccessGuard>
      <SellerDashboardOverview />
    </SellerAccessGuard>
  );
};

const SellerDashboardOverview: React.FC = () => {
  const { sellerSession } = useAuth();
  const { properties } = useProperty();

  const sellerListings = useMemo(() => {
    if (!sellerSession) return [];
    return properties.filter(
      (prop) =>
        prop.sellerId === sellerSession.id ||
        prop.vendor.id === sellerSession.id ||
        prop.vendor.email.toLowerCase() === sellerSession.email.toLowerCase()
    );
  }, [properties, sellerSession]);

  const stats = useMemo(() => {
    const total = sellerListings.length;
    const approved = sellerListings.filter((p) => p.approvalStatus === 'Approved').length;
    const underReview = sellerListings.filter(
      (p) =>
        p.approvalStatus === 'Pending Approval' &&
        p.paymentStatus !== 'Pending Verification'
    ).length;
    const pending = sellerListings.filter(
      (p) =>
        p.paymentStatus === 'Pending Verification' ||
        p.approvalStatus === 'Draft'
    ).length;
    const freeCount = sellerListings.filter((p) => (p.plan || 'free') === 'free').length;
    const paidList = sellerListings.filter((p) => p.plan === 'paid');
    const paidActive = paidList.filter((p) => isPaidPlanActive(p)).length;
    const paidExpired = paidList.filter((p) => isPaidPlanExpired(p)).length;

    return {
      total,
      approved,
      underReview,
      pending,
      freeCount,
      paidCount: paidList.length,
      paidActive,
      paidExpired
    };
  }, [sellerListings]);

  return (
    <div className="min-h-screen bg-[#F5F9F6] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <SellerSidebar activeKey="dashboard" />

          <main className="flex-1 w-full min-w-0 space-y-6">
            {/* Welcome Header */}
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B6638]">
                  <Store className="w-3.5 h-3.5" /> Seller Dashboard
                </span>
                <h1 className="text-2xl font-black text-[#202B24] tracking-tight mt-0.5">
                  {sellerSession?.fullName}
                </h1>
                <p className="text-xs text-[#748078] mt-1">
                  {sellerSession?.companyName ? `${sellerSession.companyName} • ` : ''}
                  Seller since {sellerSession?.memberSince}
                </p>
              </div>
              <Link
                to="/seller/post-property"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#0B6638]/20 shrink-0 transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Post Property</span>
              </Link>
            </div>

            {/* Primary Property Status Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Link
                to="/seller/my-properties"
                className="bg-white p-5 rounded-2xl border border-[#E5EBE6] shadow-xs hover:border-[#0B6638] transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#748078]">Total Properties</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#0B6638] flex items-center justify-center">
                    <Building2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-[#202B24] tabular-nums">{stats.total}</div>
                <p className="text-[11px] text-[#16864A] mt-1 font-medium">All your listings</p>
              </Link>

              <Link
                to="/seller/my-properties?status=approved"
                className="bg-white p-5 rounded-2xl border border-[#E5EBE6] shadow-xs hover:border-[#0B6638] transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#748078]">Approved</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#16864A] flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-[#202B24] tabular-nums">
                  {stats.approved}
                </div>
                <p className="text-[11px] text-[#748078] mt-1 font-medium">Live on B Reality</p>
              </Link>

              <Link
                to="/seller/my-properties?status=under-review"
                className="bg-white p-5 rounded-2xl border border-[#E5EBE6] shadow-xs hover:border-[#0B6638] transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#748078]">Under Review</span>
                  <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-[#202B24] tabular-nums">
                  {stats.underReview}
                </div>
                <p className="text-[11px] text-[#748078] mt-1 font-medium">Awaiting admin review</p>
              </Link>

              <Link
                to="/seller/my-properties?status=pending"
                className="bg-white p-5 rounded-2xl border border-[#E5EBE6] shadow-xs hover:border-[#0B6638] transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#748078]">Pending</span>
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Hourglass className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-black text-[#202B24] tabular-nums">
                  {stats.pending}
                </div>
                <p className="text-[11px] text-[#748078] mt-1 font-medium">
                  Payment verification / draft
                </p>
              </Link>
            </div>

            {/* Plan Breakdown: Free Properties vs Paid Properties */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link
                to="/seller/my-properties?plan=free"
                className="bg-white rounded-2xl border border-[#E5EBE6] p-5 shadow-xs hover:border-[#16864A] transition-all flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#16864A] flex items-center justify-center shrink-0">
                    <Tag className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#748078] block">
                      Plan Breakdown
                    </span>
                    <h2 className="text-base font-extrabold text-[#202B24]">Free Properties</h2>
                    <p className="text-xs text-[#748078]">Standard visibility listings (₹0)</p>
                  </div>
                </div>
                <div className="text-3xl font-black text-[#202B24] tabular-nums">
                  {stats.freeCount}
                </div>
              </Link>

              <Link
                to="/seller/my-properties?plan=paid"
                className="bg-white rounded-2xl border border-[#BFD5C7] p-5 shadow-xs hover:border-[#0B6638] transition-all flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#0B6638]/10 text-[#0B6638] flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0B6638] block">
                      Premium Plan (₹499 / 30 Days)
                    </span>
                    <h2 className="text-base font-extrabold text-[#202B24]">Paid Properties</h2>
                    <p className="text-xs text-[#5F6D64]">
                      {stats.paidActive} Active • {stats.paidExpired} Expired
                    </p>
                  </div>
                </div>
                <div className="text-3xl font-black text-[#0B6638] tabular-nums">
                  {stats.paidCount}
                </div>
              </Link>
            </div>

            {/* Recent Seller Listings */}
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5EBE6]">
                <h2 className="font-bold text-base text-[#202B24]">Recent Property Submissions</h2>
                <Link
                  to="/seller/my-properties"
                  className="text-xs font-bold text-[#0B6638] hover:underline"
                >
                  Manage All Properties →
                </Link>
              </div>

              {sellerListings.length === 0 ? (
                <div className="text-center py-10 space-y-3">
                  <p className="text-sm text-[#5F6D64]">
                    You haven’t posted any properties yet. Submit your first property listing to
                    reach buyers on B Reality.
                  </p>
                  <Link
                    to="/seller/post-property"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white text-xs font-bold"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Post Your First Property</span>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {sellerListings.slice(0, 5).map((prop) => (
                    <div
                      key={prop.id}
                      className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-xl border border-[#E5EBE6] hover:bg-[#F5F9F6] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={prop.images[0]}
                          alt={prop.title}
                          className="w-16 h-14 rounded-lg object-cover shrink-0 border border-[#E5EBE6]"
                        />
                        <div className="min-w-0">
                          <h3 className="font-bold text-sm text-[#202B24] truncate">{prop.title}</h3>
                          <p className="text-xs text-[#748078] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-[#16864A] shrink-0" />
                            <span className="truncate">
                              {prop.locality}, {prop.city}
                            </span>
                            <span>•</span>
                            <strong className="text-[#202B24]">{prop.priceDisplay}</strong>
                          </p>
                          <p className="text-[11px] text-[#748078] mt-0.5">
                            Submitted: {formatShortDate(prop.submittedAt)} • Plan:{' '}
                            <strong className="uppercase text-[#0B6638]">
                              {prop.plan || 'free'}
                            </strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 self-end md:self-auto shrink-0">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                            prop.approvalStatus === 'Approved'
                              ? 'bg-emerald-100 text-[#0B6638]'
                              : prop.approvalStatus === 'Rejected'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {prop.approvalStatus}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                            prop.paymentStatus === 'Paid'
                              ? 'bg-emerald-50 text-[#0B6638] border-emerald-200'
                              : prop.paymentStatus === 'Pending Verification'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-[#F5F9F6] text-[#5F6D64] border-[#E5EBE6]'
                          }`}
                        >
                          Payment: {prop.paymentStatus || 'Not Required'}
                        </span>
                        <Link
                          to={`/property/${prop.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0B6638] hover:underline ml-1"
                        >
                          <span>View</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
