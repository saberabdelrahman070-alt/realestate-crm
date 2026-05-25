import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Heart, MessageSquare, Calendar, Compass, ArrowRight, Clock, Building2 } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function ClientDashboardOverview() {
  const user = await getCurrentUser();
  if (!user) return null;

  const userId = user.id;

  // 1. Fetch counts
  const [savedCount, inquiriesCount, upcomingViewingsCount] = await Promise.all([
    db.savedProperty.count({ where: { userId } }),
    db.lead.count({ where: { clientId: userId } }),
    db.viewingAppointment.count({
      where: {
        clientId: userId,
        scheduledAt: { gte: new Date() },
      },
    }),
  ]);

  // 2. Fetch Recent Saved Properties
  const recentSaved = await db.savedProperty.findMany({
    where: { userId },
    take: 3,
    include: {
      property: {
        include: {
          location: true,
          category: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  // 3. Fetch Recent Inquiries
  const recentInquiries = await db.lead.findMany({
    where: { clientId: userId },
    take: 4,
    include: {
      property: {
        include: {
          location: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  // 4. Fetch Upcoming appointments
  const upcomingAppointments = await db.viewingAppointment.findMany({
    where: {
      clientId: userId,
      scheduledAt: { gte: new Date() },
    },
    take: 3,
    include: {
      property: {
        include: {
          location: true,
        },
      },
      agent: true,
    },
    orderBy: { scheduledAt: 'asc' },
  });

  const stats = [
    { name: 'Saved Properties', value: savedCount, icon: Heart, href: '/dashboard/client/saved', color: 'text-red-600 bg-red-50' },
    { name: 'Submitted Inquiries', value: inquiriesCount, icon: MessageSquare, href: '/dashboard/client/inquiries', color: 'text-blue-600 bg-blue-50' },
    { name: 'Upcoming Viewings', value: upcomingViewingsCount, icon: Calendar, href: '/dashboard/client/appointments', color: 'text-emerald-600 bg-emerald-50' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Hello, {user.name}!</h1>
        <p className="text-sm text-gray-500 font-medium mt-1">
          Welcome to your Client Portal. Manage your saved properties, review inquiries, and track scheduled viewing appointments.
        </p>
      </div>

      {/* Stats Counter Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.name}
              href={stat.href}
              className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all flex items-center justify-between group"
            >
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{stat.name}</p>
                <p className="text-3xl font-black text-gray-900">{stat.value}</p>
              </div>
              <div className={`p-4 rounded-xl ${stat.color} group-hover:scale-105 transition-all`}>
                <Icon className="w-6 h-6" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT & CENTER PANELS: Saved Properties & Inquiry statuses */}
        <div className="lg:col-span-2 space-y-8">
          {/* Recent Saved Properties */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4">
              <h2 className="font-extrabold text-gray-900 text-base">Recently Saved Properties</h2>
              <Link href="/dashboard/client/saved" className="text-xs font-bold text-indigo-600 hover:text-indigo-500 flex items-center gap-1">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentSaved.length === 0 ? (
              <div className="text-center py-8">
                <Building2 className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                <p className="text-xs font-semibold text-gray-500">You haven't saved any listings yet.</p>
                <Link href="/properties" className="mt-3 inline-flex text-xs font-bold text-indigo-600 hover:text-indigo-500">
                  Explore properties
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {recentSaved.map((s) => (
                  <div key={s.id} className="group border border-gray-100 rounded-2xl overflow-hidden hover:shadow-xs transition-shadow">
                    <div className="h-32 bg-gray-100 overflow-hidden relative">
                      <img
                        src={s.property.imageUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=300&fit=crop'}
                        alt={s.property.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform"
                      />
                    </div>
                    <div className="p-3 space-y-1">
                      <h4 className="font-bold text-gray-800 text-xs truncate group-hover:text-indigo-600 transition-colors">
                        <Link href={`/properties/${s.property.slug}`}>{s.property.title}</Link>
                      </h4>
                      <p className="text-[10px] text-gray-400 font-semibold truncate flex items-center gap-0.5">
                        <Compass className="w-3 h-3 text-gray-400 shrink-0" />
                        {s.property.location.neighborhood}, {s.property.location.city}
                      </p>
                      <p className="text-xs font-extrabold text-indigo-600 mt-1">{s.property.price.toLocaleString()} EGP</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submitted inquiries */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4">
              <h2 className="font-extrabold text-gray-900 text-base">Inquiry Pipeline Status</h2>
              <Link href="/dashboard/client/inquiries" className="text-xs font-bold text-indigo-600 hover:text-indigo-500 flex items-center gap-1">
                All Inquiries <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentInquiries.length === 0 ? (
              <div className="text-center py-6 text-xs text-gray-400 font-medium">
                No active inquiries recorded on the portal.
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentInquiries.map((inq) => (
                  <div key={inq.id} className="py-3 flex justify-between items-center gap-4 text-xs font-medium">
                    <div className="min-w-0">
                      <p className="font-bold text-gray-800 truncate hover:text-indigo-600">
                        <Link href={`/properties/${inq.property.slug}`}>{inq.property.title}</Link>
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        Inquired on {inq.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shadow-2xs border ${
                      inq.status === 'CLOSED'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        : inq.status === 'LOST'
                        ? 'bg-red-50 text-red-700 border-red-100'
                        : inq.status === 'NEGOTIATING'
                        ? 'bg-amber-50 text-amber-700 border-amber-100'
                        : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                    }`}>
                      {inq.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Upcoming viewings */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6 h-full flex flex-col">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4 shrink-0">
              <h2 className="font-extrabold text-gray-900 text-base">Upcoming Tours</h2>
              <Link href="/dashboard/client/appointments" className="text-xs font-bold text-indigo-600 hover:text-indigo-500">
                All
              </Link>
            </div>

            {upcomingAppointments.length === 0 ? (
              <div className="flex-1 flex flex-col justify-center items-center text-center py-10">
                <Calendar className="w-10 h-10 text-gray-300 mb-2" />
                <p className="text-xs font-semibold text-gray-500">No upcoming tours scheduled.</p>
              </div>
            ) : (
              <div className="space-y-4 flex-1 overflow-y-auto">
                {upcomingAppointments.map((app) => (
                  <div key={app.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100/50 space-y-3">
                    <div className="flex gap-2 justify-between items-start">
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md uppercase">
                        <Clock className="w-3 h-3 shrink-0" /> {app.status}
                      </span>
                      <span className="text-[10px] text-gray-400 font-bold">
                        {app.scheduledAt.toLocaleDateString()}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-extrabold text-gray-900 leading-tight truncate hover:text-indigo-600">
                        <Link href={`/properties/${app.property.slug}`}>{app.property.title}</Link>
                      </p>
                      <p className="text-[10px] text-gray-400 font-semibold flex items-center gap-0.5">
                        <Compass className="w-3.5 h-3.5 text-gray-400" />
                        {app.property.location.neighborhood}
                      </p>
                    </div>
                    <div className="text-[10px] text-gray-500 leading-relaxed bg-white border border-gray-100/40 p-2.5 rounded-xl font-medium">
                      <p className="font-bold text-gray-700">Broker: {app.agent.name}</p>
                      {app.notes && <p className="mt-1 text-gray-400 italic">"{app.notes}"</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
