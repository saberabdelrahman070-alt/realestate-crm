'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface AppointmentStatusSelectorProps {
  appointmentId: string;
  currentStatus: string;
}

export default function AppointmentStatusSelector({
  appointmentId,
  currentStatus,
}: AppointmentStatusSelectorProps) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextStatus = e.target.value;
    setLoading(true);
    try {
      const res = await fetch(`/api/agent/appointments/${appointmentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) {
        setStatus(nextStatus);
        router.refresh();
      }
    } catch (err) {
      console.error('Update appointment status error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative inline-block text-left">
      <select
        value={status}
        onChange={handleChange}
        disabled={loading}
        className={`block w-full px-2.5 py-1.5 border rounded-lg text-[10px] font-extrabold focus:outline-none bg-white cursor-pointer disabled:opacity-50 ${
          status === 'COMPLETED'
            ? 'border-emerald-200 text-emerald-700 bg-emerald-50'
            : status === 'CANCELLED'
            ? 'border-red-200 text-red-700 bg-red-50'
            : status === 'NO_SHOW'
            ? 'border-gray-200 text-gray-700 bg-gray-50'
            : 'border-indigo-200 text-indigo-700 bg-indigo-50'
        }`}
      >
        <option value="SCHEDULED">Scheduled</option>
        <option value="COMPLETED">Completed</option>
        <option value="CANCELLED">Cancelled</option>
        <option value="NO_SHOW">No Show</option>
      </select>
      {loading && (
        <div className="absolute right-1 top-2.5">
          <Loader2 className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
        </div>
      )}
    </div>
  );
}
