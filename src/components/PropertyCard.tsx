import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, ShieldCheck } from 'lucide-react';
import { Property } from '../types';
import { isEligibleVerifiedListing } from '../utils/propertyHelpers';

interface PropertyCardProps {
  property: Property;
  viewMode?: 'grid' | 'list';
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  viewMode = 'grid'
}) => {
  const isList = viewMode === 'list';
  const showVerifiedBadge = isEligibleVerifiedListing(property);

  return (
    <article
      className={`group bg-white rounded-2xl border overflow-hidden transition-all duration-300 hover:shadow-xl flex ${
        showVerifiedBadge
          ? 'border-[#16864A]/35 hover:border-[#16864A]'
          : 'border-[#E5EBE6] hover:border-[#16864A]/40'
      } ${isList ? 'flex-col sm:flex-row' : 'flex-col h-full'}`}
    >
      {/* 1. Property Image */}
      <div
        className={`relative overflow-hidden bg-slate-100 ${
          isList ? 'w-full sm:w-72 md:w-80 h-48 sm:h-auto shrink-0' : 'w-full h-48 sm:h-52 shrink-0'
        }`}
      >
        <Link to={`/property/${property.slug}`} className="block w-full h-full">
          <img
            src={property.images[0] || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80'}
            alt={property.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>
        {/* Verified Tick Badge — ONLY shown for approved, verified active Paid listings */}
        {showVerifiedBadge && (
          <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 bg-[#0B6638] text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
            <span>Verified</span>
          </div>
        )}
        {/* Subtle Price Tag overlay on image */}
        <div className="absolute bottom-2.5 left-2.5 bg-black/70 backdrop-blur-xs text-white text-xs font-bold px-2.5 py-1 rounded-md">
          {property.priceDisplay}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* 2. Property Title – Maximum 2 lines with proper truncation */}
          <h3 className="font-bold text-sm sm:text-base text-[#202B24] group-hover:text-[#16864A] transition-colors line-clamp-2 min-h-[2.5rem] leading-snug mb-2">
            <Link to={`/property/${property.slug}`}>
              {property.title}
            </Link>
          </h3>

          {/* Location indicator */}
          <p className="flex items-center gap-1 text-[11px] text-[#748078] mb-3 truncate">
            <MapPin className="w-3 h-3 text-[#16864A] shrink-0" />
            <span className="truncate">{property.locality}, {property.city}</span>
          </p>
        </div>

        {/* 3. Vendor Information & 4. View Details Button (No description, no empty gap) */}
        <div className="pt-3 border-t border-[#E5EBE6] space-y-3">
          {/* Vendor Information: Profile Picture & Listed by Name */}
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={property.vendor.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80'}
              alt={property.vendor.name}
              className="w-7 h-7 rounded-full object-cover border border-[#16864A]/30 shrink-0"
            />
            <div className="text-xs text-[#202B24] truncate">
              <span className="text-[#748078]">Listed by: </span>
              <span className="font-semibold text-[#202B24] truncate">{property.vendor.name}</span>
            </div>
          </div>

          {/* 4. View Details Button */}
          <Link
            to={`/property/${property.slug}`}
            className="w-full py-2.5 px-4 rounded-xl bg-[#16864A] hover:bg-[#0B6638] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-2xs hover:shadow-md active:scale-98"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
