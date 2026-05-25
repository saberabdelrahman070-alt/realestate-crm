'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Loader2 } from 'lucide-react';

interface SavePropertyButtonProps {
  propertyId: string;
  isInitiallySaved: boolean;
  isAuthenticated: boolean;
}

export default function SavePropertyButton({
  propertyId,
  isInitiallySaved,
  isAuthenticated,
}: SavePropertyButtonProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(isInitiallySaved);
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    if (!isAuthenticated) {
      // Redirect to login
      router.push(`/login?callbackUrl=/properties`);
      return;
    }

    setLoading(true);
    try {
      if (saved) {
        // DELETE request
        const res = await fetch(`/api/saved-properties?propertyId=${propertyId}`, {
          method: 'DELETE',
        });
        if (res.ok) {
          setSaved(false);
        }
      } else {
        // POST request
        const res = await fetch('/api/saved-properties', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ propertyId }),
        });
        if (res.ok) {
          setSaved(true);
        }
      }
      router.refresh(); // Refresh layouts to update dashboard counts
    } catch (err) {
      console.error('Toggle saved property error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all border cursor-pointer ${
        saved
          ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
      }`}
    >
      {loading ? (
        <Loader2 className="w-4.5 h-4.5 animate-spin" />
      ) : (
        <Heart className={`w-4.5 h-4.5 ${saved ? 'fill-current text-red-600' : 'text-gray-400'}`} />
      )}
      <span>{saved ? 'Saved' : 'Save Property'}</span>
    </button>
  );
}
