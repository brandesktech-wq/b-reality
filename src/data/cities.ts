export interface CityInfo {
  id: string;
  name: string;
  state: string;
  popularLocalities: string[];
  image: string;
  propertyCount: number;
}

export const CITIES: CityInfo[] = [
  {
    id: 'visakhapatnam',
    name: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    popularLocalities: ['Madhurawada', 'Gajuwaka', 'Yendada', 'Rushikonda', 'Seethammadhara', 'MVP Colony', 'Bheemili'],
    image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=600&q=80',
    propertyCount: 1420
  },
  {
    id: 'hyderabad',
    name: 'Hyderabad',
    state: 'Telangana',
    popularLocalities: ['Gachibowli', 'Hitec City', 'Madhapur', 'Kondapur', 'Jubilee Hills', 'Banjara Hills', 'Tellapur'],
    image: 'https://images.unsplash.com/photo-1605146769289-440113cc3d00?auto=format&fit=crop&w=600&q=80',
    propertyCount: 3890
  },
  {
    id: 'vijayawada',
    name: 'Vijayawada',
    state: 'Andhra Pradesh',
    popularLocalities: ['Benz Circle', 'Poranki', 'Kanuru', 'Gannavaram', 'Tadigadapa', 'Enikepadu'],
    image: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=600&q=80',
    propertyCount: 960
  },
  {
    id: 'bengaluru',
    name: 'Bengaluru',
    state: 'Karnataka',
    popularLocalities: ['Whitefield', 'Electronic City', 'Sarjapur Road', 'HSR Layout', 'Indiranagar', 'Bellandur'],
    image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=600&q=80',
    propertyCount: 4520
  },
  {
    id: 'chennai',
    name: 'Chennai',
    state: 'Tamil Nadu',
    popularLocalities: ['OMR', 'Velachery', 'Anna Nagar', 'ECR', 'Porur', 'Sholinganallur'],
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80',
    propertyCount: 2780
  },
  {
    id: 'pune',
    name: 'Pune',
    state: 'Maharashtra',
    popularLocalities: ['Hinjewadi', 'Wakad', 'Baner', 'Kharadi', 'Koregaon Park', 'Viman Nagar'],
    image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=600&q=80',
    propertyCount: 3120
  }
];

export const PROPERTY_TYPES = [
  'Residential Plot',
  'Apartment',
  'Independent House',
  'Villa',
  'Commercial Property',
  'Agricultural Land'
] as const;

export interface PropertyTypeOption {
  slug: string;
  label: string;
  datasetValue: (typeof PROPERTY_TYPES)[number];
}

// Unified Property Type dropdown & SEO URL mapping
export const PROPERTY_TYPE_OPTIONS: PropertyTypeOption[] = [
  { slug: 'flat', label: 'Flats', datasetValue: 'Apartment' },
  { slug: 'house', label: 'Houses', datasetValue: 'Independent House' },
  { slug: 'plot', label: 'Plots', datasetValue: 'Residential Plot' },
  { slug: 'villa', label: 'Villas', datasetValue: 'Villa' },
  { slug: 'commercial', label: 'Commercial Properties', datasetValue: 'Commercial Property' },
  { slug: 'sandalwood', label: 'Sandal Wood', datasetValue: 'Agricultural Land' }
];

export interface SeoCityEntry {
  slug: string;
  label: string;
  filterCity: string;
}

