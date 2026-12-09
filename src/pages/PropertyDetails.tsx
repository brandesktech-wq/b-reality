import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import {
  MapPin,
  Heart,
  ShieldCheck,
  CheckCircle2,
  Building,
  Clock,
  Phone,
  Play,
  ExternalLink,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { PropertyGallery } from '../components/PropertyGallery';
import { PropertyReviewsSection } from '../components/PropertyReviewsSection';
import { SimilarPropertiesCarousel } from '../components/SimilarPropertiesCarousel';
import { useProperty } from '../context/PropertyContext';
import { useAuth } from '../context/AuthContext';
import { getPropertyTypeLabel, getPropertyTypeSlug } from '../data/cities';
import { Property } from '../types';
import {
  isEligibleVerifiedListing,
  parseAndValidateGoogleMapsEmbed
} from '../utils/propertyHelpers';

// Configurable property video URLs for featured listings (properties without a video URL hide the Videos section)
const CONFIGURED_PROPERTY_VIDEOS: Record<string, string> = {
  'prop-1001': 'https://www.youtube.com/watch?v=y9j-BL5ocW8',
  'prop-1002': 'https://www.youtube.com/watch?v=y9j-BL5ocW8',
  'prop-1003': 'https://www.youtube.com/watch?v=y9j-BL5ocW8',
  'prop-1004': 'https://www.youtube.com/watch?v=y9j-BL5ocW8',
  'prop-1005': 'https://www.youtube.com/watch?v=y9j-BL5ocW8',
  'prop-1006': 'https://www.youtube.com/watch?v=y9j-BL5ocW8'
};

interface ResolvedVideo {
  kind: 'youtube' | 'iframe' | 'video';
  src: string;
}

function resolveVideoEmbed(rawUrl?: string): ResolvedVideo | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const trimmed = rawUrl.trim();

  // Direct HTML5 video files
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
    return { kind: 'video', src: trimmed };
  }

  // Raw 11-character YouTube ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return {
      kind: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${trimmed}?autoplay=1&rel=0`
    };
  }

  // Standard YouTube watch / short / embed URLs
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      kind: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0`
    };
  }

  // Fallback for any other embeddable video URL
  if (/^https?:\/\//i.test(trimmed)) {
    return { kind: 'iframe', src: trimmed };
  }

  return null;
}

