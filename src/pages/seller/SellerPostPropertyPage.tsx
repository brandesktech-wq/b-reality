import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  ImagePlus,
  Info,
  Landmark,
  MapPin,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Video
} from 'lucide-react';
import { SellerSidebar } from '../../components/SellerSidebar';
import { SellerAccessGuard } from '../../components/seller/SellerAccessGuard';
import { useAuth } from '../../context/AuthContext';
import { useProperty } from '../../context/PropertyContext';
import { SEO_CITIES } from '../../data/cities';
import {
  ListingPlanType,
  OfflinePaymentProof,
  PaymentMethodType,
  PropertyFacing,
  RazorpayDemoRecord
} from '../../types';
import {
  MAX_GALLERY_IMAGES,
  PAID_PLAN_DURATION_DAYS,
  PAID_PLAN_PRICE_INR,
  POST_PROPERTY_TYPE_OPTIONS,
  PROPERTY_FACING_OPTIONS,
  compressImageFileToDataUrl,
  formatIndianPriceDisplay,
  parseAndValidateGoogleMapsEmbed,
  parseAndValidateYouTubeUrl
} from '../../utils/propertyHelpers';
import {
  IS_DEMO_PAYMENT_MODE,
  OFFLINE_PAYMENT_INSTRUCTIONS,
  completeDemoRazorpayCheckout,
  validateOfflinePaymentProof
} from '../../services/paymentService';

export const SellerPostPropertyPage: React.FC = () => {
  return (
    <SellerAccessGuard>
      <SellerPostPropertyWorkspace />
    </SellerAccessGuard>
  );
};

