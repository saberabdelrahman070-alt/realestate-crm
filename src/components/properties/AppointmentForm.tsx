'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

interface AppointmentFormProps {
  propertyId: string;
  isAuthenticated: boolean;
}

export default function AppointmentForm({
  propertyId,
  isAuthenticated,
}: AppointmentFormProps) {
  const [scheduledAt, setScheduledAt] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) return;

    setLoading(true);
    setError(null);

    // Simple client validation
    if (!scheduledAt) {
      setError('Please select a viewing date and time.');
      setLoading(false);
      return;
    }

    const date = new Date(scheduledAt);
    if (date.getTime() < Date.now()) {
      setError('Appointment date must be in the future.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ propertyId, scheduledAt, notes }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to request viewing.');
        return;
      }

      setSuccess(true);
      setScheduledAt('');
      setNotes('');
    } catch (err) {
      console.error('Request viewing error:', err);
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-100/50 text-center space-y-3">
        <Calendar className="w-8 h-8 text-indigo-500 mx-auto" />
        <h3 className="font-bold text-gray-800 text-sm">Schedule a Viewing</h3>
        <p className="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
          Sign in to your client account to request in-person viewings, negotiate, and track appointments in real-time.
        </p>
        <Link
          href={`/login?callbackUrl=/properties`}
          className="inline-flex w-full items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-xl text-xs shadow-md transition-all cursor-pointer"
        >
          Sign In to Request
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl text-emerald-800 text-center space-y-3 animate-fadeIn">
        <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
        <h3 className="font-bold text-base">Viewing Requested!</h3>
        <p className="text-xs text-emerald-700 leading-relaxed">
          Your viewing appointment was successfully scheduled in the database. Our broker has been notified and will verify the date.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="mt-2 text-xs font-bold text-emerald-600 hover:text-emerald-700"
        >
          Request another viewing
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 mb-2">
        <Calendar className="w-4 h-4 text-indigo-500" /> Book Property Viewing
      </h3>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs flex gap-2 items-start">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Date & Time Select */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">Preferred Date & Time</label>
        <div className="relative">
          <input
            type="datetime-local"
            required
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            className="block w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-semibold text-gray-800 bg-white"
          />
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">Additional Notes <span className="text-gray-400 font-normal">(Opt)</span></label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. I prefer morning slots / I would like to check the plumbing"
          className="block w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all font-medium"
        />
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full flex justify-center items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl text-xs shadow-md shadow-indigo-100 hover:shadow-indigo-200 transition-all cursor-pointer disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Booking Appointment...
          </>
        ) : (
          <>
            <Clock className="w-3.5 h-3.5" />
            Book Viewing
          </>
        )}
      </button>
    </form>
  );
}
