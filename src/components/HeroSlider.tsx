import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  MapPin,
  Building2,
  ChevronDown
} from 'lucide-react';
import { motion } from 'motion/react';
import { CITIES } from '../data/cities';
import { useProperty } from '../context/PropertyContext';
import heroCityImg from '../assets/images/hero_telugu_city_1795699967841.jpg';
import heroVillaImg from '../assets/images/hero_telugu_villa_1795699968881.jpg';
import { assetUrl } from '../utils/assetUrl';

const HERO_SLIDES = [
  {
    id: 1,
    image: heroCityImg,
    alt: 'Luxury high-rise residential skyline in Hyderabad Financial District'
  },
  {
    id: 2,
    image: heroVillaImg,
    alt: 'Gated luxury villas along the coast of Visakhapatnam'
  },
  {
    id: 3,
    image: assetUrl('/assets/download-app-banner.webp'),
    alt: 'Contemporary modern independent residence with landscaped garden'
  }
];

const PROPERTY_TYPE_OPTIONS = [
  'Residential Plot',
  'Apartment',
  'Independent House',
  'Villa',
  'Commercial Property',
  'Agricultural Land'
];

export const HeroSlider: React.FC = () => {
  const navigate = useNavigate();
  const { selectedCity, setSelectedCity } = useProperty();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [filterCity, setFilterCity] = useState(selectedCity || '');
  const [filterType, setFilterType] = useState('');
  const [filterKeyword, setFilterKeyword] = useState('');

  useEffect(() => {
    if (selectedCity && selectedCity !== 'All Cities') {
      setFilterCity(selectedCity);
    }
  }, [selectedCity]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (filterCity && filterCity !== 'All Cities') {
      setSelectedCity(filterCity);
    }

    const params = new URLSearchParams();
    if (filterCity && filterCity !== 'All Cities') params.set('city', filterCity);
    if (filterType && filterType !== 'Choose Property Type') params.set('type', filterType);
    if (filterKeyword.trim()) params.set('keyword', filterKeyword.trim());

    navigate(`/properties?${params.toString()}`);
  };

  return (
    <section className="relative w-full min-h-[540px] sm:min-h-[580px] lg:min-h-[620px] flex items-center justify-center overflow-hidden bg-[#101510]">
      {/* Background Image Slider */}
      {HERO_SLIDES.map((slide, index) => {
        const isActive = index === currentSlide;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.image}
              alt={slide.alt}
              referrerPolicy="no-referrer"
              loading={index === 0 ? 'eager' : 'lazy'}
              className={`w-full h-full object-cover select-none transition-transform duration-[6000ms] ease-out ${
                isActive ? 'scale-105' : 'scale-100'
              }`}
            />
          </div>
        );
      })}

      {/* Dark Scrim Overlay for Crisp Readability */}
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/70 via-black/55 to-black/75 pointer-events-none" />

      {/* Hero Foreground: ONLY Main Heading + Property Search Filter */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 flex flex-col items-center">
        {/* 1. Main Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="text-center text-white font-extrabold tracking-tight leading-[1.15] text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] max-w-4xl mb-8 sm:mb-10 drop-shadow-sm [text-wrap:balance]"
        >
          Largest Real Estate Platform from{' '}
          <span className="text-[#22C55E]">Telugu States</span>
        </motion.h1>

        {/* 2. Property Search Filter (80% width on desktop, full width on mobile) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="w-full lg:w-[80%] max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl shadow-black/30 p-3 sm:p-4 md:p-5"
        >
          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center"
          >
            {/* Field 1: City */}
            <div className="relative lg:col-span-3">
              <MapPin className="w-4 h-4 text-[#16864A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="City"
                value={filterCity}
                onChange={(e) => setFilterCity(e.target.value)}
                className="w-full h-12 pl-10 pr-9 bg-[#F5F9F6] hover:bg-white border border-[#E5EBE6] rounded-xl text-sm font-semibold text-[#202B24] focus:outline-none focus:border-[#16864A] focus:bg-white transition-colors appearance-none cursor-pointer"
              >
                <option value="">City</option>
                <option value="All Cities">All Cities</option>
                {CITIES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#748078] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Field 2: Choose Property Type */}
            <div className="relative lg:col-span-3">
              <Building2 className="w-4 h-4 text-[#16864A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="Choose Property Type"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full h-12 pl-10 pr-9 bg-[#F5F9F6] hover:bg-white border border-[#E5EBE6] rounded-xl text-sm font-semibold text-[#202B24] focus:outline-none focus:border-[#16864A] focus:bg-white transition-colors appearance-none cursor-pointer"
              >
                <option value="">Choose Property Type</option>
                {PROPERTY_TYPE_OPTIONS.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#748078] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Field 3: Keyword */}
            <div className="relative lg:col-span-4">
              <Search className="w-4 h-4 text-[#748078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Keyword"
                value={filterKeyword}
                onChange={(e) => setFilterKeyword(e.target.value)}
                placeholder="Keyword"
                className="w-full h-12 pl-10 pr-4 bg-[#F5F9F6] hover:bg-white border border-[#E5EBE6] rounded-xl text-sm font-medium text-[#202B24] placeholder-[#748078] focus:outline-none focus:border-[#16864A] focus:bg-white transition-colors"
              />
            </div>

            {/* Field 4: Search */}
            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full h-12 px-5 bg-[#16864A] hover:bg-[#0B6638] text-white font-bold text-sm rounded-xl shadow-md shadow-[#16864A]/25 transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>

      {/* Previous & Next Slide Arrows */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous slide"
        className="hidden sm:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/40 hover:bg-[#16864A] text-white items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={handleNext}
        aria-label="Next slide"
        className="hidden sm:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/40 hover:bg-[#16864A] text-white items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Slide Pagination Dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {HERO_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
              idx === currentSlide
                ? 'w-7 bg-[#22C55E]'
                : 'w-2 bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </section>
  );
};
