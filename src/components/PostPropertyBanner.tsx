import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

// Exactly 2 replaceable promotional banner PNG images — compact centered layout, zero internal whitespace
const BANNER_SLIDES = [
  {
    id: 1,
    image: assetUrl('/assets/post-property-banner-1.png'),
    alt: 'Post your property on B Reality - Promotional Banner 1'
  },
  {
    id: 2,
    image: assetUrl('/assets/post-property-banner-2.png'),
    alt: 'List plots, villas and homes on B Reality - Promotional Banner 2'
  }
];

export const PostPropertyBanner: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % BANNER_SLIDES.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (delta < -40) handleNext();
    else if (delta > 40) handlePrev();
    touchStartX.current = null;
    setIsPaused(false);
  };

  return (
    <section
      className="py-8 sm:py-10 bg-white overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Aligned Within Centered Main Content Container — Full-Width Wide Banner With Preserved Aspect Ratio */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="relative w-full rounded-2xl overflow-hidden shadow-md border border-[#E5EBE6] bg-[#0B6638]"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Horizontal Sliding Track */}
          <div
            className="flex w-full transition-transform duration-700 ease-out"
            style={{ transform: `translate3d(-${currentSlide * 100}%, 0, 0)` }}
          >
            {BANNER_SLIDES.map((slide) => (
              <div key={slide.id} className="w-full shrink-0">
                <img
                  src={slide.image}
                  alt={slide.alt}
                  loading="lazy"
                  className="w-full h-auto block select-none"
                />
              </div>
            ))}
          </div>

          {/* Previous / Next Navigation Arrows */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous promotional banner"
            className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/45 hover:bg-[#16864A] text-white flex items-center justify-center backdrop-blur-xs transition-colors shadow-md cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next promotional banner"
            className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/45 hover:bg-[#16864A] text-white flex items-center justify-center backdrop-blur-xs transition-colors shadow-md cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Pagination Dots */}
        <div className="mt-3.5 flex items-center justify-center gap-2">
          {BANNER_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              aria-label={`View banner ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                idx === currentSlide
                  ? 'w-7 bg-[#16864A]'
                  : 'w-2 bg-[#CBD5E1] hover:bg-[#748078]'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
