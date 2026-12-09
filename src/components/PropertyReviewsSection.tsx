import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Star,
  MessageSquarePlus,
  CheckCircle2,
  AlertCircle,
  X,
  User as UserIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProperty } from '../context/PropertyContext';

interface PropertyReviewsSectionProps {
  propertyId: string;
  propertySlug: string;
  propertyTitle: string;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent'
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const PropertyReviewsSection: React.FC<PropertyReviewsSectionProps> = ({
  propertyId,
  propertySlug,
  propertyTitle
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isUserAuthenticated, userSession } = useAuth();
  const { getPropertyReviews, hasUserReviewedProperty, submitPropertyReview } = useProperty();

  const propertyReviews = getPropertyReviews(propertyId);
  const alreadyReviewed = isUserAuthenticated && hasUserReviewedProperty(propertyId, userSession?.id);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Reset form state when switching properties
  useEffect(() => {
    setIsFormOpen(false);
    setRating(0);
    setHoverRating(0);
    setTitle('');
    setDescription('');
    setFormError(null);
    setSuccessMessage(null);
  }, [propertyId]);

  // If user returned from login specifically to write a review (#reviews), open the form smoothly
  useEffect(() => {
    if (location.hash === '#reviews' && isUserAuthenticated && !alreadyReviewed) {
      setIsFormOpen(true);
      const el = document.getElementById('reviews');
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
      }
    }
  }, [location.hash, isUserAuthenticated, alreadyReviewed]);

