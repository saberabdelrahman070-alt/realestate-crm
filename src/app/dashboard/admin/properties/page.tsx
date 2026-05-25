import React from 'react';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Building, Compass, User } from 'lucide-react';
import PropertyApprovalButtons from '@/components/dashboard/PropertyApprovalButtons';
import Link from 'next/link';

export const revalidate = 0; // Dynamic

export default async function AdminPropertiesPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') return null;

  // Query all properties
  const properties = await db.property.findMany({
    include: {
      location: true,
      category: true,
      agent: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Property Listings Moderation</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review, approve, or reject property listings uploaded by brokers before they appear publicly.
        </p>
      </div>

      {properties.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
          <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Listings Uploaded</h3>
          <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
            There are currently no property listings registered on the system.
          </p>
        </div>
      ) : (
        /* Listings Table */
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold text-gray-500">
              <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4">Property Name</th>
                  <th scope="col" className="px-6 py-4">Listing Broker</th>
                  <th scope="col" className="px-6 py-4">Price</th>
                  <th scope="col" className="px-6 py-4">Category / Type</th>
                  <th scope="col" className="px-6 py-4">Approval State</th>
                  <th scope="col" className="px-6 py-4 text-right">Moderator Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {properties.map((prop) => (
                  <tr key={prop.id} className="hover:bg-gray-50/50 transition-colors">
                    {/* Title / Location */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={prop.imageUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=100&fit=crop'}
                          alt={prop.title}
                          className="w-10 h-10 rounded-xl object-cover border border-gray-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 text-xs truncate hover:text-indigo-600">
                            <Link href={`/properties/${prop.slug}`} target="_blank">{prop.title}</Link>
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-0.5">
                            <Compass className="w-3 h-3 text-gray-400 shrink-0" />
                            {prop.location.neighborhood}, {prop.location.city}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Listing Agent */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <img
                          src={prop.agent.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop'}
                          alt={prop.agent.name}
                          className="w-6.5 h-6.5 rounded-full object-cover border border-gray-100 shrink-0"
                        />
                        <span className="font-bold text-gray-800 leading-none">{prop.agent.name}</span>
                      </div>
                    </td>

                    {/* Price */}
                    <td className="px-6 py-4 font-bold text-indigo-600">
                      {prop.price.toLocaleString()} EGP
                    </td>

                    {/* Category & type */}
                    <td className="px-6 py-4 capitalize text-gray-600">
                      {prop.category.name} &bull; {prop.propertyType.toLowerCase()} &bull; {prop.listingType.toLowerCase()}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        prop.status === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : prop.status === 'PENDING'
                          ? 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse'
                          : prop.status === 'REJECTED'
                          ? 'bg-red-50 text-red-700 border-red-100'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                      }`}>
                        {prop.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      {prop.status !== 'SOLD' && prop.status !== 'RENTED' ? (
                        <PropertyApprovalButtons
                          propertyId={prop.id}
                          currentStatus={prop.status}
                        />
                      ) : (
                        <span className="text-[10px] font-extrabold text-indigo-600 uppercase">Closed Deal</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
