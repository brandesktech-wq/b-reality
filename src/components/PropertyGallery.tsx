import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Camera,
  Share2,
  Check
} from 'lucide-react';

interface PropertyGalleryProps {
  images: string[];
  title: string;
  variant?: 'light' | 'dark';
}

export const PropertyGallery: React.FC<PropertyGalleryProps> = ({
  images,
  title,
  variant = 'light'
}) => {
  const isDark = variant === 'dark';
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fallback if no images
  const safeImages =
    images.length > 0
      ? images
      : ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80'];

  // Reset active slide when switching properties
  useEffect(() => {
    setActiveIndex(0);
    setIsFullscreen(false);
  }, [title, images]);

  // Keyboard navigation in fullscreen lightbox
  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
      else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % safeImages.length);
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, safeImages.length]);

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % safeImages.length);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className={`space-y-3.5 w-full min-w-0 ${isDark ? 'h-full flex flex-col justify-between' : ''}`}>
      {/* Main Large Image with Clean 16:10 Landscape Aspect Ratio */}
      <div
        className={`relative w-full aspect-[16/10] ${
          isDark
            ? 'lg:flex-1 lg:aspect-auto lg:min-h-[380px] rounded-xl overflow-hidden bg-[#051B10] border border-white/12'
            : 'rounded-2xl overflow-hidden bg-[#101510] border border-[#E5EBE6] shadow-xs'
        } group cursor-pointer`}
      >
        {safeImages.map((img, idx) => (
          <img
            key={`${img}-${idx}`}
            src={img}
            alt={`${title} - view ${idx + 1}`}
            loading={idx === 0 ? 'eager' : 'lazy'}
            onClick={() => setIsFullscreen(true)}
            className={`absolute inset-0 w-full h-full object-cover select-none transition-opacity duration-500 ease-out ${
              idx === activeIndex
                ? 'opacity-100 z-0'
                : 'opacity-0 pointer-events-none z-0'
            }`}
          />
        ))}

        {/* Counter Indicator */}
        <div className="absolute top-3.5 left-3.5 bg-black/70 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 z-10 tabular-nums">
          <Camera className="w-3.5 h-3.5" />
          <span>
            {activeIndex + 1} / {safeImages.length}
          </span>
        </div>

        {/* Action buttons (Share & Fullscreen) */}
        <div className="absolute top-3.5 right-3.5 flex items-center gap-2 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleShare();
            }}
            className="p-2 rounded-lg bg-black/65 hover:bg-[#16864A] text-white backdrop-blur-sm transition-colors shadow-sm cursor-pointer"
            title="Share property"
            aria-label="Share property link"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Share2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsFullscreen(true);
            }}
            className="p-2 rounded-lg bg-black/65 hover:bg-[#16864A] text-white backdrop-blur-sm transition-colors shadow-sm cursor-pointer"
            title="View Fullscreen"
            aria-label="Open fullscreen image preview"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Prev / Next Navigation Arrows */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 hover:bg-[#16864A] text-[#202B24] hover:text-white flex items-center justify-center backdrop-blur-xs transition-all shadow-md cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 hover:bg-[#16864A] text-[#202B24] hover:text-white flex items-center justify-center backdrop-blur-xs transition-all shadow-md cursor-pointer active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Fullscreen Hint */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsFullscreen(true);
          }}
          className="absolute bottom-3 right-3 z-10 bg-black/65 hover:bg-black/85 backdrop-blur-xs text-white text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-medium transition-colors cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Full Screen</span>
        </button>
      </div>

      {/* Thumbnail Strip */}
      {safeImages.length > 1 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
          {safeImages.map((img, idx) => (
            <button
              key={`thumb-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1}`}
              className={`relative w-20 h-14 sm:w-24 sm:h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                idx === activeIndex
                  ? isDark
                    ? 'border-emerald-400 ring-2 ring-emerald-400/30 opacity-100'
                    : 'border-[#16864A] ring-2 ring-[#16864A]/25 opacity-100'
                  : isDark
                  ? 'border-white/15 opacity-65 hover:opacity-100 hover:border-white/40'
                  : 'border-transparent opacity-65 hover:opacity-100'
              }`}
            >
              <img
                src={img}
                alt={`${title} thumbnail ${idx + 1}`}
                loading="lazy"
                className="w-full h-full object-cover block"
              />
            </button>
          ))}
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {isFullscreen && (
        <div
          onClick={() => setIsFullscreen(false)}
          className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200"
        >
          {/* Top Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between text-white pb-4 border-b border-white/10"
          >
            <div className="min-w-0 pr-4">
              <h3 className="font-bold text-base sm:text-lg truncate max-w-md sm:max-w-xl">
                {title}
              </h3>
              <p className="text-xs text-white/65 tabular-nums">
                Image {activeIndex + 1} of {safeImages.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
              aria-label="Close fullscreen view"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Main Fullscreen Image Area */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex-1 flex items-center justify-center my-4 overflow-hidden"
          >
            <img
              src={safeImages[activeIndex]}
              alt={title}
              className="max-h-[75vh] max-w-full object-contain select-none rounded-lg"
            />
            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous fullscreen image"
                  className="absolute left-2 sm:left-6 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/20 hover:bg-[#16864A] text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next fullscreen image"
                  className="absolute right-2 sm:right-6 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/20 hover:bg-[#16864A] text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
              </>
            )}
          </div>

          {/* Bottom Thumbnails */}
          {safeImages.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-center gap-2 overflow-x-auto py-2 no-scrollbar"
            >
              {safeImages.map((img, idx) => (
                <button
                  key={`fs-thumb-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    idx === activeIndex
                      ? 'border-[#16864A] scale-105 opacity-100'
                      : 'border-transparent opacity-50 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`thumb-${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
