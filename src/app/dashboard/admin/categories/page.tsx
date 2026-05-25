import React from 'react';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { FolderTree } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function AdminCategoriesPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') return null;

  const categories = await db.propertyCategory.findMany({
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
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Property Categories</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review and audit the active category groupings mapped across agency listings.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-center">
              <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                <FolderTree className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-extrabold text-gray-400 bg-gray-50 px-2.5 py-1 rounded-xl border border-gray-100">
                {cat._count.properties} properties
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-gray-900 text-base">{cat.name}</h3>
              <p className="text-[10px] font-mono text-gray-400">Slug: {cat.slug}</p>
            </div>

            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              {cat.description || 'No custom description provided for this property category.'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
