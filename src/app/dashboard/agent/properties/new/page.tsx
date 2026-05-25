import React from 'react';
import { db } from '@/lib/db';
import PropertyForm from '@/components/properties/PropertyForm';

export const revalidate = 0; // Dynamic

export default async function NewPropertyPage() {
  // Fetch locations and categories on the server
  const [categories, locations] = await Promise.all([
    db.propertyCategory.findMany({ select: { id: true, name: true } }),
    db.location.findMany({ select: { id: true, city: true, neighborhood: true } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Create Listing</h1>
        <p className="text-sm text-gray-500 mt-1">
          Publish a new property listing on our public search catalog.
        </p>
      </div>

      <PropertyForm categories={categories} locations={locations} />
    </div>
  );
}
