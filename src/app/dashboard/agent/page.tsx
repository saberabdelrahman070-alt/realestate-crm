import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Building2, MessageSquare, Calendar, Sparkles, TrendingUp, ArrowRight, User } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function AgentDashboardOverview() {
  const user = await getCurrentUser();
  if (!user) return null;

  const agentId = user.id;

  // 1. Query metrics
  const [activeListings, totalLeads, newLeads, scheduledViewings, closedDeals] = await Promise.all([
    db.property.count({ where: { agentId, status: 'APPROVED' } }),
    db.lead.count({ where: { assignedAgentId: agentId } }),
    db.lead.count({ where: { assignedAgentId: agentId, status: 'NEW' } }),
    db.viewingAppointment.count({
      where: {
        agentId,
        status: 'SCHEDULED',
        scheduledAt: { gte: new Date() },
      },
    }),
    db.deal.count({ where: { agentId } }),
  ]);

  // 2. Calculate dynamic commission estimate (summing agent deals)
  const deals = await db.deal.findMany({
    where: { agentId },
    select: { commission: true },
  });
  const commissionEstimate = deals.reduce((acc, curr) => acc + curr.commission, 0);

  // 3. Fetch Recent Leads
  const recentLeads = await db.lead.findMany({
    where: { assignedAgentId: agentId },
    take: 4,
    include: {
      property: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  // 4. Fetch Upcoming Appointments
  const recentAppointments = await db.viewingAppointment.findMany({
    where: {
      agentId,
      status: 'SCHEDULED',
      scheduledAt: { gte: new Date() },
    },
    take: 3,
    include: {
      property: true,
      client: true,
    },
    orderBy: { scheduledAt: 'asc' },
  });

  const stats = [
    { name: 'Active Listings', value: activeListings, icon: Building2, href: '/dashboard/agent/properties', color: 'text-indigo-600 bg-indigo-50' },
    { name: 'Total Leads', value: totalLeads, icon: MessageSquare, href: '/dashboard/agent/leads', color: 'text-blue-600 bg-blue-50' },
    { name: 'New Leads', value: newLeads, icon: Sparkles, href: '/dashboard/agent/leads', color: 'text-amber-600 bg-amber-50' },
    { name: 'Scheduled Tours', value: scheduledViewings, icon: Calendar, href: '/dashboard/agent/appointments', color: 'text-purple-600 bg-purple-50' },
    { name: 'Closed Deals', value: closedDeals, icon: TrendingUp, href: '/dashboard/agent/pipeline', color: 'text-emerald-600 bg-emerald-50' },
    { name: 'Est. Commission', value: `${commissionEstimate.toLocaleString()} EGP`, icon: TrendingUp, href: '/dashboard/agent/analytics', color: 'text-pink-600 bg-pink-50' },
  ];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Agent Dashboard Overview</h1>
        <p className="text-sm text-gray-500 mt-1">
          Monitor your active listings, handle assigned leads, and track your closed deals commission metrics.
        </p>
      </div>

      {/* Stats Counter Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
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
                <p className="text-2xl font-black text-gray-900 truncate max-w-[150px] sm:max-w-none">{stat.value}</p>
              </div>
              <div className={`p-4 rounded-xl ${stat.color} shrink-0 group-hover:scale-105 transition-all`}>
                <Icon className="w-6.5 h-6.5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main split sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Leads Board */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4">
              <h2 className="font-extrabold text-gray-900 text-base">Recently Assigned Leads</h2>
              <Link href="/dashboard/agent/leads" className="text-xs font-bold text-indigo-600 hover:text-indigo-500 flex items-center gap-1">
                Manage Leads <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentLeads.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-400 font-medium">
                No client leads assigned to you yet.
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentLeads.map((lead) => (
                  <div key={lead.id} className="py-4 flex justify-between items-center gap-4 text-xs font-medium">
                    <div className="min-w-0">
                      <p className="font-bold text-gray-800 truncate">{lead.name}</p>
                      <p className="text-[10px] text-gray-400 mt-1">
                        Inquired on <span className="font-bold">{lead.property.title}</span> &bull; {lead.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shadow-3xs border ${
                        lead.status === 'CLOSED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : lead.status === 'NEW'
                          ? 'bg-amber-50 text-amber-700 border-amber-100'
                          : lead.status === 'LOST'
                          ? 'bg-red-50 text-red-700 border-red-100'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                      }`}>
                        {lead.status}
                      </span>
                      <Link
                        href={`/dashboard/agent/leads/${lead.id}`}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-500 shrink-0"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Viewings Board */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6 h-full flex flex-col">
            <div className="flex justify-between items-center border-b border-gray-100 pb-4 shrink-0">
              <h2 className="font-extrabold text-gray-900 text-base">Viewing Schedule</h2>
              <Link href="/dashboard/agent/appointments" className="text-xs font-bold text-indigo-600 hover:text-indigo-500">
                All
              </Link>
            </div>

            {recentAppointments.length === 0 ? (
              <div className="flex-1 flex flex-col justify-center items-center text-center py-10">
                <Calendar className="w-10 h-10 text-gray-300 mb-2" />
                <p className="text-xs font-semibold text-gray-500">No scheduled property viewings.</p>
              </div>
            ) : (
              <div className="space-y-4 flex-1 overflow-y-auto">
                {recentAppointments.map((app) => (
                  <div key={app.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100/50 space-y-3 text-xs font-medium">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-indigo-600 font-extrabold bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
                        {app.scheduledAt.toLocaleDateString()}
                      </span>
                      <span className="text-[10px] text-gray-400 font-bold">
                        {app.scheduledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-extrabold text-gray-900 truncate">{app.property.title}</p>
                      <p className="text-[10px] text-gray-400">Client: {app.client?.name || app.client?.email || 'Public Visitor'}</p>
                    </div>
                    {app.notes && (
                      <p className="p-2.5 bg-white border border-gray-100/40 rounded-xl text-[10px] text-gray-500 italic">
                        "{app.notes}"
                      </p>
                    )}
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
