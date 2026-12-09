import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  Filter,
  ArrowUpDown,
  Search,
  MapPin,
  Building2,
  X,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { PropertyCard } from '../components/PropertyCard';
import { PropertyFilters } from '../components/PropertyFilters';
import { useProperty } from '../context/PropertyContext';
import {
  normalizeCityParam,
  normalizePropertyTypeParam,
  getPropertyTypeLabel,
  getPropertyTypeSlug
} from '../data/cities';
import { FilterState } from '../types';
import { sortPublicPropertiesByPriority } from '../utils/propertyHelpers';

export const Category: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { properties, selectedCity, setSelectedCity } = useProperty();

  // View mode: Grid vs List
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Sort option
  const [sortBy, setSortBy] = useState<string>('latest');

  // Pagination / Load More state
  const [visibleCount, setVisibleCount] = useState<number>(8);

  // Mobile filters drawer open state
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Initial filter state parsed from query params (supports both SEO slugs and canonical names)
  const initialFilters: FilterState = useMemo(() => {
    const rawCity = searchParams.get('city');
    const rawType = searchParams.get('type');
    return {
      city: rawCity !== null ? normalizeCityParam(rawCity) : selectedCity || '',
      locality: searchParams.get('locality') || '',
      propertyType: normalizePropertyTypeParam(rawType),
      minBudget: Number(searchParams.get('minBudget')) || 0,
      maxBudget: Number(searchParams.get('maxBudget')) || 50000000,
      minArea: Number(searchParams.get('minArea')) || 0,
      maxArea: Number(searchParams.get('maxArea')) || 10000,
      bedrooms: searchParams.get('bedrooms') || '',
      status: searchParams.get('status') || '',
      keyword: searchParams.get('keyword') || ''
    };
  }, [searchParams, selectedCity]);

  const [filters, setFilters] = useState<FilterState>(initialFilters);

  // Sync when searchParams change externally
  useEffect(() => {
    setFilters(initialFilters);
  }, [initialFilters]);

  // Handle filter changes and sync to URL query params
  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    setVisibleCount(8); // reset pagination when filters change

    const params = new URLSearchParams();
    if (newFilters.city) params.set('city', newFilters.city);
    if (newFilters.locality) params.set('locality', newFilters.locality);
    if (newFilters.propertyType) params.set('type', getPropertyTypeSlug(newFilters.propertyType));
    if (newFilters.minBudget > 0) params.set('minBudget', newFilters.minBudget.toString());
    if (newFilters.maxBudget < 50000000) params.set('maxBudget', newFilters.maxBudget.toString());
    if (newFilters.minArea > 0) params.set('minArea', newFilters.minArea.toString());
    if (newFilters.bedrooms) params.set('bedrooms', newFilters.bedrooms);
    if (newFilters.status) params.set('status', newFilters.status);
    if (newFilters.keyword) params.set('keyword', newFilters.keyword);

    setSearchParams(params);

    if (newFilters.city !== selectedCity) {
      setSelectedCity(newFilters.city);
    }
  };

  const handleClearFilters = () => {
    const cleared: FilterState = {
      city: '',
      locality: '',
      propertyType: '',
      minBudget: 0,
      maxBudget: 50000000,
      minArea: 0,
      maxArea: 10000,
      bedrooms: '',
      status: '',
      keyword: ''
    };
    handleFilterChange(cleared);
  };

  // Filtered and priority-sorted properties (active verified Paid Approved always appear first)
  const filteredProperties = useMemo(() => {
    const matched = properties.filter((p) => {
      // Multi-vendor architecture: Public listing only shows Approved properties
      if (p.approvalStatus !== 'Approved') return false;

      // City filter
      if (filters.city && filters.city !== 'All Cities' && p.city.toLowerCase() !== filters.city.toLowerCase()) {
        return false;
      }

      // Locality filter
      if (filters.locality && !p.locality.toLowerCase().includes(filters.locality.toLowerCase())) {
        return false;
      }

      // Property Type filter
      if (filters.propertyType && p.propertyType !== filters.propertyType) {
        return false;
      }

      // Budget filters
      if (p.price < filters.minBudget) return false;
      if (p.price > filters.maxBudget) return false;

      // Min area filter
      if (filters.minArea > 0 && p.area < filters.minArea) return false;

      // Bedrooms filter
      if (filters.bedrooms) {
        if (filters.bedrooms === '4+') {
          if (!p.bedrooms || p.bedrooms < 4) return false;
        } else {
          if (p.bedrooms !== Number(filters.bedrooms)) return false;
        }
      }

      // Possession status filter
      if (filters.status && p.status !== filters.status) {
        return false;
      }

      // Keyword filter
      if (filters.keyword) {
        const kw = filters.keyword.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(kw);
        const matchLocality = p.locality.toLowerCase().includes(kw);
        const matchAddress = p.address.toLowerCase().includes(kw);
        const matchType = p.propertyType.toLowerCase().includes(kw);
        const matchVendor = p.vendor.name.toLowerCase().includes(kw);
        if (!matchTitle && !matchLocality && !matchAddress && !matchType && !matchVendor) {
          return false;
        }
      }

      return true;
    });

    return sortPublicPropertiesByPriority(matched, sortBy);
  }, [properties, filters, sortBy]);

  const displayedProperties = filteredProperties.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProperties.length;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 6);
  };

  // Dynamic Page Title
  const activeTypeLabel = filters.propertyType ? getPropertyTypeLabel(filters.propertyType) : '';
  const pageTitle =
    activeTypeLabel && filters.city
      ? `${activeTypeLabel} for Sale in ${filters.city}`
      : filters.city
      ? `Properties for Sale in ${filters.city}`
      : activeTypeLabel
      ? `${activeTypeLabel} for Sale in India`
      : 'Properties for Sale in India';

  return (
    <div className="min-h-screen bg-[#F5F9F6] pb-20">
      {/* Top Header & Breadcrumb Container */}
      <div className="bg-white border-b border-[#E5EBE6] py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: 'Properties', url: '/properties' },
              ...(filters.city ? [{ label: filters.city, url: `/properties?city=${encodeURIComponent(filters.city)}` }] : []),
              ...(activeTypeLabel ? [{ label: activeTypeLabel }] : [])
            ]}
          />

          <div className="mt-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#202B24] tracking-tight">
                {pageTitle}
              </h1>
              <p className="text-xs sm:text-sm text-[#748078] mt-1">
                Showing <strong className="text-[#16864A]">{filteredProperties.length}</strong> verified properties matching your requirements
              </p>
            </div>

            {/* Quick Keyword search input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-[#748078] absolute left-3 top-3" />
              <input
                type="text"
                value={filters.keyword}
                onChange={(e) =>
                  handleFilterChange({ ...filters, keyword: e.target.value })
                }
                placeholder="Search by locality, project or builder..."
                className="w-full pl-9 pr-8 py-2 bg-[#F5F9F6] border border-[#E5EBE6] rounded-xl text-xs font-medium text-[#202B24] focus:outline-hidden focus:border-[#16864A] focus:bg-white"
              />
              {filters.keyword && (
                <button
                  onClick={() => handleFilterChange({ ...filters, keyword: '' })}
                  className="absolute right-2.5 top-2.5 text-[#748078] hover:text-[#202B24]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Active Filter Chips */}
          {(filters.city || filters.propertyType || filters.locality || filters.bedrooms || filters.status) && (
            <div className="flex items-center flex-wrap gap-2 mt-4 pt-3 border-t border-[#E5EBE6] text-xs">
              <span className="font-semibold text-[#748078]">Active Filters:</span>
              {filters.city && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-[#16864A] font-bold border border-emerald-200">
                  City: {filters.city}
                  <button onClick={() => handleFilterChange({ ...filters, city: '' })}>
                    <X className="w-3 h-3 hover:text-red-500" />
                  </button>
                </span>
              )}
              {filters.propertyType && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-[#16864A] font-bold border border-emerald-200">
                  Type: {activeTypeLabel}
                  <button onClick={() => handleFilterChange({ ...filters, propertyType: '' })}>
                    <X className="w-3 h-3 hover:text-red-500" />
                  </button>
                </span>
              )}
              {filters.bedrooms && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-[#16864A] font-bold border border-emerald-200">
                  {filters.bedrooms} BHK
                  <button onClick={() => handleFilterChange({ ...filters, bedrooms: '' })}>
                    <X className="w-3 h-3 hover:text-red-500" />
                  </button>
                </span>
              )}
              <button
                onClick={handleClearFilters}
                className="text-xs text-rose-600 font-bold hover:underline ml-1"
              >
                Clear All
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Layout (Sidebar + Property Grid/List) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left Sidebar Filter Section (Desktop) */}
          <PropertyFilters
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={handleClearFilters}
            totalResults={filteredProperties.length}
            isOpenMobile={isMobileFiltersOpen}
            onCloseMobile={() => setIsMobileFiltersOpen(false)}
          />

          {/* Right Column: Controls + Listings */}
          <main className="flex-1 w-full min-w-0">
            {/* Sorting & View Toggle Bar */}
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-4 mb-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
              {/* Mobile Filter Button */}
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(true)}
                className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-xl bg-[#16864A] text-white text-xs font-bold shadow-xs active:scale-95"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Filters ({filteredProperties.length})</span>
              </button>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#748078] hidden sm:inline">
                  Sort By:
                </span>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="py-1.5 pl-3 pr-8 rounded-lg border border-[#E5EBE6] bg-[#F5F9F6] text-xs font-bold text-[#202B24] focus:outline-hidden focus:border-[#16864A] cursor-pointer appearance-none"
                  >
                    <option value="latest">Latest Properties</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="area-asc">Area: Low to High</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#748078] absolute right-2.5 top-2.5 pointer-events-none" />
                </div>
              </div>

              {/* Grid vs List toggle */}
              <div className="flex items-center gap-1 bg-[#F5F9F6] p-1 rounded-xl border border-[#E5EBE6]">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'grid'
                      ? 'bg-white text-[#16864A] shadow-xs'
                      : 'text-[#748078] hover:text-[#202B24]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === 'list'
                      ? 'bg-white text-[#16864A] shadow-xs'
                      : 'text-[#748078] hover:text-[#202B24]'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Properties Result Listing */}
            {displayedProperties.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E5EBE6] p-12 text-center max-w-lg mx-auto shadow-xs">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#16864A] flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg text-[#202B24] mb-2">No Matching Properties Found</h3>
                <p className="text-xs text-[#748078] leading-relaxed mb-6">
                  We couldn’t find properties matching your exact filter criteria. Try adjusting your budget, selecting another locality, or resetting filters.
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="px-5 py-2.5 rounded-xl bg-[#16864A] text-white text-xs font-bold shadow-md hover:bg-[#0B6638]"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                    : 'flex flex-col gap-5'
                }
              >
                {displayedProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    viewMode={viewMode}
                  />
                ))}
              </div>
            )}

            {/* Load More Button */}
            {hasMore && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  className="px-8 py-3 rounded-xl bg-white border border-[#16864A] text-[#16864A] hover:bg-[#16864A] hover:text-white font-bold text-sm shadow-xs transition-all active:scale-95"
                >
                  Load More Properties ({filteredProperties.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
