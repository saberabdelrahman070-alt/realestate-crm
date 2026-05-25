'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, PlusCircle, CheckCircle2 } from 'lucide-react';

interface LeadFollowUpFormProps {
  leadId: string;
}

export default function LeadFollowUpForm({ leadId }: LeadFollowUpFormProps) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [nextFollowUpAt, setNextFollowUpAt] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note) return;

    setLoading(true);
    setSuccess(false);

    try {
      const res = await fetch(`/api/agent/leads/${leadId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note, nextFollowUpAt: nextFollowUpAt || undefined }),
      });

      if (res.ok) {
        setNote('');
        setNextFollowUpAt('');
        setSuccess(true);
        router.refresh();
      }
    } catch (err) {
      console.error('Add follow up note error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="font-bold text-gray-900 text-sm">Add Follow-Up Log</h3>

      {success && (
        <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-[10px] font-bold flex gap-2 items-center">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Follow-up log created!</span>
        </div>
      )}

      {/* Note Area */}
      <div>
        <textarea
          rows={3}
          required
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Called client John. He is interested in down payment options and will discuss with family."
          className="block w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium"
        />
      </div>

      {/* Next Follow Up Alarm */}
      <div>
        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Schedule Next Follow-Up (Optional)</label>
        <input
          type="datetime-local"
          value={nextFollowUpAt}
          onChange={(e) => setNextFollowUpAt(e.target.value)}
          className="block w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-semibold text-gray-800 bg-white"
        />
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={loading || !note}
        className="w-full flex justify-center items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-md shadow-indigo-100 hover:shadow-indigo-200 transition-all cursor-pointer disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Saving Log...
          </>
        ) : (
          <>
            <PlusCircle className="w-3.5 h-3.5" />
            Add Timeline Note
          </>
        )}
      </button>
    </form>
  );
}
