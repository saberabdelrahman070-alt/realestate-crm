import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { MessageSquare, Compass, Phone, Calendar, ArrowRight } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function AgentLeadsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const leads = await db.lead.findMany({
    where: { assignedAgentId: user.id },
    include: {
      property: {
        include: {
          location: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Assigned Client Leads</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review details, update statuses, schedule physical property viewings, and close sales.
        </p>
      </div>

      {leads.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
          <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Leads Assigned</h3>
          <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
            There are currently no active customer inquiries assigned to your portfolio profile. Leads submitted on your listings will appear here automatically.
          </p>
        </div>
      ) : (
        /* Leads Grid List */
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100 text-left text-xs font-semibold text-gray-500">
              <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-6 py-4">Client Name</th>
                  <th scope="col" className="px-6 py-4">Target Property</th>
                  <th scope="col" className="px-6 py-4">Assigned On</th>
                  <th scope="col" className="px-6 py-4">Status</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50/50 transition-colors">
                    {/* Client details */}
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <p className="font-bold text-gray-900 text-sm leading-none">{lead.name}</p>
                        <p className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                          <Phone className="w-3 h-3 text-gray-400 shrink-0" /> {lead.phone}
                        </p>
                      </div>
                    </td>
                    {/* Target Property */}
                    <td className="px-6 py-4 min-w-[200px]">
                      <div className="min-w-0">
                        <p className="font-bold text-gray-800 truncate hover:text-indigo-600">
                          <Link href={`/properties/${lead.property.slug}`}>{lead.property.title}</Link>
                        </p>
                        <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-0.5">
                          <Compass className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          {lead.property.location.neighborhood}, {lead.property.location.city}
                        </p>
                      </div>
                    </td>
                    {/* Assigned On */}
                    <td className="px-6 py-4 text-gray-400 font-medium flex items-center gap-1.5 mt-2">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" /> {lead.createdAt.toLocaleDateString()}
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
                          : lead.status === 'NEGOTIATING'
                          ? 'bg-purple-50 text-purple-700 border-purple-100'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                      }`}>
                        {lead.status}
                      </span>
                    </td>
                    {/* Action */}
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/dashboard/agent/leads/${lead.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors group/btn"
                      >
                        Manage Lead
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                      </Link>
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
