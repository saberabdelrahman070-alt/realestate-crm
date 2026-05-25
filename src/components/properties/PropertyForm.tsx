'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { propertySchema } from '@/lib/validations/schemas';
import { Loader2, Save, ArrowLeft, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface PropertyFormProps {
  categories: { id: string; name: string }[];
  locations: { id: string; city: string; neighborhood: string }[];
  initialData?: {
    id: string;
    title: string;
    description: string;
    price: number;
    listingType: any;
    propertyType: any;
    bedrooms: number;
    bathrooms: number;
    areaSqm: number;
    parkingSpaces: number;
    furnished: boolean;
    imageUrl?: string | null;
    categoryId: string;
    locationId: string;
  };
}

export default function PropertyForm({
  categories,
  locations,
  initialData,
}: PropertyFormProps) {
  const router = useRouter();
  const isEdit = !!initialData;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(propertySchema),
    defaultValues: initialData
      ? {
          ...initialData,
          imageUrl: initialData.imageUrl || '',
        }
      : {
          title: '',
          description: '',
          price: 0,
          listingType: 'SALE' as const,
          propertyType: 'APARTMENT' as const,
          bedrooms: 0,
          bathrooms: 0,
          areaSqm: 0,
          parkingSpaces: 0,
          furnished: false,
          imageUrl: '',
          categoryId: categories[0]?.id || '',
          locationId: locations[0]?.id || '',
        },
  });

  const onSubmit = async (values: any) => {
    setLoading(true);
    setError(null);

    try {
      const url = isEdit
        ? `/api/agent/properties/${initialData.id}`
        : '/api/agent/properties';
      
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please check your inputs.');
        return;
      }

      // Success -> Redirect back to properties list
      router.refresh();
      router.push('/dashboard/agent/properties');
    } catch (err) {
      console.error('Property form submit error:', err);
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
      {/* Navigation Header */}
      <div className="flex items-center gap-2 pb-4 border-b border-gray-100">
        <Link
          href="/dashboard/agent/properties"
          className="p-2 text-gray-400 hover:text-indigo-600 transition-colors bg-gray-50 rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h2 className="font-extrabold text-gray-900 text-lg leading-none">
            {isEdit ? 'Modify Property Details' : 'Publish Property Listing'}
          </h2>
          <p className="text-[11px] text-gray-400 font-semibold mt-1">
            {isEdit ? 'Update details. Changes will reset status to pending for review.' : 'All newly published properties undergo admin approval.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs flex gap-2.5 items-start">
          <AlertCircle className="w-4.5 h-4.5 shrink-0 text-red-500 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-xs font-semibold text-gray-700">
        {/* Title */}
        <div>
          <label className="block mb-1.5">Property Title</label>
          <input
            type="text"
            placeholder="e.g. Elegant 3-Bed Apartment in Fifth Settlement"
            {...register('title')}
            className={`block w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
              errors.title
                ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
            }`}
          />
          {errors.title && <p className="mt-1 text-[10px] text-red-600 font-semibold">{errors.title.message?.toString()}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block mb-1.5">Description</label>
          <textarea
            rows={5}
            placeholder="Provide a detailed overview of the property including layouts, nearby locations, security details, etc."
            {...register('description')}
            className={`block w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
              errors.description
                ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
            }`}
          />
          {errors.description && <p className="mt-1 text-[10px] text-red-600 font-semibold">{errors.description.message?.toString()}</p>}
        </div>

        {/* Prices, Listing Type, and Property Type */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block mb-1.5">Listing Price (EGP)</label>
            <input
              type="number"
              {...register('price')}
              className={`block w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                errors.price
                  ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                  : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
            />
            {errors.price && <p className="mt-1 text-[10px] text-red-600 font-semibold">{errors.price.message?.toString()}</p>}
          </div>

          <div>
            <label className="block mb-1.5">Listing Type</label>
            <select
              {...register('listingType')}
              className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium text-gray-800"
            >
              <option value="SALE">For Sale</option>
              <option value="RENT">For Rent</option>
            </select>
          </div>

          <div>
            <label className="block mb-1.5">Property Type</label>
            <select
              {...register('propertyType')}
              className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium text-gray-800"
            >
              <option value="APARTMENT">Apartment</option>
              <option value="VILLA">Villa</option>
              <option value="OFFICE">Office</option>
              <option value="STUDIO">Studio</option>
              <option value="LAND">Land Plot</option>
              <option value="COMMERCIAL">Commercial</option>
            </select>
          </div>
        </div>

        {/* Categories & Locations selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1.5">Property Category</label>
            <select
              {...register('categoryId')}
              className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium text-gray-800"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-1.5">Location / Address</label>
            <select
              {...register('locationId')}
              className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium text-gray-800"
            >
              {locations.map((l) => (
                <option key={l.id} value={l.id}>{l.neighborhood}, {l.city}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Beds, Baths, Area, Parking */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block mb-1.5">Bedrooms</label>
            <input
              type="number"
              {...register('bedrooms')}
              className={`block w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                errors.bedrooms
                  ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                  : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
            />
            {errors.bedrooms && <p className="mt-1 text-[10px] text-red-600 font-semibold">{errors.bedrooms.message?.toString()}</p>}
          </div>

          <div>
            <label className="block mb-1.5">Bathrooms</label>
            <input
              type="number"
              {...register('bathrooms')}
              className={`block w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                errors.bathrooms
                  ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                  : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
            />
            {errors.bathrooms && <p className="mt-1 text-[10px] text-red-600 font-semibold">{errors.bathrooms.message?.toString()}</p>}
          </div>

          <div>
            <label className="block mb-1.5">Area Size (Sqm)</label>
            <input
              type="number"
              {...register('areaSqm')}
              className={`block w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                errors.areaSqm
                  ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                  : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
            />
            {errors.areaSqm && <p className="mt-1 text-[10px] text-red-600 font-semibold">{errors.areaSqm.message?.toString()}</p>}
          </div>

          <div>
            <label className="block mb-1.5">Parking Spaces</label>
            <input
              type="number"
              {...register('parkingSpaces')}
              className={`block w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                errors.parkingSpaces
                  ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                  : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
            />
            {errors.parkingSpaces && <p className="mt-1 text-[10px] text-red-600 font-semibold">{errors.parkingSpaces.message?.toString()}</p>}
          </div>
        </div>

        {/* Image URL and Furnished Toggle */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
          <div className="sm:col-span-2">
            <label className="block mb-1.5">Primary Image URL</label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/..."
              {...register('imageUrl')}
              className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium text-gray-800"
            />
          </div>

          <div className="flex items-center mt-5 sm:justify-end">
            <input
              id="furnished"
              type="checkbox"
              {...register('furnished')}
              className="h-4.5 w-4.5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded-lg cursor-pointer shrink-0"
            />
            <label htmlFor="furnished" className="ml-2 block text-xs font-semibold text-gray-700 cursor-pointer">
              Is Fully Furnished
            </label>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="pt-4 border-t border-gray-100 flex justify-end gap-3.5">
          <Link
            href="/dashboard/agent/properties"
            className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-bold text-center"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-5 rounded-xl text-xs shadow-md shadow-indigo-100 hover:shadow-indigo-200 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {isEdit ? 'Save Updates' : 'Publish Listing'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
