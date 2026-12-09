import React, { useState, useEffect, useRef } from 'react';
import { Play } from 'lucide-react';
import { motion } from 'motion/react';
import promoThumbImg from '../assets/images/hero_telugu_city_1795699967841.jpg';
import { PLATFORM_STATS, StatItem } from './PlatformStats';

// Configurable YouTube Video ID for future CMS/database updates
export const PROMO_YOUTUBE_VIDEO_ID = 'y9j-BL5ocW8';

interface CountUpValueProps {
  target: number;
  suffix: string;
  start: boolean;
}

const CountUpValue: React.FC<CountUpValueProps> = ({ target, suffix, start }) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setValue(target);
      return;
    }

    let frameId: number;
    const duration = 1400;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [start, target]);

  return (
    <span className="tabular-nums">
      {value}
      {suffix}
    </span>
  );
};

interface PromoVideoSectionProps {
  videoId?: string;
  stats?: StatItem[];
}

export const PromoVideoSection: React.FC<PromoVideoSectionProps> = ({
  videoId = PROMO_YOUTUBE_VIDEO_ID,
  stats = PLATFORM_STATS
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);
  const [hasEnteredStats, setHasEnteredStats] = useState(false);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEnteredStats(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-14 sm:py-18 bg-[#263B32] border-y border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered 16:9 Responsive YouTube Embed + Integrated Compact Fun Facts */}
        <div className="w-full sm:w-[90%] lg:w-[78%] max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="relative w-full aspect-video rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl shadow-black/40 border border-white/15 bg-[#101510]"
          >
            {isPlaying ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
                title="B Reality Promotional Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                aria-label="Play B Reality promotional YouTube video"
                className="group relative w-full h-full block cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22C55E]"
              >
                <img
                  src={promoThumbImg}
                  alt="B Reality promotional video preview"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {/* Subtle Scrim */}
                <div className="absolute inset-0 bg-black/35 group-hover:bg-black/25 transition-colors duration-300" />
                {/* Centered Play Button */}
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#16864A] group-hover:bg-[#1BA159] text-white flex items-center justify-center shadow-2xl shadow-black/50 ring-4 ring-white/25 transition-transform duration-200 group-hover:scale-110 active:scale-95">
                    <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-white ml-1" />
                  </span>
                </span>
              </button>
            )}
          </motion.div>

          {/* Integrated Compact Fun Facts directly underneath the video */}
          <div
            ref={statsRef}
            className="mt-8 sm:mt-10 pt-7 sm:pt-8 border-t border-white/15 grid grid-cols-3 divide-x divide-white/20 items-center text-center"
          >
            {stats.map((stat, idx) => (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="px-2 sm:px-6 py-1"
              >
                <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-none">
                  <CountUpValue
                    target={stat.target}
                    suffix={stat.suffix}
                    start={hasEnteredStats}
                  />
                </div>
                <div className="mt-1.5 sm:mt-2 text-xs sm:text-sm font-medium text-white/80 tracking-wide">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
