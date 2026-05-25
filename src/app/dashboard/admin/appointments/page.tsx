import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Calendar, Compass, Clock, Phone, Mail, User } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function AdminAppointmentsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') return null;

  // Query all appointments
  const appointments = await db.viewingAppointment.findMany({
    include: {
      property: {
        include: {
          location: true,
        },
      },
      client: true,
      agent: true,
    },
    orderBy: { scheduledAt: 'desc' },
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Viewing Appointments Log</h1>
        <p className="text-sm text-gray-500 mt-1">
          Complete administrative log of all physical and virtual property tours requested across the agency.
        </p>
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Appointments Recorded</h3>
          <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
            There are currently no scheduled viewing tours recorded on the system.
          </p>
        </div>
      ) : (
        /* Appointments Table */
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold text-gray-500">
              <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4">Client Name</th>
                  <th scope="col" className="px-6 py-4">Target Property</th>
                  <th scope="col" className="px-6 py-4">Tour Date & Time</th>
                  <th scope="col" className="px-6 py-4">Assigned Agent</th>
                  <th scope="col" className="px-6 py-4">Status State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {appointments.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                    {/* Client info */}
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-gray-900 text-sm leading-none">
                          {app.client?.name || 'Public Visitor'}
                        </p>
                        <p className="text-[10px] text-gray-400 mt-1 font-semibold">{app.client?.email || 'N/A'}</p>
                      </div>
                    </td>

                    {/* Target Property */}
                    <td className="px-6 py-4 max-w-[200px]">
                      <div className="min-w-0">
                        <p className="font-bold text-gray-800 truncate hover:text-indigo-600">
                          <Link href={`/properties/${app.property.slug}`} target="_blank">{app.property.title}</Link>
                        </p>
                        <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-0.5">
                          <Compass className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          {app.property.location.neighborhood}, {app.property.location.city}
                        </p>
                      </div>
                    </td>

                    {/* Date/Time */}
                    <td className="px-6 py-4 text-gray-900 font-extrabold flex items-center gap-1.5 mt-2">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{app.scheduledAt.toLocaleDateString()} &bull; {app.scheduledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </td>

                    {/* Agent info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <img
                          src={app.agent.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop'}
                          alt={app.agent.name}
                          className="w-6 h-6 rounded-full object-cover border border-gray-100"
                        />
                        <span className="font-bold text-gray-800">{app.agent.name}</span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        app.status === 'COMPLETED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : app.status === 'CANCELLED'
                          ? 'bg-red-50 text-red-700 border-red-100'
                          : app.status === 'NO_SHOW'
                          ? 'bg-gray-50 text-gray-700 border-gray-100'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                      }`}>
                        {app.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
