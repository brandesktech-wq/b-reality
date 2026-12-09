import React, { useRef, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Property } from '../types';
import { PropertyCard } from './PropertyCard';
import { isEligibleVerifiedListing } from '../utils/propertyHelpers';

interface SimilarPropertiesCarouselProps {
  currentProperty: Property;
  allProperties: Property[];
}

export const SimilarPropertiesCarousel: React.FC<SimilarPropertiesCarouselProps> = ({
  currentProperty,
  allProperties
}) => {
  const trackRef = useRef<HTMLDivElement>(null);

  // Rank approved properties excluding current property by category, city, and price proximity
  const similarProperties = useMemo(() => {
    const candidates = allProperties.filter(
      (p) => p.id !== currentProperty.id && p.approvalStatus === 'Approved'
    );

    const scored = candidates.map((candidate) => {
      let score = 0;
      if (candidate.propertyType === currentProperty.propertyType) score += 40;
      if (candidate.city.toLowerCase() === currentProperty.city.toLowerCase()) score += 35;

      if (currentProperty.price > 0 && candidate.price > 0) {
        const diffRatio =
          Math.abs(candidate.price - currentProperty.price) / currentProperty.price;
        if (diffRatio <= 0.35) score += 25;
        else if (diffRatio <= 0.65) score += 12;
      }

      if (isEligibleVerifiedListing(candidate)) score += 10;

      return { property: candidate, score };
    });

    // Prefer genuinely related properties (score > 0), fallback to top approved if few matches
    const matched = scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.property);

    if (matched.length >= 4) {
      return matched.slice(0, 10);
    }

    const fallback = scored
      .sort((a, b) => b.score - a.score)
      .map((item) => item.property);
    return fallback.slice(0, 10);
  }, [allProperties, currentProperty]);

  const scrollCarousel = useCallback((direction: 'prev' | 'next') => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.firstElementChild as HTMLElement | null;
    const gap = 20;
    const step = firstCard ? firstCard.offsetWidth + gap : 320;
    const maxScrollLeft = track.scrollWidth - track.clientWidth;

    if (direction === 'next') {
      if (track.scrollLeft >= maxScrollLeft - 8) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: step, behavior: 'smooth' });
      }
    } else {
      if (track.scrollLeft <= 8) {
        track.scrollTo({ left: maxScrollLeft, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: -step, behavior: 'smooth' });
      }
    }
  }, []);

  if (similarProperties.length === 0) return null;

  return (
    <section
      aria-label="Similar Properties"
      className="mt-14 pt-12 border-t border-[#E5EBE6]"
    >
      {/* Section Heading (No Navigation Arrows Beside Heading) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#202B24] tracking-tight">
            Similar Properties
          </h2>
          <p className="text-xs sm:text-sm text-[#748078] mt-1">
            Relevant listings matching this category, location, and budget range.
          </p>
        </div>
        <Link
          to={`/properties?city=${encodeURIComponent(currentProperty.city)}`}
          className="text-xs sm:text-sm font-bold text-[#16864A] hover:text-[#0B6638] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <span>View More in {currentProperty.city}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Horizontal Scroll-Snap Carousel Track */}
      {/* Desktop: ~3 full cards + partial 4th card; Mobile: ~1.2–1.5 cards with next card visible */}
      <div
        ref={trackRef}
        className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar gap-5 pb-3 -mx-4 px-4 sm:mx-0 sm:px-0"
      >
        {similarProperties.map((item) => (
          <div
            key={item.id}
            className="shrink-0 snap-start w-[76vw] min-w-[260px] max-w-[310px] sm:w-[45%] sm:max-w-none md:w-[37%] lg:w-[calc((100%-60px)/3.35)]"
          >
            <PropertyCard property={item} viewMode="grid" />
          </div>
        ))}
      </div>

      {/* Centered Previous and Next Navigation Buttons Below Carousel */}
      <div className="flex items-center justify-center gap-3 mt-7">
        <button
          type="button"
          onClick={() => scrollCarousel('prev')}
          aria-label="Previous similar property"
          className="w-11 h-11 rounded-full border border-[#E5EBE6] bg-white hover:bg-[#16864A] hover:text-white hover:border-[#16864A] text-[#202B24] flex items-center justify-center transition-all duration-200 shadow-xs active:scale-95 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollCarousel('next')}
          aria-label="Next similar property"
          className="w-11 h-11 rounded-full border border-[#E5EBE6] bg-white hover:bg-[#16864A] hover:text-white hover:border-[#16864A] text-[#202B24] flex items-center justify-center transition-all duration-200 shadow-xs active:scale-95 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
};
