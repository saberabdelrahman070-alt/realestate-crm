import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { MessageSquare, Compass, Calendar, Sparkles } from 'lucide-react';
import LeadAgentAssigner from '@/components/dashboard/LeadAgentAssigner';

export const revalidate = 0; // Dynamic

export default async function AdminLeadsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') return null;

  // Fetch all leads
  const [leads, approvedAgents] = await Promise.all([
    db.lead.findMany({
      include: {
        property: {
          include: {
            location: true,
          },
        },
        assignedAgent: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    db.user.findMany({
      where: {
        role: 'AGENT',
        agentProfile: {
          status: 'APPROVED',
        },
      },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Agency-Wide Client Leads</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review all customer inquiries and delegate leads to licensed broker agents inline.
        </p>
      </div>

      {leads.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
          <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Leads Captured</h3>
          <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
            There are currently no client inquiries registered on the platform.
          </p>
        </div>
      ) : (
        /* Leads Table */
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold text-gray-500">
              <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4">Client</th>
                  <th scope="col" className="px-6 py-4">Target Property</th>
                  <th scope="col" className="px-6 py-4">Inquired On</th>
                  <th scope="col" className="px-6 py-4">Pipeline Status</th>
                  <th scope="col" className="px-6 py-4">Assigned Agent Delegator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50/50 transition-colors">
                    {/* Client info */}
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-gray-900 text-sm leading-none">{lead.name}</p>
                        <p className="text-[10px] text-gray-400 mt-1 font-semibold">{lead.phone} &bull; {lead.email}</p>
                      </div>
                    </td>

                    {/* Property Preview */}
                    <td className="px-6 py-4 max-w-[200px]">
                      <div className="min-w-0">
                        <p className="font-bold text-gray-800 truncate hover:text-indigo-600">
                          <Link href={`/properties/${lead.property.slug}`} target="_blank">{lead.property.title}</Link>
                        </p>
                        <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-0.5">
                          <Compass className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          {lead.property.location.neighborhood}, {lead.property.location.city}
                        </p>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 text-gray-400 font-medium">
                      <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-indigo-500" /> {lead.createdAt.toLocaleDateString()}</span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        lead.status === 'CLOSED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : lead.status === 'LOST'
                          ? 'bg-red-50 text-red-700 border-red-100'
                          : lead.status === 'NEW'
                          ? 'bg-amber-50 text-amber-700 border-amber-100'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                      }`}>
                        {lead.status}
                      </span>
                    </td>

                    {/* Dropdown Agent Assigner */}
                    <td className="px-6 py-4">
                      <LeadAgentAssigner
                        leadId={lead.id}
                        currentAgentId={lead.assignedAgentId}
                        agents={approvedAgents}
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
