import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import {
  Users,
  Building,
  Sparkles,
  MessageSquare,
  Calendar,
  TrendingUp,
  ShieldCheck,
  FolderTree,
  MapPin,
  ArrowRight
} from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function AdminDashboardOverview() {
  const user = await getCurrentUser();
  if (!user) return null;

  // 1. Compile Agency-Wide Statistics
  const [
    totalUsers,
    totalClients,
    totalAgents,
    totalProperties,
    pendingProperties,
    totalLeads,
    scheduledViewings,
    closedDeals,
    pendingAgents
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { role: 'CLIENT' } }),
    db.user.count({ where: { role: 'AGENT' } }),
    db.property.count(),
    db.property.count({ where: { status: 'PENDING' } }),
    db.lead.count(),
    db.viewingAppointment.count({ where: { status: 'SCHEDULED' } }),
    db.deal.count(),
    db.agentProfile.count({ where: { status: 'PENDING' } }),
  ]);

  // Sum up estimated revenue / commission
  const deals = await db.deal.findMany({ select: { commission: true } });
  const estimatedRevenue = deals.reduce((acc, curr) => acc + curr.commission, 0);

  const stats = [
    { name: 'Total Accounts', value: totalUsers, sub: `${totalClients} Clients / ${totalAgents} Agents`, icon: Users, color: 'text-indigo-600 bg-indigo-50', href: '/dashboard/admin/users' },
    { name: 'Total Listings', value: totalProperties, sub: `${pendingProperties} Pending Approval`, icon: Building, color: 'text-blue-600 bg-blue-50', href: '/dashboard/admin/properties' },
    { name: 'Inquiries / Leads', value: totalLeads, sub: 'Direct CRM capture', icon: MessageSquare, color: 'text-amber-600 bg-amber-50', href: '/dashboard/admin/leads' },
    { name: 'Active Viewings', value: scheduledViewings, sub: 'Tours scheduled', icon: Calendar, color: 'text-purple-600 bg-purple-50', href: '/dashboard/admin/appointments' },
    { name: 'Closed Deals', value: closedDeals, sub: 'Sales pipeline closed', icon: TrendingUp, color: 'text-emerald-600 bg-emerald-50', href: '/dashboard/admin/analytics' },
    { name: 'Agency Revenue', value: `${estimatedRevenue.toLocaleString()} EGP`, sub: 'Accrued commissions', icon: TrendingUp, color: 'text-pink-600 bg-pink-50', href: '/dashboard/admin/analytics' },
  ];

  // Fetch pending items for quick action lists
  const pendingAgentApplications = await db.user.findMany({
    where: {
      role: 'AGENT',
      agentProfile: {
        status: 'PENDING',
      },
    },
    include: { agentProfile: true },
    take: 3,
  });

  const pendingPropertyApprovals = await db.property.findMany({
    where: { status: 'PENDING' },
    include: { location: true, category: true },
    take: 3,
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Agency Administrative Cockpit</h1>
        <p className="text-sm text-gray-500 mt-1">
          Full CRM administration panel. Moderate listings, verify agent applicants, audit appointments, and review agency earnings.
        </p>
      </div>

      {/* Warning Notice if pending applications exist */}
      {(pendingAgents > 0 || pendingProperties > 0) && (
        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 text-amber-800 text-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              You have <strong>{pendingAgents} pending agent applications</strong> and <strong>{pendingProperties} properties</strong> requiring immediate administrative moderation review.
            </span>
          </div>
          <Link href="/dashboard/admin/agents" className="font-bold hover:text-amber-900 text-[11px] uppercase tracking-wider shrink-0 flex items-center gap-1">
            Review Applications <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Stats Counter Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                <p className="text-2xl font-black text-gray-900">{stat.value}</p>
                <p className="text-[10px] text-gray-400 font-semibold">{stat.sub}</p>
              </div>
              <div className={`p-4 rounded-xl ${stat.color} group-hover:scale-105 transition-all`}>
                <Icon className="w-6 h-6" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Dual Moderation Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Agents */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-4">
            <h2 className="font-extrabold text-gray-900 text-base">Pending Agent Applications</h2>
            <Link href="/dashboard/admin/agents" className="text-xs font-bold text-indigo-600 hover:text-indigo-500">
              Moderate Agents
            </Link>
          </div>

          {pendingAgentApplications.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-400 font-semibold italic">
              No pending applications found.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {pendingAgentApplications.map((agent) => (
                <div key={agent.id} className="py-3 flex justify-between items-center gap-4 text-xs font-medium">
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 leading-none">{agent.name}</p>
                    <p className="text-[10px] text-gray-400 mt-1 capitalize truncate">
                      Specialization: {agent.agentProfile?.specialization} &bull; {agent.agentProfile?.experienceYears} Years Exp
                    </p>
                  </div>
                  <Link
                    href="/dashboard/admin/agents"
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-500"
                  >
                    Moderate
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Properties */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-4">
            <h2 className="font-extrabold text-gray-900 text-base">Pending Property Listings</h2>
            <Link href="/dashboard/admin/properties" className="text-xs font-bold text-indigo-600 hover:text-indigo-500">
              Moderate Listings
            </Link>
          </div>

          {pendingPropertyApprovals.length === 0 ? (
            <div className="text-center py-6 text-xs text-gray-400 font-semibold italic">
              No pending listings found.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {pendingPropertyApprovals.map((prop) => (
                <div key={prop.id} className="py-3 flex justify-between items-center gap-4 text-xs font-medium">
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 leading-none truncate">{prop.title}</p>
                    <p className="text-[10px] text-gray-400 mt-1 capitalize truncate">
                      {prop.category.name} &bull; {prop.price.toLocaleString()} EGP &bull; {prop.location.neighborhood}
                    </p>
                  </div>
                  <Link
                    href="/dashboard/admin/properties"
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-500"
                  >
                    Moderate
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
