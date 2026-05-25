'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

interface PropertyApprovalButtonsProps {
  propertyId: string;
  currentStatus: string;
}

export default function PropertyApprovalButtons({
  propertyId,
  currentStatus,
}: PropertyApprovalButtonsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<'APPROVE' | 'REJECT' | null>(null);

  const handleUpdate = async (nextStatus: 'APPROVED' | 'REJECTED') => {
    setLoading(nextStatus === 'APPROVED' ? 'APPROVE' : 'REJECT');
    try {
      const res = await fetch(`/api/admin/properties/${propertyId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) {
        router.refresh();
      }
    } catch (err) {
      console.error('Property status toggle error:', err);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex gap-2 justify-end">
      {/* Approve button */}
      {currentStatus !== 'APPROVED' && (
        <button
          onClick={() => handleUpdate('APPROVED')}
          disabled={!!loading}
          className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 px-3 py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer transition-all disabled:opacity-50"
        >
          {loading === 'APPROVE' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <CheckCircle className="w-3.5 h-3.5 shrink-0" />
          )}
          Approve listing
        </button>
      )}

      {/* Reject button */}
      {currentStatus !== 'REJECTED' && (
        <button
          onClick={() => handleUpdate('REJECTED')}
          disabled={!!loading}
          className="inline-flex items-center gap-1 bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 px-3 py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer transition-all disabled:opacity-50"
        >
          {loading === 'REJECT' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <XCircle className="w-3.5 h-3.5 shrink-0" />
          )}
          Reject
        </button>
      )}
    </div>
  );
}
