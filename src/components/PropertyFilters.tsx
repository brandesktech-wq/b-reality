import React, { useState, useEffect } from 'react';
import {
  Filter,
  RotateCcw,
  Building,
  MapPin,
  IndianRupee,
  Home,
  X,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import { CITIES, ALL_FILTER_CITIES, PROPERTY_TYPE_OPTIONS } from '../data/cities';
import { FilterState } from '../types';

interface PropertyFiltersProps {
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onClearFilters: () => void;
  totalResults: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const PropertyFilters: React.FC<PropertyFiltersProps> = ({
  filters,
  onFilterChange,
  onClearFilters,
  totalResults,
  isOpenMobile = false,
  onCloseMobile
}) => {
  // Local state before apply
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const activeCityObj = CITIES.find(
    (c) => c.name.toLowerCase() === localFilters.city.toLowerCase()
  );

  const localities = activeCityObj?.popularLocalities || [
    'Madhurawada',
    'Gajuwaka',
    'Rushikonda',
    'Gachibowli',
    'Hitec City',
    'Benz Circle',
    'Whitefield',
    'Baner'
  ];

  const handleApply = () => {
    onFilterChange(localFilters);
    if (onCloseMobile) onCloseMobile();
  };

  const handleReset = () => {
    onClearFilters();
    if (onCloseMobile) onCloseMobile();
  };

  const handlePropertyTypeChange = (nextType: string) => {
    const updated: FilterState = {
      ...localFilters,
      propertyType: nextType
    };
    setLocalFilters(updated);
    onFilterChange(updated);
  };

  const content = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E5EBE6]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#16864A]" />
          <h3 className="font-bold text-base text-[#202B24]">Filter Properties</h3>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear All</span>
        </button>
      </div>

      {/* Select City */}
      <div>
        <label
          htmlFor="filter-city-select"
          className="text-xs font-bold uppercase tracking-wider text-[#748078] mb-2 flex items-center gap-1.5"
        >
          <MapPin className="w-3.5 h-3.5 text-[#16864A]" /> City
        </label>
        <div className="relative">
          <select
            id="filter-city-select"
            value={localFilters.city}
            onChange={(e) => {
              const updated: FilterState = {
                ...localFilters,
                city: e.target.value,
                locality: ''
              };
              setLocalFilters(updated);
              onFilterChange(updated);
            }}
            className="w-full py-2.5 pl-3 pr-9 bg-white border border-[#E5EBE6] rounded-xl text-sm font-medium text-[#202B24] focus:outline-none focus:border-[#16864A] focus:ring-2 focus:ring-[#16864A]/15 appearance-none cursor-pointer transition-colors"
          >
            <option value="">All Cities</option>
            {ALL_FILTER_CITIES.map((cityName) => (
              <option key={cityName} value={cityName}>
                {cityName}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-[#748078] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Locality / Area */}
      <div>
        <label
          htmlFor="filter-locality-select"
          className="block text-xs font-bold uppercase tracking-wider text-[#748078] mb-2"
        >
          Locality / Neighborhood
        </label>
        <div className="relative">
          <select
            id="filter-locality-select"
            value={localFilters.locality}
            onChange={(e) => setLocalFilters((prev) => ({ ...prev, locality: e.target.value }))}
            className="w-full py-2.5 pl-3 pr-9 bg-white border border-[#E5EBE6] rounded-xl text-sm font-medium text-[#202B24] focus:outline-none focus:border-[#16864A] focus:ring-2 focus:ring-[#16864A]/15 appearance-none cursor-pointer transition-colors"
          >
            <option value="">All Localities</option>
            {localities.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-[#748078] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Property Type Dropdown */}
      <div>
        <label
          htmlFor="filter-property-type-select"
          className="text-xs font-bold uppercase tracking-wider text-[#748078] mb-2 flex items-center gap-1.5"
        >
          <Building className="w-3.5 h-3.5 text-[#16864A]" /> Property Type
        </label>
        <div className="relative">
          <select
            id="filter-property-type-select"
            value={localFilters.propertyType}
            onChange={(e) => handlePropertyTypeChange(e.target.value)}
            className={`w-full py-2.5 pl-3 pr-9 bg-white border rounded-xl text-sm font-medium focus:outline-none focus:border-[#16864A] focus:ring-2 focus:ring-[#16864A]/15 appearance-none cursor-pointer transition-colors ${
              localFilters.propertyType
                ? 'border-[#16864A] text-[#0B6638] font-semibold bg-emerald-50/40'
                : 'border-[#E5EBE6] text-[#202B24]'
            }`}
          >
            <option value="">All Property Types</option>
            {PROPERTY_TYPE_OPTIONS.map((option) => (
              <option key={option.slug} value={option.datasetValue}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-[#16864A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Bedrooms (BHK) */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-[#748078] mb-2 flex items-center gap-1.5">
          <Home className="w-3.5 h-3.5 text-[#16864A]" /> Bedrooms (BHK)
        </label>
        <div className="grid grid-cols-5 gap-1.5">
          {['', '1', '2', '3', '4+'].map((bhk) => (
            <button
              key={bhk}
              type="button"
              onClick={() => setLocalFilters((prev) => ({ ...prev, bedrooms: bhk }))}
              className={`py-2 text-xs font-bold rounded-lg border text-center transition-colors cursor-pointer ${
                localFilters.bedrooms === bhk
                  ? 'bg-[#16864A] border-[#16864A] text-white shadow-xs'
                  : 'bg-white border-[#E5EBE6] text-[#202B24] hover:border-[#16864A]'
              }`}
            >
              {bhk ? `${bhk} BHK` : 'Any'}
            </button>
          ))}
        </div>
      </div>

      {/* Budget Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold uppercase tracking-wider text-[#748078] flex items-center gap-1">
            <IndianRupee className="w-3.5 h-3.5 text-[#16864A]" /> Max Budget
          </label>
          <span className="text-xs font-bold text-[#16864A]">
            {localFilters.maxBudget >= 50000000
              ? 'Above ₹5 Cr'
              : localFilters.maxBudget >= 10000000
              ? `₹${(localFilters.maxBudget / 10000000).toFixed(2)} Cr`
              : `₹${(localFilters.maxBudget / 100000).toFixed(0)} Lac`}
          </span>
        </div>
        <input
          type="range"
          min="1000000"
          max="50000000"
          step="500000"
          value={localFilters.maxBudget}
          onChange={(e) =>
            setLocalFilters((prev) => ({ ...prev, maxBudget: Number(e.target.value) }))
          }
          className="w-full accent-[#16864A] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#748078] mt-1">
          <span>₹10 Lac</span>
          <span>₹1 Cr</span>
          <span>₹5 Cr+</span>
        </div>
      </div>

      {/* Minimum Area */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold uppercase tracking-wider text-[#748078]">
            Min Area (sq.ft.)
          </label>
          <span className="text-xs font-bold text-[#16864A]">
            {localFilters.minArea} sq.ft.
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="5000"
          step="250"
          value={localFilters.minArea}
          onChange={(e) =>
            setLocalFilters((prev) => ({ ...prev, minArea: Number(e.target.value) }))
          }
          className="w-full accent-[#16864A] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#748078] mt-1">
          <span>0</span>
          <span>2,500</span>
          <span>5,000+</span>
        </div>
      </div>

      {/* Property Status */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#748078] mb-2">
          Possession Status
        </label>
        <div className="grid grid-cols-2 gap-2">
          {['', 'Ready to Move', 'Under Construction', 'Resale'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setLocalFilters((prev) => ({ ...prev, status: st }))}
              className={`p-2 rounded-lg text-xs font-medium border text-center transition-colors cursor-pointer ${
                localFilters.status === st
                  ? 'border-[#16864A] bg-[#16864A]/10 text-[#16864A] font-bold'
                  : 'border-[#E5EBE6] bg-white text-[#202B24] hover:bg-[#F5F9F6]'
              }`}
            >
              {st || 'All Statuses'}
            </button>
          ))}
        </div>
      </div>

      {/* Apply Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleApply}
          className="w-full py-3 bg-[#16864A] hover:bg-[#0B6638] text-white font-bold text-sm rounded-xl shadow-md shadow-[#16864A]/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Filter className="w-4 h-4" />
          <span>Apply Filters ({totalResults} Results)</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar Layout */}
      <aside className="hidden lg:block w-72 shrink-0 bg-white p-5 rounded-2xl border border-[#E5EBE6] shadow-xs sticky top-24 self-start">
        {content}
      </aside>

      {/* Mobile Modal / Bottom Sheet */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg max-h-[90vh] rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5EBE6] mb-4">
              <h3 className="font-bold text-base text-[#202B24]">Filters</h3>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1 rounded-lg text-[#748078] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {content}
          </div>
        </div>
      )}
    </>
  );
};
