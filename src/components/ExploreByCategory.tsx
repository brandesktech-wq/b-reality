import React, { useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useProperty } from '../context/PropertyContext';
import flatsImg from '../assets/images/category_flats_apartments_1796814194160.jpg';
import housesImg from '../assets/images/category_independent_houses_1796814195174.jpg';
import plotsImg from '../assets/images/category_residential_plots_1796814196197.jpg';
import villasImg from '../assets/images/category_luxury_villas_1796814197336.jpg';
import commercialImg from '../assets/images/category_commercial_spaces_1796814197417.jpg';
import sandalWoodImg from '../assets/images/category_sandal_wood_1796815711960.jpg';

export interface PropertyCategoryItem {
  id: string;
  label: string;
  filterType: string;
  image: string;
  alt: string;
}

// Configurable 6 categories mapped to dataset property types
export const PROPERTY_CATEGORIES: PropertyCategoryItem[] = [
  {
    id: 'flats',
    label: 'Flats',
    filterType: 'Apartment',
    image: flatsImg,
    alt: 'Premium residential apartment building'
  },
  {
    id: 'houses',
    label: 'Houses',
    filterType: 'Independent House',
    image: housesImg,
    alt: 'Modern independent house'
  },
  {
    id: 'plots',
    label: 'Plots',
    filterType: 'Residential Plot',
    image: plotsImg,
    alt: 'Residential open land layout'
  },
  {
    id: 'villas',
    label: 'Villas',
    filterType: 'Villa',
    image: villasImg,
    alt: 'Luxury gated community villa'
  },
  {
    id: 'commercial',
    label: 'Commercial',
    filterType: 'Commercial Property',
    image: commercialImg,
    alt: 'Modern commercial building and office space'
  },
  {
    id: 'sandal-wood',
    label: 'Sandal Wood',
    filterType: 'Agricultural Land',
    image: sandalWoodImg,
    alt: 'Gated sandalwood farmland plantation estate'
  }
];

interface ExploreByCategoryProps {
  categories?: PropertyCategoryItem[];
}

export const ExploreByCategory: React.FC<ExploreByCategoryProps> = ({
  categories = PROPERTY_CATEGORIES
}) => {
  const navigate = useNavigate();
  const { setSelectedCity } = useProperty();
  const trackRef = useRef<HTMLDivElement>(null);

  const handleCategoryClick = (filterType: string) => {
    setSelectedCity('');
    navigate(`/properties?type=${encodeURIComponent(filterType)}`);
  };

  const scrollCarousel = useCallback((direction: 'prev' | 'next') => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.firstElementChild as HTMLElement | null;
    const gap = 20;
    const step = firstCard ? firstCard.offsetWidth + gap : 280;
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
    <section className="py-16 sm:py-20 bg-white border-t border-[#E5EBE6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Center-Aligned Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#202B24] tracking-tight">
            Explore by Category
          </h2>
          <p className="text-xs sm:text-sm text-[#748078] mt-2">
            Browse verified residential, commercial, and farmland listings across your preferred category.
          </p>
        </div>

        {/* Horizontal Scroll-Snap Carousel matching Explore Properties (Desktop: ~4.5 cards, Mobile: ~1.3 cards) */}
        <div
          ref={trackRef}
          className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar gap-5 pb-3 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => handleCategoryClick(category.filterType)}
              className="group shrink-0 snap-start w-[76vw] min-w-[240px] max-w-[300px] sm:w-[44%] sm:max-w-none md:w-[31%] lg:w-[calc((100%-80px)/4.45)] flex flex-col items-center text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#16864A] rounded-2xl"
            >
              <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#F5F9F6] border border-[#E5EBE6] group-hover:border-[#16864A]/40 shadow-xs group-hover:shadow-md transition-all duration-300">
                <img
                  src={category.image}
                  alt={category.alt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 select-none block"
                />
              </div>
              <span className="mt-3 text-base font-bold text-[#202B24] group-hover:text-[#16864A] transition-colors duration-200 whitespace-nowrap">
                {category.label}
              </span>
            </button>
          ))}
        </div>

        {/* Horizontally Centered Navigation Arrows Below Carousel */}
        <div className="flex items-center justify-center gap-3 mt-7">
          <button
            type="button"
            onClick={() => scrollCarousel('prev')}
            aria-label="Previous category"
            className="w-11 h-11 rounded-full border border-[#E5EBE6] bg-white hover:bg-[#16864A] hover:text-white hover:border-[#16864A] text-[#202B24] flex items-center justify-center transition-all duration-200 shadow-xs active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollCarousel('next')}
            aria-label="Next category"
            className="w-11 h-11 rounded-full border border-[#E5EBE6] bg-white hover:bg-[#16864A] hover:text-white hover:border-[#16864A] text-[#202B24] flex items-center justify-center transition-all duration-200 shadow-xs active:scale-95 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
