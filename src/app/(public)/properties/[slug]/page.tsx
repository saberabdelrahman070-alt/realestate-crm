import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import {
  Compass,
  BedDouble,
  Bath,
  Maximize,
  Car,
  CheckCircle,
  Building,
  ArrowRight,
  Shield,
  Phone,
  Mail,
  UserCheck
} from 'lucide-react';
import SavePropertyButton from '@/components/properties/SavePropertyButton';
import LeadForm from '@/components/properties/LeadForm';
import AppointmentForm from '@/components/properties/AppointmentForm';

export const revalidate = 0; // Dynamic

interface PropertyDetailsProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function PropertyDetailsPage({ params }: PropertyDetailsProps) {
  const { slug } = await params;

  // 1. Fetch Property Details with associated models
  const property = await db.property.findUnique({
    where: { slug },
    include: {
      location: true,
      category: true,
      images: { orderBy: { order: 'asc' } },
      amenities: {
        include: {
          amenity: true,
        },
      },
      agent: {
        include: {
          agentProfile: true,
        },
      },
    },
  });

  // Redirect if property is not found or is in PENDING/REJECTED state and no auth
  if (!property || (property.status !== 'APPROVED' && property.status !== 'SOLD' && property.status !== 'RENTED')) {
    // If not approved, check if current user is admin or the owning agent
    const session = await getSession();
    const isOwner = session?.userId === property?.agentId;
    const isAdmin = session?.role === 'ADMIN';

    if (!property || (!isOwner && !isAdmin)) {
      return notFound();
    }
  }

  // 2. Fetch User session info for Saved Properties & Forms
  const session = await getSession();
  const isAuthenticated = !!session;

  let isSaved = false;
  if (session) {
    const savedRecord = await db.savedProperty.findUnique({
      where: {
        userId_propertyId: {
          userId: session.userId,
          propertyId: property.id,
        },
      },
    });
    isSaved = !!savedRecord;
  }

  // Fetch agent listing count for profile display
  const agentListingCount = await db.property.count({
    where: { agentId: property.agentId, status: 'APPROVED' },
  });

