import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Heart, Compass, Building } from 'lucide-react';
import SavePropertyButton from '@/components/properties/SavePropertyButton';

export const revalidate = 0; // Dynamic

export default async function ClientSavedPropertiesPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const saved = await db.savedProperty.findMany({
    where: { userId: user.id },
    include: {
      property: {
        include: {
          location: true,
          category: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Saved Properties</h1>
        <p className="text-sm text-gray-500 font-medium mt-1">
          Review and manage all your bookmarked listings. Click details to schedule viewings.
        </p>
      </div>

      {saved.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
          <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">Your List is Empty</h3>
          <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
            You haven't bookmarked any listings. Browse properties and click the favorite button to see them here!
          </p>
          <Link
            href="/properties"
            className="mt-6 inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md transition-all"
          >
            Explore Listings
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((item) => {
            const prop = item.property;
            return (
              <div
                key={item.id}
                className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-gray-100 transition-all"
              >
                {/* Image */}
                <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                  <img
                    src={prop.imageUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&fit=crop'}
                    alt={prop.title}
                    className="h-full w-full object-cover group-hover:scale-103 transition-all duration-300"
                  />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase shadow-sm ${
                      prop.listingType === 'SALE'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-emerald-600 text-white'
                    }`}>
                      {prop.listingType === 'SALE' ? 'Sale' : 'Rent'}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 flex-grow flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-[9px] font-bold tracking-wider text-indigo-600 uppercase">
                      {prop.category.name}
                    </span>
                    <h3 className="mt-1 font-bold text-gray-900 text-sm truncate group-hover:text-indigo-600 transition-colors">
                      <Link href={`/properties/${prop.slug}`}>{prop.title}</Link>
                    </h3>
                    <p className="text-[10px] text-gray-400 font-semibold truncate flex items-center gap-0.5 mt-1">
                      <Compass className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      {prop.location.neighborhood}, {prop.location.city}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                    <div className="text-indigo-600 font-extrabold text-sm">
                      {prop.price.toLocaleString()} EGP
                    </div>
                    <div className="shrink-0 scale-90 -mr-2">
                      <SavePropertyButton
                        propertyId={prop.id}
                        isInitiallySaved={true}
                        isAuthenticated={true}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
