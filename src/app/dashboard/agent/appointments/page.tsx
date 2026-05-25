import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Calendar, Compass, Phone, Mail, Clock } from 'lucide-react';
import AppointmentStatusSelector from '@/components/dashboard/AppointmentStatusSelector';

export const revalidate = 0; // Dynamic

export default async function AgentAppointmentsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const appointments = await db.viewingAppointment.findMany({
    where: { agentId: user.id },
    include: {
      property: {
        include: {
          location: true,
        },
      },
      client: true,
    },
    orderBy: { scheduledAt: 'desc' },
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Scheduled Property Viewings</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review, conduct, and update statuses of scheduled physical property tours with prospective buyers.
        </p>
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Scheduled Tours</h3>
          <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
            There are currently no viewing tours scheduled on your property listings. Leads requesting viewings will appear here automatically.
          </p>
        </div>
      ) : (
        /* Table of appointments */
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold text-gray-500">
              <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4">Client Details</th>
                  <th scope="col" className="px-6 py-4">Target Property</th>
                  <th scope="col" className="px-6 py-4">Tour Date & Time</th>
                  <th scope="col" className="px-6 py-4">Broker Notes</th>
                  <th scope="col" className="px-6 py-4">Status Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {appointments.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                    {/* Client info */}
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <p className="font-bold text-gray-900 text-sm leading-none">
                          {app.client?.name || 'Public Visitor'}
                        </p>
                        <div className="flex gap-2.5 text-[10px] text-gray-400 font-semibold pt-1">
                          {app.client?.phone && <span className="flex items-center gap-0.5"><Phone className="w-3 h-3 text-gray-400 shrink-0" /> {app.client.phone}</span>}
                          <span className="flex items-center gap-0.5"><Mail className="w-3 h-3 text-gray-400 shrink-0" /> {app.client?.email || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    {/* Target Property */}
                    <td className="px-6 py-4 min-w-[200px]">
                      <div className="min-w-0">
                        <p className="font-bold text-gray-800 truncate hover:text-indigo-600">
                          <Link href={`/properties/${app.property.slug}`}>{app.property.title}</Link>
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
                    {/* Notes */}
                    <td className="px-6 py-4 text-gray-500 font-medium max-w-[200px]">
                      {app.notes ? (
                        <p className="truncate italic">"{app.notes}"</p>
                      ) : (
                        <span className="text-gray-300">No notes provided</span>
                      )}
                    </td>
                    {/* Status inline selector */}
                    <td className="px-6 py-4">
                      <AppointmentStatusSelector
                        appointmentId={app.id}
                        currentStatus={app.status}
                      />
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
