import React from 'react';
import { Link } from 'react-router-dom';

export interface SeoLocationCity {
  slug: string;
  label: string;
}

export interface SeoLocationCategory {
  id: string;
  heading: string;
  linkPrefix: string;
  typeSlug: string;
}

// Configurable cities — add or update cities here without changing layout structure
export const SEO_LOCATION_CITIES: SeoLocationCity[] = [
  { slug: 'vizag', label: 'Vizag' },
  { slug: 'hyderabad', label: 'Hyderabad' },
  { slug: 'bangalore', label: 'Bangalore' }
];

// Configurable categories — each renders as its own section with city links in one row
export const SEO_LOCATION_CATEGORIES: SeoLocationCategory[] = [
  { id: 'plots', heading: 'Plots', linkPrefix: 'Plots in', typeSlug: 'plot' },
  { id: 'flats', heading: 'Flats', linkPrefix: 'Flats in', typeSlug: 'flat' },
  { id: 'houses', heading: 'Houses', linkPrefix: 'Houses in', typeSlug: 'house' },
  { id: 'villas', heading: 'Villas', linkPrefix: 'Villas in', typeSlug: 'villa' },
  {
    id: 'commercial',
    heading: 'Commercial Properties',
    linkPrefix: 'Commercial Properties in',
    typeSlug: 'commercial'
  },
  { id: 'sandalwood', heading: 'Sandal Wood', linkPrefix: 'Sandal Wood in', typeSlug: 'sandalwood' }
];

export const SeoLocationLinks: React.FC = () => {
  return (
    <section
      aria-label="Explore Properties by Location"
      className="w-full py-12 sm:py-14 bg-[#F5F9F6] border-t border-[#E5EBE6]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#202B24] tracking-tight">
            Explore Properties by Location
          </h2>
        </div>

        <div className="space-y-6">
          {/* Cities Row First */}
          <div className="pb-5 border-b border-[#E2EAE4]">
            <h3 className="text-sm sm:text-base font-bold text-[#0B6638] mb-2.5">
              Cities
            </h3>
            <nav aria-label="Properties by City" className="flex flex-wrap items-center gap-y-2">
              {SEO_LOCATION_CITIES.map((city, idx) => (
                <React.Fragment key={city.slug}>
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="mx-3 text-[#B6C4BB] select-none"
                    >
                      |
                    </span>
                  )}
                  <Link
                    to={`/properties?city=${encodeURIComponent(city.slug)}`}
                    className="text-sm font-medium text-[#2E3D34] hover:text-[#16864A] hover:underline underline-offset-4 transition-colors duration-150"
                  >
                    {city.label}
                  </Link>
                </React.Fragment>
              ))}
            </nav>
          </div>

          {/* Category-Wise Sections Below Cities */}
          {SEO_LOCATION_CATEGORIES.map((category, catIdx) => (
            <div
              key={category.id}
              className={
                catIdx < SEO_LOCATION_CATEGORIES.length - 1
                  ? 'pb-5 border-b border-[#E2EAE4]'
                  : ''
              }
            >
              <h3 className="text-sm sm:text-base font-bold text-[#0B6638] mb-2.5">
                {category.heading}
              </h3>
              <nav
                aria-label={`${category.heading} by City`}
                className="flex flex-wrap items-center gap-y-2"
              >
                {SEO_LOCATION_CITIES.map((city, cityIdx) => {
                  const href = `/properties?type=${encodeURIComponent(category.typeSlug)}&city=${encodeURIComponent(city.slug)}`;
                  return (
                    <React.Fragment key={`${category.id}-${city.slug}`}>
                      {cityIdx > 0 && (
                        <span
                          aria-hidden="true"
                          className="mx-3 text-[#B6C4BB] select-none"
                        >
                          |
                        </span>
                      )}
                      <Link
                        to={href}
                        className="text-sm font-medium text-[#2E3D34] hover:text-[#16864A] hover:underline underline-offset-4 transition-colors duration-150"
                      >
                        {category.linkPrefix} {city.label}
                      </Link>
                    </React.Fragment>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