function buildGoogleMapsEmbedUrl(property: Property): string {
  const parts: string[] = [];
  if (property.address) parts.push(property.address);
  if (
    property.locality &&
    !property.address.toLowerCase().includes(property.locality.toLowerCase())
  ) {
    parts.push(property.locality);
  }
  if (
    property.city &&
    !property.address.toLowerCase().includes(property.city.toLowerCase())
  ) {
    parts.push(property.city);
  }
  const query = parts.join(', ');
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

export const PropertyDetails: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const { properties, submitEnquiry, toggleSaveProperty, isPropertySaved, recordView } = useProperty();
  const { currentUser, sellerSession } = useAuth();

  // Find property by slug or id
  const rawProperty: Property | undefined = properties.find(
    (p) => p.slug === slug || p.id === slug
  );

  // Only Approved properties are public; owning Seller may preview their own Pending/Draft/Rejected listing
  const isOwningSeller = Boolean(
    rawProperty &&
      sellerSession &&
      (rawProperty.sellerId === sellerSession.id ||
        rawProperty.vendor.id === sellerSession.id ||
        rawProperty.vendor.email.toLowerCase() === sellerSession.email.toLowerCase())
  );

  const property: Property | undefined =
    rawProperty && (rawProperty.approvalStatus === 'Approved' || isOwningSeller)
      ? rawProperty
      : undefined;

  // Form states
  const [formName, setFormName] = useState(currentUser?.name || '');
  const [formEmail, setFormEmail] = useState(currentUser?.email || '');
  const [formPhone, setFormPhone] = useState(currentUser?.phone || '');
  const [formMessage, setFormMessage] = useState(
    'I am interested in this property. Please share full brochure, legal documents, and schedule a site visit.'
  );

  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

  // Record view and reset video state when property changes
  useEffect(() => {
    if (property) {
      recordView(property.id);
      setIsPlayingVideo(false);
      if (location.hash !== '#reviews') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [property?.id]);

  // Sync user info if auth state updates
  useEffect(() => {
    if (currentUser) {
      if (!formName) setFormName(currentUser.name);
      if (!formEmail) setFormEmail(currentUser.email);
      if (!formPhone) setFormPhone(currentUser.phone);
    }
  }, [currentUser]);

  if (!property) {
    return (
      <div className="min-h-screen bg-[#F5F9F6] py-20">
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-[#E5EBE6] p-10 text-center shadow-sm">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-[#202B24] mb-2">Property Not Found</h2>
          <p className="text-xs text-[#748078] mb-6">
            The property listing you are seeking may have been sold or unlisted.
          </p>
          <Link
            to="/properties"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#16864A] text-white font-bold text-xs"
          >
            Browse All Properties
          </Link>
        </div>
      </div>
    );
  }

  const saved = isPropertySaved(property.id);
  const categoryLabel = getPropertyTypeLabel(property.propertyType);
  const categorySlug = getPropertyTypeSlug(property.propertyType);
  const resolvedVideo = resolveVideoEmbed(
    property.videoUrl ?? CONFIGURED_PROPERTY_VIDEOS[property.id]
  );
  const customMapParsed = property.mapEmbedUrl
    ? parseAndValidateGoogleMapsEmbed(property.mapEmbedUrl)
    : null;
  const googleMapsEmbedUrl =
    customMapParsed && customMapParsed.valid && customMapParsed.embedUrl
      ? customMapParsed.embedUrl
      : buildGoogleMapsEmbedUrl(property);
  const showVerifiedBadge = isEligibleVerifiedListing(property);

  const descriptionParagraphs = property.description
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const overviewItems: { label: string; value: string; accent?: boolean }[] = [
    { label: 'Property Type', value: property.propertyType },
    { label: 'Super Built-up Area', value: `${property.area} ${property.areaUnit}` },
    ...(property.bedrooms ? [{ label: 'Bedrooms', value: `${property.bedrooms} BHK` }] : []),
    ...(property.bathrooms ? [{ label: 'Bathrooms', value: `${property.bathrooms} Baths` }] : []),
    ...(property.facing ? [{ label: 'Facing Direction', value: `${property.facing} Facing` }] : []),
    ...(property.floor ? [{ label: 'Floor Details', value: property.floor }] : []),
    ...(property.furnishing ? [{ label: 'Furnishing', value: property.furnishing }] : []),
    ...(property.ageOfProperty ? [{ label: 'Property Age', value: property.ageOfProperty }] : []),
    { label: 'Possession Status', value: property.status, accent: true }
  ];

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!formName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!formPhone.trim() || formPhone.length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!formEmail.trim() || !formEmail.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!formMessage.trim()) {
      setFormError('Please write your enquiry message.');
      return;
    }

    setIsSubmitting(true);
    try {
      submitEnquiry({
        property,
        name: formName,
        phone: formPhone,
        email: formEmail,
        message: formMessage
      });
      setIsSubmitting(false);
      setFormSuccess(
        `Enquiry sent successfully to ${property.vendor.name}! A relationship manager will contact you at ${formPhone}.`
      );
    } catch {
      setIsSubmitting(false);
      setFormError('Failed to send enquiry. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F9F6] pb-24">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="bg-white border-b border-[#E5EBE6] py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <Breadcrumb
            items={[
              { label: 'Properties', url: '/properties' },
              { label: property.city, url: `/properties?city=${encodeURIComponent(property.city)}` },
              { label: categoryLabel, url: `/properties?type=${encodeURIComponent(categorySlug)}` },
              { label: property.title }
            ]}
          />

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleSaveProperty(property.id)}
              className={`p-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                saved
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-[#E5EBE6] bg-white text-[#748078] hover:text-rose-600'
              }`}
            >
              <Heart className={`w-4 h-4 ${saved ? 'fill-rose-600' : ''}`} />
              <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {property.approvalStatus !== 'Approved' && isOwningSeller && (
          <div className="mb-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <strong>Private Seller Preview:</strong> This listing is currently{' '}
              <span className="font-bold">{property.approvalStatus}</span> and is not publicly
              visible on B Reality until Admin approval.
            </div>
            <Link
              to="/seller/my-properties"
              className="font-bold text-[#0B6638] hover:underline shrink-0"
            >
              Manage in My Properties →
            </Link>
          </div>
        )}

        {/* UNIFIED DARK-THEMED GALLERY & PROPERTY INFORMATION BLOCK */}
        <section className="rounded-3xl bg-[#072B19] border border-[#165233] p-4 sm:p-6 lg:p-7 shadow-lg mb-8 text-white">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-6 lg:gap-7 items-stretch">
            {/* LEFT SIDE: Property Image Gallery (Stacks first on mobile) */}
            <div className="min-w-0 flex flex-col">
              <PropertyGallery images={property.images} title={property.title} variant="dark" />
            </div>

            {/* RIGHT SIDE: Property Information Box (Unified dark-green surface) */}
            <div className="bg-[#0B3922]/90 rounded-2xl border border-white/12 p-5 sm:p-6 lg:p-7 flex flex-col justify-between space-y-5 min-w-0">
              <div className="space-y-5">
                {/* Top Status & Meta Line */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-emerald-100/80">
                  {showVerifiedBadge && (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      Verified Listing
                    </span>
                  )}
                  {showVerifiedBadge && <span aria-hidden="true">·</span>}
                  <span>
                    ID: <strong className="text-white font-semibold tabular-nums">{property.id}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    Posted {property.postedDate}
                  </span>
                </div>

                {/* Prominent Property Title & Location */}
                <div className="space-y-2.5">
                  <h1 className="text-2xl sm:text-[26px] font-black text-white tracking-tight leading-snug">
                    {property.title}
                  </h1>
                  <p className="flex items-start gap-2 text-sm text-emerald-100/85 leading-relaxed">
                    <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{property.address}</span>
                  </p>
                </div>

                {/* Highlighted Price Block */}
                <div className="p-4 rounded-xl bg-[#0F492C] border border-emerald-400/25 flex items-baseline justify-between flex-wrap gap-2">
                  <div>
                    <span className="block text-xs font-semibold text-emerald-200/85">
                      Expected Price
                    </span>
                    <div className="text-3xl sm:text-[34px] font-black text-white tracking-tight tabular-nums leading-tight mt-0.5">
                      {property.priceDisplay}
                    </div>
                  </div>
                  {property.pricePerSqFt && (
                    <span className="text-xs font-semibold text-emerald-200 tabular-nums">
                      {property.pricePerSqFt}
                    </span>
                  )}
                </div>
              </div>

              {/* Clean Key Attributes Grid inside Dark Info Box */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/12">
                <div className="p-3 rounded-xl bg-[#072918]/80 border border-white/10">
                  <span className="text-[11px] font-medium text-emerald-200/75 block">
                    Property Category
                  </span>
                  <span className="text-sm font-bold text-white mt-0.5 block truncate">
                    {categoryLabel}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#072918]/80 border border-white/10">
                  <span className="text-[11px] font-medium text-emerald-200/75 block">
                    Property Type
                  </span>
                  <span className="text-sm font-bold text-white mt-0.5 block truncate">
                    {property.propertyType}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#072918]/80 border border-white/10">
                  <span className="text-[11px] font-medium text-emerald-200/75 block">
                    Property Area
                  </span>
                  <span className="text-sm font-bold text-white mt-0.5 block tabular-nums">
                    {property.area} {property.areaUnit}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#072918]/80 border border-white/10">
                  <span className="text-[11px] font-medium text-emerald-200/75 block">
                    Property Status
                  </span>
                  <span className="text-sm font-bold text-emerald-300 mt-0.5 block truncate">
                    {property.status}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#072918]/80 border border-white/10">
                  <span className="text-[11px] font-medium text-emerald-200/75 block">
                    Location
                  </span>
                  <span className="text-sm font-bold text-white mt-0.5 block truncate">
                    {property.locality}, {property.city}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#072918]/80 border border-white/10">
                  <span className="text-[11px] font-medium text-emerald-200/75 block">
                    Listing ID
                  </span>
                  <span className="text-sm font-bold text-white mt-0.5 block tabular-nums truncate">
                    {property.id}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Two-Column Grid: Details Left, Vendor Contact Form Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (8 cols): Overview, About Property, Videos, Location Map, Property Reviews */}
          <div className="lg:col-span-8 space-y-8 min-w-0">
            {/* PROPERTY OVERVIEW – Light Version With Compact Individual Boxes */}
            <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-7 shadow-xs">
              <h2 className="text-lg sm:text-xl font-bold text-[#202B24] mb-5 pb-3.5 border-b border-[#E5EBE6] flex items-center gap-2">
                <Building className="w-5 h-5 text-[#16864A]" />
                <span>Property Overview</span>
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                {overviewItems.map((item) => (
                  <div
                    key={item.label}
                    className="p-3.5 sm:p-4 rounded-xl bg-[#F8FBF9] border border-[#E3ECE6] shadow-2xs flex flex-col justify-between"
                  >
                    <span className="text-xs font-medium text-[#64746B] block leading-snug">
                      {item.label}
                    </span>
                    <span
                      className={`text-sm sm:text-[15px] font-bold mt-1.5 block truncate tabular-nums ${
                        item.accent ? 'text-[#0B6638]' : 'text-[#1E2922]'
                      }`}
                    >
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* ABOUT PROPERTY – Clean Readable Text Layout */}
            <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-8 shadow-xs space-y-8">
              <div className="text-left">
                <h2 className="text-xl sm:text-2xl font-bold text-[#202B24] mb-4">
                  About Property
                </h2>
                <div className="space-y-5 text-base sm:text-lg text-[#24322A] leading-[1.85]">
                  {descriptionParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>

              {/* Key Highlights */}
              {property.highlights.length > 0 && (
                <div className="pt-6 border-t border-[#E5EBE6]">
                  <h3 className="text-sm font-bold text-[#0B6638] mb-3.5">
                    Key Listing Highlights
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {property.highlights.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 text-sm font-medium text-[#202B24]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#16864A] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Amenities */}
              {property.amenities.length > 0 && (
                <div className="pt-6 border-t border-[#E5EBE6]">
                  <h3 className="text-sm font-bold text-[#0B6638] mb-3.5">
                    Amenities & Facilities
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5">
                    {property.amenities.map((amenity, idx) => (
                      <div
                        key={idx}
                        className="text-sm text-[#37463D] flex items-center gap-2"
                      >
                        <span className="text-[#16864A] font-bold" aria-hidden="true">✓</span>
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Nearby Facilities */}
              {property.nearbyFacilities.length > 0 && (
                <div className="pt-6 border-t border-[#E5EBE6]">
                  <h3 className="text-sm font-bold text-[#0B6638] mb-3.5">
                    Nearby Landmarks & Distances
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {property.nearbyFacilities.map((fac, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-[#E5EBE6] bg-[#F8FBF9] flex items-center justify-between text-xs sm:text-sm"
                      >
                        <div className="min-w-0 pr-3">
                          <span className="font-bold text-[#202B24] block truncate">{fac.name}</span>
                          <span className="text-xs text-[#64746B]">{fac.category}</span>
                        </div>
                        <span className="text-xs font-bold text-[#0B6638] tabular-nums shrink-0">
                          {fac.distance}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* VIDEOS SECTION – Single 16:9 Video Player (Hidden If No Video Configured) */}
            {resolvedVideo && (
              <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs">
                <h2 className="text-lg font-bold text-[#202B24] mb-4 pb-3 border-b border-[#E5EBE6]">
                  Videos
                </h2>

                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#101510] border border-[#E5EBE6]">
                  {isPlayingVideo ? (
                    resolvedVideo.kind === 'video' ? (
                      <video
                        src={resolvedVideo.src}
                        controls
                        autoPlay
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <iframe
                        src={resolvedVideo.src}
                        title={`${property.title} Video`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="absolute inset-0 w-full h-full border-0"
                      />
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsPlayingVideo(true)}
                      aria-label={`Play video for ${property.title}`}
                      className="group relative w-full h-full block cursor-pointer focus-visible:outline-2 focus-visible:outline-[#16864A]"
                    >
                      <img
                        src={property.videoThumbnail || property.images[1] || property.images[0]}
                        alt={`${property.title} video thumbnail`}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/35 group-hover:bg-black/25 transition-colors duration-300" />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#16864A] group-hover:bg-[#0B6638] text-white flex items-center justify-center shadow-2xl ring-4 ring-white/25 transition-transform duration-200 group-hover:scale-110 active:scale-95">
                          <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-white ml-1" />
                        </span>
                      </span>
                    </button>
                  )}
                </div>
              </section>
            )}

            {/* LOCATION MAP – Direct Embedded Google Maps Iframe */}
            <section className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-3 border-b border-[#E5EBE6]">
                <h2 className="text-lg font-bold text-[#202B24]">Location Map</h2>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16864A] hover:text-[#0B6638] hover:underline"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <p className="flex items-start gap-1.5 text-xs sm:text-sm text-[#748078] mb-4">
                <MapPin className="w-4 h-4 text-[#16864A] shrink-0 mt-0.5" />
                <span>{property.address}</span>
              </p>

              <div className="w-full h-[300px] sm:h-[380px] rounded-xl overflow-hidden border border-[#E5EBE6] bg-[#F5F9F6]">
                <iframe
                  title={`Location Map - ${property.title}`}
                  src={googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="w-full h-full border-0 block"
                />
              </div>
            </section>

            {/* PROPERTY REVIEWS – Independent Block Immediately After Location Map */}
            <PropertyReviewsSection
              propertyId={property.id}
              propertySlug={property.slug}
              propertyTitle={property.title}
            />
          </div>

          {/* Right Column (4 cols): Sticky Contact Property Owner / Vendor Form */}
          <div className="lg:col-span-4 sticky top-24 space-y-6">
            {/* Vendor Profile Card */}
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 shadow-xs">
              <div className="flex items-center gap-3.5 pb-4 border-b border-[#E5EBE6]">
                <img
                  src={property.vendor.avatar}
                  alt={property.vendor.name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-[#16864A]/30 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-base text-[#202B24] truncate">
                      {property.vendor.name}
                    </h3>
                    <ShieldCheck className="w-4 h-4 text-[#16864A] shrink-0" />
                  </div>
                  <p className="text-xs text-[#748078] truncate">
                    {property.vendor.company || 'Direct Property Owner'}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-xs">
                    <span className="font-bold text-amber-500">★ {property.vendor.rating}</span>
                    <span className="text-[#CBD5E1]">|</span>
                    <span className="text-[#748078]">{property.vendor.totalListings} Listings</span>
                  </div>
                </div>
              </div>

              {/* Direct phone info */}
              <div className="py-3 flex items-center justify-between text-xs border-b border-[#E5EBE6]">
                <span className="text-[#748078]">Vendor Mobile:</span>
                <span className="font-bold text-[#16864A]">{property.vendor.phone}</span>
              </div>

              {/* CONTACT FORM */}
              <form onSubmit={handleEnquirySubmit} className="mt-4 space-y-3.5">
                <h4 className="font-bold text-sm text-[#202B24] flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-[#16864A]" />
                  <span>Send Direct Enquiry</span>
                </h4>

                {formSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-xs text-[#0B6638] rounded-xl font-medium">
                    ✓ {formSuccess}
                  </div>
                )}

                {formError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-600 rounded-xl font-medium">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#748078] mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#748078] mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+91 98480 00000"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#748078] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="youremail@example.com"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#748078] mb-1">
                    Message
                  </label>
                  <textarea
                    rows={3}
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl bg-[#16864A] hover:bg-[#0B6638] text-white font-bold text-xs shadow-md shadow-[#16864A]/25 transition-all flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50 cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Sending...' : 'Send Enquiry & Request Call'}</span>
                </button>

                <p className="text-[10px] text-[#748078] text-center">
                  By sending enquiry, you agree to B Reality’s Privacy Policy. Your contact details are never shared with unauthorized parties.
                </p>
              </form>
            </div>
          </div>
        </div>

        {/* Similar Properties – Horizontal React-Style Scroller */}
        <SimilarPropertiesCarousel
          currentProperty={property}
          allProperties={properties}
        />
      </div>
    </div>
  );
};
