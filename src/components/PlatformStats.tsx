import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

export interface StatItem {
  id: string;
  target: number;
  suffix: string;
  label: string;
}

// Configurable platform statistics ready for future database integration
export const PLATFORM_STATS: StatItem[] = [
  { id: 'properties', target: 3000, suffix: '+', label: 'Properties' },
  { id: 'users', target: 5000, suffix: '+', label: 'Users' },
  { id: 'cities', target: 30, suffix: '+', label: 'Cities' }
];

interface CountUpNumberProps {
  target: number;
  suffix: string;
  start: boolean;
}

const CountUpNumber: React.FC<CountUpNumberProps> = ({ target, suffix, start }) => {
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
    const duration = 1500;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic curve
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

interface PlatformStatsProps {
  stats?: StatItem[];
}

export const PlatformStats: React.FC<PlatformStatsProps> = ({
  stats = PLATFORM_STATS
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full bg-[#303030] text-white py-16 sm:py-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45 }}
          className="text-center text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-12 sm:mb-14"
        >
          B Reality at a Glance
        </motion.h2>

        {/* 3 Horizontal Statistics with Vertical Separators */}
        <div className="grid grid-cols-3 divide-x divide-white/20 items-center text-center">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              className="px-2 sm:px-8 py-2"
            >
              <div className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-none">
                <CountUpNumber
                  target={stat.target}
                  suffix={stat.suffix}
                  start={hasEntered}
                />
              </div>
              <div className="mt-2.5 sm:mt-3 text-xs sm:text-base md:text-lg font-medium text-white/80 tracking-wide">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
