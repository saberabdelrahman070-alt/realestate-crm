'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Briefcase, Mail, Lock, Phone, UserPlus, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { registerSchema } from '@/lib/validations/schemas';

export default function RegisterPage() {
  const router = useRouter();

  // Basic Form States
  const [role, setRole] = useState<'CLIENT' | 'AGENT'>('CLIENT');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Agent Specific States
  const [bio, setBio] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [licenseNumber, setLicenseNumber] = useState('');

  // UI States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});

    const formData: Record<string, any> = {
      name,
      email,
      phone,
      password,
      role,
    };

    if (role === 'AGENT') {
      formData.bio = bio;
      formData.specialization = specialization;
      formData.experienceYears = experienceYears;
      formData.licenseNumber = licenseNumber;
    }

    // Validate inputs
    const result = registerSchema.safeParse(formData);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          errors[issue.path[0].toString()] = issue.message;
        }
      });
      setFieldErrors(errors);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Registration failed. Please check details.');
        setLoading(false);
        return;
      }

      // Registration & Auto-login Success
      router.refresh();
      if (role === 'AGENT') {
        // Redirect to agent panel (which will show pending/approval state)
        router.push('/dashboard/agent');
      } else {
        router.push('/dashboard/client');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError('A network error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <>
      <div className="text-center mb-6">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Create Account</h2>
        <p className="mt-2 text-sm text-gray-500">
          Get started with EstatePro CRM
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Role Selection Tabs */}
      <div className="grid grid-cols-2 gap-3 mb-6 p-1.5 bg-gray-100 rounded-xl">
        <button
          type="button"
          onClick={() => {
            setRole('CLIENT');
            setFieldErrors({});
          }}
          className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            role === 'CLIENT'
              ? 'bg-white text-indigo-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <User className="w-4 h-4" />
          Client Account
        </button>
        <button
          type="button"
          onClick={() => {
            setRole('AGENT');
            setFieldErrors({});
          }}
          className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
            role === 'AGENT'
              ? 'bg-white text-indigo-600 shadow-sm'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          Agent Profile
        </button>
      </div>

      {role === 'AGENT' && (
        <div className="mb-5 p-3 rounded-xl bg-indigo-50 border border-indigo-100/50 text-indigo-800 text-xs flex gap-2.5 items-center">
          <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>Agent registrations are placed in a <strong>PENDING</strong> state until verified by our admin.</span>
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        {/* Full Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-1">
            Full Name
          </label>
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            className={`block w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
              fieldErrors.name
                ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
            }`}
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.name}</p>
          )}
        </div>

        {/* Email Address */}
        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1">
            Email Address
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Mail className="w-4.5 h-4.5" />
            </div>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
              className={`block w-full pl-11 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                fieldErrors.email
                  ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                  : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.email}</p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-1">
            Phone Number
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Phone className="w-4.5 h-4.5" />
            </div>
            <input
              id="phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+201000000000"
              className={`block w-full pl-11 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                fieldErrors.phone
                  ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                  : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
            />
          </div>
          {fieldErrors.phone && (
            <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.phone}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1">
            Password
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Lock className="w-4.5 h-4.5" />
            </div>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="•••••••• (Min 8 characters)"
              className={`block w-full pl-11 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                fieldErrors.password
                  ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                  : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
            />
          </div>
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.password}</p>
          )}
        </div>

        {/* AGENT DYNAMIC FIELDS */}
        {role === 'AGENT' && (
          <div className="border-t border-gray-100 pt-4 mt-4 space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-gray-800">Agent Professional Profile</h3>

            {/* Specialization */}
            <div>
              <label htmlFor="specialization" className="block text-sm font-semibold text-gray-700 mb-1">
                Specialization / Area of Focus
              </label>
              <input
                id="specialization"
                type="text"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="e.g. Luxury Villas, Commercial, New Cairo"
                className={`block w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                  fieldErrors.specialization
                    ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                    : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
                }`}
              />
              {fieldErrors.specialization && (
                <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.specialization}</p>
              )}
            </div>

            {/* Experience Years & License */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="experienceYears" className="block text-sm font-semibold text-gray-700 mb-1">
                  Years of Experience
                </label>
                <input
                  id="experienceYears"
                  type="number"
                  min="0"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className={`block w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                    fieldErrors.experienceYears
                      ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                      : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
                  }`}
                />
              </div>
              <div>
                <label htmlFor="licenseNumber" className="block text-sm font-semibold text-gray-700 mb-1">
                  License Number <span className="text-gray-400 font-normal">(Opt)</span>
                </label>
                <input
                  id="licenseNumber"
                  type="text"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="RE-LIC-XXXXX"
                  className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            {/* Bio */}
            <div>
              <label htmlFor="bio" className="block text-sm font-semibold text-gray-700 mb-1">
                Professional Bio
              </label>
              <textarea
                id="bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your real estate experience, achievements, and dedication to helping clients find the perfect match."
                className={`block w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                  fieldErrors.bio
                    ? 'border-red-300 focus:ring-2 focus:ring-red-100 focus:border-red-500'
                    : 'border-gray-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
                }`}
              />
              {fieldErrors.bio && (
                <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.bio}</p>
              )}
            </div>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-4 rounded-xl text-sm font-semibold shadow-md shadow-indigo-100 hover:shadow-indigo-200 transition-all cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              <UserPlus className="w-4 h-4" />
              Sign Up
            </>
          )}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-500">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
            Sign in instead
          </Link>
        </p>
      </div>
    </>
  );
}
