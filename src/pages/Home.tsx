import React from 'react';
import { HeroSlider } from '../components/HeroSlider';
import { ExploreByCategory } from '../components/ExploreByCategory';
import { ExploreByCity } from '../components/ExploreByCity';
import { ExplorePropertiesCarousel } from '../components/ExplorePropertiesCarousel';
import { PromoVideoSection } from '../components/PromoVideoSection';
import { WhyChooseBReality } from '../components/WhyChooseBReality';
import { PostPropertyBanner } from '../components/PostPropertyBanner';
import { TestimonialCarousel } from '../components/TestimonialCarousel';
import { DownloadAppBanner } from '../components/DownloadAppBanner';
import { SeoLocationLinks } from '../components/SeoLocationLinks';

export const Home: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* 2. Hero Slider + Property Search Filter */}
      <HeroSlider />

      {/* 3. Explore by Category – 6 Image + Text Categories */}
      <ExploreByCategory />

      {/* 4. Explore by City – 19 Cities Simple Text List */}
      <ExploreByCity />

      {/* 5. Explore Properties – Horizontal Scrolling Carousel */}
      <ExplorePropertiesCarousel />

      {/* 6. Promotional YouTube Video + Integrated Fun Facts / At a Glance */}
      <PromoVideoSection />

      {/* 7. Why Choose B Reality – 8 Cards with Larger Icons and Infinite Scrolling */}
      <WhyChooseBReality />

      {/* 8. Post Property – Two PNG Banner Slider */}
      <PostPropertyBanner />

      {/* 9. What Our Clients Say – Horizontal Scrolling Carousel */}
      <TestimonialCarousel />

      {/* 10. Download Our App – Single PNG Banner */}
      <DownloadAppBanner />

      {/* 11. SEO City-Based Location Links Immediately Above Main Footer */}
      <SeoLocationLinks />
    </div>
  );
};
