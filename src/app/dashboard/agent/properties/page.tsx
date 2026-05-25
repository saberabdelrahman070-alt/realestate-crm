import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Building2, Plus, Edit, Compass } from 'lucide-react';
import DeletePropertyButton from './DeletePropertyButton';

export const revalidate = 0; // Dynamic

export default async function AgentPropertiesPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const agentProperties = await db.property.findMany({
    where: { agentId: user.id },
    include: {
      location: true,
      category: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">My Properties</h1>
          <p className="text-sm text-gray-500 mt-1">
            Create, view, edit, and manage all your property listings.
          </p>
        </div>
        <Link
          href="/dashboard/agent/properties/new"
          className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-md shadow-indigo-100 hover:shadow-indigo-200 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4.5 h-4.5" /> Add New Property
        </Link>
      </div>

      {agentProperties.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
          <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Listings Created</h3>
          <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
            You haven't listed any properties yet. Click the "Add New Property" button above to publish your first residential or commercial listing!
          </p>
        </div>
      ) : (
        /* Properties Grid List */
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold text-gray-500">
              <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4">Property</th>
                  <th scope="col" className="px-6 py-4">Price</th>
                  <th scope="col" className="px-6 py-4">Type</th>
                  <th scope="col" className="px-6 py-4">Approval State</th>
                  <th scope="col" className="px-6 py-4">Bed/Baths</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {agentProperties.map((prop) => (
                  <tr key={prop.id} className="hover:bg-gray-50/50 transition-colors">
                    {/* Property Meta */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={prop.imageUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=100&fit=crop'}
                          alt={prop.title}
                          className="w-12 h-12 rounded-xl object-cover border border-gray-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 truncate hover:text-indigo-600">
                            <Link href={`/properties/${prop.slug}`}>{prop.title}</Link>
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-0.5">
                            <Compass className="w-3 h-3 text-gray-400 shrink-0" />
                            {prop.location.neighborhood}, {prop.location.city}
                          </p>
                        </div>
                      </div>
                    </td>
                    {/* Price */}
                    <td className="px-6 py-4 font-extrabold text-indigo-600">
                      {prop.price.toLocaleString()} EGP
                    </td>
                    {/* Type */}
                    <td className="px-6 py-4 capitalize text-gray-700">
                      {prop.propertyType.toLowerCase()} &bull; {prop.listingType.toLowerCase()}
                    </td>
                    {/* Status */}
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        prop.status === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : prop.status === 'PENDING'
                          ? 'bg-amber-50 text-amber-700 border-amber-100'
                          : prop.status === 'REJECTED'
                          ? 'bg-red-50 text-red-700 border-red-100'
                          : prop.status === 'SOLD' || prop.status === 'RENTED'
                          ? 'bg-blue-50 text-blue-700 border-blue-100'
                          : 'bg-gray-50 text-gray-700 border-gray-100'
                      }`}>
                        {prop.status}
                      </span>
                    </td>
                    {/* Beds/Baths */}
                    <td className="px-6 py-4 text-gray-500 font-medium">
                      {prop.bedrooms} B / {prop.bathrooms} Ba
                    </td>
                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        <Link
                          href={`/dashboard/agent/properties/${prop.id}/edit`}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 transition-colors bg-gray-50 hover:bg-indigo-50 rounded-lg"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <DeletePropertyButton propertyId={prop.id} />
                      </div>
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
