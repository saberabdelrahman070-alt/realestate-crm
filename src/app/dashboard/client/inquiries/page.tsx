import React from 'react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { MessageSquare, Compass, Phone, Mail, Clock } from 'lucide-react';

export const revalidate = 0; // Dynamic

export default async function ClientInquiriesPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const inquiries = await db.lead.findMany({
    where: { clientId: user.id },
    include: {
      property: {
        include: {
          location: true,
        },
      },
      assignedAgent: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">My Inquiries</h1>
        <p className="text-sm text-gray-500 font-medium mt-1">
          Review the status of your inquiries and negotiate directly with your assigned brokers.
        </p>
      </div>

      {inquiries.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
          <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800">No Inquiries Found</h3>
          <p className="text-sm text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
            You haven't submitted any inquiries yet. View details on any property to submit a quick message form.
          </p>
          <Link
            href="/properties"
            className="mt-6 inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md transition-all"
          >
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4 hover:shadow-md transition-shadow"
            >
              {/* Top Row: Property & Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
                <div>
                  <h3 className="font-extrabold text-gray-900 text-sm hover:text-indigo-600 transition-colors">
                    <Link href={`/properties/${inq.property.slug}`}>{inq.property.title}</Link>
                  </h3>
                  <p className="text-[10px] text-gray-400 font-semibold flex items-center gap-0.5 mt-1">
                    <Compass className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    {inq.property.location.neighborhood}, {inq.property.location.city}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[10px] text-gray-400 font-bold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {inq.createdAt.toLocaleDateString()}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold shadow-3xs border ${
                    inq.status === 'CLOSED'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                      : inq.status === 'LOST'
                      ? 'bg-red-50 text-red-700 border-red-100'
                      : inq.status === 'NEGOTIATING'
                      ? 'bg-amber-50 text-amber-700 border-amber-100'
                      : inq.status === 'VIEWING_SCHEDULED'
                      ? 'bg-blue-50 text-blue-700 border-blue-100'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                  }`}>
                    {inq.status}
                  </span>
                </div>
              </div>

              {/* Inquiry Message */}
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100/40 text-xs font-medium text-gray-600 leading-relaxed">
                <p className="font-bold text-gray-400 uppercase text-[9px] tracking-wider mb-1.5">Your Message</p>
                "{inq.message}"
              </div>

              {/* Assigned Agent Contact */}
              {inq.assignedAgent && (
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={inq.assignedAgent.avatarUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop'}
                      alt={inq.assignedAgent.name}
                      className="w-8 h-8 rounded-full object-cover border border-gray-100"
                    />
                    <div>
                      <p className="font-bold text-gray-800 leading-none">{inq.assignedAgent.name}</p>
                      <p className="text-[10px] text-gray-400 font-semibold mt-1">Assigned Broker Agent</p>
                    </div>
                  </div>

                  <div className="flex gap-4 font-bold text-gray-500">
                    <span className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
                      <Phone className="w-3.5 h-3.5 text-indigo-500" />
                      {inq.assignedAgent.phone || 'N/A'}
                    </span>
                    <span className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
                      <Mail className="w-3.5 h-3.5 text-indigo-500" />
                      {inq.assignedAgent.email}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