const SellerPostPropertyWorkspace: React.FC = () => {
  const { sellerSession } = useAuth();
  const { submitSellerProperty } = useProperty();

  // Section A – Property Information
  const [title, setTitle] = useState('');
  const [selectedTypeSlug, setSelectedTypeSlug] = useState(POST_PROPERTY_TYPE_OPTIONS[0].slug);
  const [city, setCity] = useState(SEO_CITIES[0].filterCity);
  const [locality, setLocality] = useState('');
  const [facing, setFacing] = useState<PropertyFacing>('East');
  const [price, setPrice] = useState('');
  const [area, setArea] = useState('');
  const [bedrooms, setBedrooms] = useState('2');
  const [description, setDescription] = useState('');

  // Section B – Gallery Photos
  const [galleryImages, setGalleryImages] = useState<Array<{ id: string; name: string; dataUrl: string }>>([]);
  const [galleryError, setGalleryError] = useState('');
  const [isProcessingImages, setIsProcessingImages] = useState(false);

  // Section C – Property Video
  const [videoUrlInput, setVideoUrlInput] = useState('');

  // Section D – Google Map Location
  const [mapEmbedInput, setMapEmbedInput] = useState('');

  // Section E – Listing Plan
  const [selectedPlan, setSelectedPlan] = useState<ListingPlanType>('free');

  // Section F – Payment Method (for Paid Plan only)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('razorpay');
  const [isRunningDemoRazorpay, setIsRunningDemoRazorpay] = useState(false);
  const [razorpayRecord, setRazorpayRecord] = useState<RazorpayDemoRecord | null>(null);
  const [razorpayNotice, setRazorpayNotice] = useState('');

  // Offline Payment Proof
  const [transactionId, setTransactionId] = useState('');
  const [proofScreenshotDataUrl, setProofScreenshotDataUrl] = useState('');
  const [proofScreenshotName, setProofScreenshotName] = useState('');
  const [proofError, setProofError] = useState('');
  const [submittedOfflineProof, setSubmittedOfflineProof] = useState<OfflinePaymentProof | null>(null);

  // Global form validation & submission result
  const [formError, setFormError] = useState('');
  const [submissionOutcome, setSubmissionOutcome] = useState<{
    propertyTitle: string;
    propertyId: string;
    plan: ListingPlanType;
    paymentStatus: string;
    message: string;
    isOfflinePending: boolean;
  } | null>(null);

  const selectedTypeOption = useMemo(
    () =>
      POST_PROPERTY_TYPE_OPTIONS.find((opt) => opt.slug === selectedTypeSlug) ||
      POST_PROPERTY_TYPE_OPTIONS[0],
    [selectedTypeSlug]
  );

  // Deduplicated 19-city dropdown options preserving Vizag & all 19 cities from SEO_CITIES
  const cityOptions = useMemo(
    () =>
      SEO_CITIES.map((entry) => ({
        key: entry.slug,
        label: entry.label,
        value: entry.filterCity
      })),
    []
  );

  const parsedYouTube = useMemo(() => parseAndValidateYouTubeUrl(videoUrlInput), [videoUrlInput]);
  const parsedMap = useMemo(() => parseAndValidateGoogleMapsEmbed(mapEmbedInput), [mapEmbedInput]);

  const numericPrice = Number(price) || 0;

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setGalleryError('');
    const remainingSlots = MAX_GALLERY_IMAGES - galleryImages.length;
    if (remainingSlots <= 0) {
      setGalleryError(`Maximum ${MAX_GALLERY_IMAGES} gallery photos allowed per listing.`);
      return;
    }

    const batch = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      setGalleryError(
        `Only ${remainingSlots} additional photo(s) can be added (limit: ${MAX_GALLERY_IMAGES}).`
      );
    }

    setIsProcessingImages(true);
    const uploaded: Array<{ id: string; name: string; dataUrl: string }> = [];
    const errors: string[] = [];

    for (const file of batch) {
      try {
        const dataUrl = await compressImageFileToDataUrl(file, 960, 0.76);
        uploaded.push({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          dataUrl
        });
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Failed to process ${file.name}`);
      }
    }

    setIsProcessingImages(false);
    if (uploaded.length > 0) {
      setGalleryImages((prev) => [...prev, ...uploaded]);
    }
    if (errors.length > 0) {
      setGalleryError(errors[0]);
    }
  };

  const handleRemoveGalleryImage = (id: string) => {
    setGalleryImages((prev) => prev.filter((item) => item.id !== id));
    setGalleryError('');
  };

  const handlePaymentProofScreenshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setProofError('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 900, 0.78);
      setProofScreenshotDataUrl(dataUrl);
      setProofScreenshotName(file.name);
      setSubmittedOfflineProof(null);
    } catch (err) {
      setProofError(err instanceof Error ? err.message : 'Invalid payment screenshot file.');
    }
  };

  const handleDemoRazorpay = async () => {
    setFormError('');
    setRazorpayNotice('');
    setIsRunningDemoRazorpay(true);
    const result = await completeDemoRazorpayCheckout({
      sellerEmail: sellerSession?.email || 'seller@breality.demo',
      propertyTitle: title || 'Property Listing'
    });
    setIsRunningDemoRazorpay(false);

    if (!result.success || !result.record) {
      setFormError(result.message);
      return;
    }

    setRazorpayRecord(result.record);
    setRazorpayNotice(result.message);
  };

  const handleSubmitOfflineProof = () => {
    setProofError('');
    const check = validateOfflinePaymentProof({
      transactionId,
      screenshotDataUrl: proofScreenshotDataUrl,
      screenshotFileName: proofScreenshotName
    });
    if (!check.valid || !check.proof) {
      setProofError(check.error || 'Please complete your offline payment details.');
      return;
    }
    setSubmittedOfflineProof(check.proof);
  };

  const handleSelectPlan = (plan: ListingPlanType) => {
    setSelectedPlan(plan);
    setFormError('');
    if (plan === 'free') {
      setPaymentMethod('none');
    } else if (paymentMethod === 'none') {
      setPaymentMethod('razorpay');
    }
  };

  const resetForm = () => {
    setTitle('');
    setSelectedTypeSlug(POST_PROPERTY_TYPE_OPTIONS[0].slug);
    setCity(SEO_CITIES[0].filterCity);
    setLocality('');
    setFacing('East');
    setPrice('');
    setArea('');
    setBedrooms('2');
    setDescription('');
    setGalleryImages([]);
    setVideoUrlInput('');
    setMapEmbedInput('');
    setSelectedPlan('free');
    setPaymentMethod('razorpay');
    setRazorpayRecord(null);
    setRazorpayNotice('');
    setTransactionId('');
    setProofScreenshotDataUrl('');
    setProofScreenshotName('');
    setSubmittedOfflineProof(null);
    setFormError('');
    setSubmissionOutcome(null);
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (title.trim().length < 5) {
      setFormError('Please enter a clear Property Title (at least 5 characters).');
      return;
    }
    if (!locality.trim()) {
      setFormError('Please enter the Location / Locality.');
      return;
    }
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setFormError('Please enter a valid Price in INR.');
      return;
    }
    const areaNum = Number(area);
    if (!Number.isFinite(areaNum) || areaNum <= 0) {
      setFormError('Please enter a valid Property Area in SFT.');
      return;
    }
    if (selectedTypeOption.requiresBedrooms && (!bedrooms || Number(bedrooms) <= 0)) {
      setFormError(`Please select the number of bedrooms for ${selectedTypeOption.label}.`);
      return;
    }
    if (description.trim().length < 20) {
      setFormError('Please provide a detailed property description (at least 20 characters).');
      return;
    }
    if (videoUrlInput.trim() && !parsedYouTube.valid) {
      setFormError(parsedYouTube.error || 'Please fix the YouTube Video Link.');
      return;
    }
    if (mapEmbedInput.trim() && !parsedMap.valid) {
      setFormError(parsedMap.error || 'Please fix the Google Maps Embed Code.');
      return;
    }

    // Paid Plan payment validation
    let activePaymentMethod: PaymentMethodType = 'none';
    let finalOfflineProof: OfflinePaymentProof | undefined;
    let finalRazorpayRecord: RazorpayDemoRecord | undefined;

    if (selectedPlan === 'paid') {
      if (paymentMethod === 'razorpay') {
        if (!razorpayRecord) {
          setFormError(
            'Please complete the Demo Razorpay Checkout step above or switch to Offline Payment before submitting.'
          );
          return;
        }
        activePaymentMethod = 'razorpay';
        finalRazorpayRecord = razorpayRecord;
      } else if (paymentMethod === 'offline') {
        let proof = submittedOfflineProof;
        if (!proof) {
          const check = validateOfflinePaymentProof({
            transactionId,
            screenshotDataUrl: proofScreenshotDataUrl,
            screenshotFileName: proofScreenshotName
          });
          if (!check.valid || !check.proof) {
            setProofError(check.error || 'Please attach your Transaction ID and payment screenshot.');
            setFormError(
              'Please submit your offline payment proof (Transaction ID + Screenshot) before submitting the property.'
            );
            return;
          }
          proof = check.proof;
          setSubmittedOfflineProof(proof);
        }
        activePaymentMethod = 'offline';
        finalOfflineProof = proof;
      } else {
        setFormError('Please choose either Pay Online (Razorpay) or Offline Payment.');
        return;
      }
    }

    const created = submitSellerProperty({
      title,
      propertyType: selectedTypeOption.datasetValue,
      city,
      locality,
      facing,
      price: priceNum,
      area: areaNum,
      bedrooms: selectedTypeOption.requiresBedrooms ? Number(bedrooms) : null,
      description,
      images: galleryImages.map((item) => item.dataUrl),
      videoUrl: parsedYouTube.normalizedUrl || undefined,
      mapEmbedUrl: parsedMap.embedUrl || undefined,
      plan: selectedPlan,
      paymentMethod: activePaymentMethod,
      offlinePaymentProof: finalOfflineProof,
      razorpayRecord: finalRazorpayRecord
    });

    const isOfflinePending = selectedPlan === 'paid' && activePaymentMethod === 'offline';
    const message = isOfflinePending
      ? 'Your payment proof has been submitted and is awaiting verification. Property approval will begin after payment verification.'
      : 'Your property has been submitted successfully and is currently Under Review. Our team will review your listing and notify you once it is approved.';

    setSubmissionOutcome({
      propertyTitle: created.title,
      propertyId: created.id,
      plan: selectedPlan,
      paymentStatus: created.paymentStatus || 'Not Required',
      message,
      isOfflinePending
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F5F9F6] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <SellerSidebar activeKey="post-property" />

          <main className="flex-1 w-full min-w-0">
            {submissionOutcome ? (
              <div className="bg-white rounded-3xl border border-[#E5EBE6] p-8 sm:p-10 shadow-sm max-w-3xl space-y-6">
                <div
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                    submissionOutcome.isOfflinePending
                      ? 'bg-amber-50 text-amber-600 border border-amber-200'
                      : 'bg-emerald-50 text-[#16864A] border border-emerald-200'
                  }`}
                >
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#F5F9F6] border border-[#E5EBE6] text-[#0B6638]">
                    Listing ID: {submissionOutcome.propertyId}
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black text-[#202B24] tracking-tight">
                    {submissionOutcome.isOfflinePending
                      ? 'Payment Proof Submitted'
                      : 'Property Submitted for Review'}
                  </h1>
                  <p className="text-sm sm:text-base text-[#4A5750] leading-relaxed">
                    {submissionOutcome.message}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#F5F9F6] border border-[#E5EBE6] text-xs">
                  <div>
                    <span className="text-[#748078] block">Property</span>
                    <strong className="text-[#202B24] line-clamp-1">
                      {submissionOutcome.propertyTitle}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#748078] block">Property Status</span>
                    <strong className="text-amber-700">Pending Approval</strong>
                  </div>
                  <div>
                    <span className="text-[#748078] block">Payment Status</span>
                    <strong className="text-[#0B6638]">{submissionOutcome.paymentStatus}</strong>
                  </div>
                </div>

                <p className="text-xs text-[#748078]">
                  Note: Pending properties remain private until approved by our admin verification
                  team. You can monitor approval and payment status anytime from My Properties.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Link
                    to="/seller/my-properties"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white text-sm font-bold shadow-sm transition-colors"
                  >
                    <span>Go to My Properties</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 py-3 rounded-xl border border-[#0B6638] text-[#0B6638] hover:bg-[#F5F9F6] text-sm font-bold transition-colors cursor-pointer"
                  >
                    Post Another Property
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFinalSubmit} className="space-y-6">
                {/* Page Header */}
                <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0B6638] bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 mb-2">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Seller Property Listing</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-black text-[#202B24] tracking-tight">
                    Post Your Property
                  </h1>
                  <p className="text-xs sm:text-sm text-[#5F6D64] mt-1">
                    Provide accurate property details, photos, and choose a listing plan. Every
                    submission goes through admin review before publishing on B Reality.
                  </p>
                </div>

                {formError && (
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* SECTION A – PROPERTY INFORMATION */}
                <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-7 shadow-xs space-y-5">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EBE6]">
                    <Building2 className="w-5 h-5 text-[#16864A]" />
                    <div>
                      <h2 className="text-lg font-bold text-[#202B24]">Property Information</h2>
                      <p className="text-xs text-[#748078]">
                        Core property specifications shown to prospective buyers
                      </p>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="post-prop-title"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                    >
                      Property Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="post-prop-title"
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Premium 3 BHK East-Facing Flat in Madhurawada"
                      className="w-full px-4 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="post-prop-type"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                      >
                        Property Type <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="post-prop-type"
                        value={selectedTypeSlug}
                        onChange={(e) => setSelectedTypeSlug(e.target.value)}
                        className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                      >
                        {POST_PROPERTY_TYPE_OPTIONS.map((opt) => (
                          <option key={opt.slug} value={opt.slug}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="post-prop-city"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                      >
                        City (19 Cities) <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="post-prop-city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                      >
                        {cityOptions.map((c) => (
                          <option key={c.key} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="post-prop-locality"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                      >
                        Location / Locality <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="post-prop-locality"
                        type="text"
                        required
                        value={locality}
                        onChange={(e) => setLocality(e.target.value)}
                        placeholder="e.g. Madhurawada, Gachibowli"
                        className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label
                        htmlFor="post-prop-facing"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                      >
                        Facing <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="post-prop-facing"
                        value={facing}
                        onChange={(e) => setFacing(e.target.value as PropertyFacing)}
                        className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                      >
                        {PROPERTY_FACING_OPTIONS.map((dir) => (
                          <option key={dir} value={dir}>
                            {dir}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="post-prop-price"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                      >
                        Price (₹ INR) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="post-prop-price"
                        type="number"
                        min={1}
                        required
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="e.g. 4500000"
                        className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                      />
                      {numericPrice > 0 && (
                        <span className="text-[11px] font-bold text-[#16864A] mt-1 block">
                          Display: {formatIndianPriceDisplay(numericPrice)}
                        </span>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="post-prop-area"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                      >
                        Area (SFT) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="post-prop-area"
                        type="number"
                        min={1}
                        required
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        placeholder="e.g. 1800"
                        className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                      />
                    </div>

                    {selectedTypeOption.requiresBedrooms && (
                      <div>
                        <label
                          htmlFor="post-prop-bedrooms"
                          className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                        >
                          Bedrooms <span className="text-rose-500">*</span>
                        </label>
                        <select
                          id="post-prop-bedrooms"
                          value={bedrooms}
                          onChange={(e) => setBedrooms(e.target.value)}
                          className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                        >
                          <option value="1">1 BHK</option>
                          <option value="2">2 BHK</option>
                          <option value="3">3 BHK</option>
                          <option value="4">4 BHK</option>
                          <option value="5">5+ BHK</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="post-prop-desc"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                    >
                      Description <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="post-prop-desc"
                      rows={4}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe legal approvals (VMRDA/GHMC/RERA), road width, amenities, nearby schools/hospitals, and key highlights..."
                      className="w-full px-4 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden resize-y"
                    />
                  </div>
                </section>

                {/* SECTION B – GALLERY PHOTOS */}
                <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-7 shadow-xs space-y-4">
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5EBE6]">
                    <div className="flex items-center gap-2.5">
                      <ImagePlus className="w-5 h-5 text-[#16864A]" />
                      <div>
                        <h2 className="text-lg font-bold text-[#202B24]">Property Gallery</h2>
                        <p className="text-xs text-[#748078]">
                          Upload up to {MAX_GALLERY_IMAGES} photos (JPG, PNG, or WebP, max 5 MB
                          each)
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#0B6638]">
                      {galleryImages.length} / {MAX_GALLERY_IMAGES}
                    </span>
                  </div>

                  {galleryError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{galleryError}</span>
                    </div>
                  )}

                  <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-[#BFD5C7] bg-[#F8FBF9] hover:border-[#16864A] hover:bg-emerald-50/40 transition-colors cursor-pointer text-center">
                    <Upload className="w-7 h-7 text-[#16864A] mb-2" />
                    <span className="text-sm font-bold text-[#202B24]">
                      {isProcessingImages
                        ? 'Processing selected photos...'
                        : 'Click to upload property photographs'}
                    </span>
                    <span className="text-xs text-[#748078] mt-1">
                      Select multiple files at once • Saved locally in preview (cloud storage ready)
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isProcessingImages || galleryImages.length >= MAX_GALLERY_IMAGES}
                      onChange={handleGalleryUpload}
                      className="sr-only"
                    />
                  </label>

                  {galleryImages.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                      {galleryImages.map((img, index) => (
                        <div
                          key={img.id}
                          className="relative group rounded-xl overflow-hidden border border-[#E5EBE6] aspect-[4/3] bg-slate-100"
                        >
                          <img
                            src={img.dataUrl}
                            alt={img.name}
                            className="w-full h-full object-cover"
                          />
                          {index === 0 && (
                            <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-[#0B6638] text-white text-[10px] font-bold">
                              Cover
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(img.id)}
                            aria-label={`Remove ${img.name}`}
                            className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* SECTION C – PROPERTY VIDEO & SECTION D – GOOGLE MAP LOCATION */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {/* SECTION C – PROPERTY VIDEO */}
                  <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs space-y-4">
                    <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EBE6]">
                      <Video className="w-5 h-5 text-[#16864A]" />
                      <div>
                        <h2 className="text-lg font-bold text-[#202B24]">Property Video</h2>
                        <p className="text-xs text-[#748078]">
                          Optional YouTube walkthrough video link
                        </p>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="post-prop-video"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                      >
                        YouTube Video Link <span className="text-[#8A968E] normal-case">(Optional)</span>
                      </label>
                      <input
                        id="post-prop-video"
                        type="url"
                        value={videoUrlInput}
                        onChange={(e) => setVideoUrlInput(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                      />
                    </div>

                    {videoUrlInput.trim() && !parsedYouTube.valid && (
                      <p className="text-xs text-rose-600 font-medium flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{parsedYouTube.error}</span>
                      </p>
                    )}

                    {parsedYouTube.valid && parsedYouTube.embedUrl && (
                      <div className="aspect-video rounded-xl overflow-hidden border border-[#E5EBE6] bg-black">
                        <iframe
                          src={parsedYouTube.embedUrl}
                          title="YouTube Property Video Preview"
                          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      </div>
                    )}
                  </section>

                  {/* SECTION D – GOOGLE MAP LOCATION */}
                  <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs space-y-4">
                    <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EBE6]">
                      <MapPin className="w-5 h-5 text-[#16864A]" />
                      <div>
                        <h2 className="text-lg font-bold text-[#202B24]">Google Map Location</h2>
                        <p className="text-xs text-[#748078]">
                          Optional Google Maps embed iframe code (validated safely)
                        </p>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="post-prop-map"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                      >
                        Google Maps Iframe Embed Code{' '}
                        <span className="text-[#8A968E] normal-case">(Optional)</span>
                      </label>
                      <textarea
                        id="post-prop-map"
                        rows={3}
                        value={mapEmbedInput}
                        onChange={(e) => setMapEmbedInput(e.target.value)}
                        placeholder='<iframe src="https://www.google.com/maps/embed?pb=..." ...></iframe>'
                        className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] focus:bg-white focus:border-[#16864A] focus:outline-hidden resize-none"
                      />
                    </div>

                    {mapEmbedInput.trim() && !parsedMap.valid && (
                      <p className="text-xs text-rose-600 font-medium flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{parsedMap.error}</span>
                      </p>
                    )}

                    {parsedMap.valid && parsedMap.embedUrl && (
                      <div className="space-y-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B6638]">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#16864A]" />
                          Verified Google Maps Embed URL
                        </span>
                        <div className="aspect-video rounded-xl overflow-hidden border border-[#E5EBE6] bg-[#F5F9F6]">
                          <iframe
                            src={parsedMap.embedUrl}
                            title="Validated Google Map Preview"
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            className="w-full h-full border-0"
                          />
                        </div>
                      </div>
                    )}
                  </section>
                </div>

                {/* SECTION E – CHOOSE YOUR LISTING PLAN (MANDATORY) */}
                <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-7 shadow-xs space-y-5">
                  <div className="pb-3 border-b border-[#E5EBE6]">
                    <h2 className="text-lg sm:text-xl font-bold text-[#202B24]">
                      Choose Your Listing Plan
                    </h2>
                    <p className="text-xs text-[#748078] mt-1">
                      Select one plan for this property submission. Paid listings receive top
                      placement and a Verified Tick Mark once payment and admin review are complete.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5" role="radiogroup" aria-label="Choose Your Listing Plan">
                    {/* PLAN 1 – FREE */}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selectedPlan === 'free'}
                      onClick={() => handleSelectPlan('free')}
                      className={`text-left p-6 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-5 ${
                        selectedPlan === 'free'
                          ? 'border-[#16864A] bg-emerald-50/40 shadow-md shadow-[#16864A]/10'
                          : 'border-[#E5EBE6] bg-white hover:border-[#BFD5C7]'
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-[#0B6638]">
                            Free Plan
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              selectedPlan === 'free'
                                ? 'border-[#16864A] bg-[#16864A]'
                                : 'border-[#CBD5E1]'
                            }`}
                          >
                            {selectedPlan === 'free' && (
                              <span className="w-2 h-2 rounded-full bg-white" />
                            )}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-lg font-extrabold text-[#202B24]">Free</h3>
                          <div className="flex items-baseline gap-1 mt-1">
                            <span className="text-3xl font-black text-[#202B24]">₹0</span>
                            <span className="text-xs text-[#748078]">/ Standard Listing</span>
                          </div>
                        </div>

                        <ul className="space-y-2.5 text-sm text-[#4A5750]">
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#16864A] shrink-0" />
                            <span>Limited Reach</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#16864A] shrink-0" />
                            <span>Standard Property Listing</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#16864A] shrink-0" />
                            <span>Normal Listing Position</span>
                          </li>
                        </ul>
                      </div>

                      <div
                        className={`py-2.5 px-4 rounded-xl text-center text-xs font-bold ${
                          selectedPlan === 'free'
                            ? 'bg-[#0B6638] text-white'
                            : 'bg-[#F5F9F6] text-[#202B24] border border-[#E5EBE6]'
                        }`}
                      >
                        {selectedPlan === 'free' ? 'Selected: Free Plan' : 'Select Free Plan'}
                      </div>
                    </button>

                    {/* PLAN 2 – PAID (₹499 / 30 Days) */}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selectedPlan === 'paid'}
                      onClick={() => handleSelectPlan('paid')}
                      className={`text-left p-6 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-5 relative overflow-hidden ${
                        selectedPlan === 'paid'
                          ? 'border-[#0B6638] bg-[#0B6638]/[0.04] shadow-lg shadow-[#0B6638]/15'
                          : 'border-[#BFD5C7] bg-white hover:border-[#0B6638]'
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Premium Plan</span>
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              selectedPlan === 'paid'
                                ? 'border-[#0B6638] bg-[#0B6638]'
                                : 'border-[#CBD5E1]'
                            }`}
                          >
                            {selectedPlan === 'paid' && (
                              <span className="w-2 h-2 rounded-full bg-white" />
                            )}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-lg font-extrabold text-[#202B24]">
                            Paid Premium Listing
                          </h3>
                          <div className="flex items-baseline gap-1.5 mt-1">
                            <span className="text-3xl font-black text-[#0B6638]">
                              ₹{PAID_PLAN_PRICE_INR}
                            </span>
                            <span className="text-xs font-semibold text-[#5F6D64]">
                              / {PAID_PLAN_DURATION_DAYS} Days Validity
                            </span>
                          </div>
                        </div>

                        <ul className="space-y-2.5 text-sm text-[#202B24]">
                          <li className="flex items-center gap-2 font-medium">
                            <CheckCircle2 className="w-4 h-4 text-[#0B6638] shrink-0" />
                            <span>Top Show Results (Category, City & Search)</span>
                          </li>
                          <li className="flex items-center gap-2 font-medium">
                            <CheckCircle2 className="w-4 h-4 text-[#0B6638] shrink-0" />
                            <span>Verified Tick Mark (After Verification)</span>
                          </li>
                          <li className="flex items-center gap-2 font-medium">
                            <CheckCircle2 className="w-4 h-4 text-[#0B6638] shrink-0" />
                            <span>Quick Support</span>
                          </li>
                          <li className="flex items-center gap-2 font-medium">
                            <CheckCircle2 className="w-4 h-4 text-[#0B6638] shrink-0" />
                            <span>Offline Guidance</span>
                          </li>
                        </ul>
                      </div>

                      <div
                        className={`py-2.5 px-4 rounded-xl text-center text-xs font-bold ${
                          selectedPlan === 'paid'
                            ? 'bg-[#0B6638] text-white'
                            : 'bg-emerald-50 text-[#0B6638] border border-emerald-200'
                        }`}
                      >
                        {selectedPlan === 'paid'
                          ? `Selected: Premium Plan (₹${PAID_PLAN_PRICE_INR})`
                          : `Select Plan – ₹${PAID_PLAN_PRICE_INR}`}
                      </div>
                    </button>
                  </div>

                  {/* SECTION F – PAYMENT OPTIONS (ONLY WHEN ₹499 PAID PLAN SELECTED) */}
                  {selectedPlan === 'paid' && (
                    <div className="mt-6 pt-6 border-t border-[#E5EBE6] space-y-5">
                      <div>
                        <h3 className="text-base font-bold text-[#202B24]">
                          Choose Payment Method (₹{PAID_PLAN_PRICE_INR})
                        </h3>
                        <p className="text-xs text-[#748078] mt-0.5">
                          Select Pay Online via Razorpay or upload proof for Offline Bank / UPI
                          Payment.
                        </p>
                      </div>

                      {/* Payment Mode Toggle */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('razorpay')}
                          className={`p-4 rounded-xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                            paymentMethod === 'razorpay'
                              ? 'border-[#0B6638] bg-emerald-50/50'
                              : 'border-[#E5EBE6] bg-[#F8FBF9] hover:border-[#BFD5C7]'
                          }`}
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#0B6638]/10 text-[#0B6638] flex items-center justify-center shrink-0">
                            <CreditCard className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-bold text-sm text-[#202B24]">
                              Option A – Pay Online
                            </div>
                            <div className="text-xs text-[#5F6D64]">
                              Razorpay Payment Gateway (UPI, Cards, NetBanking)
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod('offline')}
                          className={`p-4 rounded-xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                            paymentMethod === 'offline'
                              ? 'border-[#0B6638] bg-emerald-50/50'
                              : 'border-[#E5EBE6] bg-[#F8FBF9] hover:border-[#BFD5C7]'
                          }`}
                        >
                          <div className="w-10 h-10 rounded-xl bg-[#0B6638]/10 text-[#0B6638] flex items-center justify-center shrink-0">
                            <Landmark className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-bold text-sm text-[#202B24]">
                              Option B – Offline Payment
                            </div>
                            <div className="text-xs text-[#5F6D64]">
                              Bank Transfer / UPI + Upload Payment Screenshot
                            </div>
                          </div>
                        </button>
                      </div>

                      {/* OPTION A – RAZORPAY DEMO INTERFACE */}
                      {paymentMethod === 'razorpay' && (
                        <div className="p-5 rounded-2xl border border-[#DCE5DF] bg-[#F8FBF9] space-y-4">
                          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 flex items-start gap-2.5">
                            <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                            <div>
                              <strong className="block">
                                Demo Payment Mode (Razorpay Integration-Ready)
                              </strong>
                              <span>
                                No live transaction is charged in this static preview. Production
                                checkout creates a server-side Razorpay order and verifies the
                                HMAC payment signature on the backend before activating the 30-day
                                Paid Plan.
                              </span>
                            </div>
                          </div>

                          {razorpayRecord ? (
                            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#0B6638] space-y-1">
                              <div className="font-bold flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4 text-[#16864A]" />
                                <span>Demo Razorpay Verification Completed</span>
                              </div>
                              <p>{razorpayNotice}</p>
                              <p className="font-mono text-[11px] text-[#3C5847] pt-1">
                                Order: {razorpayRecord.orderId} • Demo Ref:{' '}
                                {razorpayRecord.demoPaymentId}
                              </p>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isRunningDemoRazorpay || !IS_DEMO_PAYMENT_MODE}
                              onClick={handleDemoRazorpay}
                              className="px-5 py-3 rounded-xl bg-[#0B6638] hover:bg-[#16864A] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors inline-flex items-center gap-2 cursor-pointer"
                            >
                              <CreditCard className="w-4 h-4" />
                              <span>
                                {isRunningDemoRazorpay
                                  ? 'Running Demo Razorpay Checkout...'
                                  : `Pay Online via Razorpay (Demo Mode – ₹${PAID_PLAN_PRICE_INR})`}
                              </span>
                            </button>
                          )}
                        </div>
                      )}

                      {/* OPTION B – OFFLINE PAYMENT PROOF UPLOAD */}
                      {paymentMethod === 'offline' && (
                        <div className="p-5 rounded-2xl border border-[#DCE5DF] bg-[#F8FBF9] space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-white border border-[#E5EBE6] text-xs">
                            <div>
                              <span className="text-[#748078] block">Account Name</span>
                              <strong className="text-[#202B24]">
                                {OFFLINE_PAYMENT_INSTRUCTIONS.accountName}
                              </strong>
                            </div>
                            <div>
                              <span className="text-[#748078] block">Bank Name</span>
                              <strong className="text-[#202B24]">
                                {OFFLINE_PAYMENT_INSTRUCTIONS.bankName}
                              </strong>
                            </div>
                            <div>
                              <span className="text-[#748078] block">Account Number / IFSC</span>
                              <strong className="text-[#202B24]">
                                {OFFLINE_PAYMENT_INSTRUCTIONS.accountNumber} ({OFFLINE_PAYMENT_INSTRUCTIONS.ifscCode})
                              </strong>
                            </div>
                            <div>
                              <span className="text-[#748078] block">UPI ID & Payable Amount</span>
                              <strong className="text-[#0B6638]">
                                {OFFLINE_PAYMENT_INSTRUCTIONS.upiId} •{' '}
                                {OFFLINE_PAYMENT_INSTRUCTIONS.amountDisplay}
                              </strong>
                            </div>
                          </div>

                          {proofError && (
                            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                              <AlertCircle className="w-4 h-4 shrink-0" />
                              <span>{proofError}</span>
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="offline-utr"
                                className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                              >
                                Transaction ID / UTR Number <span className="text-rose-500">*</span>
                              </label>
                              <input
                                id="offline-utr"
                                type="text"
                                value={transactionId}
                                onChange={(e) => {
                                  setTransactionId(e.target.value);
                                  setSubmittedOfflineProof(null);
                                }}
                                placeholder="e.g. UTR409823719283"
                                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5DF] bg-white focus:border-[#16864A] focus:outline-hidden"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5">
                                Payment Screenshot Upload <span className="text-rose-500">*</span>
                              </label>
                              <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#16864A] bg-white hover:bg-emerald-50 text-xs font-bold text-[#0B6638] cursor-pointer transition-colors">
                                <Upload className="w-4 h-4" />
                                <span className="truncate">
                                  {proofScreenshotName || 'Upload Payment Screenshot'}
                                </span>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  onChange={handlePaymentProofScreenshot}
                                  className="sr-only"
                                />
                              </label>
                            </div>
                          </div>

                          {proofScreenshotDataUrl && (
                            <div className="flex items-center gap-4 p-3 rounded-xl bg-white border border-[#E5EBE6]">
                              <img
                                src={proofScreenshotDataUrl}
                                alt="Payment proof preview"
                                className="w-20 h-20 rounded-lg object-cover border border-[#E5EBE6] shrink-0"
                              />
                              <div className="min-w-0 flex-1 text-xs">
                                <p className="font-bold text-[#202B24] truncate">
                                  {proofScreenshotName}
                                </p>
                                <p className="text-[#748078] mt-0.5">
                                  Screenshot preview ready for verification
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setProofScreenshotDataUrl('');
                                  setProofScreenshotName('');
                                  setSubmittedOfflineProof(null);
                                }}
                                className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                aria-label="Remove screenshot"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={handleSubmitOfflineProof}
                              className="px-5 py-2.5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white text-xs font-bold transition-colors cursor-pointer"
                            >
                              Submit Payment Proof
                            </button>

                            {submittedOfflineProof && (
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
                                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                                <span>
                                  Proof saved (Ref: {submittedOfflineProof.transactionId}) — Status
                                  will be Pending Verification
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </section>

                {/* FINAL SUBMIT BAR */}
                <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-[#5F6D64] space-y-0.5">
                    <p className="font-bold text-[#202B24]">
                      Selected Plan:{' '}
                      {selectedPlan === 'paid'
                        ? `Premium Paid Plan (₹${PAID_PLAN_PRICE_INR} / ${PAID_PLAN_DURATION_DAYS} Days)`
                        : 'Free Plan (₹0)'}
                    </p>
                    <p>
                      All submitted listings enter <strong>Pending Approval</strong> status and
                      become public only after Admin approval.
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="px-8 py-3.5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white font-bold text-sm shadow-md shadow-[#0B6638]/20 transition-all inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                  >
                    <span>Submit Property</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
