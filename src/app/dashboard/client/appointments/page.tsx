import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Calendar, Compass, Clock, Phone, Mail } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function ClientAppointmentsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const appointments = await db.viewingAppointment.findMany({
    where: { clientId: user.id },
    include: {
      property: {
        include: {
          location: true,
        },
      },
      agent: true,
    },
    orderBy: { scheduledAt: 'desc' },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Viewing Appointments</h1>
        <p className="text-sm text-gray-500 font-medium mt-1">
          Track upcoming physical property tours, completed viewings, or cancelled slot requests.
        </p>
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Viewings Scheduled</h3>
          <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
            You haven't requested any property viewings yet. Click the calendar button on any property page to select a tour slot!
          </p>
          <Link
            href="/properties"
            className="mt-6 inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md transition-all"
          >
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {appointments.map((app) => (
            <div
              key={app.id}
              className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4 hover:shadow-md transition-shadow"
            >
              {/* Header: Date, Time & Status */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
                <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-extrabold">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>{app.scheduledAt.toLocaleDateString()} &bull; {app.scheduledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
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
              </div>

              {/* Property Details */}
              <div>
                <h3 className="font-extrabold text-gray-900 text-sm hover:text-indigo-600 truncate">
                  <Link href={`/properties/${app.property.slug}`}>{app.property.title}</Link>
                </h3>
                <p className="text-[10px] text-gray-400 font-semibold truncate flex items-center gap-0.5 mt-1">
                  <Compass className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  {app.property.location.neighborhood}, {app.property.location.city}
                </p>
              </div>

              {/* Notes */}
              {app.notes && (
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100/40 text-[11px] font-medium text-gray-500 italic">
                  "{app.notes}"
                </div>
              )}

              {/* Agent contact */}
              <div className="pt-2 flex items-center justify-between gap-4 text-xs border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <img
                    src={app.agent.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop'}
                    alt={app.agent.name}
                    className="w-7 h-7 rounded-full object-cover border border-gray-100"
                  />
                  <span className="font-bold text-gray-700">{app.agent.name}</span>
                </div>
                <div className="flex gap-3 font-bold text-gray-500 scale-90">
                  <a href={`tel:${app.agent.phone || ''}`} className="hover:text-indigo-600"><Phone className="w-4 h-4 text-indigo-500" /></a>
                  <a href={`mailto:${app.agent.email}`} className="hover:text-indigo-600"><Mail className="w-4 h-4 text-indigo-500" /></a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
