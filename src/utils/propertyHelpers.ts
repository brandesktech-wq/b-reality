import { Property, PropertyFacing, PropertyType } from '../types';

export interface PostPropertyTypeOption {
  label: string;
  slug: string;
  datasetValue: PropertyType;
  requiresBedrooms: boolean;
}

export const POST_PROPERTY_TYPE_OPTIONS: PostPropertyTypeOption[] = [
  { label: 'Flats', slug: 'flat', datasetValue: 'Apartment', requiresBedrooms: true },
  { label: 'Houses', slug: 'house', datasetValue: 'Independent House', requiresBedrooms: true },
  { label: 'Plots', slug: 'plot', datasetValue: 'Residential Plot', requiresBedrooms: false },
  { label: 'Villas', slug: 'villa', datasetValue: 'Villa', requiresBedrooms: true },
  { label: 'Commercial', slug: 'commercial', datasetValue: 'Commercial Property', requiresBedrooms: false },
  { label: 'Sandal Wood', slug: 'sandalwood', datasetValue: 'Agricultural Land', requiresBedrooms: false }
];

export const PROPERTY_FACING_OPTIONS: PropertyFacing[] = [
  'East',
  'West',
  'North',
  'South',
  'North-East',
  'North-West',
  'South-East',
  'South-West',
  'Not Applicable'
];

export const PAID_PLAN_PRICE_INR = 499;
export const PAID_PLAN_DURATION_DAYS = 30;
export const MAX_GALLERY_IMAGES = 8;
export const MAX_IMAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const TRUSTED_GOOGLE_MAPS_HOSTS = new Set([
  'www.google.com',
  'maps.google.com',
  'google.com',
  'www.google.co.in',
  'maps.google.co.in'
]);

/**
 * Safely parses and validates a Google Maps embed iframe snippet OR direct embed URL.
 * Never injects raw HTML; strictly allowlists HTTPS Google Maps embed URLs only.
 */
export function parseAndValidateGoogleMapsEmbed(rawInput: string): {
  valid: boolean;
  embedUrl: string;
  error?: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: true, embedUrl: '' };
  }

  let candidateUrl = trimmed;

  // If user pasted an <iframe> tag, extract ONLY the src attribute value safely
  if (trimmed.toLowerCase().includes('<iframe')) {
    const srcMatch = trimmed.match(/src\s*=\s*["']([^"']+)["']/i);
    if (!srcMatch || !srcMatch[1]) {
      return {
        valid: false,
        embedUrl: '',
        error: 'Could not find a valid Google Maps embed URL inside the iframe code.'
      };
    }
    candidateUrl = srcMatch[1].trim();
  }

  // Reject dangerous schemes immediately
  if (/^(javascript|data|vbscript|file):/i.test(candidateUrl)) {
    return {
      valid: false,
      embedUrl: '',
      error: 'Only trusted HTTPS Google Maps embed URLs are permitted.'
    };
  }

  try {
    const parsed = new URL(candidateUrl);
    if (parsed.protocol !== 'https:') {
      return {
        valid: false,
        embedUrl: '',
        error: 'Google Maps embed URL must use HTTPS.'
      };
    }

    const host = parsed.hostname.toLowerCase();
    if (!TRUSTED_GOOGLE_MAPS_HOSTS.has(host)) {
      return {
        valid: false,
        embedUrl: '',
        error: 'Please paste a valid Google Maps embed link from google.com/maps.'
      };
    }

    const pathname = parsed.pathname.toLowerCase();
    const isEmbedPath =
      pathname.startsWith('/maps/embed') ||
      (pathname.startsWith('/maps') && parsed.searchParams.get('output') === 'embed');

    if (!isEmbedPath) {
      return {
        valid: false,
        embedUrl: '',
        error:
          'Please use the "Embed a map" code from Google Maps (URL starting with https://www.google.com/maps/embed...).'
      };
    }

    return { valid: true, embedUrl: parsed.toString() };
  } catch {
    return {
      valid: false,
      embedUrl: '',
      error: 'Invalid Google Maps embed code or URL format.'
    };
  }
}

/**
 * Validates a YouTube video URL and extracts a safe youtube-nocookie embed URL.
 */
