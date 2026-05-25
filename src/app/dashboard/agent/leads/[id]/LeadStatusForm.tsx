'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, CheckCircle2, ShieldCheck } from 'lucide-react';

interface LeadStatusFormProps {
  leadId: string;
  currentStatus: string;
}

export default function LeadStatusForm({ leadId, currentStatus }: LeadStatusFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextStatus = e.target.value;
    if (nextStatus === 'CLOSED') {
      const confirmClose = window.confirm(
        'Marking this lead as CLOSED will automatically log a Deal record and calculate your commission. Proceed?'
      );
      if (!confirmClose) {
        e.target.value = status;
        return;
      }
    }

    setLoading(true);
    setSuccess(false);

    try {
      const res = await fetch(`/api/agent/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) {
        setStatus(nextStatus);
        setSuccess(true);
        router.refresh();
      }
    } catch (err) {
      console.error('Update status error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="font-bold text-gray-900 text-sm">Update Lead Stage</h3>

      {success && (
        <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-[10px] font-bold flex gap-2 items-center">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Pipeline status updated successfully!</span>
        </div>
      )}

      <div className="relative">
        <select
          value={status}
          onChange={handleStatusChange}
          disabled={loading}
          className="block w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none bg-white font-semibold text-gray-800 disabled:opacity-50"
        >
          <option value="NEW">New Inquiry</option>
          <option value="CONTACTED">Contacted Client</option>
          <option value="VIEWING_SCHEDULED">Viewing Scheduled</option>
          <option value="NEGOTIATING">In Negotiations</option>
          <option value="CLOSED">Closed Deal 🎉</option>
          <option value="LOST">Lost Lead</option>
        </select>
        {loading && (
          <div className="absolute right-8 top-3">
            <Loader2 className="w-4.5 h-4.5 text-indigo-500 animate-spin" />
          </div>
        )}
      </div>

      {status === 'CLOSED' && (
        <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 text-[10px] text-emerald-800 flex gap-2 items-center">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>A Deal and commission record is logged for this lead.</span>
        </div>
      )}
    </div>
  );
}
