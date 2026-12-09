import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import heroVillaImg from '../assets/images/hero_telugu_villa_1795699968881.jpg';
import heroCityImg from '../assets/images/hero_telugu_city_1795699967841.jpg';
import { assetUrl } from '../utils/assetUrl';

const BLOG_POSTS = [
  {
    id: 'blog-1',
    title: 'Top Emerging Residential Corridors in Visakhapatnam & Bhogapuram',
    category: 'Market Insights',
    date: 'November 2026',
    readTime: '5 min read',
    excerpt:
      'Discover how coastal infrastructure upgrades and upcoming airport connectivity are driving appreciation across Madhurawada, Yendada, and Bheemili.',
    image: heroVillaImg
  },
  {
    id: 'blog-2',
    title: 'RERA, VMRDA & HMDA Checklist Before Buying a Residential Plot',
    category: 'Buyer Guide',
    date: 'October 2026',
    readTime: '6 min read',
    excerpt:
      'A step-by-step legal verification checklist covering link documents, encumbrance certificates, and layout approvals across Andhra Pradesh and Telangana.',
    image: heroCityImg
  },
  {
    id: 'blog-3',
    title: 'High-Rise Apartments vs. Independent Villas in Hyderabad West',
    category: 'Investment',
    date: 'October 2026',
    readTime: '4 min read',
    excerpt:
      'Compare rental yields, maintenance costs, and long-term capital growth across Gachibowli, Kokapet, Kondapur, and Tellapur.',
    image: assetUrl('/assets/download-app-banner.webp')
  }
];

export const Blog: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F5F9F6] py-10 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Blog' }]} />

        <div className="text-center max-w-2xl mx-auto mt-4 mb-12">
          <h1 className="text-3xl sm:text-4xl font-black text-[#202B24] tracking-tight">
            B Reality Real Estate Insights
          </h1>
          <p className="text-sm text-[#748078] mt-2">
            Market trends, legal buying guides, and neighborhood spotlights across the Telugu States.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-2xl border border-[#E5EBE6] overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#748078] mb-2">
                    <span className="font-semibold text-[#16864A]">{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h2 className="font-bold text-lg text-[#202B24] leading-snug mb-2">
                    {post.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#748078] leading-relaxed mb-5">
                    {post.excerpt}
                  </p>
                </div>

                <Link
                  to="/properties"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16864A] hover:text-[#0B6638] transition-colors"
                >
                  <span>Explore Related Properties</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