export function parseAndValidateYouTubeUrl(rawInput: string): {
  valid: boolean;
  videoId: string;
  embedUrl: string;
  normalizedUrl: string;
  error?: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: true, videoId: '', embedUrl: '', normalizedUrl: '' };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        valid: false,
        videoId: '',
        embedUrl: '',
        normalizedUrl: '',
        error: 'Please enter a valid YouTube link starting with https://.'
      };
    }

    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = parsed.pathname.replace(/^\//, '').split('/')[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] || '';
      }
    }

    if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return {
        valid: false,
        videoId: '',
        embedUrl: '',
        normalizedUrl: '',
        error: 'Please enter a valid YouTube video URL (e.g. https://www.youtube.com/watch?v=...).'
      };
    }

    return {
      valid: true,
      videoId,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
      normalizedUrl: `https://www.youtube.com/watch?v=${videoId}`
    };
  } catch {
    return {
      valid: false,
      videoId: '',
      embedUrl: '',
      normalizedUrl: '',
      error: 'Invalid URL format. Please enter a valid YouTube video link.'
    };
  }
}

/**
 * Validates raster image type & size and compresses safely to a JPEG data URL for static localStorage preview.
 * Prepared to swap directly to S3/Cloudinary/GCS multipart uploads in production.
 */
export function compressImageFileToDataUrl(
  file: File,
  maxDimension = 1024,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
      reject(new Error(`"${file.name}" is not supported. Please upload JPG, PNG, or WebP images.`));
      return;
    }

    if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
      reject(new Error(`"${file.name}" exceeds the 5 MB file size limit.`));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read "${file.name}".`));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error(`Invalid image data for "${file.name}".`));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error(`"${file.name}" is not a valid image file.`));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function formatIndianPriceDisplay(priceInr: number): string {
  if (!Number.isFinite(priceInr) || priceInr <= 0) return '₹0';
  if (priceInr >= 10000000) {
    return `₹${(priceInr / 10000000).toFixed(2)} Cr`;
  }
  if (priceInr >= 100000) {
    const lacs = priceInr / 100000;
    return `₹${Number.isInteger(lacs) ? lacs.toFixed(0) : lacs.toFixed(1)} Lac`;
  }
  return `₹${priceInr.toLocaleString('en-IN')}`;
}

export function addDaysIso(baseDate: Date, days: number): string {
  const next = new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
  return next.toISOString();
}

export function formatShortDate(isoDate?: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Checks if a property currently holds an active, verified Paid Plan (within 30-day window).
 */
export function isPaidPlanActive(property: Property, now = new Date()): boolean {
  if (property.plan !== 'paid') return false;
  if (property.paymentStatus !== 'Paid') return false;
  if (property.approvalStatus !== 'Approved') return false;
  if (!property.planExpiresAt) return false;
  const expiry = new Date(property.planExpiresAt);
  return !Number.isNaN(expiry.getTime()) && expiry.getTime() > now.getTime();
}

/**
 * Checks if a paid plan has expired (past 30 days from verified payment date).
 */
export function isPaidPlanExpired(property: Property, now = new Date()): boolean {
  if (property.plan !== 'paid') return false;
  if (property.paymentStatus !== 'Paid') return false;
  if (!property.planExpiresAt) return false;
  const expiry = new Date(property.planExpiresAt);
  return !Number.isNaN(expiry.getTime()) && expiry.getTime() <= now.getTime();
}

/**
 * Verified Tick Mark eligibility:
 * ONLY awarded to properties that are Approved, have a Verified Paid payment,
 * have completed verification (isVerified), and whose 30-day Paid Plan has not expired.
 */
export function isEligibleVerifiedListing(property: Property, now = new Date()): boolean {
  return Boolean(property.isVerified && isPaidPlanActive(property, now));
}

/**
 * Returns human-readable plan status label for Seller Dashboard and My Properties.
 */
export function getPlanStatusLabel(
  property: Property,
  now = new Date()
): 'Free' | 'Paid (Active)' | 'Paid (Expired)' | 'Paid (Pending Payment)' {
  if (property.plan !== 'paid') return 'Free';
  if (isPaidPlanExpired(property, now)) return 'Paid (Expired)';
  if (property.paymentStatus === 'Paid') return 'Paid (Active)';
  return 'Paid (Pending Payment)';
}

/**
 * Sorts public Approved properties so eligible Verified Paid listings ALWAYS appear
 * at the top of category, city, homepage, and search results, while Free and expired listings
 * appear in normal order.
 */
export function sortPublicPropertiesByPriority(
  properties: Property[],
  sortBy: string = 'latest'
): Property[] {
  const now = new Date();
  return [...properties].sort((a, b) => {
    const aPremium = isPaidPlanActive(a, now) ? 1 : 0;
    const bPremium = isPaidPlanActive(b, now) ? 1 : 0;
    if (aPremium !== bPremium) return bPremium - aPremium;

    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'area-asc') return a.area - b.area;

    const aTime = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
    const bTime = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
    if (aTime !== bTime) return bTime - aTime;
    return b.id.localeCompare(a.id);
  });
}
