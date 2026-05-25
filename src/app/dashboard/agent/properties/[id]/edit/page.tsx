import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import PropertyForm from '@/components/properties/PropertyForm';

export const revalidate = 0; // Dynamic

interface EditPropertyPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditPropertyPage({ params }: EditPropertyPageProps) {
  const { id } = await params;
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  // 1. Fetch Property Details
  const property = await db.property.findUnique({
    where: { id },
  });

  if (!property) {
    return notFound();
  }

  // Business Rule: Agent can only edit own properties (Admin can edit any)
  if (property.agentId !== session.userId && session.role !== 'ADMIN') {
    redirect('/dashboard/agent/properties');
  }

  // 2. Fetch categories and locations
  const [categories, locations] = await Promise.all([
    db.propertyCategory.findMany({ select: { id: true, name: true } }),
    db.location.findMany({ select: { id: true, city: true, neighborhood: true } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Edit Listing</h1>
        <p className="text-sm text-gray-500 mt-1">
          Modify details for "{property.title}". Re-submission will reset status to PENDING.
        </p>
      </div>

      <PropertyForm
        categories={categories}
        locations={locations}
        initialData={property}
      />
    </div>
  );
}
