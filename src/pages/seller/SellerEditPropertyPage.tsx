import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  ImagePlus,
  MapPin,
  Save,
  Trash2,
  Video
} from 'lucide-react';
import { SellerSidebar } from '../../components/SellerSidebar';
import { SellerAccessGuard } from '../../components/seller/SellerAccessGuard';
import { useAuth } from '../../context/AuthContext';
import { useProperty } from '../../context/PropertyContext';
import { ALL_FILTER_CITIES, SEO_CITIES } from '../../data/cities';
import { PropertyFacing } from '../../types';
import {
  MAX_GALLERY_IMAGES,
  POST_PROPERTY_TYPE_OPTIONS,
  PROPERTY_FACING_OPTIONS,
  compressImageFileToDataUrl,
  formatIndianPriceDisplay,
  getPlanStatusLabel,
  parseAndValidateGoogleMapsEmbed,
  parseAndValidateYouTubeUrl
} from '../../utils/propertyHelpers';

export const SellerEditPropertyPage: React.FC = () => {
  return (
    <SellerAccessGuard>
      <SellerEditPropertyWorkspace />
    </SellerAccessGuard>
  );
};

const SellerEditPropertyWorkspace: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { sellerSession } = useAuth();
  const { properties, updateSellerProperty } = useProperty();

  // Locate target property and verify strict Seller ownership
  const targetProperty = useMemo(() => {
    if (!id || !sellerSession) return null;
    const found = properties.find((p) => p.id === id);
    if (!found) return null;

    const ownsProperty =
      found.sellerId === sellerSession.id ||
      found.vendor.id === sellerSession.id ||
      found.vendor.email.toLowerCase() === sellerSession.email.toLowerCase();

    return ownsProperty ? found : null;
  }, [id, properties, sellerSession]);

  // Combined city options (SEO cities + all portal cities + target property's existing city)
  const cityOptions = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ label: string; value: string }> = [];

    for (const entry of SEO_CITIES) {
      if (!seen.has(entry.filterCity)) {
        seen.add(entry.filterCity);
        list.push({ label: entry.label, value: entry.filterCity });
      }
    }
    for (const name of ALL_FILTER_CITIES) {
      if (!seen.has(name)) {
        seen.add(name);
        list.push({ label: name, value: name });
      }
    }
    if (targetProperty?.city && !seen.has(targetProperty.city)) {
      list.unshift({ label: targetProperty.city, value: targetProperty.city });
    }
    return list;
  }, [targetProperty?.city]);

  // Form states
  const [title, setTitle] = useState('');
  const [selectedTypeSlug, setSelectedTypeSlug] = useState(POST_PROPERTY_TYPE_OPTIONS[0].slug);
  const [city, setCity] = useState(SEO_CITIES[0].filterCity);
  const [locality, setLocality] = useState('');
  const [facing, setFacing] = useState<PropertyFacing>('East');
  const [price, setPrice] = useState('');
  const [area, setArea] = useState('');
  const [bedrooms, setBedrooms] = useState('2');
  const [description, setDescription] = useState('');
  const [galleryImages, setGalleryImages] = useState<
    Array<{ id: string; name: string; dataUrl: string }>
  >([]);
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [mapEmbedInput, setMapEmbedInput] = useState('');

  const [galleryError, setGalleryError] = useState('');
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  const [formError, setFormError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Hydrate form whenever targetProperty loads
  useEffect(() => {
    if (!targetProperty) return;

    setTitle(targetProperty.title);
    const matchingType = POST_PROPERTY_TYPE_OPTIONS.find(
      (opt) => opt.datasetValue === targetProperty.propertyType
    );
    setSelectedTypeSlug(matchingType ? matchingType.slug : POST_PROPERTY_TYPE_OPTIONS[0].slug);
    setCity(targetProperty.city);
    setLocality(targetProperty.locality);
    setFacing(targetProperty.facing || 'East');
    setPrice(String(targetProperty.price));
    setArea(String(targetProperty.area));
    setBedrooms(targetProperty.bedrooms ? String(targetProperty.bedrooms) : '2');
    setDescription(targetProperty.description);
    setGalleryImages(
      (targetProperty.images || []).map((url, idx) => ({
        id: `existing-${idx}-${targetProperty.id}`,
        name: `Photo ${idx + 1}`,
        dataUrl: url
      }))
    );
    setVideoUrlInput(targetProperty.videoUrl || '');
    setMapEmbedInput(targetProperty.mapEmbedUrl || '');
    setFormError('');
    setGalleryError('');
    setSaveSuccess('');
  }, [targetProperty?.id]);

  const selectedTypeOption = useMemo(
    () =>
      POST_PROPERTY_TYPE_OPTIONS.find((opt) => opt.slug === selectedTypeSlug) ||
      POST_PROPERTY_TYPE_OPTIONS[0],
    [selectedTypeSlug]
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

  const handleRemoveGalleryImage = (imageId: string) => {
    setGalleryImages((prev) => prev.filter((item) => item.id !== imageId));
    setGalleryError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetProperty) return;

    setFormError('');
    setSaveSuccess('');

    if (!title.trim() || title.trim().length < 5) {
      setFormError('Please enter a descriptive Property Title (minimum 5 characters).');
      return;
    }
    if (!city.trim()) {
      setFormError('Please select a City.');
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
      setFormError('Please enter a valid Area (SFT).');
      return;
    }
    if (selectedTypeOption.requiresBedrooms && (!bedrooms || Number(bedrooms) < 1)) {
      setFormError(`Please select the number of Bedrooms for ${selectedTypeOption.label}.`);
      return;
    }
    if (!description.trim() || description.trim().length < 20) {
      setFormError('Please enter a detailed Property Description (minimum 20 characters).');
      return;
    }
    if (galleryImages.length === 0) {
      setFormError('Please keep or upload at least 1 property photo in the gallery.');
      return;
    }
    if (videoUrlInput.trim() && !parsedYouTube.valid) {
      setFormError(parsedYouTube.error || 'Please enter a valid YouTube video URL.');
      return;
    }
    if (mapEmbedInput.trim() && !parsedMap.valid) {
      setFormError(parsedMap.error || 'Please paste a valid Google Maps embed code or URL.');
      return;
    }

    setIsSaving(true);
    const res = updateSellerProperty(targetProperty.id, {
      title: title.trim(),
      propertyType: selectedTypeOption.datasetValue,
      city,
      locality: locality.trim(),
      facing,
      price: priceNum,
      area: areaNum,
      bedrooms: selectedTypeOption.requiresBedrooms ? Number(bedrooms) : null,
      description: description.trim(),
      images: galleryImages.map((img) => img.dataUrl),
      videoUrl: parsedYouTube.normalizedUrl || undefined,
      mapEmbedUrl: parsedMap.embedUrl || undefined
    });

    if (!res.success) {
      setIsSaving(false);
      setFormError(res.message);
      return;
    }

    setSaveSuccess(res.message);
    setTimeout(() => {
      navigate('/seller/my-properties', {
        replace: true,
        state: {
          feedback: {
            type: 'success',
            text: res.message
          }
        }
      });
    }, 900);
  };

  if (!targetProperty) {
    return (
      <div className="min-h-screen bg-[#F5F9F6] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <SellerSidebar activeKey="my-properties" />
            <main className="flex-1 w-full min-w-0">
              <div className="bg-white rounded-2xl border border-[#E5EBE6] p-10 text-center shadow-xs space-y-4">
                <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
                <h1 className="text-xl font-extrabold text-[#202B24]">
                  Property Listing Not Available
                </h1>
                <p className="text-sm text-[#607067] max-w-md mx-auto">
                  This property listing could not be found or does not belong to your seller account.
                </p>
                <Link
                  to="/seller/my-properties"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white text-sm font-bold transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to My Properties</span>
                </Link>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F9F6] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <SellerSidebar activeKey="my-properties" />

          <main className="flex-1 w-full min-w-0 space-y-6">
            {/* Page Header */}
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Link
                  to="/seller/my-properties"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16864A] hover:text-[#0B6638] hover:underline mb-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to My Properties</span>
                </Link>
                <h1 className="text-2xl font-black text-[#202B24] tracking-tight">
                  Edit Property
                </h1>
                <p className="text-xs sm:text-sm text-[#748078] mt-1">
                  Update your property listing details. Listing ID, plan, payment history, and reviews remain preserved.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#5F6D64] bg-[#F8FBF9] border border-[#E5EBE6] rounded-xl px-4 py-2.5 shrink-0">
                <span>
                  ID: <strong className="text-[#202B24] tabular-nums">{targetProperty.id}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Plan: <strong className="text-[#0B6638]">{getPlanStatusLabel(targetProperty)}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Status: <strong className="text-[#202B24]">{targetProperty.approvalStatus}</strong>
                </span>
              </div>
            </div>

            {targetProperty.approvalStatus === 'Approved' && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  This listing is currently <strong>Approved</strong>. Changing key listing fields
                  (title, property type, city, locality, price, area, or description) will send it
                  back to <strong>Pending Approval</strong> for admin verification.
                </span>
              </div>
            )}

            {saveSuccess && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-[#0B6638] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16864A] shrink-0 mt-0.5" />
                <span>{saveSuccess} Redirecting to My Properties...</span>
              </div>
            )}

            {formError && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* SECTION A: PROPERTY DETAILS */}
              <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-7 shadow-xs space-y-5">
                <div className="flex items-center gap-2.5 pb-3.5 border-b border-[#E5EBE6]">
                  <Building2 className="w-5 h-5 text-[#16864A]" />
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#202B24]">
                      Property Information
                    </h2>
                    <p className="text-xs text-[#748078]">
                      Edit the core property details shown to buyers.
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="edit-prop-title"
                    className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                  >
                    Property Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="edit-prop-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. 3 BHK East Facing Luxury Flat in Madhurawada"
                    className="w-full px-4 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="edit-prop-type"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                    >
                      Property Type <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="edit-prop-type"
                      value={selectedTypeSlug}
                      onChange={(e) => setSelectedTypeSlug(e.target.value)}
                      className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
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
                      htmlFor="edit-prop-city"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                    >
                      City <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="edit-prop-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                    >
                      {cityOptions.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="edit-prop-locality"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                    >
                      Location / Locality <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="edit-prop-locality"
                      type="text"
                      required
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="e.g. Madhurawada, Gachibowli"
                      className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label
                      htmlFor="edit-prop-facing"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                    >
                      Facing <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="edit-prop-facing"
                      value={facing}
                      onChange={(e) => setFacing(e.target.value as PropertyFacing)}
                      className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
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
                      htmlFor="edit-prop-price"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                    >
                      Price (₹) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="edit-prop-price"
                      type="number"
                      required
                      min={1}
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g. 6500000"
                      className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden tabular-nums"
                    />
                    {numericPrice > 0 && (
                      <p className="text-[11px] font-semibold text-[#16864A] mt-1 tabular-nums">
                        Displayed as: {formatIndianPriceDisplay(numericPrice)}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="edit-prop-area"
                      className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                    >
                      Area (SFT) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="edit-prop-area"
                      type="number"
                      required
                      min={1}
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="e.g. 1650"
                      className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden tabular-nums"
                    />
                  </div>

                  {selectedTypeOption.requiresBedrooms && (
                    <div>
                      <label
                        htmlFor="edit-prop-bedrooms"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                      >
                        Bedrooms (BHK) <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="edit-prop-bedrooms"
                        value={bedrooms}
                        onChange={(e) => setBedrooms(e.target.value)}
                        className="w-full px-3.5 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                      >
                        {['1', '2', '3', '4', '5', '6'].map((b) => (
                          <option key={b} value={b}>
                            {b} BHK
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="edit-prop-description"
                    className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                  >
                    Property Description <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="edit-prop-description"
                    rows={5}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe property highlights, approvals, connectivity, amenities, and pricing details..."
                    className="w-full px-4 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden resize-y leading-relaxed"
                  />
                </div>
              </section>

              {/* SECTION B: GALLERY PHOTOS */}
              <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-7 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[#E5EBE6]">
                  <div className="flex items-center gap-2.5">
                    <ImagePlus className="w-5 h-5 text-[#16864A]" />
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold text-[#202B24]">
                        Property Gallery Photos
                      </h2>
                      <p className="text-xs text-[#748078]">
                        Upload JPG, PNG, or WebP images (up to {MAX_GALLERY_IMAGES} photos, max 5 MB each).
                      </p>
                    </div>
                  </div>
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white text-xs font-bold cursor-pointer transition-colors shrink-0">
                    <ImagePlus className="w-4 h-4" />
                    <span>{isProcessingImages ? 'Processing...' : 'Add Photos'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      disabled={isProcessingImages || galleryImages.length >= MAX_GALLERY_IMAGES}
                      onChange={handleGalleryUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {galleryError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{galleryError}</span>
                  </div>
                )}

                {galleryImages.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                    {galleryImages.map((img, idx) => (
                      <div
                        key={img.id}
                        className="relative group rounded-xl overflow-hidden border border-[#E5EBE6] bg-[#F8FBF9] aspect-[4/3]"
                      >
                        <img
                          src={img.dataUrl}
                          alt={img.name}
                          className="w-full h-full object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#0B6638] text-white text-[10px] font-bold">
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
                ) : (
                  <div className="p-8 rounded-xl border-2 border-dashed border-[#DCE5DF] bg-[#F8FBF9] text-center text-xs text-[#748078]">
                    No gallery photos selected. Please add at least 1 property photo.
                  </div>
                )}
              </section>

              {/* SECTION C: YOUTUBE VIDEO LINK */}
              <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-7 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 pb-3.5 border-b border-[#E5EBE6]">
                  <Video className="w-5 h-5 text-[#16864A]" />
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#202B24]">
                      YouTube Video Link
                    </h2>
                    <p className="text-xs text-[#748078]">
                      Optional walkthrough or property tour video from YouTube.
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="edit-prop-video"
                    className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                  >
                    YouTube URL (Optional)
                  </label>
                  <input
                    id="edit-prop-video"
                    type="url"
                    value={videoUrlInput}
                    onChange={(e) => setVideoUrlInput(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-4 py-3 text-sm rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                  />
                  {videoUrlInput.trim() && !parsedYouTube.valid && (
                    <p className="text-xs text-rose-600 mt-1.5">{parsedYouTube.error}</p>
                  )}
                </div>

                {parsedYouTube.valid && parsedYouTube.embedUrl && (
                  <div className="w-full max-w-lg aspect-video rounded-xl overflow-hidden border border-[#E5EBE6] bg-black">
                    <iframe
                      src={parsedYouTube.embedUrl}
                      title="Property Video Preview"
                      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  </div>
                )}
              </section>

              {/* SECTION D: GOOGLE MAP EMBED CODE */}
              <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-7 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 pb-3.5 border-b border-[#E5EBE6]">
                  <MapPin className="w-5 h-5 text-[#16864A]" />
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#202B24]">
                      Google Map Location
                    </h2>
                    <p className="text-xs text-[#748078]">
                      Optional Google Maps embed iframe code or embed URL for exact pin placement.
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="edit-prop-map"
                    className="block text-xs font-bold uppercase tracking-wider text-[#5F6D64] mb-1.5"
                  >
                    Google Map Embed Code or URL (Optional)
                  </label>
                  <textarea
                    id="edit-prop-map"
                    rows={3}
                    value={mapEmbedInput}
                    onChange={(e) => setMapEmbedInput(e.target.value)}
                    placeholder='<iframe src="https://www.google.com/maps/embed?pb=..." ...></iframe>'
                    className="w-full px-4 py-3 text-xs sm:text-sm font-mono rounded-xl border border-[#DCE5DF] bg-[#F8FBF9] text-[#202B24] focus:bg-white focus:border-[#16864A] focus:outline-hidden resize-y"
                  />
                  {mapEmbedInput.trim() && !parsedMap.valid && (
                    <p className="text-xs text-rose-600 mt-1.5">{parsedMap.error}</p>
                  )}
                </div>

                {parsedMap.valid && parsedMap.embedUrl && (
                  <div className="w-full h-64 rounded-xl overflow-hidden border border-[#E5EBE6] bg-[#F5F9F6]">
                    <iframe
                      title="Google Map Location Preview"
                      src={parsedMap.embedUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                      className="w-full h-full border-0 block"
                    />
                  </div>
                )}
              </section>

              {/* SAVE ACTIONS */}
              <div className="bg-white rounded-2xl border border-[#E5EBE6] p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                <Link
                  to="/seller/my-properties"
                  className="w-full sm:w-auto px-5 py-3 rounded-xl border border-[#DCE5DF] hover:bg-[#F5F9F6] text-sm font-bold text-[#526058] text-center transition-colors"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSaving || isProcessingImages}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-[#0B6638] hover:bg-[#16864A] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-[#0B6638]/20 transition-all cursor-pointer active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Saving Changes...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </main>
        </div>
      </div>
    </div>
  );
};
