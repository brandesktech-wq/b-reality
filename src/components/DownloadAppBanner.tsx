import React from 'react';
import { assetUrl } from '../utils/assetUrl';

export const DownloadAppBanner: React.FC = () => {
  return (
    <section className="py-8 sm:py-10 bg-white overflow-hidden">
      {/* Aligned Within Centered Main Content Container — Full-Width Wide Banner With Preserved Aspect Ratio */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative w-full rounded-2xl overflow-hidden border border-[#E5EBE6] shadow-md bg-[#ECF8F0]">
          <img
            src={assetUrl('/assets/download-app-banner.png')}
            alt="Download B Reality Mobile App"
            loading="lazy"
            className="w-full h-auto block select-none"
          />
        </div>
      </div>
    </section>
  );
};
