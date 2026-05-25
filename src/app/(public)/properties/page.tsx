import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { Building, MapPin, Compass, Search, ArrowUpDown, Filter, Sparkles } from 'lucide-react';

export const revalidate = 0; // Dynamic rendering

interface PropertiesPageProps {
  searchParams: Promise<{
    search?: string;
    city?: string;
    listingType?: string;
    propertyType?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    bedrooms?: string;
    bathrooms?: string;
    sort?: string;
  }>;
}

export default async function PropertiesPage({ searchParams }: PropertiesPageProps) {
  // Await search params from router
  const params = await searchParams;
  
  const search = params.search || '';
  const city = params.city || '';
  const listingType = params.listingType || '';
  const propertyType = params.propertyType || '';
  const category = params.category || '';
  const minPrice = params.minPrice ? parseFloat(params.minPrice) : undefined;
  const maxPrice = params.maxPrice ? parseFloat(params.maxPrice) : undefined;
  const bedrooms = params.bedrooms ? parseInt(params.bedrooms) : undefined;
  const bathrooms = params.bathrooms ? parseInt(params.bathrooms) : undefined;
  const sort = params.sort || 'newest';

  // Fetch unique categories and locations for filters
  const [categoriesList, locationsList] = await Promise.all([
    db.propertyCategory.findMany(),
    db.location.findMany(),
  ]);

  // Construct filters
  const whereClause: any = {
    status: 'APPROVED', // Core business rule: only approved listings are public
  };

  if (search) {
    whereClause.OR = [
      { title: { contains: search } },
      { description: { contains: search } },
    ];
  }

  if (city) {
    whereClause.location = {
      city: city,
    };
  }

  if (listingType) {
    whereClause.listingType = listingType;
  }

  if (propertyType) {
    whereClause.propertyType = propertyType;
  }

  if (category) {
    whereClause.category = {
      name: category,
    };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    whereClause.price = {};
    if (minPrice !== undefined) whereClause.price.gte = minPrice;
    if (maxPrice !== undefined) whereClause.price.lte = maxPrice;
  }

  if (bedrooms !== undefined) {
    whereClause.bedrooms = { gte: bedrooms };
  }

  if (bathrooms !== undefined) {
    whereClause.bathrooms = { gte: bathrooms };
  }

  // Construct Sorting
  let orderByClause: any = { createdAt: 'desc' };
  if (sort === 'price_asc') {
    orderByClause = { price: 'asc' };
  } else if (sort === 'price_desc') {
    orderByClause = { price: 'desc' };
  }

  // Query Database
  const properties = await db.property.findMany({
    where: whereClause,
    orderBy: orderByClause,
    include: {
      location: true,
      category: true,
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Available Properties</h1>
          <p className="mt-1.5 text-sm text-gray-500 font-medium">
            Discover verified houses, commercial buildings, and luxury apartments ({properties.length} results).
          </p>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* SIDEBAR FILTERS FORM */}
        <aside className="lg:col-span-1 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm self-start">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
            <span className="font-extrabold text-gray-800 text-sm tracking-wider uppercase flex items-center gap-2">
              <Filter className="w-4 h-4 text-indigo-500" /> Filter Listings
            </span>
            <Link
              href="/properties"
              className="text-xs font-semibold text-gray-400 hover:text-indigo-600 transition-colors"
            >
              Reset All
            </Link>
          </div>

          <form method="GET" action="/properties" className="space-y-6">
            {/* Hidden field to persist active search input */}
            {search && <input type="hidden" name="search" value={search} />}

            {/* Listing Type Toggle */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Listing Type</label>
              <select
                name="listingType"
                defaultValue={listingType}
                className="block w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium bg-white"
              >
                <option value="">All Types</option>
                <option value="SALE">For Sale</option>
                <option value="RENT">For Rent</option>
              </select>
            </div>

            {/* Category Select */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Category</label>
              <select
                name="category"
                defaultValue={category}
                className="block w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium bg-white"
              >
                <option value="">All Categories</option>
                {categoriesList.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* City Select */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Location / City</label>
              <select
                name="city"
                defaultValue={city}
                className="block w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium bg-white"
              >
                <option value="">Any Location</option>
                {Array.from(new Set(locationsList.map((l) => l.city))).map((cityOpt) => (
                  <option key={cityOpt} value={cityOpt}>{cityOpt}</option>
                ))}
              </select>
            </div>

            {/* Property Type Selection */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Property Type</label>
              <select
                name="propertyType"
                defaultValue={propertyType}
                className="block w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium bg-white"
              >
                <option value="">Any Property Type</option>
                <option value="APARTMENT">Apartment</option>
                <option value="VILLA">Villa</option>
                <option value="STUDIO">Studio</option>
                <option value="OFFICE">Office</option>
                <option value="LAND">Land Plot</option>
                <option value="COMMERCIAL">Commercial</option>
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Price Range (EGP)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  name="minPrice"
                  placeholder="Min"
                  defaultValue={params.minPrice || ''}
                  className="block w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
                />
                <input
                  type="number"
                  name="maxPrice"
                  placeholder="Max"
                  defaultValue={params.maxPrice || ''}
                  className="block w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
                />
              </div>
            </div>

            {/* Bedrooms and Bathrooms */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Beds</label>
                <select
                  name="bedrooms"
                  defaultValue={params.bedrooms || ''}
                  className="block w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white font-medium"
                >
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                  <option value="5">5+</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Baths</label>
                <select
                  name="bathrooms"
                  defaultValue={params.bathrooms || ''}
                  className="block w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white font-medium"
                >
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
              </div>
            </div>

            {/* Sorting Select */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Sort Results</label>
              <select
                name="sort"
                defaultValue={sort}
                className="block w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium bg-white"
              >
                <option value="newest">Newest Listed</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

            {/* Apply Button */}
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl text-sm shadow-md shadow-indigo-100 hover:shadow-indigo-200 transition-all cursor-pointer text-center"
            >
              Apply Filters
            </button>
          </form>
        </aside>

        {/* LISTINGS CONTAINER */}
        <section className="lg:col-span-3 space-y-6">
          {/* Keyword Search Bar at Top of listings */}
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
            <form action="/properties" method="GET" className="flex-grow flex gap-3">
              {/* Keep other filter states */}
              {listingType && <input type="hidden" name="listingType" value={listingType} />}
              {category && <input type="hidden" name="category" value={category} />}
              {city && <input type="hidden" name="city" value={city} />}
              {propertyType && <input type="hidden" name="propertyType" value={propertyType} />}
              {params.minPrice && <input type="hidden" name="minPrice" value={params.minPrice} />}
              {params.maxPrice && <input type="hidden" name="maxPrice" value={params.maxPrice} />}
              {params.bedrooms && <input type="hidden" name="bedrooms" value={params.bedrooms} />}
              {params.bathrooms && <input type="hidden" name="bathrooms" value={params.bathrooms} />}
              {sort && <input type="hidden" name="sort" value={sort} />}

              <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Search className="w-4.5 h-4.5" />
                </div>
                <input
                  type="text"
                  name="search"
                  defaultValue={search}
                  placeholder="Search by title, location, keywords..."
                  className="block w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
                />
              </div>
              <button
                type="submit"
                className="bg-gray-900 hover:bg-gray-800 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all cursor-pointer shrink-0"
              >
                Search
              </button>
            </form>
          </div>

          {/* Empty State */}
          {properties.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-800">No Listings Found</h3>
              <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
                We couldn't find any properties matching your current criteria. Try resetting filters or using different keywords.
              </p>
              <Link
                href="/properties"
                className="mt-6 inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-indigo-100 transition-all cursor-pointer"
              >
                Clear All Filters
              </Link>
            </div>
          ) : (
            /* Properties Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {properties.map((prop) => (
                <div
                  key={prop.id}
                  className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-gray-100 transition-all"
                >
                  {/* Image wrapper */}
                  <div className="relative h-56 w-full overflow-hidden bg-gray-100">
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
                        {prop.listingType === 'SALE' ? 'Sale' : 'Rent'}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-900/80 text-white backdrop-blur-sm uppercase">
                        {prop.propertyType.toLowerCase()}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex-grow flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold tracking-wider text-indigo-600 uppercase">
                          {prop.category.name}
                        </span>
                        <span className="text-xs font-medium text-gray-400">
                          {prop.areaSqm} sqm
                        </span>
                      </div>
                      <h3 className="mt-1 font-bold text-gray-900 text-base line-clamp-1 group-hover:text-indigo-600 transition-colors">
                        {prop.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-gray-400 font-semibold flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        {prop.location.neighborhood}, {prop.location.city}
                      </p>
                      <p className="mt-3 text-xs text-gray-500 line-clamp-2 leading-relaxed">
                        {prop.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center">
                      <div className="text-indigo-600 font-extrabold text-base">
                        {prop.listingType === 'SALE' ? (
                          <span>{prop.price.toLocaleString()} EGP</span>
                        ) : (
                          <span>{prop.price.toLocaleString()} EGP<span className="text-xs font-semibold text-gray-400">/mo</span></span>
                        )}
                      </div>
                      <Link
                        href={`/properties/${prop.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-gray-700 hover:text-indigo-600 transition-all group/btn"
                      >
                        Details
                        <ArrowUpDown className="w-3 h-3 group-hover/btn:translate-y-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
