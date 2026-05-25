import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ArrowRight, Sparkles, Phone, MessageSquare } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function AgentPipelinePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  // Fetch all leads for agent
  const leads = await db.lead.findMany({
    where: { assignedAgentId: user.id },
    include: {
      property: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  // Define stages in order
  const stages = [
    { key: 'NEW', name: 'New Inquiries', color: 'bg-amber-500/10 text-amber-700 border-amber-500/20' },
    { key: 'CONTACTED', name: 'Contacted', color: 'bg-blue-500/10 text-blue-700 border-blue-500/20' },
    { key: 'VIEWING_SCHEDULED', name: 'Viewings', color: 'bg-purple-500/10 text-purple-700 border-purple-500/20' },
    { key: 'NEGOTIATING', name: 'Negotiation', color: 'bg-pink-500/10 text-pink-700 border-pink-500/20' },
    { key: 'CLOSED', name: 'Closed Deals 🏁', color: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20' },
    { key: 'LOST', name: 'Lost Leads', color: 'bg-gray-500/10 text-gray-700 border-gray-500/20' },
  ];

  // Group leads by stage key
  const groupedLeads = stages.reduce((acc, stage) => {
    acc[stage.key] = leads.filter((l) => l.status === stage.key);
    return acc;
  }, {} as Record<string, typeof leads>);

  return (
    <div className="space-y-8 h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="shrink-0">
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Sales & Rental Deals Pipeline</h1>
        <p className="text-sm text-gray-500 mt-1">
          Visual CRM Kanban board of your customer leads organized by pipeline conversion stage.
        </p>
      </div>

      {leads.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm shrink-0">
          <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">Pipeline is Empty</h3>
          <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
            You don't have any client leads in your pipeline yet. Promote your listings to receive automatic assignments.
          </p>
        </div>
      ) : (
        /* Kanban Pipeline Board scrollpane */
        <div className="flex-1 overflow-x-auto pb-4 flex gap-6 items-start scrollbar-thin">
          {stages.map((stage) => {
            const stageLeads = groupedLeads[stage.key] || [];
            return (
              <div
                key={stage.key}
                className="w-80 shrink-0 bg-white rounded-2xl border border-gray-100 shadow-xs flex flex-col max-h-[500px]"
              >
                {/* Column Header */}
                <div className="p-4 border-b border-gray-100 flex items-center justify-between shrink-0">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border uppercase tracking-wider ${stage.color}`}>
                    {stage.name}
                  </span>
                  <span className="text-xs font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded-lg border border-gray-100">
                    {stageLeads.length}
                  </span>
                </div>

                {/* Column Cards Container */}
                <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-gray-50/20 scrollbar-thin">
                  {stageLeads.length === 0 ? (
                    <div className="text-center py-8 text-[10px] text-gray-400 font-semibold italic">
                      Empty stage
                    </div>
                  ) : (
                    stageLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className="bg-white p-4 rounded-xl border border-gray-100 hover:shadow-xs hover:border-indigo-100/50 transition-all space-y-3 group"
                      >
                        <div className="space-y-1">
                          <p className="font-bold text-gray-900 text-xs truncate leading-none group-hover:text-indigo-600">
                            <Link href={`/dashboard/agent/leads/${lead.id}`}>{lead.name}</Link>
                          </p>
                          <p className="text-[9px] text-gray-400 font-medium flex items-center gap-0.5 truncate mt-1">
                            {lead.property.title}
                          </p>
                        </div>

                        {/* Contact & Date */}
                        <div className="pt-2 border-t border-gray-100 flex justify-between items-center text-[10px] font-bold text-gray-400">
                          <span>{lead.createdAt.toLocaleDateString()}</span>
                          <Link
                            href={`/dashboard/agent/leads/${lead.id}`}
                            className="inline-flex items-center gap-0.5 text-indigo-600 hover:text-indigo-700 transition-colors"
                          >
                            Manage <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
