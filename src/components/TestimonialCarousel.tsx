import React, { useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Star, Quote, CheckCircle2 } from 'lucide-react';
import { TESTIMONIALS } from '../data/testimonials';

export const TestimonialCarousel: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollCarousel = useCallback((direction: 'prev' | 'next') => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.firstElementChild as HTMLElement | null;
    const gap = 20;
    const step = firstCard ? firstCard.offsetWidth + gap : 340;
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
    <section className="py-16 sm:py-20 bg-[#F5F9F6] border-y border-[#E5EBE6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Center-Aligned Heading (No Arrows Beside Heading) */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#202B24] tracking-tight">
            What Our Clients Say
          </h2>
          <p className="text-xs sm:text-sm text-[#748078] mt-2">
            Hear directly from verified property buyers, investors, and vendors who achieved their dream deals with complete confidence.
          </p>
        </div>

        {/* Horizontal Scroll-Snap Carousel (Desktop: ~3.5 cards, Mobile: ~1.3 cards) */}
        <div
          ref={trackRef}
          className="flex items-stretch overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar gap-5 pb-3 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {TESTIMONIALS.map((t) => (
            <article
              key={t.id}
              className="shrink-0 snap-start w-[78vw] min-w-[265px] max-w-[320px] sm:w-[46%] sm:max-w-none lg:w-[calc((100%-60px)/3.45)] bg-white rounded-2xl p-6 sm:p-7 border border-[#E5EBE6] hover:border-[#16864A]/40 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Rating stars & quote icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < t.rating ? 'fill-amber-400 stroke-amber-400' : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <Quote className="w-7 h-7 text-[#16864A]/20 shrink-0" />
                </div>

                {/* Review text */}
                <p className="text-sm text-[#202B24] leading-relaxed italic mb-6">
                  “{t.content}”
                </p>
              </div>

              {/* Customer Info */}
              <div className="pt-4 border-t border-[#E5EBE6] flex items-center gap-3">
                <img
                  src={t.avatar}
                  alt={t.name}
                  loading="lazy"
                  className="w-12 h-12 rounded-full object-cover border-2 border-[#16864A]/30 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-bold text-sm text-[#202B24] truncate">{t.name}</h4>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#16864A] shrink-0" />
                  </div>
                  <p className="text-xs text-[#748078] truncate">
                    {t.role} · {t.location}
                  </p>
                  {t.propertyPurchased && (
                    <span className="inline-block text-[11px] font-semibold text-[#16864A] mt-0.5 truncate max-w-[220px]">
                      {t.propertyPurchased}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Horizontally Centered Navigation Arrows Below Testimonial Cards */}
        <div className="flex items-center justify-center gap-3 mt-7">
          <button
            type="button"
            onClick={() => scrollCarousel('prev')}
            aria-label="Previous testimonial"
            className="w-11 h-11 rounded-full border border-[#E5EBE6] bg-white hover:bg-[#16864A] hover:text-white hover:border-[#16864A] text-[#202B24] flex items-center justify-center transition-all duration-200 shadow-xs active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollCarousel('next')}
            aria-label="Next testimonial"
            className="w-11 h-11 rounded-full border border-[#E5EBE6] bg-white hover:bg-[#16864A] hover:text-white hover:border-[#16864A] text-[#202B24] flex items-center justify-center transition-all duration-200 shadow-xs active:scale-95 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
