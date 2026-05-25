'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Loader2 } from 'lucide-react';

interface DeletePropertyButtonProps {
  propertyId: string;
}

export default function DeletePropertyButton({ propertyId }: DeletePropertyButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      'Are you absolutely sure you want to delete this listing? This action is irreversible.'
    );
    if (!confirmDelete) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/agent/properties/${propertyId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || 'Failed to delete property.');
        return;
      }

      router.refresh(); // Refresh database table
    } catch (err) {
      console.error('Delete property error:', err);
      alert('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="p-1.5 text-gray-400 hover:text-red-600 transition-colors bg-gray-50 hover:bg-red-50 rounded-lg cursor-pointer disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-red-600" />
      ) : (
        <Trash2 className="w-4 h-4" />
      )}
    </button>
  );
}
