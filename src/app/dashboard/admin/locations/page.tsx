import React from 'react';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { MapPin } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function AdminLocationsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') return null;

  const locations = await db.location.findMany({
    include: {
      _count: {
        select: { properties: true },
      },
    },
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Listing Locations</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review cities, neighborhoods, and custom compound address records registered in our database.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {locations.map((loc) => (
          <div
            key={loc.id}
            className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-center">
              <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                <MapPin className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-extrabold text-gray-400 bg-gray-50 px-2.5 py-1 rounded-xl border border-gray-100">
                {loc._count.properties} properties
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-gray-900 text-base">{loc.neighborhood}</h3>
              <p className="text-xs text-gray-400 font-bold">City: {loc.city}</p>
            </div>

            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              Address Index: {loc.address || 'Golden district compound mapping.'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
