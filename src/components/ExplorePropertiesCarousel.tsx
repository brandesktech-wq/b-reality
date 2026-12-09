import React, { useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { PropertyCard } from './PropertyCard';
import { useProperty } from '../context/PropertyContext';

export const ExplorePropertiesCarousel: React.FC = () => {
  const { publicApprovedProperties } = useProperty();
  const trackRef = useRef<HTMLDivElement>(null);

  const approvedProperties = publicApprovedProperties;

  const scrollCarousel = useCallback((direction: 'prev' | 'next') => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.firstElementChild as HTMLElement | null;
    const gap = 20;
    const step = firstCard ? firstCard.offsetWidth + gap : 300;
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

  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Center-Aligned Heading (No Arrows Beside Heading) */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#202B24] tracking-tight">
            Explore Properties
          </h2>
          <p className="text-xs sm:text-sm text-[#748078] mt-2">
            Explore the latest properties listed by verified property owners and agents.
          </p>
        </div>

        {/* Horizontal Scroll-Snap Carousel Track */}
        <div
          ref={trackRef}
          className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar gap-5 pb-3 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {approvedProperties.map((property) => (
            <div
              key={property.id}
              className="shrink-0 snap-start w-[76vw] min-w-[260px] max-w-[310px] sm:w-[44%] sm:max-w-none md:w-[31%] lg:w-[calc((100%-80px)/4.18)]"
            >
              <PropertyCard property={property} viewMode="grid" />
            </div>
          ))}
        </div>

        {/* Horizontally Centered Navigation Arrows Below Carousel (All Screen Sizes) */}
        <div className="flex items-center justify-center gap-3 mt-7">
          <button
            type="button"
            onClick={() => scrollCarousel('prev')}
            aria-label="Previous property"
            className="w-11 h-11 rounded-full border border-[#E5EBE6] bg-white hover:bg-[#16864A] hover:text-white hover:border-[#16864A] text-[#202B24] flex items-center justify-center transition-all duration-200 shadow-xs active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollCarousel('next')}
            aria-label="Next property"
            className="w-11 h-11 rounded-full border border-[#E5EBE6] bg-white hover:bg-[#16864A] hover:text-white hover:border-[#16864A] text-[#202B24] flex items-center justify-center transition-all duration-200 shadow-xs active:scale-95 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Centered View All Properties CTA Below Carousel Controls */}
        <div className="mt-8 text-center">
          <Link
            to="/properties"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#16864A] hover:bg-[#0B6638] text-white font-bold text-sm shadow-md shadow-[#16864A]/25 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
          >
            <span>View All Properties</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};