  const averageRating = useMemo(() => {
    if (propertyReviews.length === 0) return null;
    const sum = propertyReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / propertyReviews.length).toFixed(1);
  }, [propertyReviews]);

  const handleWriteReviewClick = () => {
    setFormError(null);
    setSuccessMessage(null);

    if (!isUserAuthenticated || !userSession) {
      navigate('/user/login', {
        state: {
          redirectTo: `/property/${propertySlug}#reviews`,
          notice: `Please log in to your User account to write a review for "${propertyTitle}".`
        }
      });
      return;
    }

    if (alreadyReviewed) {
      setFormError('You have already submitted a review for this property.');
      return;
    }

    setIsFormOpen((prev) => !prev);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    if (rating < 1 || rating > 5) {
      setFormError('Please select a star rating from 1 to 5.');
      return;
    }
    if (!title.trim() || title.trim().length < 3) {
      setFormError('Please enter a review title (at least 3 characters).');
      return;
    }
    if (!description.trim() || description.trim().length < 10) {
      setFormError('Please enter a review description (at least 10 characters).');
      return;
    }

    const result = submitPropertyReview({
      propertyId,
      rating,
      title,
      description
    });

    if (!result.success) {
      setFormError(result.message);
      return;
    }

    setRating(0);
    setHoverRating(0);
    setTitle('');
    setDescription('');
    setIsFormOpen(false);
    setSuccessMessage(result.message);
  };

  const activeStarValue = hoverRating || rating;

  return (
    <section
      id="reviews"
      aria-label="Property Reviews"
      className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-7 shadow-xs scroll-mt-24"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5EBE6]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#202B24]">Property Reviews</h2>
          {averageRating !== null ? (
            <div className="flex items-center gap-2 mt-1.5 text-sm text-[#5F6D64]">
              <div className="flex items-center gap-0.5" aria-label={`Average rating ${averageRating} out of 5`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(Number(averageRating))
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-[#CBD5E1]'
                    }`}
                  />
                ))}
              </div>
              <span className="font-bold text-[#202B24] tabular-nums">{averageRating}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {propertyReviews.length} {propertyReviews.length === 1 ? 'Review' : 'Reviews'}
              </span>
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-[#748078] mt-1">
              Share your genuine experience and feedback on this property.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleWriteReviewClick}
          disabled={alreadyReviewed}
          className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
            alreadyReviewed
              ? 'bg-[#F1F6F3] text-[#64746B] border border-[#DCE5DF] cursor-not-allowed'
              : 'bg-[#16864A] hover:bg-[#0B6638] text-white shadow-sm shadow-[#16864A]/20 active:scale-95'
          }`}
        >
          <MessageSquarePlus className="w-4 h-4 shrink-0" />
          <span>{alreadyReviewed ? 'Review Submitted' : 'Write Review'}</span>
        </button>
      </div>

      {/* Feedback Alerts */}
      {successMessage && (
        <div className="mt-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-[#0B6638] flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#16864A] shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {formError && !isFormOpen && (
        <div className="mt-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{formError}</span>
        </div>
      )}

      {/* Write Review Form (Logged-in Users Only) */}
      {isFormOpen && isUserAuthenticated && !alreadyReviewed && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 p-5 sm:p-6 rounded-2xl bg-[#F7FAF8] border border-[#DCE5DF] space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5EBE6]">
            <div>
              <h3 className="text-base font-bold text-[#202B24]">Write a Review</h3>
              <p className="text-xs text-[#607067] mt-0.5">
                Posting as <strong className="text-[#202B24]">{userSession?.fullName}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsFormOpen(false);
                setFormError(null);
              }}
              aria-label="Close review form"
              className="p-1.5 rounded-lg text-[#607067] hover:text-[#202B24] hover:bg-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Star Rating Selector */}
          <div>
            <label className="block text-xs font-bold text-[#37463D] mb-2">
              Your Rating <span className="text-rose-600">*</span>
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  aria-label={`Rate ${star} out of 5 stars`}
                  className="p-1 rounded-md focus-visible:outline-2 focus-visible:outline-[#16864A] transition-transform hover:scale-110 cursor-pointer"
                >
                  <Star
                    className={`w-7 h-7 transition-colors ${
                      star <= activeStarValue
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-[#CBD5E1] hover:text-amber-300'
                    }`}
                  />
                </button>
              ))}
              {activeStarValue > 0 && (
                <span className="ml-2 text-xs sm:text-sm font-semibold text-[#0B6638]">
                  {activeStarValue}/5 — {RATING_LABELS[activeStarValue]}
                </span>
              )}
            </div>
          </div>

          {/* Review Title */}
          <div>
            <label
              htmlFor="review-title-input"
              className="block text-xs font-bold text-[#37463D] mb-1.5"
            >
              Review Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="review-title-input"
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Summarize your visit or impression (e.g., Great location and clear documentation)"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5DF] bg-white text-[#202B24] focus:border-[#16864A] focus:outline-hidden"
            />
          </div>

          {/* Review Description */}
          <div>
            <label
              htmlFor="review-description-input"
              className="block text-xs font-bold text-[#37463D] mb-1.5"
            >
              Review Description <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="review-description-input"
              rows={4}
              required
              maxLength={1200}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share details about the neighborhood, construction quality, pricing, or interaction with the seller..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5DF] bg-white text-[#202B24] focus:border-[#16864A] focus:outline-hidden resize-y"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setIsFormOpen(false);
                setFormError(null);
              }}
              className="px-4 py-2.5 rounded-xl border border-[#DCE5DF] bg-white hover:bg-[#F5F9F6] text-xs sm:text-sm font-semibold text-[#526058] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#16864A] hover:bg-[#0B6638] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer active:scale-95"
            >
              Submit Review
            </button>
          </div>
        </form>
      )}

      {/* Existing Reviews List OR Empty State */}
      <div className="mt-6">
        {propertyReviews.length === 0 ? (
          <div className="py-10 px-4 text-center rounded-xl bg-[#F8FBF9] border border-[#E5EBE6]">
            <div className="w-11 h-11 rounded-full bg-emerald-50 text-[#16864A] flex items-center justify-center mx-auto mb-3">
              <UserIcon className="w-5 h-5" />
            </div>
            <p className="text-sm sm:text-base font-semibold text-[#202B24]">
              No reviews yet. Be the first to write a review.
            </p>
            <p className="text-xs sm:text-sm text-[#748078] mt-1 max-w-md mx-auto">
              Have you visited this property or spoken with the seller? Help other buyers by sharing an honest review.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {propertyReviews.map((review) => (
              <article
                key={review.id}
                className="p-5 rounded-xl bg-[#FAFDFB] border border-[#E5EBE6] space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  {/* Reviewer Profile Photo + Name + Date */}
                  <div className="flex items-center gap-3 min-w-0">
                    {review.userAvatar ? (
                      <img
                        src={review.userAvatar}
                        alt={review.userName}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover border border-[#DCE5DF] shrink-0"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="w-11 h-11 rounded-full bg-[#0B6638] text-white font-bold text-sm flex items-center justify-center shrink-0"
                      >
                        {getInitials(review.userName)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-[#202B24] truncate">
                        {review.userName}
                      </h3>
                      <time
                        dateTime={review.createdAt}
                        className="text-xs text-[#748078] block"
                      >
                        {review.dateDisplay}
                      </time>
                    </div>
                  </div>

                  {/* Star Rating */}
                  <div
                    className="flex items-center gap-1 shrink-0"
                    aria-label={`Rated ${review.rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= review.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-[#CBD5E1]'
                        }`}
                      />
                    ))}
                    <span className="ml-1 text-xs font-bold text-[#202B24] tabular-nums">
                      {review.rating}.0
                    </span>
                  </div>
                </div>

                {/* Review Title & Description */}
                <div className="space-y-1.5">
                  <h4 className="text-sm sm:text-base font-bold text-[#202B24]">
                    {review.title}
                  </h4>
                  <p className="text-sm sm:text-[15px] text-[#37463D] leading-relaxed whitespace-pre-line">
                    {review.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
