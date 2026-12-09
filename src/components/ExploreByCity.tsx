import React, { useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useProperty } from '../context/PropertyContext';

export interface ExploreCityItem {
  id: string;
  label: string;
  filterCity: string;
}

// Configurable 19 city display labels and dataset filter mappings
export const EXPLORE_CITIES: ExploreCityItem[] = [
  { id: 'vizag', label: 'Vizag', filterCity: 'Visakhapatnam' },
  { id: 'hyderabad', label: 'Hyderabad', filterCity: 'Hyderabad' },
  { id: 'visakhapatnam', label: 'Visakhapatnam', filterCity: 'Visakhapatnam' },
  { id: 'vijayawada', label: 'Vijayawada', filterCity: 'Vijayawada' },
  { id: 'vizianagaram', label: 'Vizianagaram', filterCity: 'Vizianagaram' },
  { id: 'guntur', label: 'Guntur', filterCity: 'Guntur' },
  { id: 'tirupati', label: 'Tirupati', filterCity: 'Tirupati' },
  { id: 'srikakulam', label: 'Srikakulam', filterCity: 'Srikakulam' },
  { id: 'nalgonda', label: 'Nalgonda', filterCity: 'Nalgonda' },
  { id: 'kakinada', label: 'Kakinada', filterCity: 'Kakinada' },
  { id: 'rajahmundry', label: 'Rajahmundry', filterCity: 'Rajahmundry' },
  { id: 'eluru', label: 'Eluru', filterCity: 'Eluru' },
  { id: 'ongole', label: 'Ongole', filterCity: 'Ongole' },
  { id: 'nellore', label: 'Nellore', filterCity: 'Nellore' },
  { id: 'kurnool', label: 'Kurnool', filterCity: 'Kurnool' },
  { id: 'anantapur', label: 'Anantapur', filterCity: 'Anantapur' },
  { id: 'kadapa', label: 'Kadapa', filterCity: 'Kadapa' },
  { id: 'warangal', label: 'Warangal', filterCity: 'Warangal' },
  { id: 'karimnagar', label: 'Karimnagar', filterCity: 'Karimnagar' }
];

interface ExploreByCityProps {
  cities?: ExploreCityItem[];
}

export const ExploreByCity: React.FC<ExploreByCityProps> = ({
  cities = EXPLORE_CITIES
}) => {
  const navigate = useNavigate();
  const { setSelectedCity } = useProperty();
  const listRef = useRef<HTMLDivElement>(null);

  const handleCityClick = (filterCity: string) => {
    setSelectedCity(filterCity);
    navigate(`/properties?city=${encodeURIComponent(filterCity)}`);
  };

  const scrollCities = useCallback((direction: 'prev' | 'next') => {
    const container = listRef.current;
    if (!container) return;

    const maxScrollTop = container.scrollHeight - container.clientHeight;
    if (maxScrollTop <= 0) return;

    const step = Math.max(120, Math.round(container.clientHeight * 0.75));

    if (direction === 'next') {
      if (container.scrollTop >= maxScrollTop - 6) {
        container.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        container.scrollBy({ top: step, behavior: 'smooth' });
      }
    } else {
      if (container.scrollTop <= 6) {
        container.scrollTo({ top: maxScrollTop, behavior: 'smooth' });
      } else {
        container.scrollBy({ top: -step, behavior: 'smooth' });
      }
    }
  }, []);

  return (
    <section className="py-12 sm:py-16 bg-[#F5F9F6] border-y border-[#E5EBE6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Center-Aligned Heading */}
        <div className="text-center max-w-2xl mx-auto mb-9 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#202B24] tracking-tight">
            Explore by City
          </h2>
          <p className="text-xs sm:text-sm text-[#748078] mt-2">
            Discover verified properties across prominent cities in Andhra Pradesh and Telangana.
          </p>
        </div>

        {/* Controlled-Height Scrollable 3-Column Text List (No Boxes, No Borders, No Icons) */}
        <div
          ref={listRef}
          className="max-w-4xl mx-auto max-h-[210px] sm:max-h-[220px] overflow-y-auto scroll-smooth px-2"
        >
          <ul className="grid grid-cols-1 min-[380px]:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-2.5 sm:gap-y-3 text-center">
            {cities.map((city) => (
              <li key={city.id}>
                <button
                  type="button"
                  onClick={() => handleCityClick(city.filterCity)}
                  className="inline-block py-1.5 px-2 text-base sm:text-[17px] font-semibold text-[#0B6638] hover:text-[#16864A] hover:underline underline-offset-4 decoration-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#16864A] rounded-sm"
                >
                  {city.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Centered Previous / Next Scroll Controls Below City List */}
        <div className="flex items-center justify-center gap-3 mt-7">
          <button
            type="button"
            onClick={() => scrollCities('prev')}
            aria-label="Scroll to previous cities"
            className="w-11 h-11 rounded-full border border-[#E5EBE6] bg-white hover:bg-[#16864A] hover:text-white hover:border-[#16864A] text-[#202B24] flex items-center justify-center transition-all duration-200 shadow-xs active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollCities('next')}
            aria-label="Scroll to next cities"
            className="w-11 h-11 rounded-full border border-[#E5EBE6] bg-white hover:bg-[#16864A] hover:text-white hover:border-[#16864A] text-[#202B24] flex items-center justify-center transition-all duration-200 shadow-xs active:scale-95 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
