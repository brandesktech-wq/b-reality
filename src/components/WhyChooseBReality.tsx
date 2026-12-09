import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ShieldCheck,
  Building2,
  Search,
  Users,
  Send,
  FileCheck2,
  MapPin,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface Feature {
  id: number;
  icon: React.ElementType;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    id: 1,
    icon: ShieldCheck,
    title: 'Verified Property Listings',
    description: 'Explore properties reviewed for listing authenticity.'
  },
  {
    id: 2,
    icon: Building2,
    title: 'Wide Property Choices',
    description: 'Find plots, apartments, villas and commercial properties.'
  },
  {
    id: 3,
    icon: Search,
    title: 'Easy Property Search',
    description: 'Discover suitable properties using convenient filters.'
  },
  {
    id: 4,
    icon: Users,
    title: 'Direct Vendor Connection',
    description: 'Connect with property owners and agents.'
  },
  {
    id: 5,
    icon: Send,
    title: 'Easy Enquiry Process',
    description: 'Send property enquiries with just a few details.'
  },
  {
    id: 6,
    icon: FileCheck2,
    title: 'Trusted Property Information',
    description: 'View clear property details and listing information.'
  },
  {
    id: 7,
    icon: MapPin,
    title: 'Multiple Location Options',
    description: 'Explore properties across different cities and localities.'
  },
  {
    id: 8,
    icon: Sparkles,
    title: 'User-Friendly Experience',
    description: 'Enjoy a smooth and convenient property browsing experience.'
  }
];

const TOTAL = FEATURES.length; // 8
// Triple the array so indices [TOTAL .. 2*TOTAL - 1] form the seamless center loop band
const LOOP_ITEMS = [...FEATURES, ...FEATURES, ...FEATURES];
const GAP_PX = 20;

export const WhyChooseBReality: React.FC = () => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [cardWidth, setCardWidth] = useState(290);
  const [currentIndex, setCurrentIndex] = useState(TOTAL);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  // Touch swipe state
  const touchStartX = useRef<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);

  // Responsive card width calculation so desktop shows 4 cards, tablet ~2.35, mobile ~1.3 (peek of next card)
  const updateMeasurements = useCallback(() => {
    if (!viewportRef.current) return;
    const width = viewportRef.current.clientWidth;
    let visible = 4;
    if (width < 640) {
      visible = 1.32;
    } else if (width < 1024) {
      visible = 2.35;
    } else {
      visible = 4;
    }
    const calculated = (width - GAP_PX * (visible - 1)) / visible;
    setCardWidth(Math.max(210, calculated));
  }, []);

  useEffect(() => {
    updateMeasurements();
    const observer = new ResizeObserver(updateMeasurements);
    if (viewportRef.current) {
      observer.observe(viewportRef.current);
    }
    return () => observer.disconnect();
  }, [updateMeasurements]);

  const stepNext = useCallback(() => {
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev >= TOTAL * 3 - 5 ? TOTAL + (prev % TOTAL) : prev + 1));
  }, []);

  const stepPrev = useCallback(() => {
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev <= 1 ? TOTAL + ((prev % TOTAL) + TOTAL) % TOTAL : prev - 1));
  }, []);

  // Continuous automatic horizontal scrolling
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      stepNext();
    }, 3000);
    return () => clearInterval(timer);
  }, [isPaused, stepNext]);

  // Silent wrap-around reset after transition completes (true infinite loop, zero jump)
  const handleTransitionEnd = () => {
    if (currentIndex >= TOTAL * 2 || currentIndex < TOTAL) {
      setIsTransitioning(false);
      setCurrentIndex((prev) => TOTAL + (((prev % TOTAL) + TOTAL) % TOTAL));
    }
  };

  // Re-enable transitions cleanly on the next animation frame after a silent reset
  useEffect(() => {
    if (!isTransitioning) {
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsTransitioning(true);
        });
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [isTransitioning]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    setIsTransitioning(false);
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.touches[0].clientX - touchStartX.current;
    setDragOffset(delta);
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null) return;
    const threshold = 48;
    setIsTransitioning(true);
    if (dragOffset < -threshold) {
      setCurrentIndex((prev) => prev + 1);
    } else if (dragOffset > threshold) {
      setCurrentIndex((prev) => prev - 1);
    }
    setDragOffset(0);
    touchStartX.current = null;
    setIsPaused(false);
  };

  const translateX = -(currentIndex * (cardWidth + GAP_PX)) + dragOffset;

  return (
    <section
      className="py-16 sm:py-20 bg-[#F5F9F6] border-y border-[#E5EBE6] overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Center-Aligned Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#202B24] tracking-tight">
            Why Choose B Reality
          </h2>
          <p className="text-xs sm:text-sm text-[#748078] mt-2">
            Engineered with buyer protection, direct owner communication, and verified property records.
          </p>
        </div>

        {/* Continuous Infinite-Loop Carousel Viewport */}
        <div
          ref={viewportRef}
          className="relative overflow-hidden py-2"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div
            onTransitionEnd={handleTransitionEnd}
            style={{
              transform: `translate3d(${translateX}px, 0, 0)`,
              gap: `${GAP_PX}px`,
              transition: isTransitioning
                ? 'transform 550ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'none'
            }}
            className="flex will-change-transform"
          >
            {LOOP_ITEMS.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={`${feature.id}-${idx}`}
                  style={{ width: `${cardWidth}px` }}
                  className="shrink-0 bg-white p-6 rounded-2xl border border-[#E5EBE6] hover:border-[#16864A]/50 hover:shadow-md transition-all duration-200 flex flex-col justify-between group select-none"
                >
                  <div>
                    <div className="w-[72px] h-[72px] sm:w-[88px] sm:h-[88px] rounded-full bg-emerald-50 text-[#16864A] flex items-center justify-center mb-5 group-hover:bg-[#16864A] group-hover:text-white transition-colors duration-200">
                      <Icon className="w-10 h-10 sm:w-12 sm:h-12 stroke-[1.75]" />
                    </div>
                    <h3 className="font-bold text-base text-[#202B24] mb-2 group-hover:text-[#16864A] transition-colors leading-snug">
                      {feature.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#748078] leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Horizontally Centered Navigation Arrows Below Cards */}
        <div className="flex items-center justify-center gap-3 mt-8">
          <button
            type="button"
            onClick={stepPrev}
            aria-label="Previous feature"
            className="w-11 h-11 rounded-full border border-[#E5EBE6] bg-white hover:bg-[#16864A] hover:text-white hover:border-[#16864A] text-[#202B24] flex items-center justify-center transition-all duration-200 shadow-xs active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={stepNext}
            aria-label="Next feature"
            className="w-11 h-11 rounded-full border border-[#E5EBE6] bg-white hover:bg-[#16864A] hover:text-white hover:border-[#16864A] text-[#202B24] flex items-center justify-center transition-all duration-200 shadow-xs active:scale-95 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