  // 3. Fetch similar properties (Same category, approved, excluding current)
  const similarProperties = await db.property.findMany({
    where: {
      categoryId: property.categoryId,
      status: 'APPROVED',
      id: { not: property.id },
    },
    take: 3,
    include: {
      location: true,
      category: true,
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* 1. HEADER SECTION (TITLE, PRICE, LOCATION, SAVE BUTTON) */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 border-b border-gray-100 pb-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className={`px-3.5 py-1 rounded-full text-xs font-bold uppercase shadow-sm ${
              property.listingType === 'SALE'
                ? 'bg-indigo-600 text-white'
                : 'bg-emerald-600 text-white'
            }`}>
              For {property.listingType === 'SALE' ? 'Sale' : 'Rent'}
            </span>
            <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 capitalize border border-gray-200">
              {property.propertyType.toLowerCase()}
            </span>
            {property.status === 'PENDING' && (
              <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-yellow-50 text-yellow-700 border border-yellow-200">
                Pending Admin Approval
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
            {property.title}
          </h1>
          <p className="text-sm font-semibold text-gray-400 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-gray-400" />
            {property.location.address ? `${property.location.address}, ` : ''}
            {property.location.neighborhood}, {property.location.city}
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end gap-3.5 shrink-0">
          <div className="text-indigo-600 font-black text-3xl">
            {property.listingType === 'SALE' ? (
              <span>{property.price.toLocaleString()} EGP</span>
            ) : (
              <span>{property.price.toLocaleString()} EGP<span className="text-sm font-semibold text-gray-400">/month</span></span>
            )}
          </div>
          <SavePropertyButton
            propertyId={property.id}
            isInitiallySaved={isSaved}
            isAuthenticated={isAuthenticated}
          />
        </div>
      </div>

      {/* 2. IMAGE GALLERY */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Main image */}
        <div className="md:col-span-2 h-[350px] sm:h-[450px] bg-gray-100 rounded-3xl overflow-hidden shadow-sm">
          <img
            src={property.imageUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&fit=crop'}
            alt={property.title}
            className="w-full h-full object-cover"
          />
        </div>
        {/* Secondary Images Column */}
        <div className="hidden md:flex md:flex-col gap-4">
          {property.images.slice(1, 3).map((img, idx) => (
            <div key={img.id} className="h-[217px] bg-gray-100 rounded-2xl overflow-hidden shadow-sm">
              <img
                src={img.imageUrl}
                alt={img.altText || `Interior ${idx + 1}`}
                className="w-full h-full object-cover hover:scale-102 transition-transform duration-300"
              />
            </div>
          ))}
          {/* Fill blank spaces if gallery seed is empty */}
          {property.images.length < 2 && (
            <>
              <div className="h-[217px] bg-gray-100 rounded-2xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&fit=crop"
                  alt="Interior filler"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="h-[217px] bg-gray-100 rounded-2xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?w=600&fit=crop"
                  alt="Interior filler"
                  className="w-full h-full object-cover"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* 3. TWO COLUMN DESCRIPTION & SIDEBAR FORM */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* LEFT COLUMN: SPECS, DESC, AMENITIES */}
        <div className="lg:col-span-2 space-y-10">
          {/* Key Specifications Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-white border border-gray-100 rounded-2xl shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
                <BedDouble className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Bedrooms</p>
                <p className="text-sm font-extrabold text-gray-800">{property.bedrooms} Beds</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
                <Bath className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Bathrooms</p>
                <p className="text-sm font-extrabold text-gray-800">{property.bathrooms} Baths</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
                <Maximize className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Area Size</p>
                <p className="text-sm font-extrabold text-gray-800">{property.areaSqm} sqm</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
                <Car className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Parking</p>
                <p className="text-sm font-extrabold text-gray-800">{property.parkingSpaces} slots</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-gray-900">Property Description</h2>
            <p className="text-sm text-gray-500 leading-relaxed font-medium whitespace-pre-line">
              {property.description}
            </p>
          </div>

          {/* Amenities Checklist */}
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-gray-900">Amenities & Features</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {property.amenities.map((am) => (
                <div key={am.id} className="flex items-center gap-2.5 p-3.5 bg-white border border-gray-100/50 rounded-xl shadow-xs">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                  <span className="text-xs font-bold text-gray-700">{am.amenity.name}</span>
                </div>
              ))}
              {property.furnished && (
                <div className="flex items-center gap-2.5 p-3.5 bg-white border border-gray-100/50 rounded-xl shadow-xs">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                  <span className="text-xs font-bold text-gray-700">Fully Furnished</span>
                </div>
              )}
            </div>
          </div>

          {/* Assigned Agent Profile Card */}
          <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm space-y-6">
            <h2 className="text-xl font-extrabold text-gray-900">Listed By Agent</h2>
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <img
                src={property.agent.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop'}
                alt={property.agent.name}
                className="w-20 h-20 rounded-full object-cover shrink-0 border border-gray-100"
              />
              <div className="space-y-3 flex-grow">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900 text-lg leading-none">{property.agent.name}</h3>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[10px] font-extrabold text-emerald-700 border border-emerald-100">
                      <UserCheck className="w-3 h-3" /> Verified Broker
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 font-semibold capitalize mt-1.5">
                    {property.agent.agentProfile?.specialization || 'Property Broker'} &bull; {property.agent.agentProfile?.experienceYears || 0} Years Exp
                  </p>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed font-medium">
                  {property.agent.agentProfile?.bio || `${property.agent.name} is a dedicated property manager on our platform helping customers discover premium properties.`}
                </p>
                <div className="flex flex-wrap gap-4 text-xs font-bold text-gray-500">
                  <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-indigo-500" /> {property.agent.phone || 'N/A'}</span>
                  <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-indigo-500" /> {property.agent.email}</span>
                  <span className="text-indigo-600">{agentListingCount} Active Listings</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: BOOKINGS & INQUIRIES */}
        <div className="space-y-6 lg:col-span-1">
          {/* Sticky Container */}
          <div className="sticky top-24 space-y-6">
            {/* Request viewing box */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <AppointmentForm
                propertyId={property.id}
                isAuthenticated={isAuthenticated}
              />
            </div>

            {/* Direct Inquiry Form */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 border-b border-gray-100 pb-3 mb-2">
                <Shield className="w-4 h-4 text-indigo-500" /> Quick Agent Inquiry
              </h3>
              <LeadForm
                propertyId={property.id}
                initialName={session?.name}
                initialEmail={session?.email}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4. SIMILAR PROPERTIES SUGGESTION */}
      {similarProperties.length > 0 && (
        <div className="border-t border-gray-100 pt-12 space-y-8">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">Similar Properties</h2>
            <p className="mt-1 text-sm text-gray-500 font-medium">
              Browse similar verified listings that match this property's specs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {similarProperties.map((prop) => (
              <div
                key={prop.id}
                className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-gray-100 transition-all"
              >
                {/* Image */}
                <div className="relative h-56 w-full overflow-hidden bg-gray-100">
                  <img
                    src={prop.imageUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&fit=crop'}
                    alt={prop.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-all duration-500"
                  />
                  <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold uppercase shadow-sm ${
                    prop.listingType === 'SALE'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-emerald-600 text-white'
                  }`}>
                    {prop.listingType === 'SALE' ? 'Sale' : 'Rent'}
                  </span>
                </div>

                {/* Content */}
                <div className="p-5 flex-grow flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold tracking-wider text-indigo-600 uppercase">
                      {prop.category.name}
                    </span>
                    <h3 className="mt-1 font-bold text-gray-900 text-sm line-clamp-1 group-hover:text-indigo-600 transition-colors">
                      {prop.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-gray-400 font-semibold flex items-center gap-1">
                      <Compass className="w-3.5 h-3.5 text-gray-400" />
                      {prop.location.neighborhood}, {prop.location.city}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-gray-100 flex justify-between items-center">
                    <div className="text-indigo-600 font-extrabold text-sm">
                      {prop.price.toLocaleString()} EGP
                    </div>
                    <Link
                      href={`/properties/${prop.slug}`}
                      className="inline-flex items-center gap-0.5 text-xs font-bold text-gray-700 hover:text-indigo-600 transition-colors group/btn"
                    >
                      View
                      <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
