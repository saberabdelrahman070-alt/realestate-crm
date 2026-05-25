import React from 'react';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import {
  Compass,
  ArrowLeft,
  User,
  Phone,
  Mail,
  Building,
  Calendar,
  Clock,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import LeadStatusForm from './LeadStatusForm';
import LeadFollowUpForm from './LeadFollowUpForm';

export const revalidate = 0; // Dynamic

interface LeadDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function LeadDetailsPage({ params }: LeadDetailsPageProps) {
  const { id } = await params;
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  // 1. Query detailed Lead graph
  const lead = await db.lead.findUnique({
    where: { id },
    include: {
      property: {
        include: {
          location: true,
          category: true,
        },
      },
      followUps: {
        orderBy: { createdAt: 'desc' },
        include: {
          agent: true,
        },
      },
      appointments: {
        orderBy: { scheduledAt: 'desc' },
      },
    },
  });

  if (!lead) {
    return notFound();
  }

  // Business Rule: Agent can only manage own assigned leads (Admin can manage any)
  if (lead.assignedAgentId !== session.userId && session.role !== 'ADMIN') {
    redirect('/dashboard/agent/leads');
  }

  return (
    <div className="space-y-8">
      {/* Navigation & Header */}
      <div className="flex items-center gap-2 pb-4 border-b border-gray-100">
        <Link
          href="/dashboard/agent/leads"
          className="p-2 text-gray-400 hover:text-indigo-600 transition-colors bg-white border border-gray-100 rounded-xl shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Manage Client Lead</h1>
          <p className="text-xs text-gray-500 mt-1">Lead ID: {lead.id} &bull; Pipeline Board Panel</p>
        </div>
      </div>

      {/* Main CRM split view */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT COLUMN: CLIENT DETAILS & TIMELINE */}
        <div className="lg:col-span-2 space-y-8">
          {/* Client profile card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-1.5 border-b border-gray-100 pb-3 mb-2">
              <User className="w-5 h-5 text-indigo-500" /> Client Profile
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
              <div>
                <p className="text-gray-400 font-bold uppercase tracking-wider text-[9px] mb-1">Name</p>
                <p className="text-sm font-extrabold text-gray-800">{lead.name}</p>
              </div>
              <div>
                <p className="text-gray-400 font-bold uppercase tracking-wider text-[9px] mb-1">Email</p>
                <a href={`mailto:${lead.email}`} className="text-sm font-bold text-indigo-600 hover:text-indigo-500 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> {lead.email}
                </a>
              </div>
              <div>
                <p className="text-gray-400 font-bold uppercase tracking-wider text-[9px] mb-1">Phone</p>
                <a href={`tel:${lead.phone}`} className="text-sm font-bold text-indigo-600 hover:text-indigo-500 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> {lead.phone}
                </a>
              </div>
            </div>

            {/* Inquiry Message */}
            <div className="p-4 bg-gray-50 border border-gray-100/40 rounded-2xl text-xs font-semibold text-gray-600 leading-relaxed">
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Initial Inquiry Message</p>
              "{lead.message}"
            </div>
          </div>

          {/* Target property card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
            <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-1.5 border-b border-gray-100 pb-3 mb-2">
              <Building className="w-5 h-5 text-indigo-500" /> Target Listing Details
            </h2>
            <div className="flex gap-4 items-start text-xs">
              <img
                src={lead.property.imageUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=200&fit=crop'}
                alt={lead.property.title}
                className="w-20 h-20 rounded-2xl object-cover border border-gray-100 shrink-0"
              />
              <div className="min-w-0 space-y-1">
                <h4 className="font-bold text-gray-900 text-sm hover:text-indigo-600 truncate">
                  <Link href={`/properties/${lead.property.slug}`} target="_blank">{lead.property.title}</Link>
                </h4>
                <p className="text-gray-400 font-bold flex items-center gap-0.5">
                  <Compass className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  {lead.property.location.neighborhood}, {lead.property.location.city}
                </p>
                <div className="flex gap-4 pt-1 font-bold text-gray-500">
                  <span className="text-indigo-600">{lead.property.price.toLocaleString()} EGP</span>
                  <span>{lead.property.bedrooms} Bed &bull; {lead.property.bathrooms} Bath</span>
                  <span className="capitalize">{lead.property.listingType.toLowerCase()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Chronological Follow up note Timeline */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
            <h2 className="font-extrabold text-gray-900 text-base flex items-center gap-1.5 border-b border-gray-100 pb-4 mb-2">
              <MessageSquare className="w-5 h-5 text-indigo-500" /> Follow-Up CRM Timeline
            </h2>

            {lead.followUps.length === 0 ? (
              <div className="text-center py-6 text-xs text-gray-400 font-semibold">
                No follow-up notes logged yet. Use the sidebar tool to add your first note!
              </div>
            ) : (
              <div className="flow-root text-xs">
                <ul className="-mb-8">
                  {lead.followUps.map((log, logIdx) => (
                    <li key={log.id}>
                      <div className="relative pb-8">
                        {logIdx !== lead.followUps.length - 1 && (
                          <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-100" aria-hidden="true" />
                        )}
                        <div className="relative flex space-x-3.5 items-start">
                          <div>
                            <span className="h-8.5 w-8.5 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 font-bold">
                              {lead.followUps.length - logIdx}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex justify-between items-center gap-4 text-xs font-semibold text-gray-400">
                              <span className="text-gray-950 font-extrabold">{log.agent.name}</span>
                              <span>{log.createdAt.toLocaleString()}</span>
                            </div>
                            <div className="text-gray-600 font-medium leading-relaxed bg-gray-50/50 border border-gray-100/50 p-3 rounded-2xl">
                              {log.note}
                            </div>
                            {log.nextFollowUpAt && (
                              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-100 text-[10px] font-bold text-amber-700">
                                <Calendar className="w-3 h-3 shrink-0" />
                                Next Contact: {log.nextFollowUpAt.toLocaleString()}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: LEAD INTERACTION CRM TOOLS */}
        <div className="lg:col-span-1 space-y-6">
          <div className="sticky top-24 space-y-6">
            {/* Update Pipeline status */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <LeadStatusForm leadId={lead.id} currentStatus={lead.status} />
            </div>

            {/* Add FollowUp timeline note */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <LeadFollowUpForm leadId={lead.id} />
            </div>

            {/* Viewing requests list connected */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 border-b border-gray-100 pb-3 mb-2">
                <Calendar className="w-4 h-4 text-indigo-500" /> Lead Viewings
              </h3>
              {lead.appointments.length === 0 ? (
                <p className="text-[11px] text-gray-400 font-semibold text-center py-4">No viewing slots booked for this lead.</p>
              ) : (
                <div className="space-y-3.5 text-xs font-semibold text-gray-500">
                  {lead.appointments.map((app) => (
                    <div key={app.id} className="p-3 bg-gray-50 rounded-2xl border border-gray-100/40 space-y-1.5">
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
                          {app.status}
                        </span>
                        <span className="text-[10px] text-gray-400 font-bold">
                          {app.scheduledAt.toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700 flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> {app.scheduledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
