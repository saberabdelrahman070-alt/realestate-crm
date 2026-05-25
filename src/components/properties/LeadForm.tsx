'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { leadSchema } from '@/lib/validations/schemas';
import { Loader2, Send, CheckCircle, AlertCircle } from 'lucide-react';

interface LeadFormProps {
  propertyId: string;
  initialName?: string;
  initialEmail?: string;
  initialPhone?: string;
}

export default function LeadForm({
  propertyId,
  initialName = '',
  initialEmail = '',
  initialPhone = '',
}: LeadFormProps) {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      propertyId,
      name: initialName,
      email: initialEmail,
      phone: initialPhone,
      message: 'I am interested in this listing and would like to receive more details.',
      source: 'WEBSITE' as const,
    },
  });

  const onSubmit = async (values: any) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to submit inquiry. Please try again.');
        return;
      }

      setSuccess(true);
      reset();
    } catch (err) {
      console.error('Inquiry error:', err);
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl text-emerald-800 text-center space-y-3 animate-fadeIn">
        <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
        <h3 className="font-bold text-base">Inquiry Submitted!</h3>
        <p className="text-xs text-emerald-700 leading-relaxed">
          Your lead profile was successfully captured. The assigned broker will contact you shortly via email or phone.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="mt-2 text-xs font-bold text-emerald-600 hover:text-emerald-700"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <input type="hidden" {...register('propertyId')} value={propertyId} />

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs flex gap-2 items-start">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Name Input */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">Your Name</label>
        <input
          type="text"
          placeholder="John Doe"
          {...register('name')}
          className={`block w-full px-3.5 py-2 border rounded-xl text-xs focus:outline-none transition-all ${
            errors.name
              ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
              : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
          }`}
        />
        {errors.name && <p className="mt-1 text-[10px] text-red-600 font-semibold">{errors.name.message?.toString()}</p>}
      </div>

      {/* Email & Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
          <input
            type="email"
            placeholder="you@example.com"
            {...register('email')}
            className={`block w-full px-3.5 py-2 border rounded-xl text-xs focus:outline-none transition-all ${
              errors.email
                ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
            }`}
          />
          {errors.email && <p className="mt-1 text-[10px] text-red-600 font-semibold">{errors.email.message?.toString()}</p>}
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Phone Number</label>
          <input
            type="tel"
            placeholder="+201000000000"
            {...register('phone')}
            className={`block w-full px-3.5 py-2 border rounded-xl text-xs focus:outline-none transition-all ${
              errors.phone
                ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
            }`}
          />
          {errors.phone && <p className="mt-1 text-[10px] text-red-600 font-semibold">{errors.phone.message?.toString()}</p>}
        </div>
      </div>

      {/* Message */}
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">Message</label>
        <textarea
          rows={3}
          placeholder="I am interested in..."
          {...register('message')}
          className={`block w-full px-3.5 py-2 border rounded-xl text-xs focus:outline-none transition-all ${
            errors.message
              ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
              : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
          }`}
        />
        {errors.message && <p className="mt-1 text-[10px] text-red-600 font-semibold">{errors.message.message?.toString()}</p>}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="w-full flex justify-center items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl text-xs shadow-md shadow-indigo-100 hover:shadow-indigo-200 transition-all cursor-pointer disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Sending Inquiry...
          </>
        ) : (
          <>
            <Send className="w-3.5 h-3.5" />
            Send Inquiry
          </>
        )}
      </button>
    </form>
  );
}