// All 19 featured cities for Explore by City and SEO footer links
export const SEO_CITIES: SeoCityEntry[] = [
  { slug: 'vizag', label: 'Vizag', filterCity: 'Visakhapatnam' },
  { slug: 'hyderabad', label: 'Hyderabad', filterCity: 'Hyderabad' },
  { slug: 'visakhapatnam', label: 'Visakhapatnam', filterCity: 'Visakhapatnam' },
  { slug: 'vijayawada', label: 'Vijayawada', filterCity: 'Vijayawada' },
  { slug: 'vizianagaram', label: 'Vizianagaram', filterCity: 'Vizianagaram' },
  { slug: 'guntur', label: 'Guntur', filterCity: 'Guntur' },
  { slug: 'tirupati', label: 'Tirupati', filterCity: 'Tirupati' },
  { slug: 'srikakulam', label: 'Srikakulam', filterCity: 'Srikakulam' },
  { slug: 'nalgonda', label: 'Nalgonda', filterCity: 'Nalgonda' },
  { slug: 'kakinada', label: 'Kakinada', filterCity: 'Kakinada' },
  { slug: 'rajahmundry', label: 'Rajahmundry', filterCity: 'Rajahmundry' },
  { slug: 'eluru', label: 'Eluru', filterCity: 'Eluru' },
  { slug: 'ongole', label: 'Ongole', filterCity: 'Ongole' },
  { slug: 'nellore', label: 'Nellore', filterCity: 'Nellore' },
  { slug: 'kurnool', label: 'Kurnool', filterCity: 'Kurnool' },
  { slug: 'anantapur', label: 'Anantapur', filterCity: 'Anantapur' },
  { slug: 'kadapa', label: 'Kadapa', filterCity: 'Kadapa' },
  { slug: 'warangal', label: 'Warangal', filterCity: 'Warangal' },
  { slug: 'karimnagar', label: 'Karimnagar', filterCity: 'Karimnagar' }
];

// Unique canonical city names for filter dropdowns (Telugu States + existing portal cities)
export const ALL_FILTER_CITIES: string[] = Array.from(
  new Set([
    ...SEO_CITIES.map((c) => c.filterCity),
    ...CITIES.map((c) => c.name)
  ])
);

export function normalizePropertyTypeParam(raw: string | null | undefined): string {
  if (!raw) return '';
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned || cleaned === 'all' || cleaned === 'all property types') return '';

  const exactMatch = PROPERTY_TYPE_OPTIONS.find(
    (opt) =>
      opt.slug === cleaned ||
      opt.label.toLowerCase() === cleaned ||
      opt.datasetValue.toLowerCase() === cleaned
  );
  if (exactMatch) return exactMatch.datasetValue;

  if (cleaned.includes('plot') || cleaned === 'plots') return 'Residential Plot';
  if (cleaned.includes('flat') || cleaned.includes('apartment')) return 'Apartment';
  if (cleaned.includes('house')) return 'Independent House';
  if (cleaned.includes('villa')) return 'Villa';
  if (cleaned.includes('commercial')) return 'Commercial Property';
  if (cleaned.includes('sandal') || cleaned.includes('agricultur')) return 'Agricultural Land';

  return raw.trim();
}

export function getPropertyTypeLabel(datasetValue: string): string {
  if (!datasetValue) return 'All Property Types';
  const found = PROPERTY_TYPE_OPTIONS.find(
    (opt) => opt.datasetValue.toLowerCase() === datasetValue.toLowerCase()
  );
  return found ? found.label : datasetValue;
}

export function getPropertyTypeSlug(datasetValue: string): string {
  if (!datasetValue) return '';
  const found = PROPERTY_TYPE_OPTIONS.find(
    (opt) => opt.datasetValue.toLowerCase() === datasetValue.toLowerCase()
  );
  return found ? found.slug : datasetValue;
}

export function normalizeCityParam(raw: string | null | undefined): string {
  if (!raw) return '';
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned || cleaned === 'all cities') return '';

  // Explicit alias support for common SEO city slugs
  if (cleaned === 'bangalore' || cleaned === 'bengaluru') return 'Bengaluru';
  if (cleaned === 'vizag' || cleaned === 'visakhapatnam') return 'Visakhapatnam';

  const seoMatch = SEO_CITIES.find(
    (c) => c.slug === cleaned || c.label.toLowerCase() === cleaned || c.filterCity.toLowerCase() === cleaned
  );
  if (seoMatch) return seoMatch.filterCity;

  const portalMatch = CITIES.find(
    (c) => c.id === cleaned || c.name.toLowerCase() === cleaned
  );
  if (portalMatch) return portalMatch.name;

  return raw.trim();
}

export const BUDGET_RANGES = [
  { label: 'Under ₹30 Lac', min: 0, max: 3000000 },
  { label: '₹30 Lac - ₹60 Lac', min: 3000000, max: 6000000 },
  { label: '₹60 Lac - ₹1 Cr', min: 6000000, max: 10000000 },
  { label: '₹1 Cr - ₹2 Cr', min: 10000000, max: 20000000 },
  { label: 'Above ₹2 Cr', min: 20000000, max: 500000000 }
];
