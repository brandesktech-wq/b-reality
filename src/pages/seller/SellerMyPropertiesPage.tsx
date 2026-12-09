import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Edit3,
  Eye,
  MapPin,
  PlusCircle,
  ShieldCheck
} from 'lucide-react';
import { SellerSidebar } from '../../components/SellerSidebar';
import { SellerAccessGuard } from '../../components/seller/SellerAccessGuard';
import { useAuth } from '../../context/AuthContext';
import { useProperty } from '../../context/PropertyContext';
import { getPropertyTypeLabel } from '../../data/cities';
import {
  formatShortDate,
  getPlanStatusLabel,
  isEligibleVerifiedListing,
  isPaidPlanExpired
} from '../../utils/propertyHelpers';

type StatusFilter = 'all' | 'approved' | 'under-review' | 'pending' | 'rejected';
type PlanFilter = 'all' | 'free' | 'paid';

interface MyPropertiesRouteState {
  feedback?: {
    type: 'success' | 'error';
    text: string;
  };
}

export const SellerMyPropertiesPage: React.FC = () => {
  return (
    <SellerAccessGuard>
      <SellerMyPropertiesWorkspace />
    </SellerAccessGuard>
  );
};

const SellerMyPropertiesWorkspace: React.FC = () => {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { sellerSession } = useAuth();
  const { properties } = useProperty();

  const initialStatus = (searchParams.get('status') as StatusFilter) || 'all';
  const initialPlan = (searchParams.get('plan') as PlanFilter) || 'all';

  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    ['all', 'approved', 'under-review', 'pending', 'rejected'].includes(initialStatus)
      ? initialStatus
      : 'all'
  );
  const [planFilter, setPlanFilter] = useState<PlanFilter>(
    ['all', 'free', 'paid'].includes(initialPlan) ? initialPlan : 'all'
  );

  const routeState = (location.state as MyPropertiesRouteState | null) || null;
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    routeState?.feedback || null
  );

  useEffect(() => {
    if (routeState?.feedback) {
      setFeedback(routeState.feedback);
    }
  }, [routeState?.feedback]);

  const sellerListings = useMemo(() => {
    if (!sellerSession) return [];
    return properties.filter(
      (prop) =>
        prop.sellerId === sellerSession.id ||
        prop.vendor.id === sellerSession.id ||
        prop.vendor.email.toLowerCase() === sellerSession.email.toLowerCase()
    );
  }, [properties, sellerSession]);

  const filteredListings = useMemo(() => {
    return sellerListings.filter((prop) => {
      const propPlan = prop.plan || 'free';
      if (planFilter !== 'all' && propPlan !== planFilter) return false;

      if (statusFilter === 'approved') return prop.approvalStatus === 'Approved';
      if (statusFilter === 'under-review') {
        return (
          prop.approvalStatus === 'Pending Approval' &&
          prop.paymentStatus !== 'Pending Verification'
        );
      }
      if (statusFilter === 'pending') {
        return (
          prop.paymentStatus === 'Pending Verification' ||
          prop.approvalStatus === 'Draft' ||
          prop.approvalStatus === 'Pending Approval'
        );
      }
      if (statusFilter === 'rejected') return prop.approvalStatus === 'Rejected';
      return true;
    });
  }, [sellerListings, statusFilter, planFilter]);

  const handleFilterChange = (nextStatus: StatusFilter, nextPlan: PlanFilter) => {
    setStatusFilter(nextStatus);
    setPlanFilter(nextPlan);
    const params = new URLSearchParams();
    if (nextStatus !== 'all') params.set('status', nextStatus);
    if (nextPlan !== 'all') params.set('plan', nextPlan);
    setSearchParams(params);
  };

  const statusTabs: Array<{ id: StatusFilter; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'approved', label: 'Approved' },
    { id: 'under-review', label: 'Under Review' },
    { id: 'pending', label: 'Pending' },
    { id: 'rejected', label: 'Rejected' }
  ];

  return (
    <div className="min-h-screen bg-[#F5F9F6] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <SellerSidebar activeKey="my-properties" />

          <main className="flex-1 w-full min-w-0 space-y-6">
            {/* Header Bar */}
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-[#202B24] tracking-tight">My Properties</h1>
                <p className="text-xs text-[#748078] mt-1">
                  Manage your submitted listings, monitor admin approval, and track payment status
                </p>
              </div>
              <Link
                to="/seller/post-property"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white text-xs font-bold shadow-sm transition-colors shrink-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Post New Property</span>
              </Link>
            </div>

            {feedback && (
              <div
                className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-[#0B6638]'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#16864A] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Filter Tabs (Status + Plan) */}
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {statusTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleFilterChange(tab.id, planFilter)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      statusFilter === tab.id
                        ? 'bg-[#0B6638] text-white'
                        : 'bg-[#F5F9F6] text-[#4A5750] hover:bg-emerald-50 hover:text-[#0B6638]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 border-t md:border-t-0 pt-3 md:pt-0 border-[#E5EBE6]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#748078] mr-1">
                  Plan:
                </span>
                {(['all', 'free', 'paid'] as PlanFilter[]).map((plan) => (
                  <button
                    key={plan}
                    type="button"
                    onClick={() => handleFilterChange(statusFilter, plan)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors cursor-pointer ${
                      planFilter === plan
                        ? 'bg-[#16864A] text-white'
                        : 'bg-[#F5F9F6] text-[#4A5750] hover:text-[#0B6638]'
                    }`}
                  >
                    {plan === 'all' ? 'All' : plan}
                  </button>
                ))}
              </div>
            </div>

            {/* Listings Table / Grid */}
            {filteredListings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E5EBE6] p-12 text-center shadow-xs space-y-3">
                <Building2 className="w-12 h-12 text-[#CBD5E1] mx-auto" />
                <h2 className="font-bold text-base text-[#202B24]">No Matching Properties</h2>
                <p className="text-xs text-[#748078]">
                  No properties match the selected status and plan filters.
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  {(statusFilter !== 'all' || planFilter !== 'all') && (
                    <button
                      type="button"
                      onClick={() => handleFilterChange('all', 'all')}
                      className="px-4 py-2 rounded-xl border border-[#0B6638] text-[#0B6638] text-xs font-bold cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  )}
                  <Link
                    to="/seller/post-property"
                    className="px-4 py-2 rounded-xl bg-[#0B6638] text-white text-xs font-bold"
                  >
                    Post New Property
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredListings.map((prop) => {
                  const planLabel = getPlanStatusLabel(prop);
                  const expired = isPaidPlanExpired(prop);
                  const verifiedPaid = isEligibleVerifiedListing(prop);
                  const canEdit = prop.approvalStatus !== 'Rejected';

                  return (
                    <article
                      key={prop.id}
                      className="bg-white rounded-2xl border border-[#E5EBE6] p-4 sm:p-5 shadow-xs hover:border-[#16864A]/40 transition-all"
                    >
                      <div className="flex flex-col md:flex-row gap-4">
                        {/* Property Image */}
                        <div className="relative w-full md:w-48 h-40 md:h-36 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                          <img
                            src={prop.images[0]}
                            alt={prop.title}
                            className="w-full h-full object-cover"
                          />
                          {verifiedPaid && (
                            <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0B6638] text-white text-[10px] font-bold">
                              <ShieldCheck className="w-3 h-3 text-emerald-200" />
                              Verified
                            </span>
                          )}
                        </div>

                        {/* Property Meta */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#16864A]">
                                <span>{getPropertyTypeLabel(prop.propertyType)}</span>
                                <span className="text-[#CBD5E1]">•</span>
                                <span className="inline-flex items-center gap-1 text-[#5F6D64]">
                                  <MapPin className="w-3 h-3 text-[#16864A]" />
                                  {prop.locality}, {prop.city}
                                </span>
                              </div>
                              <h2 className="font-extrabold text-base text-[#202B24] mt-0.5 line-clamp-1">
                                {prop.title}
                              </h2>
                            </div>
                            <div className="text-lg font-black text-[#0B6638] shrink-0 tabular-nums">
                              {prop.priceDisplay}
                            </div>
                          </div>

                          {/* Status & Plan Metadata Row */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-[#F8FBF9] border border-[#E5EBE6] text-xs">
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-[#748078] block font-bold">
                                Listing Plan
                              </span>
                              <span
                                className={`font-bold ${
                                  expired
                                    ? 'text-rose-600'
                                    : prop.plan === 'paid'
                                    ? 'text-[#0B6638]'
                                    : 'text-[#202B24]'
                                }`}
                              >
                                {planLabel}
                              </span>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-[#748078] block font-bold">
                                Property Status
                              </span>
                              <span
                                className={`font-bold ${
                                  prop.approvalStatus === 'Approved'
                                    ? 'text-[#16864A]'
                                    : prop.approvalStatus === 'Rejected'
                                    ? 'text-rose-600'
                                    : 'text-amber-700'
                                }`}
                              >
                                {prop.approvalStatus}
                              </span>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-[#748078] block font-bold">
                                Payment Status
                              </span>
                              <span
                                className={`font-bold ${
                                  prop.paymentStatus === 'Paid'
                                    ? 'text-[#0B6638]'
                                    : prop.paymentStatus === 'Pending Verification'
                                    ? 'text-amber-700'
                                    : prop.paymentStatus === 'Rejected'
                                    ? 'text-rose-600'
                                    : 'text-[#5F6D64]'
                                }`}
                              >
                                {prop.paymentStatus || 'Not Required'}
                              </span>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-[#748078] block font-bold">
                                {prop.plan === 'paid' ? 'Plan Expiry' : 'Submitted'}
                              </span>
                              <span className="font-semibold text-[#202B24] inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-[#748078]" />
                                {prop.plan === 'paid'
                                  ? prop.planExpiresAt
                                    ? formatShortDate(prop.planExpiresAt)
                                    : 'After Verification'
                                  : formatShortDate(prop.submittedAt)}
                              </span>
                            </div>
                          </div>

                          {/* Footer Actions */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                            <span className="text-[#748078]">
                              Submitted:{' '}
                              <strong className="text-[#202B24]">
                                {formatShortDate(prop.submittedAt)}
                              </strong>
                              {prop.offlinePaymentProof && (
                                <>
                                  {' '}
                                  • UTR:{' '}
                                  <strong className="text-[#202B24]">
                                    {prop.offlinePaymentProof.transactionId}
                                  </strong>
                                </>
                              )}
                            </span>

                            <div className="flex items-center gap-2">
                              {canEdit && (
                                <Link
                                  to={`/seller/edit-property/${prop.id}`}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DCE5DF] hover:border-[#0B6638] text-[#202B24] hover:text-[#0B6638] font-bold transition-colors"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Edit Property</span>
                                </Link>
                              )}
                              <Link
                                to={`/property/${prop.slug}`}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white font-bold transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>View Details</span>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
