'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, Loader2, CheckCircle2, AlertCircle, Award, FileText } from 'lucide-react';

export default function AgentProfilePage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('');

  // Agent Specific
  const [bio, setBio] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [status, setStatus] = useState('');

  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            setName(data.user.name);
            setEmail(data.user.email);
            setPhone(data.user.phone || '');
            setRole(data.user.role);

            if (data.user.agentProfile) {
              setBio(data.user.agentProfile.bio || '');
              setSpecialization(data.user.agentProfile.specialization || '');
              setExperienceYears(data.user.agentProfile.experienceYears?.toString() || '0');
              setLicenseNumber(data.user.agentProfile.licenseNumber || '');
              setStatus(data.user.agentProfile.status || 'PENDING');
            }
          }
        }
      } catch (err) {
        console.error('Error fetching agent profile:', err);
      } finally {
        setFetching(false);
      }
    }
    loadProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          bio,
          specialization,
          experienceYears,
          licenseNumber,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to update profile.');
        return;
      }

      setSuccess(true);
      router.refresh(); // Refresh dashboard layouts
    } catch (err) {
      console.error('Update agent profile error:', err);
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Agent Profile Settings</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your personal details, brokerage specialties, experience, and licensing status.
        </p>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
        <div className="flex justify-between items-center border-b border-gray-100 pb-4 mb-2">
          <h3 className="font-extrabold text-gray-900 text-lg flex items-center gap-2">
            <User className="w-5 h-5 text-indigo-500" /> Professional Broker Profile
          </h3>
          <span className={`px-3 py-1 rounded-xl text-[10px] font-extrabold border uppercase ${
            status === 'APPROVED'
              ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
              : 'bg-amber-50 border-amber-100 text-amber-700 animate-pulse'
          }`}>
            {status} AGENT
          </span>
        </div>

        {success && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs flex gap-2.5 items-center">
            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
            <span>Profile and specialized credentials updated successfully!</span>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-100 text-red-800 text-xs flex gap-2.5 items-center">
            <AlertCircle className="w-4.5 h-4.5 text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 text-xs font-semibold text-gray-700">
          {/* Contact Group */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
              />
            </div>
            <div>
              <label className="block mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
              />
            </div>
            <div>
              <label className="block mb-1.5">Phone Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
              />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-6 space-y-5">
            <h4 className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-indigo-500" /> Specialty & Background Info
            </h4>

            {/* Specialization & Experience */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block mb-1.5">Area of Specialization</label>
                <input
                  type="text"
                  required
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g. Commercial Office leasing, Luxury Villa sales"
                  className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium text-gray-800"
                />
              </div>
              <div>
                <label className="block mb-1.5">Years of Experience</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium text-gray-800"
                />
              </div>
            </div>

            {/* License */}
            <div>
              <label className="block mb-1.5">Broker License Number</label>
              <input
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                placeholder="RE-LIC-XXXXX"
                className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium text-gray-800"
              />
            </div>

            {/* Bio */}
            <div>
              <label className="block mb-1.5">Professional Bio</label>
              <textarea
                rows={4}
                required
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Brief summary of your professional background, achievements, and sales specialties."
                className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl text-sm shadow-md shadow-indigo-100 hover:shadow-indigo-200 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4.5 h-4.5 animate-spin" />
                Updating agent settings...
              </>
            ) : (
              'Save Agent Profile'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
