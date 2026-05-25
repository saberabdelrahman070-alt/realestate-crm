import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { Search, Building, Landmark, Compass, Key, Shield, Clock, Users, ArrowRight } from 'lucide-react';

export const revalidate = 0; // Don't cache for dynamic portfolio experience

export default async function HomePage() {
  // Fetch data on the server
  const categories = await db.propertyCategory.findMany({ take: 5 });
  const locations = await db.location.findMany({ take: 5 });
  const featuredProperties = await db.property.findMany({
    where: { status: 'APPROVED' },
    take: 3,
    orderBy: { createdAt: 'desc' },
    include: {
      location: true,
      category: true,
    },
  });

  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO SECTION WITH PROPERTY SEARCH */}
      <section className="relative bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 text-white py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Decorative Circles */}
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative max-w-7xl mx-auto flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/20 text-xs font-semibold tracking-wider uppercase text-indigo-300 mb-6">
            <SparkleIcon className="w-3.5 h-3.5" /> Modern Estate Management
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl leading-tight">
            Find the Perfect Property for Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-indigo-200">Life & Business</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-indigo-100/80 max-w-2xl leading-relaxed">
            The complete CRM-backed real estate sales & rentals platform for agents, clients, and brokers. Beautiful listings, seamless bookings.
          </p>

          {/* Search Box Card */}
          <div className="mt-12 w-full max-w-4xl bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-xl shadow-indigo-950/20 text-gray-900 border border-gray-100">
            <form action="/properties" method="GET" className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Keyword Search */}
              <div className="text-left">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Search Keyword</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    name="search"
                    placeholder="e.g. Modern, Villa"
                    className="block w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium"
                  />
                </div>
              </div>

              {/* City Selection */}
              <div className="text-left">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Location / City</label>
                <select
                  name="city"
                  className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium bg-white"
                >
                  <option value="">Any Location</option>
                  {Array.from(new Set(locations.map((l) => l.city))).map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>

              {/* Listing Type Toggle */}
              <div className="text-left">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Looking For</label>
                <select
                  name="listingType"
                  className="block w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium bg-white"
                >
                  <option value="">Buy or Rent</option>
                  <option value="SALE">For Sale</option>
                  <option value="RENT">For Rent</option>
                </select>
              </div>

              {/* Submit Button */}
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl text-sm shadow-lg shadow-indigo-100 hover:shadow-indigo-200 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  Search Properties
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 2. PROPERTY CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl tracking-tight">
            Explore Property Categories
          </h2>
          <p className="mt-4 text-base text-gray-500">
            Browse our diverse portfolio curated to match every lifestyle and business requirements.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          {categories.map((cat, idx) => {
            const icons = [Building, Landmark, Compass, Key, Users];
            const IconComponent = icons[idx % icons.length];
            return (
              <Link
                key={cat.id}
                href={`/properties?category=${cat.name}`}
                className="group flex flex-col items-center text-center p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all"
              >
                <div className="p-4 bg-indigo-50 group-hover:bg-indigo-100 rounded-2xl text-indigo-600 transition-all mb-4">
                  <IconComponent className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-800 text-sm group-hover:text-indigo-600 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-gray-400 mt-1 font-medium">Explore Listings</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. FEATURED PROPERTIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-12">
          <div>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Featured Listings</h2>
            <p className="mt-2 text-base text-gray-500">
              Hand-picked verified properties newly available on the market.
            </p>
          </div>
          <Link
            href="/properties"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500 shrink-0"
          >
            Browse All Properties <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {featuredProperties.length === 0 ? (
          <div className="text-center py-12 rounded-2xl bg-white border border-gray-100 shadow-sm">
            <Building className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-gray-500">No properties available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredProperties.map((prop) => (
              <div
                key={prop.id}
                className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-gray-100 transition-all"
              >
                {/* Image */}
                <div className="relative h-64 w-full overflow-hidden bg-gray-100">
                  <img
                    src={prop.imageUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&fit=crop'}
                    alt={prop.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase shadow-sm ${
                      prop.listingType === 'SALE'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-emerald-600 text-white'
                    }`}>
                      For {prop.listingType === 'SALE' ? 'Sale' : 'Rent'}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-900/80 text-white backdrop-blur-sm uppercase">
                      {prop.propertyType.toLowerCase()}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-semibold text-indigo-600 capitalize">
                      {prop.category.name}
                    </span>
                    <h3 className="mt-1 font-bold text-gray-900 text-lg line-clamp-1 group-hover:text-indigo-600 transition-colors">
                      {prop.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-gray-400 font-semibold flex items-center gap-1">
                      <Compass className="w-3.5 h-3.5 text-gray-400" />
                      {prop.location.neighborhood}, {prop.location.city}
                    </p>
                    <p className="mt-3 text-sm text-gray-500 line-clamp-2 leading-relaxed">
                      {prop.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center">
                    <div className="text-indigo-600 font-extrabold text-lg">
                      {prop.listingType === 'SALE' ? (
                        <span>{prop.price.toLocaleString()} EGP</span>
                      ) : (
                        <span>{prop.price.toLocaleString()} EGP<span className="text-xs font-semibold text-gray-400">/mo</span></span>
                      )}
                    </div>
                    <Link
                      href={`/properties/${prop.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-gray-700 hover:text-indigo-600 transition-colors group/btn"
                    >
                      View Details
                      <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. WHY CHOOSE US */}
      <section className="bg-indigo-50/50 py-20 border-y border-indigo-100/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl tracking-tight">
              Why Choose EstatePro CRM
            </h2>
            <p className="mt-4 text-base text-gray-500">
              We combine enterprise-grade CRM automation with premium listings to offer client & agent satisfaction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
              <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 shrink-0">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">Verified Agents Only</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Every agent undergoes strict license and experience verification before uploading listings, ensuring top-tier reliability.
                </p>
              </div>
            </div>
            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
              <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">Instant Scheduling</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Book direct physical property viewings instantly with verified brokers directly via your client dashboard portal.
                </p>
              </div>
            </div>
            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm flex items-start gap-4">
              <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">SaaS Dashboard Tracking</h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Track your property leads, viewing schedules, and offer letters in real-time through dedicated custom CRM dashboard panels.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. AGENT / AGENCY CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-indigo-600 text-white overflow-hidden py-16 px-8 sm:px-16 shadow-xl shadow-indigo-100 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 rounded-full bg-indigo-500/20 blur-2xl" />
          <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-64 h-64 rounded-full bg-indigo-500/20 blur-2xl" />

          <div className="relative max-w-xl space-y-4">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Are You an Active Agent?</h2>
            <p className="text-indigo-100/90 leading-relaxed">
              Join our network of elite estate brokers. List properties, receive auto-assigned high-quality client leads, track your sales pipeline, and view custom performance analytics.
            </p>
          </div>

          <div className="relative shrink-0 flex flex-col sm:flex-row gap-4">
            <Link
              href="/register?role=AGENT"
              className="bg-white hover:bg-gray-50 text-indigo-600 font-bold px-6 py-3.5 rounded-xl text-sm shadow-md transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
            >
              Apply as Agent
            </Link>
            <Link
              href="/contact"
              className="border border-indigo-400 hover:bg-indigo-700 font-semibold px-6 py-3.5 rounded-xl text-sm transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
            >
              Contact Agency
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function SparkleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    </svg>
  );
}
